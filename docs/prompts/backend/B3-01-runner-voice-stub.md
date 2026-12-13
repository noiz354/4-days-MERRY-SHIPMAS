# B3-01 — Runner Agent + Stub `POST /api/voice` (teks)

Bergantung pada: **B2-01** (`model.ts`, `instrumentation.ts`), **B1** (`errors.ts`). Fase: B3.

## Mengapa task ini

Runner sendiri tidak terlihat di layar, jadi ia **tidak berdiri sendiri**: task ini mencakup stub
route teks `POST /api/voice` yang membuktikan runner lewat DevTools `fetch`. B3-03 kemudian hanya
menambah jalur audio. Semua modul AI lain menjadi pekerjaan prompt+schema saja di atas runner ini.

## Berkas

Buat: `lib/server/agent/run-agent.ts` (~85 baris) dan `app/api/voice/route.ts` (stub teks untuk slice ini).

Runner (COPY-ADAPT dari `adopt/devyanshyadav-librenote-ai/src/lib/ai/generate-structured-output.ts:54-79`,
MIT — tapi **buang** `extractJsonMiddleware`/`json-repair`/`retryAsync`-nya):
`generateText({ model: getTextModel(), output: Output.object({schema}),
stopWhen: stepCountIs(5), maxRetries: 2, telemetry:{functionId}, tools?, messages|prompt })`
mengembalikan `{ output, actions, usage }` dengan `actions` diturunkan dari `result.toolResults`.

**Budget latensi wajib di runner (bukan per pemanggil)** — `maxRetries: 2` tanpa `timeout` ditumpuk
di atas switching internal `ai-fallback` menghasilkan worst-case multiplikatif (3 percobaan SDK ×
2 model × T detik provider) dan satu turn PTT bisa lewat 60–120 dtk:
- Saat `ai-fallback` aktif: **`maxRetries: 0`** (biarkan ai-fallback yang failover; retry SDK hanya
  membayar ulang seluruh siklus). Tanpa fallback: maks `maxRetries: 1`.
- `timeout` terstruktur per `functionId` — `totalMs` membatasi seluruh turn termasuk tool:

  | functionId | timeout | maxOutputTokens | temperature |
  |---|---|---|---|
  | `voice-setup` | `{ totalMs: 12000, stepMs: 12000 }` | 800 | 0 |
  | `voice-trip` | `{ totalMs: 20000, stepMs: 8000, toolMs: 4000 }` (+ per-tool `ask_memory` 3500) | 500/step | 0.3 |
  | `vision` | `{ totalMs: 20000, stepMs: 20000 }` | 800 | 0 |
  | `planner` | `{ totalMs: 30000, stepMs: 15000 }` | 2000 | 0 |
  | `flashback`/`debrief` | `{ totalMs: 15000, stepMs: 15000 }` | 1000 (brain-dump 600) | 0 |

- `createFallback({ ..., modelResetInterval: 45_000, onError })` — default 3 mnt membuat primary yang
  hang memajak `stepMs` di setiap call selama 3 mnt; 45 dtk membatasi pajak itu. Log switch di `onError`
  (modelId + status) = observabilitas failover-mu.
- `parallelToolCalls: true` khusus voice-trip (inti janji produk); jangan set `toolCallConcurrency: 1`
  (akan men-serialkan LightRAG di belakang tulis DB).
- **`recordInputs: false` untuk call vision/audio** (base64 50–400 KB tidak perlu masuk atribut span
  OTLP); `recordOutputs: true` selalu. Log satu baris per selesai: `functionId, durationMs, steps,
  inputTokens, outputTokens, finishReason, toolNames, fallbackSwitches`.
- **Retry structured-output hanya bila belum ada tool tereksekusi**: `NoObjectGeneratedError` tidak memicu
  failover ai-fallback; retry naif mengulang side-effect (item/SSE dobel). Tanpa tool results → retry 1×
  atau salvage `error.text` via zod `safeParse`; dengan tool results → 502 cepat. (Temp 0 + model sama =
  kegagalan deterministik yang sama — retry hanya membeli varians bila temp > 0 atau model berbeda.)

Signature minimal:

```ts
export type AgentRun<O> = {
  functionId: string;                 // "voice-setup" | "voice-trip" | "planner" | "flashback" | "vision" | "debrief"
  schema: z.ZodType<O>;
  system: string; prompt: string;     // atau messages berfoto untuk vision
  tools?: ToolSet; maxSteps?: number; // default 5 → stepCountIs
};
export function runAgent<O>(run: AgentRun<O>): Promise<{ output: O; actions: unknown[]; usage: LanguageModelUsage }>;
```

## Aturan kontrak

- **Tanpa `streamText`**: semua kontrak AI di `docs/MOCK-API.md` adalah JSON non-stream.
  Pakai `generateText` + `Output.object`; `experimental_telemetry` **dilarang** (pakai `telemetry`).
- `output == null` / `NoObjectGeneratedError` → `AppError` `502 AI_BAD_OUTPUT`
  (`ai-fallback` tidak bisa failover setelah model menjawab — jangan biarkan jadi 500 mentah).
- HITL/threshold selalu kode kita, bukan prompt LLM.

## Bukti frontend (WAJIB)

Chrome DevTools MCP di `/setup`: `fetch('/api/voice', {method:'POST', headers:{'Content-Type':'application/json'},
body: JSON.stringify({text:'Keluarga Pratama, saya Ayah, ke Lembang bersama Ibu dan anak 6 tahun naik MPV', lang:'id'})})`
→ Network `200`, respons cocok bentuk `VoiceSetupResult`; Console tanpa `ApiError`.
Phoenix: satu pohon trace `invoke_agent` bernama `functionId`.

## Risiko

- `Output.object` + tools bersamaan bergantung model; structured output OpenRouter tidak dijamin
  untuk semua model — probe nyata wajib ada di slice ini, jangan diasumsikan.
- `stepCountIs(5)` tanpa tools tidak berbahaya, tetapi jangan dipakai sebagai pengganti error handling nyata.
