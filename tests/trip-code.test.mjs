import assert from "node:assert/strict";
import { test } from "node:test";
import {
  formatTripCode,
  joinUrl,
  normalizeTripCode,
} from "../lib/trip-code.ts";

test("formatTripCode spaces six digits and preserves leading zeros", () => {
  assert.equal(formatTripCode("482910"), "482 • 910");
  assert.equal(formatTripCode("004821"), "004 • 821");
  assert.equal(formatTripCode("482-910"), "482 • 910");
});

test("normalizeTripCode strips noise and never exceeds six digits", () => {
  assert.equal(normalizeTripCode(" 482 910 "), "482910");
  assert.equal(normalizeTripCode("004821999"), "004821");
  assert.equal(normalizeTripCode("abc"), "");
});

test("formatTripCode leaves a non-six-digit code untouched", () => {
  assert.equal(formatTripCode("48291"), "48291");
  assert.equal(formatTripCode(""), "");
});

test("joinUrl points at /join with the digits only", () => {
  assert.equal(joinUrl("482 910"), "/join?join=482910");
});
