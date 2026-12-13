// SOURCE: written new — stops CRUD + emit SSE mengikuti kontrak B1-05 (mock/server.mjs semantics, Postgres-persisted).
import { and, eq } from "drizzle-orm";
import { db } from "@/lib/server/db/client";
import { tripStops } from "@/lib/server/db/schema";
import { errors } from "@/lib/server/errors";
import { emit } from "@/lib/server/sse-hub";
import { makePlace, uid, wireStop } from "@/lib/server/services/trips";

export type NewStopBody = { name?: string; lat?: number; lng?: number; stopType?: string; plannedDurationMin?: number; status?: string };

export async function createStop(tripId: string, body: NewStopBody, by: { id: string; displayName: string }) {
  const name = String(body.name || "").trim();
  if (!name) throw errors.validation("name wajib diisi.");
  const place = makePlace({ name, lat: body.lat, lng: body.lng });
  const status: "PLANNED" | "ACTIVE" | "COMPLETED" = (["PLANNED", "ACTIVE", "COMPLETED"] as readonly string[]).includes(String(body.status)) ? (body.status as "PLANNED" | "ACTIVE" | "COMPLETED") : "PLANNED";
  const now = new Date();
  const inserted = await db.insert(tripStops).values({
    id: uid("stop"), tripId, place,
    stopType: (["REST_AREA", "FUEL", "FOOD", "OTHER"] as readonly string[]).includes(String(body.stopType)) ? body.stopType as "REST_AREA" : "REST_AREA",
    plannedDurationMin: Number(body.plannedDurationMin) || 20,
    startedAt: status === "ACTIVE" ? now : null,
    completedAt: status === "COMPLETED" ? now : null,
    status,
  }).returning();
  const stop = wireStop(inserted[0] as typeof tripStops.$inferSelect);
  emit(tripId, "stop.created", { tripId, stop, by, at: now.toISOString() });
  return { stop };
}

export async function updateStop(tripId: string, stopId: string, patch: { status?: string; plannedDurationMin?: number }, by: { id: string; displayName: string }) {
  const existing = await db.select().from(tripStops).where(and(eq(tripStops.id, stopId), eq(tripStops.tripId, tripId))).limit(1);
  const row = existing[0];
  if (!row) throw errors.stopNotFound();
  const set: Partial<typeof tripStops.$inferInsert> = {};
  const now = new Date();
  if (patch.status && (["PLANNED", "ACTIVE", "COMPLETED"] as readonly string[]).includes(patch.status)) {
    set.status = patch.status as "PLANNED";
    if (patch.status === "ACTIVE" && !row.startedAt) set.startedAt = now;
    if (patch.status === "COMPLETED") set.completedAt = now;
  }
  if (patch.plannedDurationMin) set.plannedDurationMin = Number(patch.plannedDurationMin);
  const updated = await db.update(tripStops).set(set).where(eq(tripStops.id, stopId)).returning();
  const stop = wireStop(updated[0] as typeof tripStops.$inferSelect);
  emit(tripId, "stop.updated", { tripId, stop, by, at: now.toISOString() });
  return { stop };
}
