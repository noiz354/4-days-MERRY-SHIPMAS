// SOURCE: adapted as-is from adopt/Vladkarok-email-to-telegram/src/telegram/sender.ts (MIT)
// Extended: stateless grammy InlineKeyboard ([Sudah]/[Nanti]) + two-way callback_query webhook handler -> SSE live sync.
import { Api, GrammyError, InlineKeyboard } from "grammy";
import { desc, eq } from "drizzle-orm";
import { db } from "@/lib/server/db/client";
import { items as itemsTable, trips as tripsTable } from "@/lib/server/db/schema";
import { serverFetch } from "@/lib/server/http";
import { emit } from "@/lib/server/sse-hub";
import { wireItem } from "@/lib/server/services/trips";

export type TelegramResult =
  | { sent: true }
  | { sent: false; reason: "NOT_CONFIGURED" | "BLOCKED" | "RATE_LIMITED" | "ERROR" };

export type TelegramItemAction = "DONE" | "LATER";

export function telegramConfigured(): boolean {
  return Boolean(process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_DEFAULT_CHAT_ID);
}

export function createTelegramApiForTests(): Api {
  return new Api(process.env.TELEGRAM_BOT_TOKEN || "test", { fetch: serverFetch });
}

export function mapTelegramError(err: unknown): Exclude<TelegramResult, { sent: true }> {
  if (err instanceof GrammyError) {
    if (err.error_code === 403) return { sent: false, reason: "BLOCKED" };
    if (err.error_code === 429) return { sent: false, reason: "RATE_LIMITED" };
    if (err.error_code === 400) return { sent: false, reason: "ERROR" };
  }
  return { sent: false, reason: "ERROR" };
}

/** Build compact Telegram callback_data guaranteed within the 64-byte Bot API limit. */
export function buildItemCallbackData(action: TelegramItemAction, itemId: string): string {
  const prefix = action === "DONE" ? "i:D:" : "i:L:";
  const cleanId = itemId.trim().slice(0, 60);
  return `${prefix}${cleanId}`;
}

/** Parse Telegram callback_data produced by `buildItemCallbackData`. */
export function parseItemCallbackData(
  raw: string,
): { action: TelegramItemAction; itemId: string } | null {
  if (!raw || raw.length > 64) return null;
  if (raw.startsWith("i:D:") && raw.length > 4) {
    return { action: "DONE", itemId: raw.slice(4) };
  }
  if (raw.startsWith("i:L:") && raw.length > 4) {
    return { action: "LATER", itemId: raw.slice(4) };
  }
  return null;
}

export async function sendTelegram(
  text: string,
  chatId?: string,
  options?: { itemId?: string },
): Promise<TelegramResult> {
  const token = process.env.TELEGRAM_BOT_TOKEN || "";
  const target = chatId || process.env.TELEGRAM_DEFAULT_CHAT_ID || "";
  if (!token || !target) return { sent: false, reason: "NOT_CONFIGURED" };
  try {
    const api = new Api(token, { fetch: serverFetch });
    const replyMarkup = options?.itemId
      ? new InlineKeyboard()
          .text("✅ Sudah", buildItemCallbackData("DONE", options.itemId))
          .text("⏰ Nanti", buildItemCallbackData("LATER", options.itemId))
      : undefined;
    await api.sendMessage(target, text, replyMarkup ? { reply_markup: replyMarkup } : undefined);
    return { sent: true };
  } catch (err) {
    return mapTelegramError(err);
  }
}

type TelegramCallbackQuery = {
  id: string;
  data?: string;
  from?: { first_name?: string; username?: string };
  message?: { chat?: { id?: number | string }; message_id?: number; text?: string };
};

type TelegramUpdateShape = {
  callback_query?: TelegramCallbackQuery;
  message?: {
    text?: string;
    chat?: { id?: number | string };
  };
};

