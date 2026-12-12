"use client";

import { useSyncExternalStore } from "react";

export const POWER_FEATURES = [
  "onDeviceYolo",
  "webar3d",
  "webPush",
  "webBluetooth",
  "localWhisper",
  "shaderAmbience",
] as const;

export type PowerFeatureKey = (typeof POWER_FEATURES)[number];
export type PowerFeatures = Record<PowerFeatureKey, boolean>;

/** ADR-0002: every Power Feature ships ON; `/settings` owns the opt-out toggles. */
export const DEFAULT_POWER_FEATURES: PowerFeatures = {
  onDeviceYolo: true,
  webar3d: true,
  webPush: true,
  webBluetooth: true,
  localWhisper: true,
  shaderAmbience: true,
};

const KEY = "pb.powerFeatures";
const listeners = new Set<() => void>();
let cached: PowerFeatures | null = null;

function readFeatures(): PowerFeatures {
  if (cached) return cached;
  try {
    const raw = window.localStorage.getItem(KEY);
    const stored = raw ? (JSON.parse(raw) as Partial<PowerFeatures>) : {};
    cached = { ...DEFAULT_POWER_FEATURES };
    for (const key of POWER_FEATURES) {
      if (typeof stored[key] === "boolean") cached[key] = stored[key];
    }
  } catch {
    cached = { ...DEFAULT_POWER_FEATURES };
  }
  return cached;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getPowerFeatures(): PowerFeatures {
  return readFeatures();
}

/** Re-reads localStorage so tests or `/settings` edits take effect immediately. */
export function isPowerFeatureEnabled(key: PowerFeatureKey): boolean {
  if (typeof window === "undefined") return DEFAULT_POWER_FEATURES[key];
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return DEFAULT_POWER_FEATURES[key];
    const stored = JSON.parse(raw) as Partial<PowerFeatures>;
    if (typeof stored[key] === "boolean") return stored[key];
  } catch {
    /* ignore malformed storage */
  }
  return DEFAULT_POWER_FEATURES[key];
}

function persistFeatures(features: PowerFeatures): void {
  cached = features;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(features));
  } catch {
    /* storage unavailable: keep in-memory state */
  }
  listeners.forEach((listener) => listener());
}

export function setPowerFeature(key: PowerFeatureKey, on: boolean) {
  persistFeatures({ ...readFeatures(), [key]: on });
}

/** One atomic write for `/settings` "Turn off all heavy features" (Panel 3). */
export function setAllPowerFeatures(on: boolean): void {
  const next: PowerFeatures = {
    onDeviceYolo: on,
    webar3d: on,
    webPush: on,
    webBluetooth: on,
    localWhisper: on,
    shaderAmbience: on,
  };
  persistFeatures(next);
}

/** Writes the effective defaults to `pb.powerFeatures` when storage is clean. */
export function ensurePowerFeaturesStored(): PowerFeatures {
  const features = readFeatures();
  persistFeatures(features);
  return features;
}

export function usePowerFeatures() {
  const features = useSyncExternalStore(
    subscribe,
    readFeatures,
    () => DEFAULT_POWER_FEATURES,
  );
  return [features, setPowerFeature] as const;
}

export function usePowerFeature(key: PowerFeatureKey) {
  return usePowerFeatures()[0][key];
}
