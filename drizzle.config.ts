// SOURCE: adapted as-is from adopt/devyanshyadav-librenote-ai/drizzle.config.ts (MIT)
// Changes: dotenv (not installed) replaced by lib/server/env loader; schema path updated.
import { defineConfig } from "drizzle-kit";
import { requireDatabaseUrl } from "@/lib/server/env";

export default defineConfig({
  schema: "./lib/server/db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: {
    url: requireDatabaseUrl(),
  },
  verbose: true,
});
