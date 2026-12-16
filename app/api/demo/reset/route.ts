// POST /api/demo/reset — delete the caller's demo trip, clone a fresh one.
// Auth is resolved by token lookup (not requireAuth) so an expired demo
// token can still recover; see resetDemoSession in services/demo.ts.
import { apiRoute, json } from "@/lib/server/api-route";
import { extractToken } from "@/lib/server/auth";
import { resetDemoSession } from "@/lib/server/services/demo";

export const POST = apiRoute({
  auth: "none",
  handler: async (ctx) => json(await resetDemoSession(extractToken(ctx.request))),
});
