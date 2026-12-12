/**
 * YOLO11 post-processing, adapted from
 * `adopt/nomi30701-yolo-object-detection-onnxruntime-web/src/utils/inference-pipeline.js`
 * L77-187 (`postProcess` + `calculateIOU` + `applyNMS`) without OpenCV:
 * argmax over the 80 COCO scores per anchor, then greedy NMS.
 *
 * "Tanpa filter dulu" (user request): the caller passes a very low score
 * threshold and every class is kept — no class allowlist, no size filter.
 * Only exact duplicates above the IoU threshold are suppressed by NMS.
 */

export const COCO_CLASSES: readonly string[] = [
  "person", "bicycle", "car", "motorcycle", "airplane", "bus", "train",
  "truck", "boat", "traffic light", "fire hydrant", "stop sign",
  "parking meter", "bench", "bird", "cat", "dog", "horse", "sheep", "cow",
  "elephant", "bear", "zebra", "giraffe", "backpack", "umbrella", "handbag",
  "tie", "suitcase", "frisbee", "skis", "snowboard", "sports ball", "kite",
  "baseball bat", "baseball glove", "skateboard", "surfboard",
  "tennis racket", "bottle", "wine glass", "cup", "fork", "knife", "spoon",
  "bowl", "banana", "apple", "sandwich", "orange", "brocolli", "carrot",
  "hot dog", "pizza", "donut", "cake", "chair", "couch", "potted plant",
  "bed", "dining table", "toilet", "tv", "laptop", "mouse", "remote",
  "keyboard", "cell phone", "microwave", "oven", "toaster", "sink",
  "refrigerator", "book", "clock", "vase", "scissors", "teddy bear",
  "hair drier", "toothbrush",
];

/** Box in source-image pixels: `[x, y, width, height]` (top-left origin). */
export type YoloBox = readonly [number, number, number, number];

export type YoloDetection = {
  label: string;
  score: number;
  /** `[ymin, xmin, ymax, xmax]` on the 0–1000 scale — same shape as `box_2d`. */
  box_2d: [number, number, number, number];
};

// COCO box colors (Ultralytics palette, adopted hex list).
const PALETTE = [
  "#042AFF", "#0BDBEB", "#F3F3F3", "#00DFB7", "#111F68", "#FF6FDD",
  "#FF444F", "#CCED00", "#00F344", "#BD00FF", "#00B4FF", "#DD00BA",
  "#00FFFF", "#26C000", "#01FFB3", "#7D24FF", "#7B0068", "#FF1B6C",
  "#FC6D2F", "#A2FF0B",
] as const;

export function cocoColor(classIndex: number): string {
  return PALETTE[classIndex % PALETTE.length] ?? "#00DFB7";
}

type RawBox = { bbox: YoloBox; classIdx: number; score: number };

function calculateIoU(a: YoloBox, b: YoloBox): number {
  const [x1, y1, w1, h1] = a;
  const [x2, y2, w2, h2] = b;
  if (x1 > x2 + w2 || x2 > x1 + w1 || y1 > y2 + h2 || y2 > y1 + h1) return 0;
  const ix1 = Math.max(x1, x2);
  const iy1 = Math.max(y1, y2);
  const ix2 = Math.min(x1 + w1, x2 + w2);
  const iy2 = Math.min(y1 + h1, y2 + h2);
  const inter = Math.max(0, ix2 - ix1) * Math.max(0, iy2 - iy1);
  const union = w1 * h1 + w2 * h2 - inter;
  return union > 0 ? inter / union : 0;
}

function applyNMS(boxes: readonly RawBox[], iouThreshold: number): RawBox[] {
  if (boxes.length === 0) return [];
  const indexes = boxes.map((_, i) => i).sort((a, b) => boxes[b]!.score - boxes[a]!.score);
  const suppressed = new Uint8Array(boxes.length);
  const picked: RawBox[] = [];
  for (let i = 0; i < indexes.length; i += 1) {
    const idx = indexes[i]!;
    if (suppressed[idx]) continue;
    const box = boxes[idx]!;
    picked.push(box);
    for (let j = i + 1; j < indexes.length; j += 1) {
      const other = indexes[j]!;
      if (suppressed[other]) continue;
      if (calculateIoU(box.bbox, boxes[other]!.bbox) > iouThreshold) {
        suppressed[other] = 1;
      }
    }
  }
  return picked;
}

const clamp1000 = (value: number): number =>
  Math.max(0, Math.min(1000, Math.round(value)));

/**
 * Decodes a YOLO11 detection tensor `[1, 84, 8400]` (cx, cy, w, h + 80
 * class scores per anchor) into detections in the source frame.
 * `xRatio`/`yRatio` map model-input pixels back to source pixels.
 */
export function postProcessYolo(
  data: Float32Array,
  anchors: number,
  scoreThreshold: number,
  iouThreshold: number,
  xRatio: number,
  yRatio: number,
  sourceWidth: number,
  sourceHeight: number,
): YoloDetection[] {
  const numClasses = COCO_CLASSES.length;
  const raw: RawBox[] = [];
  for (let i = 0; i < anchors; i += 1) {
    let maxScore = 0;
    let classIdx = -1;
    for (let c = 0; c < numClasses; c += 1) {
      const score = data[(4 + c) * anchors + i] ?? 0;
      if (score > maxScore) {
        maxScore = score;
        classIdx = c;
      }
    }
    if (maxScore <= scoreThreshold || classIdx < 0) continue;
    const cx = (data[i] ?? 0) * xRatio;
    const cy = (data[anchors + i] ?? 0) * yRatio;
    const w = (data[2 * anchors + i] ?? 0) * xRatio;
    const h = (data[3 * anchors + i] ?? 0) * yRatio;
    raw.push({
      bbox: [cx - w / 2, cy - h / 2, w, h],
      classIdx,
      score: maxScore,
    });
  }

  return applyNMS(raw, iouThreshold).map((d) => {
    const [x, y, w, h] = d.bbox;
    return {
      label: COCO_CLASSES[d.classIdx] ?? "object",
      score: d.score,
      box_2d: [
        clamp1000((y / sourceHeight) * 1000),
        clamp1000((x / sourceWidth) * 1000),
        clamp1000(((y + h) / sourceHeight) * 1000),
        clamp1000(((x + w) / sourceWidth) * 1000),
      ] as [number, number, number, number],
    };
  });
}
