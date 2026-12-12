import assert from "node:assert/strict";
import { test } from "node:test";
import { box2dToScene } from "../lib/webar-projection.ts";

const TOL = 1e-3;
function close(actual, expected) {
  assert.ok(
    Math.abs(actual - expected) <= TOL,
    `expected ${expected}, got ${actual}`,
  );
}

test("box2dToScene projects a left-of-center box to negative x (perspective frustum)", () => {
  // [180,300,420,610]: centerX = (300+610)/2000 = 0.455 < 0.5 -> x NEGATIVE.
  const { position, size } = box2dToScene([180, 300, 420, 610], {
    depth: 2,
    fovDeg: 50,
    aspect: 4 / 3,
  });
  close(position[0], -0.1119);
  close(position[1], 0.3730);
  assert.equal(position[2], -2);
  close(size[0], 0.7710);
  close(size[1], 0.4477);
  assert.equal(size[2], 0.06);
  assert.ok(position[0] < 0, "centerX < 50% must yield negative x");
});

test("box2dToScene derives aspect from frameSize when given", () => {
  const wide = box2dToScene([510, 90, 700, 340], {
    depth: 2,
    fovDeg: 50,
    aspect: 1024 / 576,
  });
  const narrow = box2dToScene([510, 90, 700, 340], {
    depth: 2,
    fovDeg: 50,
    aspect: 4 / 3,
  });
  // Wider aspect -> wider view -> larger |x| and width size.
  assert.ok(Math.abs(wide.position[0]) > Math.abs(narrow.position[0]));
  assert.ok(wide.size[0] > narrow.size[0]);
  // Same height regardless of aspect.
  close(wide.position[1], narrow.position[1]);
});

test("box2dToScene defaults: depth 2, fov 50, aspect 4/3", () => {
  const a = box2dToScene([180, 300, 420, 610]);
  const b = box2dToScene([180, 300, 420, 610], {
    depth: 2,
    fovDeg: 50,
    aspect: 4 / 3,
  });
  assert.deepEqual(a, b);
});
