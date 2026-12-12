import { defineConfig } from "eslint/config";
import nextCoreWebVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";

export default defineConfig([
  ...nextCoreWebVitals,
  ...nextTypescript,
  {
    ignores: [
      ".next/**",
      "node_modules/**",
      "adopt/**",
      "public/sw.js",
      "public/sw.js.map",
      "next-env.d.ts",
    ],
  },
  {
    // ADR-0004: routes stay thin; one component = one responsibility.
    files: ["app/**/page.tsx"],
    rules: {
      "max-lines": ["error", { max: 30, skipBlankLines: true, skipComments: true }],
    },
  },
  {
    files: ["components/**/*.tsx"],
    rules: { "max-lines": ["error", { max: 180 }] },
  },
  {
    // ADR-0004: no barrel files; import the module directly.
    // The barrel rule lives in `npm run barrels:check` (ESLint's path patterns match subpaths).
  },
]);
