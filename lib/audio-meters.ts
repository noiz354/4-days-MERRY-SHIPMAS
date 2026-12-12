/**
 * Adapted from `adopt/audiocn-ui/lib/audio/decibels.ts` and
 * `adopt/audiocn-ui/lib/audio/ballistics.ts` — pure dBFS math and peak-hold
 * ballistics for `LevelMeter` and `DbReadout`.
 */

export const DEFAULT_MIN_DB = -60;
export const DEFAULT_MAX_DB = 0;
export const SILENCE_DB = Number.NEGATIVE_INFINITY;

const AMPLITUDE_DB_FACTOR = 20;
const MINUS_SIGN = "−";
const INFINITY_SIGN = "∞";

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function dbToGain(db: number): number {
  if (db === SILENCE_DB) return 0;
  return 10 ** (db / AMPLITUDE_DB_FACTOR);
}

export function gainToDb(gain: number): number {
  if (gain <= 0) return SILENCE_DB;
  return AMPLITUDE_DB_FACTOR * Math.log10(gain);
}

export function dbToLevel(
  db: number,
  minDb: number = DEFAULT_MIN_DB,
  maxDb: number = DEFAULT_MAX_DB,
): number {
  if (!(db > minDb)) return 0;
  return clamp((db - minDb) / (maxDb - minDb), 0, 1);
}

export function formatDb(
  db: number,
  options: { decimals?: number; unit?: boolean; floorDb?: number } = {},
): string {
  const { decimals = 1, unit = true, floorDb = DEFAULT_MIN_DB } = options;
  const suffix = unit ? " dB" : "";
  if (Number.isNaN(db)) return `--${suffix}`;
  if (db === SILENCE_DB || db <= floorDb) {
    return `${MINUS_SIGN}${INFINITY_SIGN}${suffix}`;
  }
  const rounded = Number(db.toFixed(decimals));
  const magnitude = Math.abs(rounded).toFixed(decimals);
  if (rounded === 0) return `${magnitude}${suffix}`;
  return rounded < 0
    ? `${MINUS_SIGN}${magnitude}${suffix}`
    : `+${magnitude}${suffix}`;
}

export function peakDb(samples: Float32Array | readonly number[]): number {
  let peak = 0;
  for (let i = 0; i < samples.length; i += 1) {
    const magnitude = Math.abs(samples[i] ?? 0);
    if (magnitude > peak) peak = magnitude;
  }
  return gainToDb(peak);
}

export function rmsDb(samples: Float32Array | readonly number[]): number {
  if (samples.length === 0) return SILENCE_DB;
  let sum = 0;
  for (let i = 0; i < samples.length; i += 1) {
    const sample = samples[i] ?? 0;
    sum += sample * sample;
  }
  return gainToDb(Math.sqrt(sum / samples.length));
}

export type BallisticsState = {
  db: number;
  holdDb: number;
};

export type Ballistics = {
  step: (inputDb: number, nowMs: number) => BallisticsState;
  reset: () => void;
};

const PEAK_ATTACK_MS = 15;
const PEAK_RELEASE_MS = 350;
const PEAK_HOLD_MS = 1200;
const PEAK_HOLD_RELEASE_MS = 600;

function smoothingFactor(elapsedMs: number, timeConstantMs: number): number {
  if (timeConstantMs <= 0) return 1;
  return 1 - Math.exp(-elapsedMs / timeConstantMs);
}

export function createBallistics(): Ballistics {
  let amplitude = 0;
  let holdAmplitude = 0;
  let holdUntilMs = 0;
  let lastMs: number | null = null;

  const reset = (): void => {
    amplitude = 0;
    holdAmplitude = 0;
    holdUntilMs = 0;
    lastMs = null;
  };

  const step = (inputDb: number, nowMs: number): BallisticsState => {
    const target = dbToGain(inputDb);
    if (lastMs === null) {
      amplitude = target;
    } else {
      const elapsedMs = Math.max(0, nowMs - lastMs);
      const tc = target > amplitude ? PEAK_ATTACK_MS : PEAK_RELEASE_MS;
      amplitude += (target - amplitude) * smoothingFactor(elapsedMs, tc);
    }

    if (amplitude >= holdAmplitude) {
      holdAmplitude = amplitude;
      holdUntilMs = nowMs + PEAK_HOLD_MS;
    } else if (nowMs > holdUntilMs && lastMs !== null) {
      const elapsedMs = Math.max(0, nowMs - Math.max(lastMs, holdUntilMs));
      holdAmplitude -=
        (holdAmplitude - amplitude) *
        smoothingFactor(elapsedMs, PEAK_HOLD_RELEASE_MS);
    }

    lastMs = nowMs;
    return { db: gainToDb(amplitude), holdDb: gainToDb(holdAmplitude) };
  };

  return { reset, step };
}
