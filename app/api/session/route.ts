// SOURCE: written new — route mengikuti kontrak DATABASE-SPEC & docs/prompts/backend/; tanpa impor runtime adopt/*.
import { apiRoute, json, noContent } from "@/lib/server/api-route";

export const GET = apiRoute({
  auth: "optional",
  handler: (ctx) => {
    if (!ctx.auth) return noContent();
    return json({
      tripId: ctx.auth.tripId,
      member: {
        id: ctx.auth.memberId,
        tripId: ctx.auth.tripId,
        displayName: ctx.auth.displayName,
        role: ctx.auth.role,
        ageGroup: ctx.auth.ageGroup,
      },
      phase: ctx.auth.phase,
    });
  },
});
