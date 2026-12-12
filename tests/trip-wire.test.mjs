import assert from "node:assert/strict";
import { test } from "node:test";
import {
  mergeItem,
  readItemEvent,
  readItemId,
  readPhaseEvent,
  readStopEvent,
} from "../lib/trip-wire.ts";

const item = {
  id: "item_1",
  tripId: "trip_1",
  status: "PENDING",
  updatedAt: "2026-12-12T06:00:00.000Z",
};

test("readItemEvent accepts a valid SSE item and rejects junk", () => {
  assert.deepEqual(readItemEvent({ item }), item);
  assert.equal(readItemEvent({ item: { id: "x" } }), null);
  assert.equal(readItemEvent({ item: { ...item, status: "LOST" } }), null);
  assert.equal(readItemEvent("nope"), null);
});

test("mergeItem keeps the local optimistic item while the server is older", () => {
  const local = { ...item, status: "PACKED", updatedAt: "2026-12-12T06:00:02.000Z" };
  assert.equal(mergeItem(item, local), local);
  const newer = { ...item, updatedAt: "2026-12-12T06:00:03.000Z" };
  assert.equal(mergeItem(newer, local), newer);
});

test("readPhaseEvent and readItemId narrow the payload", () => {
  assert.equal(readPhaseEvent({ phase: "STAY" }), "STAY");
  assert.equal(readPhaseEvent({ phase: "NOPE" }), null);
  assert.equal(readItemId({ itemId: "item_1" }), "item_1");
  assert.equal(readItemId({}), null);
});

test("readStopEvent requires a known status, a place, and a duration", () => {
  const stop = {
    id: "stop_1",
    tripId: "trip_1",
    status: "ACTIVE",
    place: { id: "plc_1", name: "SPBU KM 88", lat: -6.75, lng: 107.4 },
    plannedDurationMin: 15,
    stopType: "FUEL",
    startedAt: null,
    completedAt: null,
  };
  assert.deepEqual(readStopEvent({ stop }), stop);
  assert.equal(readStopEvent({ stop: { ...stop, status: "WHY" } }), null);
  assert.equal(readStopEvent({ stop: { ...stop, place: undefined } }), null);
  assert.equal(readStopEvent({ stop: { ...stop, plannedDurationMin: "15" } }), null);
});
