// SOURCE: written new — thin client for the vapid.party relay (https://vapid.party/openapi.yaml).
// Relay mode replaces the direct `web-push` path: vapid.party holds the VAPID
// private key, so the browser subscribes with its public key and this server
// enrolls + sends over HTTPS with the app secret (never sent to the browser).
import { serverFetch } from "@/lib/server/http";

const BASE = "https://vapid.party";

export function relayConfigured(): boolean {
  return Boolean(process.env.VAPID_PARTY_APP_ID && process.env.VAPID_PARTY_APP_SECRET);
}

async function relayPost<T>(path: string, body: unknown, bearer?: string): Promise<T> {
  const secret = process.env.VAPID_PARTY_APP_SECRET as string;
  const headers: Record<string, string> = { "Content-Type": "application/json", "X-API-Key": secret };
  if (bearer) headers.Authorization = `Bearer ${bearer}`;
  const res = await serverFetch(`${BASE}${path}`, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
    timeoutMs: 10000,
  });
  if (!res.ok) throw new Error(`vapid.party ${path} -> ${res.status}`);
  const json = (await res.json()) as { data?: T };
  if (!json.data) throw new Error(`vapid.party ${path} missing data`);
  return json.data;
}

export type PushSubPayload = {
  endpoint: string;
  keys: { p256dh: string; auth: string };
  expirationTime?: number | null;
};

/** Mint a 5-minute enrollment ticket bound to this exact subscription. */
export async function mintEnrollmentTicket(sub: PushSubPayload): Promise<string> {
  const appId = process.env.VAPID_PARTY_APP_ID as string;
  const data = await relayPost<{ token: string }>(`/api/apps/${appId}/enrollment-ticket`, sub);
  return data.token;
}

/** Enroll/refresh a subscription on the relay; returns its management token (stored locally). */
export async function enrollSubscription(sub: PushSubPayload, ticket: string): Promise<string> {
  const appId = process.env.VAPID_PARTY_APP_ID as string;
  const data = await relayPost<{ management?: { token: string } }>(
    `/api/apps/${appId}/subscriptions`,
    sub,
    ticket,
  );
  return data.management?.token ?? "";
}

export type RelaySendOutcome = { queued: number; total: number; jobs: { subscriptionId: string }[] };

/** Queue a push to one enrolled endpoint (userId = our local subscription row id). */
export async function relaySend(input: {
  title: string;
  body: string;
  userId: string;
  url?: string;
  tag?: string;
}): Promise<RelaySendOutcome> {
  return relayPost<RelaySendOutcome>("/api/send", {
    payload: { title: input.title, body: input.body, ...(input.url ? { url: input.url } : {}), ...(input.tag ? { tag: input.tag } : {}) },
    userId: input.userId,
  });
}
