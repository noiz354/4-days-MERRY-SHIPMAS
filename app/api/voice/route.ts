// SOURCE: written new — route mengikuti kontrak DATABASE-SPEC & docs/prompts/backend/; tanpa impor runtime adopt/*.
import { apiRoute, json } from "@/lib/server/api-route";
import { runSetupVoice } from "@/lib/server/agent/voice";

export const POST = apiRoute<{ text?: string; audioBase64?: string; audioMimeType?: string; lang?: string }>({
  auth: "none",
  handler: async (ctx) => json(await runSetupVoice(ctx.body)),
});
