// SOURCE: written new — tool definitions untuk run-agent.ts (pola adopt/vercel-ai-chatbot Apache-2.0, tanpa copy baris; skema zod mengikuti kontrak trip lokal).
import { tool } from "ai";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { db } from "@/lib/server/db/client";
import { items, members } from "@/lib/server/db/schema";
import { assertAdult } from "@/lib/server/auth";
import { emit } from "@/lib/server/sse-hub";
import { createItem } from "@/lib/server/services/items";
import { createMemory } from "@/lib/server/services/memories";
import { createStop } from "@/lib/server/services/stops";
import { getWeather } from "@/lib/server/services/weather";
import { queryLightRag } from "@/lib/server/integrations/lightrag";
import { listMemories } from "@/lib/server/services/memories";
import { advancePhase, uid, wireItem } from "@/lib/server/services/trips";
import { resolveIconKey } from "@/lib/icon-keys";
import type { AuthContext } from "@/lib/server/auth";

export type ToolContext = { auth: AuthContext; tripId: string };

function adultOnly(ctx: ToolContext): string | null {
  try { assertAdult(ctx.auth); return null; }
  catch { return "Hanya ADULT yang dapat melakukan aksi ini."; }
}

export function buildTools(ctx: ToolContext) {
  const by = { id: ctx.auth.memberId, displayName: ctx.auth.displayName };
  return {
    get_live_weather_and_geocode: tool({
      description: "Get live weather for origin and destination places.",
      inputSchema: z.object({ origin: z.string(), destination: z.string() }),
      execute: async ({ origin, destination }) => getWeather(origin, destination),
    }),
    recall_past_trips: tool({
      description: "Recall past family episodes relevant to a destination. Falls back to Postgres memories.",
      inputSchema: z.object({ destination: z.string() }),
      execute: async ({ destination }) => {
        const lr = await queryLightRag({ query: `past trip ${destination}`, mode: "local", topK: 4, timeoutMs: 3000 });
        if (lr?.context) return { context: lr.context, source: "lightrag" as const };
        const mems = await listMemories(ctx.tripId, destination);
        const story = mems.find((m) => m.scope === "FAMILY_EPISODE")?.content ?? "";
        return { context: story, source: "postgres" as const };
      },
    }),
    ask_memory: tool({
      description: "Answer where something is / what was remembered. Falls back to Postgres.",
      inputSchema: z.object({ query: z.string() }),
      execute: async ({ query }) => {
        const lr = await queryLightRag({ query, mode: "local", topK: 4, chunkTopK: 3, timeoutMs: 3000 });
        if (lr?.context) return { answer: lr.context, source: "lightrag" as const };
        const mems = await listMemories(ctx.tripId, query);
        return { answer: mems[0]?.content ?? "", source: "postgres" as const };
      },
    }),
    update_item_status: tool({
      description: "Mark a packing item DONE (PACKED) or LATER (PENDING + remind).",
      inputSchema: z.object({ itemId: z.string(), action: z.enum(["DONE", "LATER"]) }),
      execute: async ({ itemId, action }) => {
        const rows = await db.select().from(items).where(eq(items.id, itemId)).limit(1);
        const row = rows[0];
        if (!row || row.tripId !== ctx.tripId) return { error: "Item tidak ditemukan." };
        const updated = await db.update(items).set({
          status: action === "DONE" ? "PACKED" : "PENDING",
          remindCount: action === "LATER" ? row.remindCount + 1 : row.remindCount,
          updatedAt: new Date(),
        }).where(eq(items.id, itemId)).returning();
        const item = wireItem(updated[0] as typeof items.$inferSelect);
        emit(ctx.tripId, "item.updated", { tripId: ctx.tripId, item, action, by, at: item.updatedAt });
        return { itemId: item.id, status: item.status };
      },
    }),
    add_custom_item: tool({
      description: "Add a new packing item (ADULT only).",
      inputSchema: z.object({ name: z.string(), category: z.string().default("ESSENTIAL") }),
      execute: async ({ name, category }) => {
        const denied = adultOnly(ctx);
        if (denied) return { error: denied };
        const { item } = await createItem(ctx.tripId, {
          name,
          assignedTo: ctx.auth.memberId,
          category,
          storageZone: "CABIN",
          offloadPolicy: "MUST_OFFLOAD",
          iconKey: resolveIconKey(undefined, name),
        }, by);
        return { itemId: item.id, name: item.name };
      },
    }),
    save_memory: tool({
      description: "Save a location memory, e.g. 'tas obat di jok tengah'.",
      inputSchema: z.object({ content: z.string(), scope: z.enum(["TRIP_ACTIVE", "FAMILY_EPISODE"]).default("TRIP_ACTIVE") }),
      execute: async ({ content, scope }) => {
        const { memory } = await createMemory(ctx.tripId, { content, scope }, ctx.auth.memberId);
        emit(ctx.tripId, "memory.created", { tripId: ctx.tripId, memory });
        return { memoryId: memory.id, content: memory.content };
      },
    }),
    log_trip_stop: tool({
      // NOTE: voice output translation (voice.ts) maps to stop.created actions.
      description: "Log a trip stop (ADULT only).",
      inputSchema: z.object({ name: z.string(), status: z.enum(["PLANNED", "ACTIVE", "COMPLETED"]).optional() }),
      execute: async ({ name, status }) => {
        const denied = adultOnly(ctx);
        if (denied) return { error: denied };
        const { stop } = await createStop(ctx.tripId, { name, status }, by);
        return { stopId: stop.id, stop };
      },
    }),
    trigger_arrival_offloading: tool({
      description: "Advance trip phase forward (ADULT only), e.g. to ARRIVAL_OFFLOADING or STAY.",
      inputSchema: z.object({ to: z.string() }),
      execute: async ({ to }) => {
        const denied = adultOnly(ctx);
        if (denied) return { error: denied };
        try {
          const r = await advancePhase(ctx.tripId, to, by);
          return { phase: r.phase };
        } catch (err) {
          return { error: err instanceof Error ? err.message : "Transisi fase ditolak." };
        }
      },
    }),
    dispatch_escalation_alert: tool({
      description: "Trigger an escalation alert (ADULT only).",
      inputSchema: z.object({ level: z.number(), title: z.string().optional(), message: z.string().optional() }),
      execute: async ({ level, title, message }) => {
        const denied = adultOnly(ctx);
        if (denied) return { error: denied };
        const { dispatchEscalationAlert } = await import("@/lib/server/agent/monitor");
        const alert = await dispatchEscalationAlert({
          tripId: ctx.tripId, level, title, message, triggeredBy: ctx.auth.displayName,
        });
        return alert ? { alertId: alert.id, level: alert.level } : { suppressed: true };
      },
    }),
    _members: tool({
      description: "Internal roster lookup (not exposed to model in prompts).",
      inputSchema: z.object({}),
      execute: async () => {
        const rows = await db.select().from(members).where(eq(members.tripId, ctx.tripId));
        return { count: rows.length, ids: rows.map((r) => r.id) };
      },
    }),
  };
}

export { uid };
