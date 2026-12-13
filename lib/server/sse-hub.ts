// SOURCE: adapted as-is from adopt/buildsense-ai-sumi/src/ui-bus/event-bus.ts (MIT)
// Ring + live listeners only; durable/poll layers dropped per B1-03 spec.
export type SseEvent = { id: number; event: string; data: unknown };

const MAX_RING = 200;
const rings = new Map<string, SseEvent[]>();
const seqs = new Map<string, number>();
const subs = new Map<string, Set<(e: SseEvent) => void>>();

export function emit(tripId: string, event: string, data: unknown): SseEvent {
  const id = (seqs.get(tripId) ?? 0) + 1;
  seqs.set(tripId, id);
  const entry: SseEvent = { id, event, data };
  const ring = rings.get(tripId) ?? [];
  ring.push(entry);
  if (ring.length > MAX_RING) ring.splice(0, ring.length - MAX_RING);
  rings.set(tripId, ring);
  const set = subs.get(tripId);
  if (set) {
    for (const fn of set) {
      try { fn(entry); } catch { /* listener gone */ }
    }
  }
  return entry;
}

export function subscribe(tripId: string, fn: (e: SseEvent) => void): () => void {
  const set = subs.get(tripId) ?? new Set<(e: SseEvent) => void>();
  set.add(fn);
  subs.set(tripId, set);
  return () => {
    const cur = subs.get(tripId);
    if (!cur) return;
    cur.delete(fn);
    if (cur.size === 0) subs.delete(tripId);
  };
}

export function replayAfter(tripId: string, afterId: number): SseEvent[] {
  const ring = rings.get(tripId) ?? [];
  return ring.filter((e) => e.id > afterId);
}

export function frame(e: SseEvent): string {
  return `id: ${e.id}\nevent: ${e.event}\ndata: ${JSON.stringify(e.data)}\n\n`;
}
