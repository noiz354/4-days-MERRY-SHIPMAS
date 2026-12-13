// SOURCE: written new — memories list/create + LightRAG auto-ingestion + backfill sync.
import { desc, eq, or } from "drizzle-orm";
import { db } from "@/lib/server/db/client";
import { memories, trips } from "@/lib/server/db/schema";
import { errors } from "@/lib/server/errors";
import { insertMemoryDoc } from "@/lib/server/integrations/lightrag";
import { uid } from "@/lib/server/services/trips";

const round2 = (n: number) => Math.round(n * 100) / 100;

export function similarityFor(content: string, base: number, q: string): number {
  if (!q) return base;
  const words = new Set(q.toLowerCase().split(/\W+/).filter((w) => w.length > 2));
  const hay = content.toLowerCase();
  let hit = 0;
  for (const w of words) if (hay.includes(w)) hit++;
  const overlap = words.size ? hit / words.size : 0;
  return round2(Math.max(0.05, Math.min(0.99, base * (0.6 + 0.4 * overlap) + 0.25 * overlap)));
}

export function formatMemoryForLightRag(input: {
  familyName: string;
  familyKey: string;
  origin?: string;
  destination?: string;
  scope: string;
  tags: string[];
  content: string;
}): string {
  const route = input.origin && input.destination
    ? `${input.origin} -> ${input.destination}`
    : (input.destination || "unknown-route");
  const tagsLine = input.tags.length > 0 ? input.tags.join(", ") : "general";
  return [
    `Family: ${input.familyName} (${input.familyKey})`,
    `Route: ${route}`,
    `Scope: ${input.scope}`,
    `Tags: ${tagsLine}`,
    `Memory: ${input.content}`,
  ].join("\n");
}

export async function listMemories(tripId: string, q: string) {
  const tripRows = await db.select({ familyKey: trips.familyKey }).from(trips).where(eq(trips.id, tripId)).limit(1);
  const familyKey = tripRows[0]?.familyKey ?? "";
  const rows = await db.select({
    id: memories.id,
    content: memories.content,
    scope: memories.scope,
    similarity: memories.similarity,
    createdAt: memories.createdAt,
  }).from(memories)
    .where(or(eq(memories.tripId, tripId), eq(memories.familyKey, familyKey)))
    .orderBy(desc(memories.similarity));
  return rows.map((r) => ({
    id: r.id,
    content: r.content,
    scope: r.scope,
    similarity: similarityFor(r.content, r.similarity, q),
    createdAt: r.createdAt.toISOString(),
  })).sort((a, b) => b.similarity - a.similarity);
}

export async function createMemory(
  tripId: string,
  body: { content?: string; scope?: string; tags?: string[] },
  memberId: string,
) {
  if (!body.content || !["TRIP_ACTIVE", "FAMILY_EPISODE"].includes(String(body.scope))) {
    throw errors.validation("content wajib, scope harus TRIP_ACTIVE atau FAMILY_EPISODE.");
  }
  const tripRows = await db.select().from(trips).where(eq(trips.id, tripId)).limit(1);
  const trip = tripRows[0];
  if (!trip) throw errors.tripNotFound(tripId);
  const tags = Array.isArray(body.tags) ? body.tags.map(String) : [];
  const inserted = await db.insert(memories).values({
    id: uid("memory"),
    familyKey: trip.familyKey,
    tripId,
    memberId,
    scope: body.scope as "TRIP_ACTIVE",
    content: String(body.content),
    tags,
    similarity: 0.9,
  }).returning();
  const r = inserted[0] as typeof memories.$inferSelect;

  // Non-blocking LightRAG ingestion so saved memories enter the semantic knowledge graph.
  const docText = formatMemoryForLightRag({
    familyName: trip.familyName,
    familyKey: trip.familyKey,
    origin: trip.origin.name,
    destination: trip.destination.name,
    scope: r.scope,
    tags: r.tags,
    content: r.content,
  });
  void insertMemoryDoc({
    text: docText,
    fileSource: `memory:${r.familyKey}:${r.id}`,
  }).catch(() => undefined);

  return {
    memory: {
      id: r.id,
      familyKey: r.familyKey,
      tripId: r.tripId,
      memberId: r.memberId,
      scope: r.scope,
      content: r.content,
      tags: r.tags,
      similarity: r.similarity,
      createdAt: r.createdAt.toISOString(),
    },
  };
}

/**
 * Backfill existing Postgres memories for a trip's family into LightRAG.
 * Safe and never throws; returns `{ attempted, synced }`.
 */
export async function syncFamilyMemoriesToLightRag(
  tripId: string,
): Promise<{ attempted: number; synced: number }> {
  if (!process.env.LIGHTRAG_BASE_URL) return { attempted: 0, synced: 0 };
  const tripRows = await db.select().from(trips).where(eq(trips.id, tripId)).limit(1);
  const trip = tripRows[0];
  if (!trip) return { attempted: 0, synced: 0 };
  const rows = await db.select().from(memories)
    .where(or(eq(memories.tripId, tripId), eq(memories.familyKey, trip.familyKey)))
    .orderBy(desc(memories.createdAt))
    .limit(20);
  let synced = 0;
  for (const row of rows) {
    const res = await insertMemoryDoc({
      text: formatMemoryForLightRag({
        familyName: trip.familyName,
        familyKey: trip.familyKey,
        origin: trip.origin.name,
        destination: trip.destination.name,
        scope: row.scope,
        tags: row.tags ?? [],
        content: row.content,
      }),
      fileSource: `memory:${row.familyKey}:${row.id}`,
    });
    if (res?.trackId) synced += 1;
  }
  return { attempted: rows.length, synced };
}
