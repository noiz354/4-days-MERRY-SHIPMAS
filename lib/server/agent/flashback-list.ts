// Past-trip list for the Step-4 flashback card: the family's completed
// trips (jury seed guarantees >= 200 for the demo family), newest first.
// Kept separate from flashback.ts matching so the list is cheap and stable.
import { eq } from "drizzle-orm";
import { db } from "@/lib/server/db/client";
import { trips } from "@/lib/server/db/schema";
import { normName } from "@/lib/server/services/trips";
import { ensureJuryHistory, listPastTrips, type PastTripRow } from "@/lib/server/services/jury-history";

export type { PastTripRow };

/**
 * Resolve a family's past trips by display name (pre-trip, no session yet).
 * The jury family ("Keluarga Pratama" / demo-family) is topped up to 200
 * rows on first read so the count is guaranteed even before any demo click.
 */
export async function listPastTripsByFamilyName(familyName: string): Promise<PastTripRow[]> {
  const fnorm = normName(familyName);
  const all = await db
    .select({ id: trips.id, familyName: trips.familyName, familyKey: trips.familyKey })
    .from(trips);
  const fam = all.find((t) => normName(t.familyName) === fnorm);
  if (!fam) return [];
  if (fam.familyKey === "demo-family") {
    await ensureJuryHistory(fam.familyKey, fam.familyName).catch(() => 0);
  }
  return listPastTrips(fam.familyKey, 220);
}
