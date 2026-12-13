// SOURCE: written new — satu JOIN sessions⋈members⋈trips (DATABASE-SPEC); pola urutan dari adopt/vespaiach-tracklite tanpa LICENSE (bacaan pola saja).
import { eq } from "drizzle-orm";
import { db } from "@/lib/server/db/client";
import { trips, members, sessions } from "@/lib/server/db/schema";
import { errors } from "@/lib/server/errors";
import type { AgeGroup, PhaseT } from "@/lib/types";

export type AuthContext = {
  token: string;
  tripId: string;
  memberId: string;
  displayName: string;
  role: string;
  ageGroup: AgeGroup;
  phase: PhaseT;
};

export function extractToken(request: Request): string {
  const header = request.headers.get("authorization") ?? "";
  const bearer = header.startsWith("Bearer ") ? header.slice(7).trim() : "";
  if (bearer) return bearer;
  const url = new URL(request.url);
  return url.searchParams.get("token") ?? "";
}

/** One JOIN: sessions ⋈ members ⋈ trips WHERE token = $1 (B1-01 guardrail). */
export async function resolveAuth(request: Request): Promise<AuthContext | null> {
  const token = extractToken(request);
  if (!token) return null;
  const rows = await db
    .select({
      token: sessions.token,
      tripId: sessions.tripId,
      memberId: sessions.memberId,
      displayName: members.displayName,
      role: members.role,
      ageGroup: members.ageGroup,
      phase: trips.phase,
      expiresAt: sessions.expiresAt,
    })
    .from(sessions)
    .innerJoin(members, eq(members.id, sessions.memberId))
    .innerJoin(trips, eq(trips.id, sessions.tripId))
    .where(eq(sessions.token, token))
    .limit(1);
  const row = rows[0];
  if (!row) return null;
  if (row.expiresAt && row.expiresAt.getTime() < Date.now()) return null;
  return {
    token: row.token,
    tripId: row.tripId,
    memberId: row.memberId,
    displayName: row.displayName,
    role: row.role,
    ageGroup: row.ageGroup,
    phase: row.phase,
  };
}

export async function requireAuth(request: Request): Promise<AuthContext> {
  const token = extractToken(request);
  if (!token) throw errors.noToken();
  const auth = await resolveAuth(request);
  if (!auth) throw errors.invalidToken();
  return auth;
}

export async function optionalAuth(request: Request): Promise<AuthContext | null> {
  return resolveAuth(request);
}

export function assertOwnership(auth: AuthContext, tripId: string): void {
  if (auth.tripId !== tripId) throw errors.forbidden();
}

export function assertAdult(auth: AuthContext): void {
  if (auth.ageGroup !== "ADULT") throw errors.roleLocked();
}
