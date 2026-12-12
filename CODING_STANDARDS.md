# Coding standards

Review entry point. The sources below stay authoritative; this file points, never copies.

## Must hold

- **ADR-0004** (`docs/adr/0004-typescript-compile-and-bundle-guardrails.md`): thin route files, one component = one responsibility, `import type`, explicit return types on public `lib/*` and `use*.ts`, no barrels, heavy modules behind `dynamic(..., { ssr: false })`.
- **STACK-CONTRACT** (`docs/prompts/STACK-CONTRACT.md`): §3 tokens only, §4 Power Feature fallback, §5 every network call through `lib/api.ts`, §8 verification protocol.
- **Page briefs** (`docs/prompts/pages/`): layout, copy, states and acceptance criteria for the page under review.
- **ADR-0001–0003**: app structure, Power Features default-on, adoption boundary.
- **Client-only storage hydration** uses `lib/use-mounted.ts` + a mount-only child (see `components/setup/SetupStep3.tsx`); `react-hooks/set-state-in-effect` disables are not accepted because the brief scan allows zero `eslint-disable` hits.

## Enforced mechanically

Run `npm run check` (typecheck + lint + dependency-cruiser). It runs on pre-commit and in CI.

- ESLint `max-lines`: `app/**/page.tsx` ≤ 30, `components/**/*.tsx` ≤ 180 (blank lines and comments excluded).
- `npm run barrels:check`: no `index.ts`/`index.tsx` barrel files under `app`, `components`, `lib`; import the file.
- `npm run hygiene:check`: zero `any` types, `as unknown as`, `@ts-ignore`, `@ts-expect-error`, `eslint-disable`, `transition-all`, and zero `fetch(` outside `lib/api.ts`.
- `.dependency-cruiser.cjs`: `lib` never imports `components`/`app`; no direct `adopt/*` imports; `components` never imports `app`.
- `npm run build` is the final gate in CI.

## Review judgement calls

- Does the change fit the surrounding naming, file placement and error style?
- Is a new abstraction justified by the spec, or speculative?
- Do the brief's states (ideal/loading/error/offline/empty) all have a path?
- Is a manual-only claim marked `MANUAL-TEST-REQUIRED` instead of `PASS`?
- Does new `lib/*` domain logic come with a `node:test` case in `tests/`? A green suite that never exercises the new branch is not coverage.
