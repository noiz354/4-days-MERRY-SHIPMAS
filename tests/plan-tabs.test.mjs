import assert from "node:assert/strict";
import { test } from "node:test";
import { coreCount, itemsInTab, tabCounts } from "../lib/plan-tabs.ts";

/** Same 10-item shape as the mock `PLAN_TEMPLATE`. */
const items = [
  { name: "Koper keluarga", storageZone: "TRUNK", offloadPolicy: "MUST_OFFLOAD", isCoreMustHave: true },
  { name: "Tas obat", storageZone: "CABIN", offloadPolicy: "MUST_OFFLOAD", isCoreMustHave: true },
  { name: "Dokumen & STNK", storageZone: "CABIN", offloadPolicy: "STAY_IN_VEHICLE", isCoreMustHave: true },
  { name: "Susu & buah", storageZone: "CABIN", offloadPolicy: "MUST_OFFLOAD", isCoreMustHave: true },
  { name: "Charger HP", storageZone: "PERSONAL_BAG", offloadPolicy: "MUST_OFFLOAD", isCoreMustHave: true },
  { name: "Botol minum anak", storageZone: "CABIN", offloadPolicy: "STAY_IN_VEHICLE", isCoreMustHave: true },
  { name: "Lampu emergency", storageZone: "TRUNK", offloadPolicy: "STAY_IN_VEHICLE", fromPastTrip: true },
  { name: "Baju ganti", storageZone: "TRUNK", offloadPolicy: "MUST_OFFLOAD" },
  { name: "Perlengkapan mandi", storageZone: "ROOM", offloadPolicy: "CHECKOUT_ONLY" },
  { name: "Jas hujan", storageZone: "TRUNK", offloadPolicy: "STAY_IN_VEHICLE" },
];

test("tabCounts matches the 6 / 5 / 5 / 4 / 1 seed", () => {
  assert.deepEqual(tabCounts(items), {
    CORE: 6,
    CABIN: 5,
    TRUNK: 5,
    VEHICLE: 4,
    PAST: 1,
  });
  assert.equal(coreCount(items), 6);
});

test("an item may appear in more than one tab (Dokumen & STNK)", () => {
  const doc = items[2];
  assert.equal(itemsInTab([doc], "CORE").length, 1);
  assert.equal(itemsInTab([doc], "CABIN").length, 1);
  assert.equal(itemsInTab([doc], "VEHICLE").length, 1);
  assert.equal(itemsInTab([doc], "TRUNK").length, 0);
});

test("room items land in Trunk and zero-count tabs still exist", () => {
  assert.equal(itemsInTab(items, "TRUNK").length, 5);
  assert.deepEqual(tabCounts([]), {
    CORE: 0,
    CABIN: 0,
    TRUNK: 0,
    VEHICLE: 0,
    PAST: 0,
  });
});
