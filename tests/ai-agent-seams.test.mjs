import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { EMOJI_BY_ICON, resolveIconKey, VALID_ICON_KEYS } from "../lib/icon-keys.ts";
import { parseAudioBase64, parseImageBase64 } from "../lib/server/agent/media.ts";
import {
  getAgentTelemetrySummary,
  recordAgentTrace,
  recordFallbackTrace,
  resetAgentTracesForTests,
} from "../lib/server/agent/telemetry.ts";

function read(relPath) {
  return readFileSync(new URL(relPath, import.meta.url), "utf8");
}

test("parseImageBase64 extracts data URLs and sniffs raw JPEG/PNG/WebP", () => {
  assert.deepEqual(parseImageBase64("data:image/jpeg;base64,/9j/4AAQ"), {
    data: "/9j/4AAQ",
    mediaType: "image/jpeg",
  });
  assert.deepEqual(parseImageBase64("iVBORw0KGgoAAAANS"), {
    data: "iVBORw0KGgoAAAANS",
    mediaType: "image/png",
  });
  assert.deepEqual(parseImageBase64("UklGRh4AAABXRUJQ"), {
    data: "UklGRh4AAABXRUJQ",
    mediaType: "image/webp",
  });
  assert.equal(parseImageBase64("   "), null);
});

test("parseAudioBase64 respects mime hints, strips codec params, and sniffs WebM/WAV/MP4", () => {
  assert.deepEqual(parseAudioBase64("GkXfo59ChoEB", "audio/webm;codecs=opus"), {
    data: "GkXfo59ChoEB",
    mediaType: "audio/webm",
  });
  assert.deepEqual(parseAudioBase64("data:audio/mp4;base64,AAAAIGZ0eXA="), {
    data: "AAAAIGZ0eXA=",
    mediaType: "audio/mp4",
  });
  assert.deepEqual(parseAudioBase64("UklGRiQAAABXQVZF"), {
    data: "UklGRiQAAABXQVZF",
    mediaType: "audio/wav",
  });
  assert.equal(parseAudioBase64(""), null);
});

test("agent telemetry ring buffer tracks live vs fallback runs, tokens, and cap=30", () => {
  resetAgentTracesForTests();
  recordAgentTrace({
    functionId: "vision",
    provider: "openrouter",
    mode: "live",
    latencyMs: 900,
    inputTokens: 120,
    outputTokens: 80,
    totalTokens: 200,
    toolNames: [],
    finishReason: "stop",
    hasMedia: true,
    ok: true,
  });
  recordAgentTrace({
    functionId: "voice-trip",
    provider: "openrouter",
    mode: "live",
    latencyMs: 1100,
    inputTokens: 200,
    outputTokens: 100,
    totalTokens: 300,
    toolNames: ["save_memory", "update_item_status"],
    finishReason: "stop",
    hasMedia: true,
    ok: true,
  });
  recordFallbackTrace("planner", "template-fallback-unconfigured");

  const summary = getAgentTelemetrySummary(10);
  assert.equal(summary.totalRuns, 3);
  assert.equal(summary.liveRuns, 2);
  assert.equal(summary.fallbackRuns, 1);
  assert.equal(summary.avgLatencyMs, 1000);
  assert.equal(summary.totalTokens, 500);
  assert.equal(summary.recent[0].functionId, "planner");

  for (let i = 0; i < 40; i++) recordFallbackTrace("eval", `run-${i}`);
  assert.equal(getAgentTelemetrySummary(50).totalRuns, 30);
  resetAgentTracesForTests();
});

test("resolveIconKey maps AI candidates and Indonesian/English item names to 3D FluentEmoji keys", () => {
  assert.ok(VALID_ICON_KEYS.length >= 40, "expected rich 3D icon vocabulary");
  assert.equal(resolveIconKey("pill", "Obat"), "pill");
  assert.equal(resolveIconKey("box", "Powerbank 20000mAh"), "powerbank");
  assert.equal(resolveIconKey(undefined, "Jaket tebal anak"), "jacket");
  assert.equal(resolveIconKey("unknown_key", "Payung lipat"), "umbrella");
  assert.equal(resolveIconKey(undefined, "Popok bayi ukuran M"), "diaper");
  assert.equal(resolveIconKey(undefined, "Benda misterius xyz"), "box");
  for (const key of VALID_ICON_KEYS) {
    assert.ok(typeof EMOJI_BY_ICON[key] === "string" && EMOJI_BY_ICON[key].length > 0);
  }
});

