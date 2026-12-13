// SOURCE: written new — POST /api/telegram/webhook for two-way grammy inline keyboard callbacks.
import { apiRoute, json } from "@/lib/server/api-route";
import { ApiError } from "@/lib/server/errors";
import { handleTelegramUpdate } from "@/lib/server/integrations/telegram";

export const POST = apiRoute<Record<string, unknown>>({
  auth: "none",
  handler: async (ctx) => {
    const expectedSecret = process.env.TELEGRAM_WEBHOOK_SECRET || "";
    if (expectedSecret) {
      const received = ctx.request.headers.get("x-telegram-bot-api-secret-token") ?? "";
      if (received !== expectedSecret) {
        throw new ApiError(403, "FORBIDDEN", "Invalid Telegram webhook secret.");
      }
    }
    const result = await handleTelegramUpdate(ctx.body);
    return json({ ok: true, ...result });
  },
});
