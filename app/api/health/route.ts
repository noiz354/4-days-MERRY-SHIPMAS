import { apiRoute, json } from "@/lib/server/api-route";

export const GET = apiRoute({
  auth: "none",
  handler: () => json({ ok: true, ts: new Date().toISOString() }),
});
