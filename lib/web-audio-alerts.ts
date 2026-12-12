/**
 * Zero-MP3 alert synthesizer (100% offline). Patterns from `docs/DESIGN-SYSTEM.md` §6:
 * L1 warm chime, L2 double-tone, L3 repeating urgent pulse.
 *
 * Autoplay policy: the first `AudioContext` may start `suspended`; every entry point
 * resolves it and reports `"blocked"` instead of throwing.
 */

export type AlertAudioState = "idle" | "ready" | "blocked";

let context: AudioContext | null = null;
let master: GainNode | null = null;
let loopTimer: number | null = null;
let muted = false;
let state: AlertAudioState = "idle";
const listeners = new Set<() => void>();

const L3_INTERVAL_MS = 1100;

function notify(): void {
  listeners.forEach((listener) => listener());
}

function setState(next: AlertAudioState): void {
  if (state === next) return;
  state = next;
  notify();
}

export function subscribeAudioState(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getAudioState(): AlertAudioState {
  return state;
}

function ensureContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctor =
    window.AudioContext ??
    (window as Window & { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!Ctor) {
    setState("blocked");
    return null;
  }
  if (context === null) {
    try {
      context = new Ctor();
      master = context.createGain();
      master.gain.value = 0.5;
      master.connect(context.destination);
    } catch {
      setState("blocked");
      return null;
    }
  }
  if (context.state === "suspended") {
    void context.resume().catch(() => setState("blocked"));
  }
  return context;
}

/** One short tone. `type`/`from`/`to` describe the sweep in Hz. */
function tone(
  ctx: AudioContext,
  from: number,
  to: number,
  durationMs: number,
  type: OscillatorType,
  gain: number,
  delayMs = 0,
): void {
  const start = ctx.currentTime + delayMs / 1000;
  const end = start + durationMs / 1000;
  const oscillator = ctx.createOscillator();
  const envelope = ctx.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(from, start);
  if (to !== from) oscillator.frequency.linearRampToValueAtTime(to, end);
  envelope.gain.setValueAtTime(0, start);
  envelope.gain.linearRampToValueAtTime(gain, start + 0.02);
  envelope.gain.exponentialRampToValueAtTime(0.0001, end);
  oscillator.connect(envelope);
  envelope.connect(master ?? ctx.destination);
  oscillator.start(start);
  oscillator.stop(end + 0.02);
  oscillator.onended = () => {
    oscillator.disconnect();
    envelope.disconnect();
  };
}

/** Level 1 — one warm chime. Silent (no throw) when muted or blocked. */
export function playLevel1Chime(): void {
  if (muted) return;
  const ctx = ensureContext();
  if (ctx === null) return;
  tone(ctx, 660, 880, 320, "sine", 0.35);
  tone(ctx, 990, 990, 260, "sine", 0.18, 90);
  setState("ready");
}

/** Level 2 — crisp double tone. */
export function playLevel2DoubleTone(): void {
  if (muted) return;
  const ctx = ensureContext();
  if (ctx === null) return;
  tone(ctx, 784, 784, 150, "triangle", 0.4);
  tone(ctx, 1047, 1047, 190, "triangle", 0.4, 180);
  setState("ready");
}

function pulse(ctx: AudioContext): void {
  tone(ctx, 880, 440, 420, "square", 0.28);
  tone(ctx, 660, 330, 420, "sawtooth", 0.16, 240);
}

/** Level 3 — repeating urgent pulse until `stopAlarm()`. */
export function startLevel3Alarm(): void {
  stopAlarm();
  if (muted) return;
  const ctx = ensureContext();
  if (ctx === null) return;
  setState("ready");
  pulse(ctx);
  loopTimer = window.setInterval(() => {
    if (muted || context === null) return;
    pulse(context);
  }, L3_INTERVAL_MS);
}

/** Stops the L3 loop and every scheduled node; safe to call repeatedly. */
export function stopAlarm(): void {
  if (loopTimer !== null) {
    window.clearInterval(loopTimer);
    loopTimer = null;
  }
  if (context !== null && context.state === "running") {
    void context.suspend().catch(() => undefined);
  }
}

export function isAlarmRunning(): boolean {
  return loopTimer !== null;
}

/** Mute is sticky until unmuted; muting immediately kills the running alarm. */
export function setMuted(next: boolean): void {
  muted = next;
  if (next) stopAlarm();
  notify();
}

export function isMuted(): boolean {
  return muted;
}

/** Explicit `Sound / Mute` recovery for the autoplay-blocked case. */
export function resumeAudio(): boolean {
  const ctx = ensureContext();
  if (ctx === null) return false;
  void ctx.resume().catch(() => setState("blocked"));
  setState("ready");
  return true;
}

/** Test-only teardown: closes the context so a fresh page starts clean. */
export function disposeAudio(): void {
  stopAlarm();
  if (context !== null) {
    void context.close().catch(() => undefined);
    context = null;
    master = null;
  }
  muted = false;
  setState("idle");
}
