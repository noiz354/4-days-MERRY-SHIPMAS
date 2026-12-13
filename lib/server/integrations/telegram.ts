// SOURCE: adapted as-is from adopt/Vladkarok-email-to-telegram/src/telegram/sender.ts (MIT)
// Stateless grammy Api with injected serverFetch (single fetch door). Never throws.
import { Api, GrammyError } from "grammy";
import { serverFetch } from "@/lib/server/http";

export type TelegramResult =
  | { sent: true }
  | { sent: false; reason: "NOT_CONFIGURED" | "BLOCKED" | "RATE_LIMITED" | "ERROR" };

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

export async function sendTelegram(text: string, chatId?: string): Promise<TelegramResult> {
  const token = process.env.TELEGRAM_BOT_TOKEN || "";
  const target = chatId || process.env.TELEGRAM_DEFAULT_CHAT_ID || "";
  if (!token || !target) return { sent: false, reason: "NOT_CONFIGURED" };
  try {
    const api = new Api(token, { fetch: serverFetch });
    await api.sendMessage(target, text);
    return { sent: true };
  } catch (err) {
    return mapTelegramError(err);
  }
}
