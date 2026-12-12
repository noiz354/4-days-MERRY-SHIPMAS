/**
 * Perspective-frustum projection for the WebAR 3D overlay.
 *
 * Maps a `box_2d` detection (0–1000 `[ymin, xmin, ymax, xmax]`) onto the
 * camera frustum plane at `depth` metres: the box centre becomes a scene
 * position and its pixel-proportional size becomes world size, so a box
 * rendered at that depth covers the same fraction of the view as the 2D
 * overlay. Pure math — no three.js import, unit-tested directly.
 */

export type Box2dTuple = readonly [number, number, number, number];

export type SceneBox = {
  position: [number, number, number];
  size: [number, number, number];
};

export type ProjectionOptions = {
  /** Distance from the XR camera, metres. Default 2. */
  depth?: number;
  /** Vertical FOV, degrees. Default 50. */
  fovDeg?: number;
  /** View width / height. Default 4/3; pass `frameSize.w / frameSize.h`. */
  aspect?: number;
};

const DEFAULT_DEPTH = 2;
const DEFAULT_FOV_DEG = 50;
const DEFAULT_ASPECT = 4 / 3;
const BOX_DEPTH_M = 0.06;

/**
 * Frustum height at `depth`: `2 · depth · tan(fov/2)`. Width follows from
 * the aspect ratio. Centre percentages map linearly across that plane:
 * `x = (centerX − 0.5) · viewW` (so a centre left of 50% is negative x),
 * `y = (0.5 − centerY) · viewH` (screen y grows downward, scene y up).
 */
export function box2dToScene(
  box: Box2dTuple,
  options: ProjectionOptions = {},
): SceneBox {
  const depth = options.depth ?? DEFAULT_DEPTH;
  const fovDeg = options.fovDeg ?? DEFAULT_FOV_DEG;
  const aspect = options.aspect ?? DEFAULT_ASPECT;
  const [ymin, xmin, ymax, xmax] = box;

  const viewH = 2 * depth * Math.tan(((fovDeg / 2) * Math.PI) / 180);
  const viewW = viewH * aspect;

  const centerX = (xmin + xmax) / 2000;
  const centerY = (ymin + ymax) / 2000;

  return {
    position: [(centerX - 0.5) * viewW, (0.5 - centerY) * viewH, -depth],
    size: [
      ((xmax - xmin) / 1000) * viewW,
      ((ymax - ymin) / 1000) * viewH,
      BOX_DEPTH_M,
    ],
  };
}
