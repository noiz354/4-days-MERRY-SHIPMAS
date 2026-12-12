import assert from "node:assert/strict";
import test from "node:test";
import {
  createBallistics,
  dbToLevel,
  formatDb,
  gainToDb,
  SILENCE_DB,
} from "../lib/audio-meters.ts";
import {
  MAX_TRANSCRIPT_LENGTH,
  narrowVoiceActions,
  parseOfflineVoiceCommand,
  sanitizeTranscript,
} from "../lib/voice-utils.ts";

test("sanitizeTranscript strips control chars, collapses whitespace, and caps length", () => {
  assert.equal(sanitizeTranscript("  taruh\t\ntas\u0007 obat  "), "taruh tas obat");
  assert.equal(sanitizeTranscript("   \n\t  "), "");
  const huge = "a".repeat(2500);
  assert.equal(sanitizeTranscript(huge).length, MAX_TRANSCRIPT_LENGTH);
});

test("parseOfflineVoiceCommand parses DONE and LATER commands in EN and ID", () => {
  assert.deepEqual(parseOfflineVoiceCommand("sudah tas obat"), {
    action: "DONE",
    needle: "tas obat",
  });
  assert.deepEqual(parseOfflineVoiceCommand("DONE"), {
    action: "DONE",
    needle: null,
  });
  assert.deepEqual(parseOfflineVoiceCommand("nanti charger"), {
    action: "LATER",
    needle: "charger",
  });
  assert.deepEqual(parseOfflineVoiceCommand("later"), {
    action: "LATER",
    needle: null,
  });
  assert.equal(parseOfflineVoiceCommand("taruh tas obat di jok tengah"), null);
});

test("narrowVoiceActions keeps valid actions and silently ignores unknown types", () => {
  const narrowed = narrowVoiceActions([
    { type: "item.updated", itemId: "i1", status: "PACKED" },
    { type: "item.updated", itemId: "i2", status: "INVALID" },
    { type: "item.created", itemId: "i3" },
    { type: "memory.created", memoryId: "m1" },
    { type: "phase", to: "STAY" },
    { type: "unknown.future.action", foo: 123 },
    null,
  ]);
  assert.deepEqual(narrowed, [
    { type: "item.updated", itemId: "i1", status: "PACKED" },
    { type: "item.created", itemId: "i3" },
    { type: "memory.created", memoryId: "m1" },
    { type: "phase", phase: "STAY" },
  ]);
});

test("audio-meters formats dB and integrates ballistics peak hold", () => {
  assert.equal(formatDb(SILENCE_DB), "−∞ dB");
  assert.equal(formatDb(-12.34), "−12.3 dB");
  assert.equal(dbToLevel(-60), 0);
  assert.equal(dbToLevel(-30), 0.5);
  assert.equal(dbToLevel(0), 1);
  assert.equal(gainToDb(0), SILENCE_DB);

  const ballistics = createBallistics();
  const s1 = ballistics.step(-6, 100);
  assert.ok(s1.db > -7 && s1.holdDb > -7);
  const s2 = ballistics.step(-60, 400);
  assert.ok(s2.db < s1.db);
  assert.ok(s2.holdDb >= s1.holdDb - 0.1);
});
