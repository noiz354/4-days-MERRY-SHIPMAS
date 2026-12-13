// SOURCE: written new — route mengikuti kontrak DATABASE-SPEC & docs/prompts/backend/; tanpa impor runtime adopt/*.
import { apiRoute, json } from "@/lib/server/api-route";
import { createTrip, type CreateTripInput } from "@/lib/server/services/trips";
import { errors } from "@/lib/server/errors";

export const POST = apiRoute<CreateTripInput>({
  auth: "none",
  handler: async (ctx) => {
    const result = await createTrip(ctx.body);
    return json(result, 201);
  },
});

export const GET = apiRoute({
  auth: "none",
  handler: () => { throw errors.methodNotAllowed(); },
});
