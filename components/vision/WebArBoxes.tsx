"use client";

import { useMemo } from "react";
import type { VisionDetection } from "@/lib/api";
import type { Memory } from "@/lib/types";
import { detectionBucket } from "@/lib/vision-geometry";
import { box2dToScene } from "@/lib/webar-projection";

const COLOR_HANDLED = "#157F54"; // --action-done
const COLOR_WARNING = "#DC2626"; // --alert-missing
const COLOR_HITL = "#B45309"; // --warn-hitl
const COLOR_MEMORY = "#0369A1"; // --info-weather
const SCENE_DEPTH_M = 2;
const MEMORY_DEPTH_M = 2.6;

/**
 * Hologram boxes + memory pins for the WebAR scene. `meshBasicMaterial`
 * (wireframe edges + translucent fill) so nothing renders pitch black
 * without lights. Handled detections turn `--action-done` green, exactly
 * like the Canvas 2D overlay. Geometry/materials are shared per color and
 * disposed by R3F on unmount.
 */
export function WebArBoxes({
  detections,
  handled,
  memories,
  aspect,
}: {
  detections: VisionDetection[];
  handled: ReadonlySet<number>;
  memories: Memory[];
  aspect: number;
}): React.JSX.Element {
  const projected = useMemo(
    () =>
      detections.map((detection, index) => {
        const scene = box2dToScene(detection.box_2d, {
          depth: SCENE_DEPTH_M,
          aspect,
        });
        const isHandled = handled.has(index);
        const color = isHandled
          ? COLOR_HANDLED
          : detectionBucket(detection.confidence) === "warning"
            ? COLOR_WARNING
            : COLOR_HITL;
        return { index, isHandled, color, ...scene };
      }),
    [aspect, detections, handled],
  );

  return (
    <group>
      {projected.map((box) => (
        <group key={box.index} position={box.position}>
          <mesh>
            <boxGeometry args={box.size} />
            <meshBasicMaterial
              color={box.color}
              transparent
              opacity={0.14}
              depthWrite={false}
            />
          </mesh>
          <mesh>
            <boxGeometry args={box.size} />
            <meshBasicMaterial color={box.color} wireframe />
          </mesh>
        </group>
      ))}
      {memories.slice(0, 8).map((memory, index) => (
        <mesh
          key={memory.id}
          position={[
            -0.9 + index * 0.28,
            0.62 - Math.floor(index / 4) * 0.28,
            -MEMORY_DEPTH_M,
          ]}
        >
          <sphereGeometry args={[0.07, 16, 12]} />
          <meshBasicMaterial color={COLOR_MEMORY} />
        </mesh>
      ))}
    </group>
  );
}
