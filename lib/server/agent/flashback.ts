// SOURCE: written new — gate similarity 0.72 deterministik + LightRAG query; pola retrieval adopt/vercel-ai-sdk-rag-starter tanpa copy baris.
import { and, desc, eq } from "drizzle-orm";
import { db } from "@/lib/server/db/client";
import { memories, trips } from "@/lib/server/db/schema";
import { queryLightRag } from "@/lib/server/integrations/lightrag";
import { normName } from "@/lib/server/services/trips";

const round2 = (n: number) => Math.round(n * 100) / 100;

export type FlashbackResult = {
  matched: boolean;
  similarity: number;
  tripId: string | null;
  story: string | null;
  source?: "lightrag" | "postgres";
  pastTrips?: Awaited<ReturnType<typeof import("@/lib/server/agent/flashback-list").listPastTripsByFamilyName>>;
};

function postgresScore(base: number, haystack: string, destinationNorm: string | null, familyMatched: boolean): number {
  if (!familyMatched) return round2(base * 0.4);
  if (destinationNorm && haystack.includes(destinationNorm)) return base;
  return round2(base * 0.6);
}

export async function flashbackByFamilyName(familyName: string, destination: string): Promise<FlashbackResult> {
  const fnorm = normName(familyName);
  const dnorm = destination ? normName(destination) : "";
  // Top up the jury family's past-trip history (>= 200) before matching,
  // so the card can always list real previous trips, not just one story.
  const { listPastTripsByFamilyName } = await import("@/lib/server/agent/flashback-list");
  const pastTrips = await listPastTripsByFamilyName(familyName).catch(() => []);
  const allTrips = await db.select({ id: trips.id, familyName: trips.familyName, familyKey: trips.familyKey }).from(trips);
  const famTrip = allTrips.find((t) => normName(t.familyName) === fnorm);
  const eps = famTrip
    ? await db.select().from(memories).where(and(eq(memories.familyKey, famTrip.familyKey), eq(memories.scope, "FAMILY_EPISODE"))).orderBy(desc(memories.similarity))
    : await db.select().from(memories).where(eq(memories.scope, "FAMILY_EPISODE")).orderBy(desc(memories.similarity));
  let best: { score: number; memory: typeof memories.$inferSelect } | null = null;
  for (const m of eps) {
    const hay = normName(`${m.content} ${(m.tags ?? []).join(" ")}`);
    const score = postgresScore(m.similarity, hay, dnorm || null, Boolean(famTrip));
    if (!best || score > best.score) best = { score, memory: m };
  }
  if (!best) return { matched: false, similarity: 0, tripId: null, story: null, pastTrips };
  // LightRAG hit with content counts as a match (its scale is not cosine) — docs B3-07.
  const lr = await queryLightRag({ query: `${familyName} ${destination}`, mode: "hybrid", topK: 4, timeoutMs: 4000 });
  const lrHit = Boolean(lr?.context?.trim());
  const matched = best.score >= 0.72 || (lrHit && best.score >= 0.5);
  return {
    matched,
    similarity: best.score,
    tripId: matched ? (best.memory.tripId ?? null) : null,
    story: matched ? (lr?.context || best.memory.content) : null,
    source: lrHit ? "lightrag" : "postgres",
    pastTrips,
  };
}

export async function flashbackByFamilyKey(familyKey: string, destination: string): Promise<FlashbackResult> {
  const dnorm = destination.trim().toLowerCase();
  const eps = await db.select().from(memories)
    .where(and(eq(memories.familyKey, familyKey), eq(memories.scope, "FAMILY_EPISODE")))
    .orderBy(desc(memories.similarity));
  let best: { score: number; memory: typeof memories.$inferSelect } | null = null;
  for (const m of eps) {
    const hay = `${m.content} ${(m.tags ?? []).join(" ")}`.toLowerCase();
    const score = dnorm && hay.includes(dnorm) ? m.similarity : round2(m.similarity * 0.5);
    if (!best || score > best.score) best = { score, memory: m };
  }
  if (!best) return { matched: false, similarity: 0, tripId: null, story: null };
  const matched = best.score >= 0.72;
  return {
    matched, similarity: best.score,
    tripId: matched ? (best.memory.tripId ?? null) : null,
    story: matched ? best.memory.content : null,
  };
}
