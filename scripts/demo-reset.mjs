// Restore jury demo trip (482910) to pristine seed state between recording takes.
// Why: ensureDemoSeed() is insert-only (onConflictDoNothing), so packed items and
// test-created rows survive the in-app "Reset demo" button. This script is the
// blunt between-takes reset: delete non-seed rows, restore seed statuses/phase.
// Usage: DATABASE_URL=... node scripts/demo-reset.mjs   (falls back to .env.local)
import postgres from "postgres";
import { readFileSync } from "node:fs";

const TRIP_ID = "trip_demo_active_lembang";

function envLocalDbUrl() {
  try {
    for (const line of readFileSync(".env.local", "utf8").split("\n")) {
      if (line.startsWith("DATABASE_URL=")) return line.slice("DATABASE_URL=".length).trim();
    }
  } catch { /* fall through */ }
  return undefined;
}

// Seed truth from lib/server/db/seed.ts L50-57: only dokumen+mandi start PACKED;
// obat carries locationNote "Jok tengah"; trip phase ARRIVAL_OFFLOADING, plan on.
const SEED_PACKED = ["item_demo_dokumen", "item_demo_mandi"];

const url = process.env.DATABASE_URL || envLocalDbUrl();
if (!url) { console.error("DATABASE_URL not set (env or .env.local)"); process.exit(2); }
const sql = postgres(url, { max: 1 });

const trip = await sql`select id, phase from trips where id = ${TRIP_ID}`;
if (!trip.length) { console.error(`trip ${TRIP_ID} not found — hit GET /api/demo/trip once first`); process.exit(2); }

await sql.begin(async (tx) => {
  const delItems = await tx`delete from items where trip_id = ${TRIP_ID} and id not like 'item_demo_%'`;
  const updPending = await tx`
    update items set status = 'PENDING', location_note = null, updated_at = now()
    where trip_id = ${TRIP_ID} and id like 'item_demo_%' and id not in ${tx(SEED_PACKED)}`;
  const updPacked = await tx`
    update items set status = 'PACKED', updated_at = now()
    where trip_id = ${TRIP_ID} and id in ${tx(SEED_PACKED)}`;
  const updObat = await tx`
    update items set location_note = 'Jok tengah' where id = 'item_demo_obat'`;
  const delMem = await tx`delete from memories where trip_id = ${TRIP_ID} and id not like 'memory_demo_%'`;
  const updTrip = await tx`
    update trips set phase = 'ARRIVAL_OFFLOADING', plan_generated = true,
           telegram_connected = false, miband_enabled = false, phase_history = '[]'::jsonb
    where id = ${TRIP_ID}`;
  console.log(JSON.stringify({
    deletedItems: delItems.count, pendingItems: updPending.count, packedItems: updPacked.count,
    obatNote: updObat.count, deletedMemories: delMem.count, tripUpdated: updTrip.count,
    fromPhase: trip[0].phase,
  }));
});

const rows = await sql`
  select id, status, location_note from items where trip_id = ${TRIP_ID} order by id`;
console.log(rows.map((r) => `${r.id} ${r.status}${r.location_note ? ` "${r.location_note}"` : ""}`).join("\n"));
await sql.end();
