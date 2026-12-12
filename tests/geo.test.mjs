import assert from "node:assert/strict";
import { test } from "node:test";
import {
  estimateDurationMin,
  formatDuration,
  projectToSvg,
  routeDistanceKm,
  distanceKm,
  isLatLng,
} from "../lib/geo.ts";
import { searchPlaces } from "../lib/places.ts";

const jakarta = { lat: -6.2088, lng: 106.8456 };
const lembang = { lat: -6.8118, lng: 107.6175 };
const restArea = { name: "Rest Area KM 57", lat: -6.7, lng: 107.3 };

test("distanceKm measures Jakarta → Lembang in the expected range", () => {
  const km = distanceKm(jakarta, lembang);
  assert.ok(km > 100 && km < 120, `unexpected ${km}`);
  assert.equal(Math.round(distanceKm(jakarta, jakarta)), 0);
});

test("routeDistanceKm sums via stops and stays 0 for a single point", () => {
  const direct = routeDistanceKm([jakarta, lembang]);
  const viaStop = routeDistanceKm([jakarta, restArea, lembang]);
  assert.ok(viaStop > direct, `${viaStop} should exceed ${direct}`);
  assert.equal(routeDistanceKm([jakarta]), 0);
  assert.equal(routeDistanceKm([]), 0);
});

test("estimateDurationMin uses the 45 km/h route profile", () => {
  assert.equal(estimateDurationMin(0), 0);
  assert.equal(estimateDurationMin(45), 60);
  assert.equal(estimateDurationMin(90), 120);
});

test("projectToSvg keeps every point inside the padded box", () => {
  const points = projectToSvg([jakarta, restArea, lembang], 320, 200, 28);
  assert.equal(points.length, 3);
  for (const point of points) {
    assert.ok(point.x >= 28 && point.x <= 292);
    assert.ok(point.y >= 28 && point.y <= 172);
  }
  assert.notDeepEqual(points[0], points[2]);
});

test("formatDuration renders EN and ID hour labels", () => {
  assert.equal(formatDuration(155, "en"), "2h 35m");
  assert.equal(formatDuration(155, "id"), "2j 35mnt");
  assert.equal(formatDuration(25, "en"), "25m");
  assert.equal(formatDuration(0, "en"), "—");
});

test("isLatLng rejects malformed coordinates", () => {
  assert.equal(isLatLng(jakarta), true);
  assert.equal(isLatLng({ lat: 91, lng: 0 }), false);
  assert.equal(isLatLng({ lat: "1", lng: 2 }), false);
  assert.equal(isLatLng(null), false);
});

test("searchPlaces finds the Rest Area and ignores blank queries", () => {
  assert.equal(searchPlaces("  ").length, 0);
  assert.equal(searchPlaces("rest area")[0]?.name, "Rest Area KM 57");
  assert.ok(searchPlaces("bandung").some((place) => place.name === "Bandung"));
});
