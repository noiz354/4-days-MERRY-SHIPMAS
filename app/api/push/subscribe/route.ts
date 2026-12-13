// SOURCE: written new — route mengikuti kontrak DATABASE-SPEC & docs/prompts/backend/; tanpa impor runtime adopt/*.
import { eq } from "drizzle-orm";
import { apiRoute, json } from "@/lib/server/api-route";
import { db } from "@/lib/server/db/client";
import { pushSubscriptions } from "@/lib/server/db/schema";
import { errors } from "@/lib/server/errors";
import { uid } from "@/lib/server/services/trips";

export const POST = apiRoute<{ endpoint?: string; keys?: Record<string, string> }>({
  auth: "optional",
  handler: async (ctx) => {
    const endpoint = ctx.body.endpoint;
    if (!endpoint || typeof endpoint !== "string") throw errors.validation("endpoint push subscription wajib diisi.");
    const id = uid("push");
    await db.insert(pushSubscriptions).values({
      id, tripId: ctx.auth?.tripId ?? null, memberId: ctx.auth?.memberId ?? null,
      endpoint, keys: ctx.body.keys ?? {},
    }).onConflictDoUpdate({
      target: pushSubscriptions.endpoint,
      set: { tripId: ctx.auth?.tripId ?? null, memberId: ctx.auth?.memberId ?? null, keys: ctx.body.keys ?? {}, status: "ACTIVE" },
    });
    const rows = await db.select({ id: pushSubscriptions.id }).from(pushSubscriptions).where(eq(pushSubscriptions.endpoint, endpoint)).limit(1);
    return json({ subscribed: true, id: rows[0]?.id ?? id }, 201);
  },
});