export async function handleTelegramUpdate(
  rawUpdate: unknown,
): Promise<{ handled: boolean; action?: string; itemId?: string }> {
  const update = (rawUpdate && typeof rawUpdate === "object")
    ? rawUpdate as TelegramUpdateShape
    : null;
  if (!update) return { handled: false };
  const token = process.env.TELEGRAM_BOT_TOKEN || "";
  const api = token ? new Api(token, { fetch: serverFetch }) : null;

  const cq = update.callback_query;
  if (cq?.data) {
    const parsed = parseItemCallbackData(cq.data);
    if (!parsed) {
      if (api) await api.answerCallbackQuery(cq.id, { text: "Aksi tidak dikenali." }).catch(() => undefined);
      return { handled: false };
    }
    const rows = await db.select().from(itemsTable).where(eq(itemsTable.id, parsed.itemId)).limit(1);
    const row = rows[0];
    if (!row) {
      if (api) await api.answerCallbackQuery(cq.id, { text: "Barang tidak ditemukan." }).catch(() => undefined);
      return { handled: true, action: "NOT_FOUND", itemId: parsed.itemId };
    }

    const updatedRows = await db.update(itemsTable).set({
      status: parsed.action === "DONE" ? "PACKED" : "PENDING",
      remindCount: parsed.action === "LATER" ? row.remindCount + 1 : row.remindCount,
      updatedAt: new Date(),
    }).where(eq(itemsTable.id, row.id)).returning();

    const updated = updatedRows[0];
    if (updated) {
      const item = wireItem(updated);
      const actor = cq.from?.first_name || cq.from?.username || "Telegram";
      emit(row.tripId, "item.updated", {
        tripId: row.tripId,
        item,
        action: parsed.action,
        by: { id: "telegram", displayName: actor },
        at: item.updatedAt,
      });
    }

    const ackText = parsed.action === "DONE"
      ? `✅ ${row.name} ditandai SUDAH!`
      : `⏰ ${row.name} ditunda untuk nanti.`;
    if (api) {
      await api.answerCallbackQuery(cq.id, { text: ackText }).catch(() => undefined);
      const chatId = cq.message?.chat?.id;
      const msgId = cq.message?.message_id;
      if (chatId !== undefined && msgId !== undefined) {
        const base = cq.message?.text ?? row.name;
        const badge = parsed.action === "DONE"
          ? `\n\n✅ Status: SUDAH dikemas (via Telegram)`
          : `\n\n⏰ Status: NANTI — diingatkan lagi (via Telegram)`;
        await api.editMessageText(chatId, msgId, `${base}${badge}`).catch(() => undefined);
      }
    }
    return { handled: true, action: parsed.action, itemId: row.id };
  }

  const msgText = update.message?.text?.trim() ?? "";
  const chatId = update.message?.chat?.id;
  if (msgText.startsWith("/status") && chatId !== undefined && api) {
    const recentTrips = await db.select().from(tripsTable).orderBy(desc(tripsTable.createdAt)).limit(1);
    const trip = recentTrips[0];
    if (trip) {
      const tripItems = await db.select().from(itemsTable).where(eq(itemsTable.tripId, trip.id));
      const packed = tripItems.filter((i) => i.status === "PACKED").length;
      const pending = tripItems.filter((i) => i.status !== "PACKED");
      const summary = [
        `🧳 ${trip.familyName} (${trip.origin.name} → ${trip.destination.name})`,
        `Fase: ${trip.phase} | Kode: ${trip.code}`,
        `Progress: ${packed}/${tripItems.length} barang dikemas`,
        pending.length ? `Belum dikemas: ${pending.slice(0, 5).map((i) => i.name).join(", ")}` : "Semua barang sudah aman! ✅",
      ].join("\n");
      await api.sendMessage(chatId, summary).catch(() => undefined);
    }
    return { handled: true, action: "STATUS" };
  }

  return { handled: false };
}
