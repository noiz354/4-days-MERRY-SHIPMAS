// SOURCE: written new — schedule-after-completion + jitter, lock UNIQUE(trip_id, alert_key) insert-first (pola adopt/AtomicBot-ai-atomic-agent & saya-ch-dsh-mobile Apache-2.0, tanpa copy baris).
import { and, eq, inArray } from "drizzle-orm";
import { db } from "@/lib/server/db/client";
import { escalationLogs, items as itemsTable, members, trips, tripStops } from "@/lib/server/db/schema";
import { emit } from "@/lib/server/sse-hub";
import { sendTelegram } from "@/lib/server/integrations/telegram";
import { sendAlertPush } from "@/lib/server/integrations/web-push";
import { uid } from "@/lib/server/services/trips";
import type { Alert } from "@/lib/types";

const TITLES: Record<number, string> = {
  3: "T-5m Check-Out: Barang Kritis Tertinggal",
  2: "T-15m Persiapan Check-Out",
  1: "Info Cuaca & Ritme Perjalanan",
};
const DEFAULT_MSG = "Charger HP milik Ayah masih di jok tengah.";

export function alertDefaults(level: number) {
  return { title: TITLES[level] ?? TITLES[1] as string, message: DEFAULT_MSG };
}

export async function dispatchEscalationAlert(input: {
  tripId: string; level: number; title?: string; message?: string;
  itemId?: string | null; alertKey?: string; triggeredBy: string;
}): Promise<Alert | null> {
  const level = input.level;
  const alertKey = input.alertKey || `manual_l${level}_${Date.now()}`;
  const defaults = alertDefaults(level);
  const title = input.title || defaults.title;
  const message = input.message || defaults.message;
  const id = uid("alert");
  const inserted = await db.insert(escalationLogs).values({
    id, tripId: input.tripId, alertKey, level,
    title, message, itemId: input.itemId ?? null, triggeredBy: input.triggeredBy,
  }).onConflictDoNothing({ target: [escalationLogs.tripId, escalationLogs.alertKey] }).returning({ id: escalationLogs.id });
  if (!inserted[0]) return null;

  const alert: Alert = {
    id, tripId: input.tripId, level: level as Alert["level"], title, message,
    itemId: input.itemId ?? undefined, createdAt: new Date().toISOString(),
  };
  emit(input.tripId, "alert.triggered", { tripId: input.tripId, alert, at: alert.createdAt });

  let enrichedMsg = message;
  let targetItemId = input.itemId ?? undefined;
  if (!targetItemId) {
    const pendingRows = await db.select().from(itemsTable)
      .where(and(eq(itemsTable.tripId, input.tripId), eq(itemsTable.status, "PENDING")))
      .limit(5);
    const chosen = pendingRows.find((r) => r.priority === "CRITICAL")
      ?? pendingRows.find((r) => r.priority === "HIGH")
      ?? pendingRows[0];
    if (chosen) targetItemId = chosen.id;
  }
  if (targetItemId) {
    const rows = await db.select().from(itemsTable).where(eq(itemsTable.id, targetItemId)).limit(1);
    const item = rows[0];
    if (item && input.itemId) {
      const owners = await db.select({ displayName: members.displayName }).from(members).where(eq(members.id, item.assignedTo)).limit(1);
      const owner = owners[0]?.displayName ?? "";
      enrichedMsg = `${item.name} milik ${owner}${item.locationNote ? ` masih di ${item.locationNote}` : ""}.`;
    }
  }
  const text = `[L${level}] ${title}\n${enrichedMsg}`;
  await Promise.allSettled([
    sendTelegram(text, undefined, targetItemId ? { itemId: targetItemId } : undefined),
    sendAlertPush({ title, body: enrichedMsg, tripId: input.tripId }),
  ]);
  return alert;
}

const ACTIVE_PHASES = ["PRE_DEPARTURE", "TRANSIT", "PRE_CHECKOUT", "FINAL_SWEEP"] as const;

export async function evaluateActiveTripsOnce(): Promise<number> {
  let dispatched = 0;
  await db.transaction(async (tx) => {
    await tx.execute(`SET LOCAL statement_timeout = '5000'`);
    await tx.execute(`SET LOCAL lock_timeout = '2000'`);
  });
  const active = await db.select().from(trips).where(inArray(trips.phase, [...ACTIVE_PHASES]));
  const now = Date.now();
  for (const trip of active) {
    const checkoutMs = trip.checkoutAt.getTime() - now;
    const rules: Array<{ key: string; level: number; withinMs: number }> = [
      { key: "checkout_t45", level: 1, withinMs: 45 * 60_000 },
      { key: "checkout_t15", level: 2, withinMs: 15 * 60_000 },
      { key: "checkout_t5", level: 3, withinMs: 5 * 60_000 },
    ];
    for (const r of rules) {
      if (checkoutMs > 0 && checkoutMs <= r.withinMs) {
        const a = await dispatchEscalationAlert({ tripId: trip.id, level: r.level, alertKey: r.key, triggeredBy: "monitor" });
        if (a) dispatched += 1;
      }
    }
    if (trip.phase === "PRE_DEPARTURE") {
      const depMs = trip.departureAt.getTime() - now;
      if (depMs > 0 && depMs <= 30 * 60_000) {
        const a = await dispatchEscalationAlert({ tripId: trip.id, level: 1, alertKey: "pre_dep_t30", triggeredBy: "monitor" });
        if (a) dispatched += 1;
      }
    }
    const activeStops = await db.select().from(tripStops)
      .where(and(eq(tripStops.tripId, trip.id), eq(tripStops.status, "ACTIVE")));
    for (const stop of activeStops) {
      if (!stop.startedAt) continue;
      const elapsed = now - stop.startedAt.getTime();
      const remain = stop.plannedDurationMin * 60_000 - elapsed;
      if (remain > 0 && remain <= 5 * 60_000) {
        const a = await dispatchEscalationAlert({
          tripId: trip.id, level: 2, alertKey: `stop_${stop.id}_t5`, triggeredBy: "monitor",
          title: `T-5m Berangkat Lagi: ${stop.place.name}`,
          message: `Siap berangkat dari ${stop.place.name} dalam 5 menit.`,
        });
        if (a) dispatched += 1;
      }
    }
  }
  return dispatched;
}

let monitorTimer: ReturnType<typeof setTimeout> | null = null;
let monitorRunning = false;

export function startMonitorLoop(): void {
  const g = globalThis as { __monitorStarted?: boolean };
  if (g.__monitorStarted) return;
  g.__monitorStarted = true;
  const intervalSec = Number(process.env.MONITOR_INTERVAL_SEC || 30);
  if (!Number.isFinite(intervalSec) || intervalSec <= 0) return;
  const tick = async () => {
    if (monitorRunning) { schedule(); return; }
    monitorRunning = true;
    try { await evaluateActiveTripsOnce(); } catch (err) { console.error("[monitor]", err); }
    monitorRunning = false;
    schedule();
  };
  const schedule = () => {
    const jitter = Math.floor(Math.random() * 6000) - 3000;
    monitorTimer = setTimeout(() => { void tick(); }, Math.max(1000, intervalSec * 1000 + jitter));
    monitorTimer.unref?.();
  };
  schedule();
}

void monitorTimer;
