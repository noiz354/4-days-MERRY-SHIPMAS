# Voice Skills Evaluation vs Current Implementation — 2026-12-13

Installed globally (all `npx skills add <owner/repo@skill> -g -y`, exit 0):
`elevenlabs/skills@{speech-to-text,text-to-speech,realtime,speech-engine}`,
`sickn33/agentic-awesome-skills@voice-agents` (dir taken over by Sarvam copy, see notes),
`davila7/claude-code-templates@voice-agents`, `casper-studios/casper-marketplace@voice-agents`,
`sarvamai/skills@voice-agents`, `livekit/agent-skills@{livekit-agents,building-livekit-agents,livekit-simulations}`
(+ sibling livekit skills pulled in), `google-gemini/gemini-skills@{gemini-live-api-dev,gemini-api-dev}`,
`nvidia/skills@nemotron-voice-agent-builder`, `openclaw/openclaw@openai-whisper-api`.
Note: several packages share the dir name `voice-agents` — last write wins per harness.
Inspect `~/.agents/skills/<name>/SKILL.md` before relying on whichever copy landed there.

## Current implementation (facts, verified in code + live telemetry)

| Aspect | Current state |
|---|---|
| Capture | `lib/use-audio-recorder.ts`: `MediaRecorder` → `audio/webm` (Chrome) else `audio/mp4` (Safari). No other format obtainable from MediaRecorder. |
| PTT flow | `components/trip/usePushToTalk.ts`: browser `SpeechRecognition` first (`captured` text); if empty **and** local Whisper ready, local transcript; then *always* also sends `audioBase64`+`audioMimeType=blob.type` when blob exists. |
| Server STT | `lib/server/agent/voice.ts`: audio is attached as AI-SDK `FilePart` (`{kind:"file", mediaType}`) to the LLM itself (`runAgent` `voice-trip`, maxSteps 5, trip context with real itemIds injected). No dedicated STT model. |
| Provider | `lib/server/agent/model.ts`: `AI_PROVIDER` order OpenRouter→Gemini with `ai-fallback`; live model `xiaomi/mimo-v2.6-flash` via OpenRouter (`.env` set; Google key empty). |
| Format gate | OpenRouter accepts `wav,mp3,aiff,aac,ogg,flac,m4a,pcm16,pcm24` — **not** webm/mp4. Reproduced: webm probe → telemetry `error Unsupported audio format`, then generic reply *"Could not process the audio right now…"* (`voice.ts` catch, only when `!text`). WAV probe → `mode=live, totalTokens=4436, ok=true`. |
| Text path | When transcribed `text` exists, audio attachment is dropped (`attachments` only if `!text`). Text failures land in `fallbackTripVoice` keywords (`packed/done/<item>`, location parse at `voice.ts:292`); unmatched → *"Sorry, I didn't catch that"*. Live stats at eval time: 3 live / 6 fallback runs. |
| TTS | `lib/server/integrations/tts.ts`: ElevenLabs (needs `ELEVENLABS_API_KEY` — absent) → OpenAI (`OPENAI_API_KEY` — absent) → Edge Neural via `@lobehub/tts` (locally unreachable → 204). |
| Keys present | `OPENROUTER_API_KEY` SET; `GOOGLE_GENERATIVE_AI_API_KEY`, `ELEVENLABS_API_KEY`, `OPENAI_API_KEY` EMPTY in both `.env` and `.env.local`. |

## Per-skill evaluation against this codebase

