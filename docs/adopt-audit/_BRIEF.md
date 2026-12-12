# AUDIT BRIEF — Code-Only Audit `adopt/*` (Family Travel Co-Pilot)

Workspace root: `/home/norman2/11-12-26-AGENT-STACK-48`. Repos under `adopt/<repo>/`.
No repo here has `.codegraph/`, so `rg` + `read` are allowed and expected.

## Target architecture (only used to decide what is *relevant*)
Next.js App Router, Docker standalone; PostgreSQL + `pgvector`; `drizzle-orm`;
Vercel AI SDK; Arize Phoenix (OTel tracing); Telegram Bot.

## ABSOLUTE RULES
1. **Code is the only source of truth.** Never use `README*`, `*.md`, `docs/**`,
   `CHANGELOG*` as evidence of behaviour. You MAY read
   `docs/open-source-adoption-research.md` and `docs/adopt-cross-check.md` **only to
   get a list of claims to test**; every claim becomes VERIFIED / MISMATCH /
   TIDAK DITEMUKAN with code citations.
2. **Read whole files.** No conclusions from filename or a partial slice. Follow
   internal imports to the SDK/DB/browser boundary. For repos >20k LOC, define the
   integration surface explicitly, read 100% of it plus every `package.json`,
   `tsconfig*`, `next.config.*`, `drizzle.config.*`, `Dockerfile*`,
   `docker-compose*`, `*.sql`, and list every excluded directory with a reason.
   For `microsoft-fluentui-emoji` and `lobehub-fluent-emoji`, skip only bulk image/asset
   files; read all TS/TSX/scripts/config.
3. **Every technical claim needs `adopt/<repo>/<path>#L<start>-L<end>` + the exact
   symbol name/string from the file.** No citation → do not write the claim.
   If something is not in the code: write `TIDAK DITEMUKAN DI KODE`. Never fill
   gaps from general knowledge. Never guess versions — quote `package.json`.
4. Read-only: modify nothing inside `adopt/`. Write only your output file.
5. Write **incrementally**: create the file with the batch header, then append one
   repo at a time (`cat >> file`). Never hold 4 repos in one final write.

## Output file template (per repo, in this order)
```
## <repo-name>

**License:** <file> or `TIDAK ADA FILE LICENSE` (<SPDX if identifiable from the file's first lines>)

### 1. Fakta Stack Aktual
| item | nilai | bukti |
(quote exact versions from package.json / deno.json / pyproject; include `build`/`start`/`dev` scripts verbatim; note runtime e.g. node engines, Dockerfile base image)

### 2. File Kode yang Dibaca Utuh
| path | baris | catatan |
(`wc -l` numbers. Plus a short "Dikecualikan" list for big repos with reason.)

### 3. Arsitektur & Alur Eksekusi (Code-Verified)
Numbered flow: entry point → call-graph → side effects (DB/SDK/browser/network),
each step cited. Include a mermaid diagram when the flow has ≥3 nodes.

### 4. Blueprint Adopsi
- **Copy-Paste Ready** — path + exact symbol, why compatible (state the version deps it assumes)
- **Perlu Adaptasi** — the exact edit needed (v4→v7 AI SDK, Redis→PG advisory lock, etc.), cited
- **Jebakan / Hidden Dependency / Mismatch** — external services, hardcoded secrets/URLs,
  deprecated APIs, and each research-doc claim that failed, as `MISMATCH: <claim> → <reality> (path#L..)`

### 5. Environment Variables & External Requirements
| var | dibaca di | wajib? | catatan |
(only real `process.env.X` / `os.environ[...]` / `import.meta.env.X` hits, cited.
 End with external services/ports/hardware requirements.)
```

End each repo with a 3-line `VERDICT:` — `ADOPT AS-IS` / `ADOPT WITH ADAPTATION` /
`REFERENCE ONLY` / `DO NOT COPY (no license)`, one sentence why, and the single most
useful file to copy.

Also emit, per batch file, a final `## Batch <N> — Ringkasan` table:
`repo | verdict | license | hardest blocker | file paling berguna`.

## Accuracy checks before you finish
- `rg -n '#L[0-9]+-L[0-9]+' <yourfile> | wc -l` — every repo section needs ≥10 citations.
- Re-open 3 random cited ranges and confirm the quoted symbol is really there.
- `rg -ni 'sepertinya|mungkin|biasanya|presumably|should work' <yourfile>` must be empty.
