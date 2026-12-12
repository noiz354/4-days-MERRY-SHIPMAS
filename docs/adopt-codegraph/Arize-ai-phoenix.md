# Arize-ai-phoenix

**Niche:** Server observability + evaluasi LLM yang bisa dijalankan sendiri (self-host, satu container). Phoenix menerima trace OpenTelemetry/OpenInference (gRPC & HTTP OTLP), menyimpannya sebagai span dalam project, menampilkannya di UI React, dan menjalankan evaluator/eksperimen (LLM-as-judge, RAG metrics) untuk mengukur kualitas. Target: tim AI yang ingin Phoenix sebagai "Grafana untuk LLM" tanpa SaaS. Ini aplikasi penuh, bukan library — library pendampingnya ada di paket `phoenix-client`/`phoenix-evals`.

**Stack:** Python 3 + FastAPI + Strawberry GraphQL (`src/phoenix/server/api`), SQLAlchemy/DB (`src/phoenix/db`), OTLP gRPC (`ENV_PHOENIX_GRPC_PORT`, `src/phoenix/config.py:55`); frontend React + Relay (file `__generated__/*.graphql.ts` di `js/app/src/pages/**`); paket `packages/phoenix-evals` (template prompt + evaluator); SDK TS `js/packages/phoenix-client`.

**Entry point:** `src/phoenix/server/app.py` (merakit router: `src/phoenix/server/api/routers/__init__.py` → `router` oauth2 `routers/oauth2.py:91`) → app FastAPI; konfigurasi runtime di `src/phoenix/config.py:3210` (`PORT`, `:55` gRPC).

**Modul inti (dari codegraph):**

| Simbol | Lokasi | Peran |
|---|---|---|
| `router` (v1 datasets) | `src/phoenix/server/api/routers/v1/datasets.py:91` | REST v1 untuk dataset/eksperimen |
| `Trace` (GraphQL type) | `src/phoenix/server/api/types/Trace.py:84` | Tipe trace; 28 pemanggil di resolver + router v1 |
| `queries.py` | `src/phoenix/server/api/queries.py` | Root GraphQL query |
| `AddSpansToDatasetInput` | `src/phoenix/server/api/input_types/AddSpansToDatasetInput.py:10` | Mutation: span → dataset (bahan evaluasi) |
| `Evaluations` | `src/phoenix/trace/span_evaluations.py:85` | Model evaluasi per span |
| `EvaluationLag` | `src/phoenix/server/online_eval/evaluation_activity.py:46` | Monitoring evaluator online (lag/aktivitas) |
| `Template` | `packages/phoenix-evals/src/phoenix/evals/llm/prompts.py:774` | Template prompt evaluator; 17 pemanggil |
| `getSpans` / `logSpans` | `js/packages/phoenix-client/src/spans/getSpans.ts:236` / `logSpans.ts:314` | SDK TS baca/tulis span |

**Alur kerja singkat:**
1. App pengguna mengirim span OTLP (gRPC `:55` atau HTTP) → diterima server Phoenix (`src/phoenix/server/app.py`).
2. Span dipetakan ke model `Trace`/span (`api/types/Trace.py:84`) dan disimpan lewat layer DB (`src/phoenix/db`).
3. UI React/Relay memanggil GraphQL (`api/queries.py`, `routers/v1/*`) untuk menampilkan trace/project.
4. Span terpilih dijadikan dataset (`AddSpansToDatasetInput.py:10`) → dijalankan sebagai eksperimen.
5. Evaluator (`packages/phoenix-evals/.../llm/prompts.py:774`, `span_evaluations.py:85`) memberi skor; `online_eval` memantau evaluasi berjalan (`evaluation_activity.py:46`).

**Yang menarik / gotcha:**
- Dua muka API sekaligus: **GraphQL internal** untuk UI dan **REST `/v1`** untuk klien/SDK — tiap resource punya router sendiri (`routers/v1/datasets.py:91`, `documents.py:22`, `annotations.py:43`).
- Frontend sangat bergantung pada kode Relay ter-generate (`__generated__/*.graphql.ts`), jadi perubahan schema GraphQL menyentuh banyak file generated — coupling tinggi.
- `src/phoenix/config.py` raksasa (ribuan baris, `PORT` di `:3210`) berisi semua env var; titik perubahan konfigurasi tunggal yang mudah konflik.
- Test unit relatif rapi per-router (`tests/unit/server/api/routers/v1/test_list_project_traces.py`, `test_sessions.py`), tapi jalur OTLP ingestion kurang terwakili di daftar test yang terlihat (belum terverifikasi menyeluruh).

**Relevansi untuk Family Travel Co-Pilot:** Adopsi sebagai backend trace/eval (self-host, OTLP standar) dan tiru pola "span → dataset → eksperimen" untuk menguji kualitas rekomendasi itinerary; jangan meniru frontend Relay-nya.
