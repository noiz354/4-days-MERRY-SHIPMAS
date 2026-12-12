# Plan — 02 Onboarding Step 1 (`/setup/1`)

Brief: `docs/prompts/pages/02-setup-1.md` §1–§6 · Contract: `docs/prompts/STACK-CONTRACT.md`

## File map (one responsibility per file)

| File | Lines (now) | Responsibility | Brief |
|---|---|---|---|
| `app/setup/1/page.tsx` | 5 | Thin Server Component → `<SetupStep1 />` | §1 |
| `components/setup/SetupStep1.tsx` | 121 | Screen state: fields, role, errors, save + push | §2 |
| `components/setup/StepShell.tsx` | 69 | Shared wizard shell: 4-bar header + Prev/Next | §1 |
| `components/setup/SetupTextField.tsx` | 53 | Label + input + inline `role="alert"` error | §2 #3 |
| `components/setup/RoleSegments.tsx` | 51 | 3-item segmented role (`aria-pressed`) | §2 #5 |
| `components/setup/VoiceSetupButton.tsx` | 112 | PTT button + waveform + sonner toasts | §2 #6 |
| `components/setup/useVoiceFill.ts` | 203 | MediaRecorder / analyser / POST side effects | §1 |
| `components/setup/LiveWaveform.tsx` | 23 | 9-bar level meter (static when motion reduced) | §2 #6 |
| `lib/setup-draft.ts` | 228 | `SetupDraft`, `pb.setup` load/save/clear, validation 2–40 | §1, §5 |
| `lib/api.ts` (`voiceSetupFill`) | — | Sole network boundary → `POST /api/voice` | §5 |

## `adopt/*` → target module

| Need | Source | Target |
|---|---|---|
| 4-step progress | `keenthemes-reui/.../reui/stepper.tsx` | `StepShell` (4 bars, tokens) |
| PTT recorder | `lobehub-lobe-tts/src/react/useAudioRecorder` | `useVoiceFill` (MediaRecorder lifecycle) |
| Live waveform / mic state | `audiocn-ui/.../live-waveform.tsx`, `use-microphone.ts` | `LiveWaveform` + analyser in `useVoiceFill` |
| Offline STT (`localWhisper`) | `huggingface-.../realtime-whisper-webgpu/src/worker.js` | **Deferred** — offline shows `voiceOffline` toast and keeps manual input. No AC exercises the worker; document in open risks. |
| Toast | `emilkowalski-sonner` | global `Toaster` (`app/layout.tsx`), `toast.*` in `VoiceSetupButton` |

## Gaps found before implementation

1. **F1 (from prior QA):** `InstallBanner` fixed at the bottom covers `Prev`/`Next` at 360×740.
   Fix: banner gets `data-install-banner`; `globals.css` adds conditional `main` bottom space.
2. **AC8 blocked:** `/setup/2` does not exist, so `Next` / offline navigation cannot pass.
   Fix: minimal `app/setup/2/page.tsx` placeholder (brief 03 replaces it).
3. Verify offline navigation in a **production** build (Serwist disabled in dev).

## Out of scope

- Real WebGPU Whisper worker, real-device mic quality, iOS Safari: `MANUAL-TEST-REQUIRED`.
- Roster form itself: brief 03.
