// SOURCE: adapted as-is from adopt/devyanshyadav-librenote-ai/src/db/index.ts:1-25 (MIT)
// Changes: prepare:false dropped, pool max from env, queue/idle timeouts added.
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { env, requireDatabaseUrl } from "@/lib/server/env";
import * as schema from "@/lib/server/db/schema";

const globalForDb = globalThis as { conn?: postgres.Sql };

export const conn =
  globalForDb.conn ??
  postgres(requireDatabaseUrl(), {
    max: env.DATABASE_POOL_MAX,
    queue_timeout: 10,
    idle_timeout: 30,
  });

if (process.env.NODE_ENV !== "production") {
  globalForDb.conn = conn;
}

export const db = drizzle(conn, { schema });
