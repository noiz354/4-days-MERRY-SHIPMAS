// Runtime migrator for the standalone image: drizzle-kit/tsx are NOT in
// .next/standalone, but drizzle-orm + postgres are runtime deps. Usage:
// DATABASE_URL=... node scripts/db-migrate.mjs (from /app, drizzle/ copied in).
import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";

const url = process.env.DATABASE_URL;
if (!url) {
  console.log("[db-migrate] DATABASE_URL unset — skipping migrations");
  process.exit(0);
}

const sql = postgres(url, { max: 1, connect_timeout: 3 });
const deadline = Date.now() + 30_000;
for (;;) {
  try {
    await sql`select 1`;
    break;
  } catch (err) {
    if (Date.now() > deadline) {
      console.error("[db-migrate] postgres unreachable after 30s:", err.message);
      await sql.end();
      process.exit(1);
    }
    await new Promise((r) => setTimeout(r, 1000));
  }
}

try {
  await migrate(drizzle(sql), { migrationsFolder: "./drizzle" });
  console.log("[db-migrate] migrations applied");
} catch (err) {
  console.error("[db-migrate] migration failed:", err.message);
  await sql.end();
  process.exit(1);
}
await sql.end();