test("P0-1 vision attaches real image to runAgent and only uses sample when explicitly requested", () => {
  const visionSrc = read("../lib/server/agent/vision.ts");
  assert.match(visionSrc, /parseImageBase64/);
  assert.match(visionSrc, /attachments:\s*\[\{\s*kind:\s*"image"/);
  assert.match(visionSrc, /shouldUseSampleVision/);
  assert.ok(!visionSrc.includes("input.sample !== false"), "must not default real photos to sample");
  const runtimeSrc = read("../lib/server/agent/run-agent.ts");
  assert.match(runtimeSrc, /type:\s*"image"/);
  assert.match(runtimeSrc, /type:\s*"file"/);
});

test("P0-2 voice attaches real audio, injects item context, and removes hardcoded demo audio transcripts", () => {
  const voiceSrc = read("../lib/server/agent/voice.ts");
  assert.match(voiceSrc, /parseAudioBase64/);
  assert.match(voiceSrc, /attachments:\s*AgentAttachment\[\]/);
  assert.match(voiceSrc, /buildTripVoiceContextPrompt/);
  assert.ok(!voiceSrc.includes("put medicine bag in middle seat"), "hardcoded demo audio stub must be gone");
  assert.ok(!voiceSrc.includes("taruh tas obat di jok tengah\","), "hardcoded demo audio stub must be gone");
});

test("P0-3 brainDump uses runAgent('brain-dump') and smart 3D icons", () => {
  const plannerSrc = read("../lib/server/agent/planner.ts");
  assert.match(plannerSrc, /functionId:\s*"brain-dump"/);
  assert.match(plannerSrc, /resolveIconKey/);
  assert.ok(!plannerSrc.includes('iconKey: "box",\n          isCoreMustHave'), "planner must not hardcode iconKey box");
});

test("P0-4 LightRAG insertMemoryDoc wired in memories, debrief, and seed backfill", () => {
  const memSrc = read("../lib/server/services/memories.ts");
  const debriefSrc = read("../lib/server/agent/debrief.ts");
  const seedSrc = read("../lib/server/db/seed.ts");
  assert.match(memSrc, /insertMemoryDoc/);
  assert.match(memSrc, /syncFamilyMemoriesToLightRag/);
  assert.match(debriefSrc, /insertMemoryDoc/);
  assert.match(seedSrc, /syncFamilyMemoriesToLightRag/);
});

test("P1-C Telegram two-way inline keyboard + webhook route wired", () => {
  const tgSrc = read("../lib/server/integrations/telegram.ts");
  const hookSrc = read("../app/api/telegram/webhook/route.ts");
  assert.match(tgSrc, /InlineKeyboard/);
  assert.match(tgSrc, /buildItemCallbackData/);
  assert.match(tgSrc, /parseItemCallbackData/);
  assert.match(tgSrc, /handleTelegramUpdate/);
  assert.match(tgSrc, /emit\(row\.tripId,\s*"item\.updated"/);
  assert.match(hookSrc, /handleTelegramUpdate/);
});

test("P1-D Neural TTS integration + /api/tts + client fallback wired", () => {
  const ttsSrc = read("../lib/server/integrations/tts.ts");
  const routeSrc = read("../app/api/tts/route.ts");
  const unlockSrc = read("../lib/tts-unlock.ts");
  assert.match(ttsSrc, /EdgeSpeechTTS/);
  assert.match(ttsSrc, /id-ID-GadisNeural/);
  assert.match(routeSrc, /synthesizeNeuralSpeech/);
  assert.match(unlockSrc, /api\.synthesizeSpeech/);
  assert.match(unlockSrc, /speakWithBrowser/);
});