### 1. elevenlabs/skills@speech-to-text — **ADOPT (primary fix)**
Skill facts (read in full): Scribe batch `POST /v1/speech-to-text/convert` (`scribe_v3`), JS client `@elevenlabs/elevenlabs-js` `client.speechToText.convert({file, modelId})`; **Supported Formats: "MP3, WAV, M4A, FLAC, OGG, WebM, AAC, AIFF, Opus"** (≤5GB/10h); errors 401/422/429; realtime variant `scribe_v3_live`/`scribe_v2_realtime` (~150ms) with commit strategies (`manual`, `vad`, `turn_prediction`).
Fit: your recorder's `audio/webm` is a *supported input* here — no transcoder needed. Recommended architecture per skill semantics: **dedicated STT step** (`convert` → transcript text) *before* the existing `runAgent` tool-calling, instead of attaching audio to the chat model. That also removes the OpenRouter format gate entirely and gives you `language_code`/`language_probability` + word timestamps for telemetry. Cost: needs `ELEVENLABS_API_KEY` (currently empty) + new dependency `@elevenlabs/elevenlabs-js`. Your existing TTS ElevenLabs branch already assumes the same key.
Verdict: **adopt for P0 fix** — replace FilePart-to-LLM audio with Scribe convert, keep everything downstream (context injection, tools, fallback) unchanged.

### 2. elevenlabs/skills@text-to-speech — **ADOPT (already half-built)**
Skill facts: models `eleven_flash_v2_5` (~75ms, 32 langs) / `eleven_v4_turbo` (~100ms) for agents; output `mp3_44100_128` default; streaming via `convert`/`stream`; voice settings (stability/similarity); 401/422/429 handling.
Fit: `lib/server/integrations/tts.ts` already hand-rolls ElevenLabs REST (`/v1/text-to-speech/{voiceId}`, model `eleven_multilingual_v2`, default voice `21m00Tcm4TlvDq8ikWAM`). Skill guidance says prefer Flash v2.5 for interactive/agent use and the official SDK. No code change needed beyond: supply key, switch model id, optionally SDK-ify. Edge fallback stays as-is.
Verdict: **adopt opportunistically** — zero architecture change; blocked only on the missing API key.

### 3. elevenlabs/skills@realtime + @speech-engine — **DEFER (scope mismatch today)**
Realtime skill explicitly scopes itself to ElevenAgents agents / browser OpenAI-Realtime migrations and says server-side relay setups are *not covered*. Speech Engine is WebSocket/WebRTC streaming servers. Your PTT is a one-shot blob upload, not a streaming call — adopting either is a product change (persistent mic stream, barge-in), not a bugfix. Revisit only if you want live conversation mode.

### 4. openclaw/openclaw@openai-whisper-api — **ADOPT-able alternate (cheapest format fix)**
Skill facts: `POST /v1/audio/transcriptions`, models `gpt-4o-transcribe` (default) / `whisper-1`; **"Supported upload formats include mp3, mp4, mpeg, mpga, m4a, wav, webm"**; 25MB limit; bearer via `OPENAI_API_KEY` / `OPENAI_BASE_URL` (compatible endpoints allowed).
Fit: identical architectural slot as #1 (dedicated STT before `runAgent`), accepts your exact `audio/webm` blob, no transcoder. Choose ElevenLabs if you want word timestamps/diarization + one vendor for STT+TTS; choose Whisper if you already have OpenAI billing. Either way a key you don't currently have in env is required (`OPENAI_API_KEY` empty).
Verdict: **viable #2** — decide by which key you'll actually provision.

### 5. google-gemini/gemini-skills@gemini-live-api-dev + @gemini-api-dev — **DEFER (needs key + model cutover)**
Skill facts: Live API = WebSocket bidirectional PCM streaming (`audio/pcm;rate=16000` in, 24kHz out), VAD/barge-in, async function calling, ephemeral tokens; gemini-api-dev covers batch `audio/transcription`-style calls in TS (`@google/genai`).
Fit: your `model.ts` already supports Gemini as fallback, but `GOOGLE_GENERATIVE_AI_API_KEY` is empty, so Gemini is never actually in the order today. Live API would replace the whole PTT+FilePart design with streaming sessions — major change, and PCM16 requirements mean the MediaRecorder blob still needs decoding/resampling client-side. The batch Gemini transcription path is a possible STT alt-provider, but strictly dominated by #1/#4 for this codebase (no format win, extra config).
Verdict: **defer** — only if a Gemini key lands and you want streaming.

