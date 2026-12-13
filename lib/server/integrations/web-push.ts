// SOURCE: adapted as-is from adopt/maca134-asku/api/push.ts:12-27 (MIT)
// + classification PORT-ALGO adopt/saya-ch-dsh-mobile/src/mobile-push/sender.ts:121-131 (Apache-2.0)
// Changes: TTL 86400 -> 600 (data kept for relay path), concurrency 5.
// Relay path (default when VAPID_PARTY_* set): vapid.party enrolls + sends.
// Direct path (fallback when only NEXT_PUBLIC_VAPID_PUBLIC_KEY+VAPID_PRIVATE_KEY set).
import { eq } from "drizzle-orm";
import webpush from "web-push";
import { db } from "@/lib/server/db/client";
import { pushSubscriptions } from "@/lib/server/db/schema";
import { relayConfigured, relaySend } from "@/lib/server/integrations/vapid-party";

export type PushClass = "accepted" | "gone" | "suspended" | "retry" | "permanent";

export function classifyPushStatus(statusCode: number, retryAfterMs?: number, ttlSeconds = 600): PushClass {
  if (statusCode >= 200 && statusCode < 300) return "accepted";
  if (statusCode === 404 || statusCode === 410) return "gone";
  if (statusCode === 401 || statusCode === 403) return "suspended";
  if (statusCode === 429) {
    if (retryAfterMs !== undefined && retryAfterMs > ttlSeconds * 1000) return "permanent";
    return "retry";
  }
  if (statusCode >= 500 && statusCode < 600) return "retry";
  return "permanent";
}

function directConfigured(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY);
}

export type PushSendOutcome = { id: string; status: number; kind: PushClass };

export async function sendAlertPush(input: { title: string; body: string; tripId: string }): Promise<PushSendOutcome[]> {
  if (!relayConfigured() && !directConfigured()) return [];
  const rows = await db.select({
    id: pushSubscriptions.id, endpoint: pushSubscriptions.endpoint, keys: pushSubscriptions.keys,
  }).from(pushSubscriptions).where(eq(pushSubscriptions.tripId, input.tripId));
  const active = rows.filter((r) => r.endpoint);
  if (!active[0]) return [];
  const payload = JSON.stringify({ title: input.title, body: input.body, tripId: input.tripId });
  const outcomes: PushSendOutcome[] = [];
  const chunkSize = 5;
  for (let i = 0; i < active.length; i += chunkSize) {
    const chunk = active.slice(i, i + chunkSize);
    const settled = await Promise.allSettled(chunk.map(async (sub) => {
      try {
        if (relayConfigured()) {
          // 202 queued / 200 zero-recipients — relay acceptance, display unobserved.
          const sent = await relaySend({ title: input.title, body: input.body, userId: sub.id, tag: input.tripId });
          return { id: sub.id, status: sent.queued > 0 ? 202 : 200, kind: "accepted" as const };
        }
        const sent = await webpush.sendNotification(
          { endpoint: sub.endpoint, keys: { p256dh: sub.keys.p256dh ?? "", auth: sub.keys.auth ?? "" } },
          payload,
          {
            vapidDetails: {
              subject: process.env.VAPID_SUBJECT || "mailto:admin@example.com",
              publicKey: process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY as string,
              privateKey: process.env.VAPID_PRIVATE_KEY as string,
            },
            TTL: 600,
            urgency: "high",
          },
        );
        return { id: sub.id, status: sent.statusCode, kind: "accepted" as const };
      } catch (err) {
        const status = err instanceof webpush.WebPushError ? err.statusCode : 0;
        return { id: sub.id, status, kind: classifyPushStatus(status) };
      }
    }));
    for (const [j, s] of settled.entries()) {
      const sub = chunk[j];
      if (!sub) continue;
      const outcome: PushSendOutcome = s.status === "fulfilled"
        ? s.value
        : { id: sub.id, status: 0, kind: "permanent" };
      outcomes.push(outcome);
      if (outcome.kind === "gone") {
        await db.delete(pushSubscriptions).where(eq(pushSubscriptions.id, outcome.id));
      } else if (outcome.kind === "suspended") {
        await db.update(pushSubscriptions).set({ status: "SUSPENDED", lastErrorCode: outcome.status })
          .where(eq(pushSubscriptions.id, outcome.id));
      } else if (outcome.kind === "accepted") {
        await db.update(pushSubscriptions).set({ status: "ACTIVE", lastErrorCode: null, lastSuccessAt: new Date() })
          .where(eq(pushSubscriptions.id, outcome.id));
      }
    }
  }
  return outcomes;
}
