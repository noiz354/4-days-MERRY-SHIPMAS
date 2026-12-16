// POST /api/demo/start — clone the jury template into a fresh isolated
// demo session. Contract: docs/prompts/demo-session-isolation-api-flow.md §1.
import { apiRoute, json } from "@/lib/server/api-route";
import { startDemoSession } from "@/lib/server/services/demo";

export const POST = apiRoute({
  auth: "none",
  handler: async () => json(await startDemoSession(), 201),
});
