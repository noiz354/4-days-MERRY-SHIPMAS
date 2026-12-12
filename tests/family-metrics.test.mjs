import assert from "node:assert/strict";
import { test } from "node:test";

// `npm test` runs with --experimental-strip-types (Node 24), same as
// tests/trip-wire.test.mjs. If the module fails to load the suite must FAIL,
// never silently pass — a test that never runs is not coverage.
const mod = await import("../lib/family-metrics.ts");
const { pctOf, familyTotals, zoneBreakdown, memberMetrics, roleSubtitle } = mod;

  const ayah = { id: "ayah", displayName: "Ayah", role: "ayah", ageGroup: "ADULT", roleTag: "DRIVER" };
  const ibu = { id: "ibu", displayName: "Ibu", role: "ibu", ageGroup: "ADULT", roleTag: "COPILOT" };
  const anak = { id: "anak", displayName: "Anak", role: "anak", ageGroup: "KID", roleTag: "PASSENGER" };

  const mk = (assignedTo, storageZone, status) => ({
    id: `${assignedTo}-${storageZone}-${status}`,
    tripId: "trip1",
    name: "x",
    assignedTo,
    category: "ESSENTIAL",
    storageZone,
    offloadPolicy: "MUST_OFFLOAD",
    isPerishable: false,
    priority: "NORMAL",
    iconKey: "box",
    quantity: 1,
    status,
    locationNote: null,
    remindCount: 0,
    updatedAt: "2026-12-12T07:00:00.000Z",
  });

  // Demo Trip mirror: 8 items, 2 PACKED (mock/server.mjs seed).
  const items = [
    mk(ayah.id, "TRUNK", "PENDING"),
    mk(ibu.id, "CABIN", "PENDING"),
    mk(ibu.id, "CABIN", "PENDING"),
    mk(ayah.id, "PERSONAL_BAG", "PENDING"),
    mk(anak.id, "CABIN", "PENDING"),
    mk(ayah.id, "TRUNK", "PENDING"),
    mk(ayah.id, "CABIN", "PACKED"),
    mk(ibu.id, "ROOM", "PACKED"),
  ];

  test("pctOf: 2/8 → 25, empty → 0, 3/8 → 38", () => {
    assert.equal(pctOf(2, 8), 25);
    assert.equal(pctOf(0, 0), 0);
    assert.equal(pctOf(3, 8), 38);
  });

  test("familyTotals mirror demo trip 25%", () => {
    assert.deepEqual(familyTotals(items), { packed: 2, total: 8, pct: 25 });
    assert.deepEqual(familyTotals([]), { packed: 0, total: 0, pct: 0 });
  });

  test("zoneBreakdown: CABIN 1/4, TRUNK 0/2, ROOM_OR_BAG 1/2", () => {
    const zones = zoneBreakdown(items);
    assert.deepEqual(
      zones.map((z) => z.zone),
      ["CABIN", "TRUNK", "ROOM_OR_BAG"],
    );
    assert.deepEqual(zones[0], { zone: "CABIN", packed: 1, total: 4, pct: 25 });
    assert.deepEqual(zones[1], { zone: "TRUNK", packed: 0, total: 2, pct: 0 });
    assert.deepEqual(zones[2], { zone: "ROOM_OR_BAG", packed: 1, total: 2, pct: 50 });
  });

  test("memberMetrics preserve order with honest per-Member ratios", () => {
    const metrics = memberMetrics([ayah, ibu, anak], items);
    assert.deepEqual(
      metrics.map((m) => [m.member.id, m.packed, m.total]),
      [
        ["ayah", 1, 4],
        ["ibu", 1, 3],
        ["anak", 0, 1],
      ],
    );
    assert.equal(metrics[0].pct, 25);
    assert.equal(metrics[1].pct, 33);
    assert.equal(metrics[2].pct, 0);
  });

  test("roleSubtitle EN/ID + fallback", () => {
    assert.equal(roleSubtitle(ayah, "en"), "Ayah — Logistics & Vehicle");
    assert.equal(roleSubtitle(ibu, "en"), "Ibu — Kids, Snacks & Meds");
    assert.equal(roleSubtitle(anak, "id"), "Anak — Misi Seru");
    const guest = { id: "g", displayName: "Guest", role: "guest", ageGroup: "ADULT" };
    assert.equal(roleSubtitle(guest, "en"), "guest");
  });
