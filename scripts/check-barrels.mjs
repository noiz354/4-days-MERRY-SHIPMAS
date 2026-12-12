import { readdirSync, statSync } from "node:fs";
import { join } from "node:path";

/** ADR-0004: barrel files are banned; import the module directly. */
const ROOTS = ["app", "components", "lib"];
const BARREL = /^index\.(ts|tsx|js|mjs|cjs)$/;

const barrels = [];
const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path);
    else if (BARREL.test(name)) barrels.push(path);
  }
};

for (const root of ROOTS) {
  try {
    walk(root);
  } catch {
    // Root does not exist yet; nothing to check.
  }
}

if (barrels.length > 0) {
  console.error(`Barrel files are banned (ADR-0004):\n${barrels.join("\n")}`);
  process.exit(1);
}
