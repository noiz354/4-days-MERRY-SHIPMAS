# TypeScript Compile Speed, Strictness, and Bundle Guardrails

We keep `typescript@5.9.3` (`npm run typecheck` and `next build`) as the official type-check gate while adding `@typescript/native-preview` (`tsgo`, `npm run typecheck:fast`) for ~10× faster local agent iteration. `tsconfig.json` enables `strict`, `noUncheckedIndexedAccess`, `noImplicitOverride`, `verbatimModuleSyntax`, `isolatedModules`, `skipLibCheck`, and `incremental` caching without `exactOptionalPropertyTypes` so copied `adopt/*` components do not trigger excessive internal type churn. We keep ESLint 9 (`eslint-config-next`), add `dependency-cruiser` (`npm run deps:check`) to ban circular dependencies and cross-layer imports (`lib/` must not import `components/` or `app/`), defer Husky pre-commit hooks until after Tasks 1–2 stabilize, and enforce `experimental.optimizePackageImports`, no giant barrel files, explicit return types on `lib/*` and `use*.ts`, and `dynamic(..., { ssr: false })` + `serverExternalPackages` for heavy dependencies.

## Considered Options

- **Move fully to TypeScript 7 (`tsgo`)**: Fastest everywhere, but risks subtle diagnostic drift from `next build` (which runs on TS 5.9).
- **Enable `exactOptionalPropertyTypes` and migrate ESLint to Biome**: Maximum strictness and single-tool linting, but adds avoidable migration and `adopt/*` adaptation friction inside the 48-hour hackathon window.
- **No static dependency guard (`dependency-cruiser`)**: Faster initial setup, but circular imports and cross-layer leakage quickly degrade both `tsc` speed and maintainability across 17 **Screen**s.

## Consequences

- Agents should run `npm run typecheck:fast` (`tsgo --noEmit`) during rapid edit loops, then run `npm run typecheck` (`tsc --noEmit`) + `npm run deps:check` + `npm run lint` + `npm run build` before declaring a brief complete.
- `next dev` uses Turbopack while `next build` stays compatible with `@serwist/next@9.6.0` Webpack integration.
- With 68 installed packages in `package.json`, heavy browser/server modules (`three`, `@react-three/*`, `onnxruntime-web`, `@huggingface/transformers`, `leaflet`, `maplibre-gl`, `postgres`, `web-push`) must never enter the main synchronous client bundle.
