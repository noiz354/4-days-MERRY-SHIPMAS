import type { NewItemInput, VisionContext, VisionDetection } from "@/lib/api";

/** Client-side photo cap (brief 11 §1): JPEG 0.8, longest side ≤1024px, 2 MB guard. */
export const MAX_PHOTO_SIDE_PX = 1024;
export const MAX_PHOTO_BYTES = 2 * 1024 * 1024;
export const JPEG_QUALITY = 0.8;

export type Box2d = readonly [number, number, number, number];

export type PercentBox = {
  left: number;
  top: number;
  width: number;
  height: number;
};

/**
 * Adapted from `adopt/google-gemini-starter-applets/spatial/src/Prompt.tsx`
 * L150-164: a `[ymin, xmin, ymax, xmax]` box on the 0–1000 scale becomes
 * CSS percentages inside a wrapper locked to the real frame aspect ratio.
 */
export function box2dToPercent(box: Box2d): PercentBox {
  const [ymin, xmin, ymax, xmax] = box;
  return {
    left: xmin / 10,
    top: ymin / 10,
    width: (xmax - xmin) / 10,
    height: (ymax - ymin) / 10,
  };
}

/** HITL buckets from brief 11 §6: `>=0.8` warning, `0.5–0.79` needs confirmation. */
export function detectionBucket(confidence: number): "warning" | "hitl" | "ignore" {
  if (confidence >= 0.8) return "warning";
  if (confidence >= 0.5) return "hitl";
  return "ignore";
}

export type PhotoSource =
  | HTMLVideoElement
  | HTMLImageElement
  | HTMLCanvasElement;

export type CompressedPhoto = {
  dataUrl: string;
  width: number;
  height: number;
  bytes: number;
};

function sourceSize(source: PhotoSource): { width: number; height: number } {
  if (source instanceof HTMLVideoElement) {
    return { width: source.videoWidth, height: source.videoHeight };
  }
  if (source instanceof HTMLImageElement) {
    return { width: source.naturalWidth, height: source.naturalHeight };
  }
  return { width: source.width, height: source.height };
}

/**
 * Adapted from `Prompt.tsx` L71-90 (canvas downscale): longest side capped
 * at 1024px, JPEG quality 0.8. Throws `RangeError` when the source has no
 * frame yet; the caller maps oversize results to the 413 toast path.
 */
export function compressPhotoToJpeg(source: PhotoSource): CompressedPhoto {
  const { width, height } = sourceSize(source);
  if (width <= 0 || height <= 0) {
    throw new RangeError("Photo source has no frame yet.");
  }
  const scale = Math.min(1, MAX_PHOTO_SIDE_PX / Math.max(width, height));
  const outWidth = Math.max(1, Math.round(width * scale));
  const outHeight = Math.max(1, Math.round(height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = outWidth;
  canvas.height = outHeight;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new RangeError("Canvas 2D context unavailable.");
  ctx.drawImage(source, 0, 0, outWidth, outHeight);
  const dataUrl = canvas.toDataURL("image/jpeg", JPEG_QUALITY);
  const comma = dataUrl.indexOf(",");
  const base64 = comma >= 0 ? dataUrl.slice(comma + 1) : dataUrl;
  const padding = base64.endsWith("==") ? 2 : base64.endsWith("=") ? 1 : 0;
  const bytes = Math.floor((base64.length * 3) / 4) - padding;
  return { dataUrl, width: outWidth, height: outHeight, bytes };
}

/** True when a compressed photo (or raw upload file) exceeds the 2 MB cap. */
export function isPhotoTooLarge(bytes: number): boolean {
  return bytes > MAX_PHOTO_BYTES;
}

/**
 * Deterministic canvas-rendered sample photo per context so desktop jury
 * demos never depend on external URLs or a physical camera (brief 11 §5).
 * Draws simple car/room shapes at the mock box positions.
 */
export function buildSamplePhotoDataUrl(context: VisionContext): CompressedPhoto {
  const width = 800;
  const height = 600;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new RangeError("Canvas 2D context unavailable.");

  if (context === "VEHICLE_OFFLOAD") {
    ctx.fillStyle = "#3f3a36";
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = "#57504a";
    ctx.fillRect(40, 60, 720, 220);
    ctx.fillStyle = "#2b2723";
    ctx.fillRect(60, 300, 300, 240);
    ctx.fillRect(420, 300, 320, 240);
    ctx.strokeStyle = "#8c867b";
    ctx.lineWidth = 6;
    ctx.strokeRect(20, 20, width - 40, height - 40);
    // Sample detections painted where the mock centers its boxes.
    ctx.fillStyle = "#dc2626";
    ctx.fillRect(width * 0.3, height * 0.18, width * 0.31, height * 0.24);
    ctx.fillStyle = "#b45309";
    ctx.fillRect(width * 0.09, height * 0.51, width * 0.25, height * 0.19);
  } else {
    ctx.fillStyle = "#8a7a68";
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = "#6f6152";
    ctx.fillRect(40, 380, 720, 180);
    ctx.fillStyle = "#4b4238";
    ctx.fillRect(80, 120, 220, 180);
    ctx.fillRect(500, 200, 220, 160);
    ctx.strokeStyle = "#5c5044";
    ctx.lineWidth = 6;
    ctx.strokeRect(20, 20, width - 40, height - 40);
    ctx.fillStyle = "#dc2626";
    ctx.fillRect(width * 0.16, height * 0.24, width * 0.36, height * 0.14);
    ctx.fillStyle = "#b45309";
    ctx.fillRect(width * 0.4, height * 0.6, width * 0.24, height * 0.16);
  }

  const dataUrl = canvas.toDataURL("image/jpeg", JPEG_QUALITY);
  const comma = dataUrl.indexOf(",");
  const base64 = comma >= 0 ? dataUrl.slice(comma + 1) : dataUrl;
  const padding = base64.endsWith("==") ? 2 : base64.endsWith("=") ? 1 : 0;
  return {
    dataUrl,
    width,
    height,
    bytes: Math.floor((base64.length * 3) / 4) - padding,
  };
}

/**
 * The exact 5-key `POST /items` payload for a HITL-confirmed detection
 * (brief 11 §1). Never carries `imageBase64`.
 */
export function visionItemPayload(
  detection: VisionDetection,
  meId: string,
  context: VisionContext,
): NewItemInput {
  return {
    name: detection.label,
    assignedTo: meId,
    category: "ESSENTIAL",
    storageZone: context === "VEHICLE_OFFLOAD" ? "CABIN" : "ROOM",
    offloadPolicy:
      context === "VEHICLE_OFFLOAD" ? "MUST_OFFLOAD" : "CHECKOUT_ONLY",
  };
}
