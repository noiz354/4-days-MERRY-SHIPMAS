// SOURCE: written new — agregasi debrief deterministik dari DB + LLM learnings + LightRAG episode ingestion.
import { eq } from "drizzle-orm";
import { db } from "@/lib/server/db/client";
import { items as itemsTable, members, memories, tripDebriefs, trips, tripStops } from "@/lib/server/db/schema";
import { ApiError } from "@/lib/server/errors";
import { hasGoogleKey, hasOpenRouterKey } from "@/lib/server/agent/model";
import { runAgent } from "@/lib/server/agent/run-agent";
import { recordFallbackTrace } from "@/lib/server/agent/telemetry";
import { insertMemoryDoc } from "@/lib/server/integrations/lightrag";
import { formatMemoryForLightRag } from "@/lib/server/services/memories";
import { uid } from "@/lib/server/services/trips";
import { z } from "zod";
import type { DebriefPayload } from "@/lib/types";

const learningsOut = z.object({ learnings: z.array(z.string()) }).passthrough();

const FALLBACK_LEARNINGS = [
  "Simpan susu di cooler, bukan kabin belakang.",
  "Jas hujan lebih sering dipakai kalau disimpan di kabin.",
  "Cek jok tengah sebelum check-out.",
];

export async function getOrCreateDebrief(tripId: string): Promise<DebriefPayload> {
  const stored = await db.select().from(tripDebriefs).where(eq(tripDebriefs.tripId, tripId)).limit(1);
  const row = stored[0];
  if (row) {
    return {
      distanceKm: row.distanceKm,
      durationMin: row.durationMin,
      stopsCount: row.stopsCount,
      readinessScore: row.readinessScore,
      savedItems: row.savedItems,
      learnings: row.learnings,
      route: row.route,
      phases: row.phases,
    };
  }
  const tripRows = await db.select().from(trips).where(eq(trips.id, tripId)).limit(1);
  const trip = tripRows[0];
  if (!trip) throw new ApiError(404, "TRIP_NOT_FOUND", `Trip ${tripId} tidak ditemukan.`);
  const itemRows = await db.select().from(itemsTable).where(eq(itemsTable.tripId, tripId));
  const stopRows = await db.select().from(tripStops).where(eq(tripStops.tripId, tripId));
  const packed = itemRows.filter((i) => i.status === "PACKED");
  const readiness = itemRows.length ? Math.round((packed.length / itemRows.length) * 100) : 0;
  const phases = trip.phaseHistory?.length ? trip.phaseHistory : [
    { phase: trip.phase, completedAt: trip.createdAt.toISOString() },
  ];
  const durationMin = Math.max(0, Math.round(
    (new Date(phases[phases.length - 1]?.completedAt ?? trip.createdAt).getTime() - trip.createdAt.getTime()) / 60000,
  ));
  let learnings: string[] = [...FALLBACK_LEARNINGS];
  if (hasGoogleKey() || hasOpenRouterKey()) {
    try {
      const result = await runAgent({
        functionId: "debrief",
        schema: learningsOut,
        system: "Tulis 3 pelajaran perjalanan keluarga singkat dan konkret dalam bahasa Indonesia berdasarkan barang yang dibawa, belum dikemas, dan pemberhentian.",
        prompt: JSON.stringify({
          route: `${trip.origin.name} -> ${trip.destination.name}`,
          vehicleType: trip.vehicleType,
          packed: packed.map((i) => i.name),
          pending: itemRows.filter((i) => i.status !== "PACKED").map((i) => i.name),
          stops: stopRows.map((s) => s.place.name),
        }),
      });
      const ls = (result.output.learnings ?? []).filter((s) => typeof s === "string" && s.trim());
      if (ls[0]) {
        learnings = ls.slice(0, 4);
      } else {
        recordFallbackTrace("debrief", "empty-learnings");
      }
    } catch {
      recordFallbackTrace("debrief", "fallback-on-error");
    }
  } else {
    recordFallbackTrace("debrief", "fallback-unconfigured");
  }

  const payload: DebriefPayload = {
    distanceKm: trip.distanceKm,
    durationMin,
    stopsCount: stopRows.length,
    readinessScore: readiness,
    savedItems: packed.map((i) => i.name).slice(0, 3),
    learnings,
    route: { origin: trip.origin, destination: trip.destination, stops: stopRows.map((s) => s.place) },
    phases: phases as DebriefPayload["phases"],
  };

  await db.insert(tripDebriefs).values({
    id: uid("debrief"),
    tripId,
    distanceKm: payload.distanceKm,
    durationMin: payload.durationMin,
    stopsCount: payload.stopsCount,
    readinessScore: payload.readinessScore,
    savedItems: payload.savedItems,
    learnings: payload.learnings,
    route: payload.route,
    phases: payload.phases,
  }).onConflictDoNothing({ target: tripDebriefs.tripId });

  // Persist debrief episode into Postgres memories + LightRAG for cross-trip Flashback recall.
  const episodeContent = `Debrief ${trip.origin.name} → ${trip.destination.name} (readiness ${readiness}%): ${learnings.join(" ")}`;
  const episodeTags = [trip.destination.name.toLowerCase(), trip.vehicleType.toLowerCase(), "debrief"];
  await db.insert(memories).values({
    id: `memory_debrief_${tripId}`,
    familyKey: trip.familyKey,
    tripId,
    scope: "FAMILY_EPISODE",
    content: episodeContent,
    tags: episodeTags,
    similarity: 0.86,
  }).onConflictDoNothing();

  void insertMemoryDoc({
    text: formatMemoryForLightRag({
      familyName: trip.familyName,
      familyKey: trip.familyKey,
      origin: trip.origin.name,
      destination: trip.destination.name,
      scope: "FAMILY_EPISODE",
      tags: episodeTags,
      content: episodeContent,
    }),
    fileSource: `debrief:${trip.familyKey}:${tripId}`,
  }).catch(() => undefined);

  return payload;
}

// referenced to keep members import parity (roster context for future planner)
void members;
