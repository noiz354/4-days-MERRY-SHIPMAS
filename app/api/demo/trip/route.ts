// SOURCE: written new — route mengikuti kontrak DATABASE-SPEC & docs/prompts/backend/; tanpa impor runtime adopt/*.
// @deprecated Shared global demo trip. Use POST /api/demo/start for an
// isolated per-visitor session; kept working during client migration.
import { apiRoute, json } from "@/lib/server/api-route";
import { DEMO_AYAH_ID, DEMO_TRIP_ID, ensureDemoSeed } from "@/lib/server/db/seed";
import { db } from "@/lib/server/db/client";
import { members } from "@/lib/server/db/schema";
import { eq } from "drizzle-orm";

export const GET = apiRoute({
  auth: "none",
  handler: async () => {
    await ensureDemoSeed();
    const rows = await db.select().from(members).where(eq(members.id, DEMO_AYAH_ID)).limit(1);
    const member = rows[0];
    return json({
      tripId: DEMO_TRIP_ID,
      token: "demo-ayah-token",
      member: {
        id: member?.id ?? DEMO_AYAH_ID,
        tripId: DEMO_TRIP_ID,
        displayName: member?.displayName ?? "Ayah",
        role: member?.role ?? "ayah",
        ageGroup: member?.ageGroup ?? "ADULT",
        roleTag: member?.roleTag ?? "DRIVER",
      },
    });
  },
});
