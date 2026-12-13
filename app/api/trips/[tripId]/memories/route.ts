// SOURCE: written new — route mengikuti kontrak DATABASE-SPEC & docs/prompts/backend/; tanpa impor runtime adopt/*.
import { apiRoute, json } from "@/lib/server/api-route";
import { createMemory, listMemories } from "@/lib/server/services/memories";
import { errors } from "@/lib/server/errors";

export const GET = apiRoute({
  auth: "required",
  ownership: true,
  handler: async (ctx) => {
    if (!ctx.tripId) throw errors.noToken();
    const q = new URL(ctx.request.url).searchParams.get("q") ?? "";
    return json({ memories: await listMemories(ctx.tripId, q) });
  },
});

export const POST = apiRoute<{ content?: string; scope?: string; tags?: string[] }>({
  auth: "required",
  ownership: true,
  handler: async (ctx) => {
    if (!ctx.auth || !ctx.tripId) throw errors.noToken();
    return json(await createMemory(ctx.tripId, ctx.body, ctx.auth.memberId), 201);
  },
});
