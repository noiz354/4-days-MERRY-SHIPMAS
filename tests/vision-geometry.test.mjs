import assert from "node:assert/strict";
import { test } from "node:test";
import {
  box2dToPercent,
  visionItemPayload,
} from "../lib/vision-geometry.ts";

const charger = {
  label: "Charger HP",
  owner: "Ayah",
  confidence: 0.86,
  area: "jok tengah",
  box_2d: [180, 300, 420, 610],
  action: "WARNING_FOUND",
  matchedItemId: null,
};

test("box2dToPercent maps vehicle mock boxes to exact percentages", () => {
  assert.deepEqual(box2dToPercent([180, 300, 420, 610]), {
    left: 30,
    top: 18,
    width: 31,
    height: 24,
  });
  assert.deepEqual(box2dToPercent([510, 90, 700, 340]), {
    left: 9,
    top: 51,
    width: 25,
    height: 19,
  });
});

test("visionItemPayload returns exactly 5 keys per context, never imageBase64", () => {
  const vehicle = visionItemPayload(charger, "mem_1", "VEHICLE_OFFLOAD");
  assert.deepEqual(Object.keys(vehicle).sort(), [
    "assignedTo",
    "category",
    "name",
    "offloadPolicy",
    "storageZone",
  ]);
  assert.equal(vehicle.name, "Charger HP");
  assert.equal(vehicle.assignedTo, "mem_1");
  assert.equal(vehicle.category, "ESSENTIAL");
  assert.equal(vehicle.storageZone, "CABIN");
  assert.equal(vehicle.offloadPolicy, "MUST_OFFLOAD");
  assert.equal("imageBase64" in vehicle, false);

  const room = visionItemPayload(charger, "mem_1", "ROOM_CHECKOUT");
  assert.equal(room.storageZone, "ROOM");
  assert.equal(room.offloadPolicy, "CHECKOUT_ONLY");
});
