// SOURCE: written new — dedupe insert-first per B1-04 (mock :560-582 semantics, Postgres-persisted).
import { and, eq } from "drizzle-orm";
import { db } from "@/lib/server/db/client";
import { actionDedupes, items, members } from "@/lib/server/db/schema";
import { errors } from "@/lib/server/errors";
import { emit } from "@/lib/server/sse-hub";
import { uid, wireItem } from "@/lib/server/services/trips";
import type { Item } from "@/lib/types";

const ACTION_STATUS = { DONE: "PACKED", LATER: "PENDING" } as const;
const ZONES = ["CABIN", "TRUNK", "PERSONAL_BAG", "ROOM"] as const;
const POLICIES = ["MUST_OFFLOAD", "STAY_IN_VEHICLE", "CHECKOUT_ONLY"] as const;

export type NewItemBody = {
  name?: string; assignedTo?: string; category?: string; storageZone?: string;
  offloadPolicy?: string; isPerishable?: boolean; priority?: string; iconKey?: string;
  quantity?: number; locationNote?: string | null; isCoreMustHave?: boolean; fromPastTrip?: boolean;
};

export async function createItem(tripId: string, body: NewItemBody, by: { id: string; displayName: string }) {
  const missing = ["name", "assignedTo", "category", "storageZone", "offloadPolicy"].filter((k) => !body[k as keyof NewItemBody]);
  if (missing.length) throw errors.validation(`Field wajib hilang: ${missing.join(", ")}.`);
  if (!(ZONES as readonly string[]).includes(String(body.storageZone))) throw errors.validation("storageZone tidak dikenal.");
  if (!(POLICIES as readonly string[]).includes(String(body.offloadPolicy))) throw errors.validation("offloadPolicy tidak dikenal.");
  const row = {
    id: uid("item"), tripId, name: String(body.name), assignedTo: String(body.assignedTo),
    category: String(body.category), storageZone: body.storageZone as Item["storageZone"],
    offloadPolicy: body.offloadPolicy as Item["offloadPolicy"],
    isPerishable: Boolean(body.isPerishable), priority: (body.priority || "NORMAL") as "CRITICAL" | "HIGH" | "NORMAL",
    iconKey: body.iconKey || "box", quantity: Number(body.quantity) || 1,
    locationNote: body.locationNote ?? null,
    isCoreMustHave: Boolean(body.isCoreMustHave), fromPastTrip: Boolean(body.fromPastTrip),
    updatedAt: new Date(),
  };
  const inserted = await db.insert(items).values([row]).returning();
  const item = wireItem(inserted[0] as typeof items.$inferSelect);
  emit(tripId, "item.created", { tripId, item, by, at: item.updatedAt });
  return { item };
}

export async function updateItem(tripId: string, itemId: string, patch: Record<string, unknown>, by: { id: string; displayName: string }) {
  const existing = await db.select().from(items).where(and(eq(items.id, itemId), eq(items.tripId, tripId))).limit(1);
  if (!existing[0]) throw errors.itemNotFound();
  const set: Partial<typeof items.$inferInsert> = { updatedAt: new Date() };
  if (patch.name !== undefined) set.name = String(patch.name);
  if (patch.quantity !== undefined) {
    const q = Number(patch.quantity);
    if (!Number.isInteger(q) || q < 1 || q > 99) throw errors.validation("quantity harus bilangan bulat 1–99.");
    set.quantity = q;
  }
  if (patch.assignedTo !== undefined) {
    const roster = await db.select({ id: members.id }).from(members).where(eq(members.tripId, tripId));
    if (!roster.some((m) => m.id === patch.assignedTo)) throw errors.validation("assignedTo harus member di trip ini.");
    set.assignedTo = String(patch.assignedTo);
  }
  if (patch.storageZone !== undefined) {
    if (!(ZONES as readonly string[]).includes(String(patch.storageZone))) throw errors.validation("storageZone tidak dikenal.");
    set.storageZone = patch.storageZone as Item["storageZone"];
  }
  if (patch.offloadPolicy !== undefined) {
    if (!(POLICIES as readonly string[]).includes(String(patch.offloadPolicy))) throw errors.validation("offloadPolicy tidak dikenal.");
    set.offloadPolicy = patch.offloadPolicy as Item["offloadPolicy"];
  }
  if (patch.priority !== undefined) set.priority = String(patch.priority) as "CRITICAL" | "HIGH" | "NORMAL";
  const updated = await db.update(items).set(set).where(eq(items.id, itemId)).returning();
  const item = wireItem(updated[0] as typeof items.$inferSelect);
  emit(tripId, "item.updated", { tripId, item, action: "UPDATED", by, at: item.updatedAt });
  return { item };
}

export async function deleteItem(tripId: string, itemId: string) {
  const existing = await db.select({ id: items.id }).from(items).where(and(eq(items.id, itemId), eq(items.tripId, tripId))).limit(1);
  if (!existing[0]) throw errors.itemNotFound();
  await db.delete(items).where(eq(items.id, itemId));
  emit(tripId, "item.deleted", { tripId, itemId });
}

export async function applyAction(
  tripId: string,
  input: { itemId?: string; action?: string; clientActionId?: string },
  by: { id: string; displayName: string },
) {
  const { itemId, action, clientActionId } = input;
  if (!itemId || !action || !(action in ACTION_STATUS) || !clientActionId) {
    throw errors.validation("itemId, clientActionId, dan action (DONE|LATER) wajib diisi.");
  }
  const act = action as keyof typeof ACTION_STATUS;
  const result = await db.transaction(async (tx) => {
    const prior = await tx.select().from(actionDedupes)
      .where(and(eq(actionDedupes.tripId, tripId), eq(actionDedupes.clientActionId, clientActionId))).limit(1);
    const priorItem = prior[0]?.responseJson.item;
    if (priorItem) return { item: priorItem, deduped: true };
    const current = await tx.select().from(items).where(eq(items.id, String(itemId))).limit(1);
    const itemRow = current[0];
    if (!itemRow || itemRow.tripId !== tripId) throw errors.itemNotFound();
    const updated = await tx.update(items).set({
      status: ACTION_STATUS[act],
      remindCount: act === "LATER" ? itemRow.remindCount + 1 : itemRow.remindCount,
      updatedAt: new Date(),
    }).where(eq(items.id, itemRow.id)).returning();
    const item = wireItem(updated[0] as typeof items.$inferSelect);
    const inserted = await tx.insert(actionDedupes).values({
      tripId, clientActionId, itemId: String(itemId), action: act, responseJson: { item },
    }).onConflictDoNothing({ target: [actionDedupes.tripId, actionDedupes.clientActionId] }).returning({ tripId: actionDedupes.tripId });
    if (!inserted[0]) {
      const committed = await tx.select().from(actionDedupes)
        .where(and(eq(actionDedupes.tripId, tripId), eq(actionDedupes.clientActionId, clientActionId))).limit(1);
      const snap = committed[0]?.responseJson.item;
      if (snap) return { item: snap, deduped: true };
    }
    return { item, deduped: false };
  });
  if (!result.deduped) emit(tripId, "item.updated", { tripId, item: result.item, action: act, by, at: result.item.updatedAt });
  return result;
}
