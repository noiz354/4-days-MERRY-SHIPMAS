// SOURCE: written new — POST /api/tts neural speech synthesis endpoint with 204 graceful fallback.
import { NextResponse } from "next/server";
import { z } from "zod";
import { apiRoute, noContent } from "@/lib/server/api-route";
import { synthesizeNeuralSpeech } from "@/lib/server/integrations/tts";

const ttsBodySchema = z.object({
  text: z.string().trim().min(1).max(480),
  lang: z.enum(["id", "en"]).optional(),
});

export const POST = apiRoute({
  auth: "none",
  bodySchema: ttsBodySchema,
  handler: async (ctx) => {
    const lang = ctx.body.lang === "en" ? "en" : "id";
    const result = await synthesizeNeuralSpeech(ctx.body.text, lang);
    if (!result) return noContent();
    return new NextResponse(result.audio, {
      status: 200,
      headers: {
        "content-type": result.contentType,
        "x-tts-provider": result.provider,
        "cache-control": "private, max-age=300",
      },
    });
  },
});
