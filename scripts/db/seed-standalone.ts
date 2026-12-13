// SOURCE: written new — thin CLI wrapper around ensureDemoSeed() for Docker
// entrypoints. Lives outside lib/ so app typecheck ignores the .ts-extension
// import tsx needs; tsx resolves @/ via tsconfig paths at runtime.
// Idempotent: insert ... onConflictDoNothing throughout.
import { ensureDemoSeed } from "../../lib/server/db/seed.ts";

ensureDemoSeed()
  .then(() => {
    console.log("[seed-standalone] demo seed ensured (idempotent)");
    process.exit(0);
  })
  .catch((err) => {
    console.error("[seed-standalone] seed failed", err);
    process.exit(1);
  });
