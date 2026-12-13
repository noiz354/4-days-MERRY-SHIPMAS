// Server env. Next loads .env.local at runtime; tsx/drizzle scripts parse it here.
import { existsSync, readFileSync } from "node:fs";

function loadEnvFile(): void {
  if (process.env.DATABASE_URL) return;
  const file = existsSync(".env.local") ? ".env.local" : ".env";
  if (!existsSync(file)) return;
  for (const line of readFileSync(file, "utf8").split("\n")) {
    const match = /^([A-Z0-9_]+)=(.*)$/.exec(line.trim());
    const key = match?.[1];
    const value = match?.[2];
    if (!key || value === undefined || process.env[key]) continue;
    process.env[key] = value.replace(/^"|"$/g, "");
  }
}

loadEnvFile();

export const env = {
  get DATABASE_URL(): string {
    return process.env.DATABASE_URL ?? "";
  },
  get DATABASE_POOL_MAX(): number {
    return Number(process.env.DATABASE_POOL_MAX ?? 10);
  },
};

export function requireDatabaseUrl(): string {
  const url = env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not defined");
  return url;
}
