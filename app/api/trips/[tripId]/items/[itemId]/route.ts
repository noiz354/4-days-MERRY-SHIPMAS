// SOURCE: written new — route mengikuti kontrak DATABASE-SPEC & docs/prompts/backend/; tanpa impor runtime adopt/*.
import { apiRoute, json, noContent } from "@/lib/server/api-route";
import { deleteItem, updateItem } from "@/lib/server/services/items";
import { errors } from "@/lib/server/errors";

export const PATCH = apiRoute<Record<string, unknown>>({
  auth: "required",
  ownership: true,
  adult: true,
  handler: async (ctx) => {
    if (!ctx.auth || !ctx.tripId) throw errors.noToken();
    return json(await updateItem(ctx.tripId, ctx.params.itemId as string, ctx.body, { id: ctx.auth.memberId, displayName: ctx.auth.displayName }));
  },
});

export const DELETE = apiRoute({
  auth: "required",
  ownership: true,
  adult: true,
  handler: async (ctx) => {
    if (!ctx.tripId) throw errors.noToken();
    await deleteItem(ctx.tripId, ctx.params.itemId as string);
    return noContent();
  },
});
