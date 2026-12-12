import assert from "node:assert/strict";
import { test } from "node:test";
import {
  CABIN_CHECK_ID,
  buildFocusQueue,
  formatCountdown,
  isPhaseComplete,
  nextPhase,
  phaseFilter,
  rankItems,
} from "../lib/trip-queue.ts";

const base = {
  tripId: "trip_1",
  quantity: 1,
  isPerishable: false,
  priority: "NORMAL",
  iconKey: "box",
  status: "PENDING",
  locationNote: null,
  remindCount: 0,
  updatedAt: "2026-12-12T00:00:00.000Z",
};

let seq = 0;
function item(overrides) {
  seq += 1;
  return {
    ...base,
    id: `item_${seq}`,
    name: `Item ${seq}`,
    assignedTo: "mem_ayah",
    category: "ESSENTIAL",
    storageZone: "CABIN",
    offloadPolicy: "MUST_OFFLOAD",
    ...overrides,
  };
}

test("PRE_DEPARTURE / TRANSIT / STAY hide PACKED items", () => {
  const items = [
    item({ status: "PENDING" }),
    item({ status: "PACKED" }),
  ];
  for (const phase of ["PRE_DEPARTURE", "TRANSIT", "STAY"]) {
    assert.deepEqual(
      phaseFilter(items, phase, "all").map((i) => i.status),
      ["PENDING"],
      phase,
    );
  }
});

test("ARRIVAL_OFFLOADING keeps only MUST_OFFLOAD; checkout phases keep ROOM/CHECKOUT_ONLY", () => {
  const must = item({ offloadPolicy: "MUST_OFFLOAD" });
  const stay = item({ offloadPolicy: "STAY_IN_VEHICLE" });
  const room = item({ storageZone: "ROOM", offloadPolicy: "STAY_IN_VEHICLE" });
  const checkout = item({ offloadPolicy: "CHECKOUT_ONLY" });

  assert.deepEqual(
    phaseFilter([must, stay, room, checkout], "ARRIVAL_OFFLOADING", "all").map(
      (i) => i.id,
    ),
    [must.id],
  );
  for (const phase of ["PRE_CHECKOUT", "FINAL_SWEEP"]) {
    assert.deepEqual(
      phaseFilter([must, stay, room, checkout], phase, "all").map((i) => i.id),
      [room.id, checkout.id],
      phase,
    );
  }
});

test("member filter narrows to one owner", () => {
  const ayah = item({ assignedTo: "mem_ayah" });
  const ibu = item({ assignedTo: "mem_ibu" });
  assert.deepEqual(
    phaseFilter([ayah, ibu], "TRANSIT", "mem_ibu").map((i) => i.id),
    [ibu.id],
  );
  assert.equal(phaseFilter([ayah, ibu], "TRANSIT", "all").length, 2);
});

test("ARRIVAL_OFFLOADING ranks perishable first, then remindCount, then priority, then order", () => {
  const normal = item({ priority: "NORMAL" });
  const critical = item({ priority: "CRITICAL" });
  const perishable = item({ isPerishable: true, priority: "NORMAL" });
  const reminded = item({ remindCount: 2, priority: "CRITICAL" });

  assert.deepEqual(
    rankItems([normal, critical, perishable, reminded], "ARRIVAL_OFFLOADING").map(
      (i) => i.id,
    ),
    [perishable.id, critical.id, normal.id, reminded.id],
  );
});

test("a LATER'd perishable is deferred behind undecided cards", () => {
  const fresh = item({ priority: "CRITICAL" });
  const deferred = item({ isPerishable: true, remindCount: 1 });
  assert.deepEqual(
    rankItems([deferred, fresh], "ARRIVAL_OFFLOADING").map((i) => i.id),
    [fresh.id, deferred.id],
  );
});

test("PACKED ranks last and buildFocusQueue drops it", () => {  const pending = item();
  const packed = item({ status: "PACKED" });
  const phase = "TRANSIT";
  assert.deepEqual(
    rankItems([packed, pending], phase).map((i) => i.id),
    [pending.id, packed.id],
  );
  assert.deepEqual(
    buildFocusQueue([packed, pending], phase, "all", false).map((card) =>
      card.kind === "item" ? card.item.id : card.id,
    ),
    [pending.id],
  );
});

test("ARRIVAL_OFFLOADING appends the Cabin Clean Check card until checked", () => {
  const one = item({ assignedTo: "mem_ibu" });
  const queue = buildFocusQueue([one], "ARRIVAL_OFFLOADING", "all", false);
  assert.equal(queue.length, 2);
  assert.deepEqual(queue[1], { kind: "cabin", id: CABIN_CHECK_ID });
  assert.equal(
    buildFocusQueue([one], "ARRIVAL_OFFLOADING", "all", true).length,
    1,
  );
  // A member filter never shows the shared cabin card.
  assert.deepEqual(
    buildFocusQueue([one], "ARRIVAL_OFFLOADING", "mem_ibu", false).map(
      (card) => (card.kind === "item" ? card.item.id : card.id),
    ),
    [one.id],
  );
});

test("isPhaseComplete needs every required item PACKED", () => {
  const pending = item({ status: "PENDING" });
  const packed = item({ status: "PACKED" });
  assert.equal(isPhaseComplete([pending, packed], "ARRIVAL_OFFLOADING"), false);
  assert.equal(isPhaseComplete([packed], "ARRIVAL_OFFLOADING"), true);
  assert.equal(isPhaseComplete([], "TRANSIT"), true);
  assert.equal(isPhaseComplete([pending], "DRAFT"), false);
});

test("nextPhase is strictly one step forward", () => {
  const chain = [
    "DRAFT",
    "PRE_DEPARTURE",
    "TRANSIT",
    "ARRIVAL_OFFLOADING",
    "STAY",
    "PRE_CHECKOUT",
    "FINAL_SWEEP",
    "COMPLETED",
  ];
  for (let index = 0; index < chain.length - 1; index += 1) {
    assert.equal(nextPhase(chain[index]), chain[index + 1]);
  }
  assert.equal(nextPhase("COMPLETED"), null);
});

test("formatCountdown clamps at zero and survives bad dates", () => {
  const now = Date.parse("2026-12-12T06:00:00.000Z");
  assert.deepEqual(formatCountdown("2026-12-12T08:30:00.000Z", now), {
    h: 2,
    m: 30,
  });
  assert.deepEqual(formatCountdown("2026-12-12T05:00:00.000Z", now), {
    h: 0,
    m: 0,
  });
  assert.deepEqual(formatCountdown("not-a-date", now), { h: 0, m: 0 });
});
