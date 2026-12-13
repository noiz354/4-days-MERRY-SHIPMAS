import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

/**
 * Mechanical half of STACK-CONTRACT §8.0 item 5. Wire into `npm run check`
 * so the scan is a gate instead of a line in the brief.
 */
const ROOTS = ["app", "components", "lib"];
const PATTERNS = [
  { label: "eslint-disable", test: /eslint-disable/ },
  { label: "@ts-ignore", test: /@ts-ignore/ },
  { label: "@ts-expect-error", test: /@ts-expect-error/ },
  { label: "as unknown as", test: /as unknown as/ },
  { label: "transition-all", test: /transition-all/ },
  { label: "any type", test: /(?::|as|<|,)\s*any\b/ },
];

function filesUnder(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) return filesUnder(path);
    return /\.(ts|tsx)$/.test(entry.name) ? [path] : [];
  });
}

const violations = [];
for (const root of ROOTS) {
  for (const file of filesUnder(root)) {
    const lines = readFileSync(file, "utf8").split("\n");
    lines.forEach((line, index) => {
      for (const pattern of PATTERNS) {
        if (pattern.test.test(line)) {
          violations.push(`${file}:${index + 1} ${pattern.label}`);
        }
      }
      if (file !== "lib/api.ts" && file !== "lib/server/http.ts" && line.includes("fetch(")) {
        violations.push(`${file}:${index + 1} fetch( outside lib/api.ts/lib/server/http.ts`);
      }
    });
  }
}

if (violations.length > 0) {
  console.error(`Forbidden-pattern scan failed (${violations.length}):`);
  for (const violation of violations) console.error(`  ${violation}`);
  process.exit(1);
}

console.log("Forbidden-pattern scan clean.");
