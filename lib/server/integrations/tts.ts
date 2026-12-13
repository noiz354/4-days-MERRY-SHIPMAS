// SOURCE: written new — Neural TTS server integration (ElevenLabs -> OpenAI -> Microsoft Edge Neural via @lobehub/tts).
// Never throws: returns null on any failure so clients seamlessly fall back to browser speechSynthesis.
import { EdgeSpeechTTS } from "@lobehub/tts";
import { serverFetch } from "@/lib/server/http";

export type NeuralTtsProvider = "elevenlabs" | "openai" | "edge";

export type NeuralTtsResult = {
  audio: ArrayBuffer;
  contentType: string;
  provider: NeuralTtsProvider;
};

const TIMEOUT_MS = 4500;

export function neuralTtsProviderName(): NeuralTtsProvider {
  if (process.env.ELEVENLABS_API_KEY) return "elevenlabs";
  if (process.env.OPENAI_API_KEY) return "openai";
  return "edge";
}

export function edgeVoiceForLang(lang: "id" | "en"): string {
  return lang === "en" ? "en-US-JennyNeural" : "id-ID-GadisNeural";
}

async function synthesizeElevenLabs(text: string): Promise<NeuralTtsResult | null> {
  const key = process.env.ELEVENLABS_API_KEY || "";
  if (!key) return null;
  const voiceId = process.env.ELEVENLABS_VOICE_ID || "21m00Tcm4TlvDq8ikWAM";
  try {
    const res = await serverFetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voiceId)}`,
      {
        method: "POST",
        headers: {
          "xi-api-key": key,
          "content-type": "application/json",
          accept: "audio/mpeg",
        },
        body: JSON.stringify({
          text,
          model_id: "eleven_multilingual_v2",
        }),
        timeoutMs: TIMEOUT_MS,
      },
    );
    if (!res.ok) return null;
    const audio = await res.arrayBuffer();
    if (!audio.byteLength) return null;
    return { audio, contentType: "audio/mpeg", provider: "elevenlabs" };
  } catch {
    return null;
  }
}

async function synthesizeOpenAi(text: string): Promise<NeuralTtsResult | null> {
  const key = process.env.OPENAI_API_KEY || "";
  if (!key) return null;
  try {
    const res = await serverFetch("https://api.openai.com/v1/audio/speech", {
      method: "POST",
      headers: {
        authorization: `Bearer ${key}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        model: process.env.OPENAI_TTS_MODEL || "gpt-4o-mini-tts",
        voice: process.env.OPENAI_TTS_VOICE || "nova",
        input: text,
        response_format: "mp3",
      }),
      timeoutMs: TIMEOUT_MS,
    });
    if (!res.ok) return null;
    const audio = await res.arrayBuffer();
    if (!audio.byteLength) return null;
    return { audio, contentType: "audio/mpeg", provider: "openai" };
  } catch {
    return null;
  }
}

async function synthesizeEdge(text: string, lang: "id" | "en"): Promise<NeuralTtsResult | null> {
  let timer: ReturnType<typeof setTimeout> | null = null;
  try {
    const timeoutPromise = new Promise<null>((resolve) => {
      timer = setTimeout(() => resolve(null), TIMEOUT_MS);
    });
    const speechPromise = EdgeSpeechTTS.createRequest({
      payload: {
        input: text,
        options: { voice: edgeVoiceForLang(lang) },
      },
    }).then(async (res) => {
      const audio = await res.arrayBuffer();
      if (!audio.byteLength) return null;
      return { audio, contentType: "audio/mpeg", provider: "edge" as const };
    });
    return await Promise.race([speechPromise, timeoutPromise]);
  } catch {
    return null;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export async function synthesizeNeuralSpeech(
  rawText: string,
  lang: "id" | "en",
): Promise<NeuralTtsResult | null> {
  const text = rawText.trim().slice(0, 480);
  if (!text) return null;
  if (process.env.ELEVENLABS_API_KEY) {
    const el = await synthesizeElevenLabs(text);
    if (el) return el;
  }
  if (process.env.OPENAI_API_KEY) {
    const oa = await synthesizeOpenAi(text);
    if (oa) return oa;
  }
  return synthesizeEdge(text, lang);
}
