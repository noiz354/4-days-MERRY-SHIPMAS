import assert from "node:assert/strict";
import { test } from "node:test";
import { phaseStepNumber, resolveJoinRedirect } from "../lib/join-utils.ts";

test("phaseStepNumber maps all eight Phases to 1–8", () => {
  assert.equal(phaseStepNumber("DRAFT"), 1);
  assert.equal(phaseStepNumber("ARRIVAL_OFFLOADING"), 4);
  assert.equal(phaseStepNumber("COMPLETED"), 8);
});

test("resolveJoinRedirect sends kids to /kid and adults by Phase", () => {
  assert.equal(resolveJoinRedirect("KID", "TRANSIT"), "/kid");
  assert.equal(resolveJoinRedirect("TODDLER", "DRAFT"), "/kid");
  assert.equal(resolveJoinRedirect("ADULT", "DRAFT"), "/plan");
  assert.equal(resolveJoinRedirect("SENIOR", "COMPLETED"), "/debrief");
  assert.equal(resolveJoinRedirect("ADULT", "STAY"), "/trip");
});