### 6. livekit/agent-skills@{livekit-agents,building-livekit-agents,livekit-simulations} — **DEFER framework; BORROW the discipline**
building-livekit-agents principles that transfer *without* adopting LiveKit: (a) latency compounds — budget each stage; (b) "model interprets meaning, code owns state/effects" — keep tool execution + confirmations server-side (you already do: tools are server-built, fallback executes deterministically); (c) plan for tool/Provider failure with honest spoken behavior (your generic *"Could not process…"* violates this — it hides a format error); (d) start from a failing complete-path test; (e) turn-level + scenario evals before calling done.
Framework itself (WebRTC agents, Python-first, LiveKit Cloud) is a migration, not a fix, for a Next.js PTT app.
Verdict: **defer adoption; adopt its test/failure-mode checklist** (maps 1:1 to `docs/PROD-AI-TEST-PLAN.md` Lane 2 gates).

### 7. sickn33 / davila7 / casper / sarvamai `voice-agents` — **REFERENCE ONLY (provider-locked)**
The copy that landed in `~/.agents/skills/voice-agents/` is Sarvam-flavored: LiveKit/Pipecat Python quickstarts, `turn_detection="stt"`, `min_endpointing_delay=0.07`, gotchas like *"STT WebSocket codecs: Only wav/pcm"* and a deprecated-model hard error. Useful as a warning catalog (endpointing delay, codec constraints are real production concerns), but wrong vendor + wrong language runtime for this repo. The sickn33 original (919 installs, Snyk Warn) is the generic STT→LLM→TTS/pipeline architecture essay — read pages, don't code from them.
Verdict: **reference only.**

### 8. nvidia/skills@nemotron-voice-agent-builder — **SKIP**
63-line skill card; Nemotron-model-specific builder workflow. No applicability to OpenRouter/Gemini/ElevenLabs stack. 150 installs.

## Synthesis: minimal production-ready path (no framework migration)

```mermaid
flowchart LR
  REC["MediaRecorder<br/>audio/webm|mp4"] --> STT["NEW dedicated STT step<br/>ElevenLabs Scribe v3<br/>or OpenAI Whisper"]
  STT --> TXT["transcript text"]
  TXT --> AGENT["Existing runAgent<br/>voice-trip + tools<br/>+ trip context"]
  AGENT -->|error/timeout| FB["Deterministic fallback<br/>(extend 'put X in Y' parse)"]
  AGENT --> TTS["TTS: ElevenLabs flash<br/>(once key set) → Edge"]
```

1. **STT step (the actual bug fix):** server-side `convert`/`transcriptions` call accepting `audio/webm` directly; feed *text* into existing `runAgent`. Delete the FilePart-to-LLM audio attachment (keep it only as a WAV-only fast path if desired). Map provider errors to distinct telemetry notes (401/422/429, format) instead of one generic reply.
2. **Timeout honesty:** raise/branch the per-call timeout for tool-calling turns, and surface `mode=fallback` in UI copy (never claim live). Add the complete-path failing test first (LiveKit discipline): webm blob → transcript → `item.updated`.
3. **Fallback parser:** extend `fallbackTripVoice` for `put/move X in|at|to <zone>` in EN+ID so location commands stop answering *"Sorry, I didn't catch that"* when the model is down.
4. **TTS:** provision `ELEVENLABS_API_KEY`, switch model to `eleven_flash_v2_5` per text-to-speech skill; keep Edge fallback.
5. **Keys to provision (blockers):** `ELEVENLABS_API_KEY` (STT+TTS, recommended) *or* `OPENAI_API_KEY` (Whisper + existing TTS branch). Until then, spoken-audio PTT cannot pass Lane 2 in any architecture — that's a credential fact, not a code opinion.

## What was NOT verified
- No provider was called with a real key in this evaluation (none present in env). Format claims are from the installed SKILL.md texts quoted above + your live OpenRouter error.
- LiveKit/Gemini Live/Nemotron were evaluated from their SKILL.md, not by building agents.
