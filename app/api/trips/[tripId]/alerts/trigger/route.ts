// SOURCE: written new — route mengikuti kontrak DATABASE-SPEC & docs/prompts/backend/; tanpa impor runtime adopt/*.
import { eq } from "drizzle-orm";
import { apiRoute, json } from "@/lib/server/api-route";
import { db } from "@/lib/server/db/client";
import { trips } from "@/lib/server/db/schema";
import { errors } from "@/lib/server/errors";
import { dispatchEscalationAlert } from "@/lib/server/agent/monitor";

export const POST = apiRoute<{ level?: number; title?: string; message?: string; itemId?: string; alertKey?: string }>({
  auth: "required",
  ownership: true,
  adult: true,
  handler: async (ctx) => {
    if (!ctx.auth || !ctx.tripId) throw errors.noToken();
    const level = Number(ctx.body.level);
    if (![1, 2, 3].includes(level)) throw errors.validation("level harus 1, 2, atau 3.");
    const tripRows = await db.select({ id: trips.id }).from(trips).where(eq(trips.id, ctx.tripId)).limit(1);
    if (!tripRows[0]) throw errors.tripNotFound(ctx.tripId);
    const alert = await dispatchEscalationAlert({
      tripId: ctx.tripId, level, title: ctx.body.title, message: ctx.body.message,
      itemId: ctx.body.itemId ?? null, alertKey: ctx.body.alertKey, triggeredBy: ctx.auth.displayName,
    });
    // Deduped trigger (same alertKey) returns the canonical alert shape idempotently.
    const fallback = {
      id: `alert_${ctx.body.alertKey ?? level}`, tripId: ctx.tripId, level,
      title: ctx.body.title ?? "", message: ctx.body.message ?? "",
      itemId: ctx.body.itemId, createdAt: new Date().toISOString(),
    };
    return json({ alert: alert ?? fallback }, 201);
  },
});
