// SOURCE: written new — multimodal base64 media parser for Vision (image) and Voice (audio) attachments.

export type ParsedMedia = {
  data: string;
  mediaType: string;
};

const DATA_URL_RE = /^data:([^;,]+)(?:;[^,]*)?;base64,(.+)$/i;

function stripWhitespace(raw: string): string {
  return raw.replace(/\s+/g, "");
}

function sniffImageMediaType(base64: string): string {
  if (base64.startsWith("/9j/")) return "image/jpeg";
  if (base64.startsWith("iVBORw0KGgo")) return "image/png";
  if (base64.startsWith("UklGR")) return "image/webp";
  if (base64.startsWith("R0lGOD")) return "image/gif";
  return "image/jpeg";
}

function sniffAudioMediaType(base64: string, hintMime?: string): string {
  const cleanHint = hintMime?.split(";")[0]?.trim().toLowerCase();
  if (cleanHint && cleanHint.startsWith("audio/")) return cleanHint;
  if (base64.startsWith("GkXf")) return "audio/webm";
  if (base64.startsWith("UklGR")) return "audio/wav";
  if (base64.startsWith("T2dnUw")) return "audio/ogg";
  if (base64.startsWith("SUQz") || base64.startsWith("//u") || base64.startsWith("//N")) {
    return "audio/mpeg";
  }
  if (base64.startsWith("AAAA")) return "audio/mp4";
  return "audio/webm";
}

/**
 * Parse a data URL or raw base64 image string into `{ data, mediaType }`
 * suitable for Vercel AI SDK v7 `ImagePart`.
 */
export function parseImageBase64(raw: string): ParsedMedia | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const match = DATA_URL_RE.exec(trimmed);
  if (match) {
    const mediaType = (match[1] ?? "").toLowerCase();
    const data = stripWhitespace(match[2] ?? "");
    if (!data) return null;
    return {
      data,
      mediaType: mediaType.startsWith("image/") ? mediaType : sniffImageMediaType(data),
    };
  }
  const data = stripWhitespace(trimmed);
  if (!data) return null;
  return { data, mediaType: sniffImageMediaType(data) };
}

/**
 * Parse a data URL or raw base64 audio string into `{ data, mediaType }`
 * suitable for Vercel AI SDK v7 `FilePart`.
 */
export function parseAudioBase64(raw: string, hintMime?: string): ParsedMedia | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const match = DATA_URL_RE.exec(trimmed);
  if (match) {
    const mediaType = (match[1] ?? "").toLowerCase();
    const data = stripWhitespace(match[2] ?? "");
    if (!data) return null;
    return {
      data,
      mediaType: mediaType.startsWith("audio/") ? mediaType : sniffAudioMediaType(data, hintMime),
    };
  }
  const data = stripWhitespace(trimmed);
  if (!data) return null;
  return { data, mediaType: sniffAudioMediaType(data, hintMime) };
}
