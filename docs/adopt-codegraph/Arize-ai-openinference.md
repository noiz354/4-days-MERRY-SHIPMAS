# Arize-ai-openinference

**Niche:** Standar terbuka untuk *tracing* aplikasi LLM: satu set **semantic conventions** (nama atribut span seperti `llm.model_name`, `retrieval.documents`) plus instrumentasi siap pakai untuk puluhan framework (OpenAI, Anthropic, LangChain, VertexAI, Bedrock, Groq, BeeAI, LangChain4j, dll) di Python, JS, dan Java. Masalahnya: tiap vendor tracing punya format sendiri sehingga observability tidak portabel — OpenInference memaksa semua span berbentuk sama (kind `LLM`, `RETRIEVER`, `TOOL`, `CHAIN`, `AGENT`) di atas OpenTelemetry. Ini monorepo library, bukan app.

**Stack:** Python (paket `openinference-instrumentation-*` di `python/`), TypeScript (`js/packages/openinference-*`), Java/Maven (`java/`). Fondasi: OpenTelemetry SDK (span processor, exporter OTLP) + pytest/jest sebagai test.

**Entry point:** `python/openinference-instrumentation/src/openinference/instrumentation/_tracer_providers.py:15` (`TracerProvider`, 182 pemanggil) → kelas dasar provider tiap instrumentor; `python/openinference-instrumentation-langchain/src/openinference/instrumentation/langchain/_tracer.py:136` (`OpenInferenceTracer`) → contoh adapter framework.

**Modul inti (dari codegraph):**

| Simbol | Lokasi | Peran |
|---|---|---|
| `TracerProvider` | `python/openinference-instrumentation/.../_tracer_providers.py:15` | Kontrak provider span OTel untuk semua instrumentor |
| `SemanticConventions` (Java) | `java/openinference-semantic-conventions/.../trace/SemanticConventions.java:8` | Konstanta atribut; 214 pemanggil |
| `OpenInferenceSpanKind` (Java) | `SemanticConventions.java:927` | Enum kind span |
| `OpenInferenceSpanKind` (TS) | `js/packages/openinference-semantic-conventions/src/trace/SemanticConventions.ts:1040` | Padanan JS; 69 pemanggil |
| `LLMSpan` / `RetrievalSpan` / `ToolSpan` | `java/.../trace/LLMSpan.java:11`, `RetrievalSpan.java:11`, `ToolSpan.java:10` | Model span per-peran, semua `extends TracedSpan` |
| `OpenInferenceTracer` | `python/.../langchain/_tracer.py:136` | Konversi callback LangChain → span OpenInference |
| `TokenCount` | `js/packages/openinference-instrumentation-bedrock-agent-runtime/src/attributes/types.ts:16` | Normalisasi hitungan token lintas provider |
| `_OtelSpanProcessor` | `python/instrumentation/...agentspec/_opentelemetry_spanprocessor.py:269` | Bridge event framework → span OTel (batch/simple) |

**Alur kerja singkat:**
1. App memanggil `XAIInstrumentor().instrument(tracer_provider=...)`; provider diwarisi dari `TracerProvider` (`_tracer_providers.py:15`).
2. Framework (mis. LangChain) memicu callback; `OpenInferenceTracer` (`_tracer.py:136`) memetakan run → span.
3. Atribut diisi memakai konstanta `SemanticConventions` (`SemanticConventions.java:8` / `SemanticConventions.ts:1040`), termasuk kind span.
4. Span dikirim lewat `OtelBatchSpanProcessor`/`OtelSimpleSpanProcessor` (subclass `_OtelSpanProcessor`, `:269`) ke OTLP endpoint (Arize/Phoenix/collector apa pun).
5. Konsumen (Phoenix, Arize) membaca atribut yang sama tanpa kode khusus vendor.

**Yang menarik / gotcha:**
- Tiga implementasi paralel (Py/JS/Java) dari enum & konstanta yang sama — risiko drift; `OpenInferenceSpanKind` ada di `SemanticConventions.java:927` dan `SemanticConventions.ts:1040`.
- Ada skrip **conformance** per provider (`python/openinference-instrumentation/scripts/conformance/anthropic_conformance.py`, `openai_conformance.py`, `google_genai_conformance.py`) — cara repo menjaga output atribut konsisten, layak ditiru.
- Instrumentasi framework dibuat sebagai paket terpisah per vendor (groq, vertexai, beeai, bedrook-agent-runtime, langchain4j, embabel) — dependency per framework, bukan satu paket raksasa.
- Test tersebar dan tebal di Java (`ToolSpanTest`, `AgentSpanTest`, `HideFlagHierarchyTest`) tapi tipis di beberapa instrumentor Python (banyak "no tests found within 3 caller hops").

**Relevansi untuk Family Travel Co-Pilot:** Adopsi langsung sebagai lapisan observability LLM (kind `LLM`/`TOOL`/`RETRIEVER` + OTLP), terutama bila memakai Phoenix sebagai UI trace; tidak perlu menulis format span sendiri.
