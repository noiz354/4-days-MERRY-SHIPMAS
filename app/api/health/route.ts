// SOURCE: written new — route mengikuti kontrak DATABASE-SPEC & docs/prompts/backend/; tanpa impor runtime adopt/*.
import { apiRoute, json } from "@/lib/server/api-route";
import { conn } from "@/lib/server/db/client";
import { checkLightRagHealth } from "@/lib/server/integrations/lightrag";
import { telegramConfigured } from "@/lib/server/integrations/telegram";
import { hasGoogleKey, hasOpenRouterKey, primaryProviderName } from "@/lib/server/agent/model";

async function deepServices() {
  let dbOk = false;
  try {
    await conn`select 1`;
    dbOk = true;
  } catch { dbOk = false; }
  const [lightrag] = await Promise.allSettled([checkLightRagHealth()]);
  const lr = lightrag.status === "fulfilled" ? lightrag.value : { reachable: false, keyAccepted: null };
  return {
    db: dbOk,
    lightrag: { reachable: lr.reachable, keyAccepted: lr.keyAccepted },
    phoenix: Boolean(process.env.PHOENIX_COLLECTOR_ENDPOINT),
    aiProvider: primaryProviderName(),
    aiConfigured: hasGoogleKey() || hasOpenRouterKey(),
    telegram: telegramConfigured(),
  };
}

export const GET = apiRoute({
  auth: "none",
  handler: async (ctx) => {
    const deep = new URL(ctx.request.url).searchParams.get("deep") === "1";
    const base = { ok: true, ts: new Date().toISOString() };
    return json(deep ? { ...base, services: await deepServices() } : base);
  },
});
