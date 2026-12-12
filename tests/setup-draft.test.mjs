import assert from "node:assert/strict";
import { test } from "node:test";
import {
  MAX_ADDITIONAL_MEMBERS,
  computeDurationDays,
  defaultAgeGroup,
  defaultSchedule,
  draftFromVoice,
  isRosterFull,
  isVehicleType,
  loadDraft,
  namedPlace,
  toggleSpecialNeed,
  validateMemberName,
  validateStep3,
  withMember,
  withoutMember,
} from "../lib/setup-draft.ts";

const member = (name) => ({
  displayName: name,
  role: "anak",
  ageGroup: "KID",
  specialNeeds: [],
});

test("validateMemberName rejects empty and over-long names", () => {
  assert.equal(validateMemberName(""), "required");
  assert.equal(validateMemberName("   "), "required");
  assert.equal(validateMemberName("x".repeat(41)), "max");
  assert.equal(validateMemberName("x".repeat(40)), null);
  assert.equal(validateMemberName("Anak"), null);
});

test("defaultAgeGroup maps a child to KID and everyone else to ADULT", () => {
  assert.equal(defaultAgeGroup("anak"), "KID");
  assert.equal(defaultAgeGroup("ibu"), "ADULT");
  assert.equal(defaultAgeGroup("lainnya"), "ADULT");
});

test("toggleSpecialNeed adds once and removes the same need", () => {
  assert.deepEqual(toggleSpecialNeed([], "alergi"), ["alergi"]);
  assert.deepEqual(toggleSpecialNeed(["alergi"], "mabuk-darat"), [
    "alergi",
    "mabuk-darat",
  ]);
  assert.deepEqual(toggleSpecialNeed(["alergi"], "alergi"), []);
});

test("withMember stops at 7 additional Members", () => {
  let roster = [];
  for (let index = 0; index < 9; index += 1) {
    roster = withMember(roster, member(`M${index}`));
  }
  assert.equal(roster.length, MAX_ADDITIONAL_MEMBERS);
  assert.equal(isRosterFull(roster), true);
  assert.equal(withMember(roster, member("extra")).length, MAX_ADDITIONAL_MEMBERS);
});

test("withoutMember removes one Member by index", () => {
  const roster = [member("A"), member("B"), member("C")];
  assert.deepEqual(
    withoutMember(roster, 0).map((value) => value.displayName),
    ["B", "C"],
  );
  assert.equal(withoutMember(roster, 99).length, 3);
});

test("draftFromVoice caps a voice payload at the roster limit", () => {
  const voice = {
    members: Array.from({ length: 9 }, (_, index) => ({
      displayName: `M${index}`,
      role: "anak",
      ageGroup: "KID",
      specialNeeds: ["mabuk-darat"],
    })),
  };
  const patch = draftFromVoice(voice);
  assert.equal(patch.members.length, MAX_ADDITIONAL_MEMBERS);
  assert.deepEqual(patch.members[0].specialNeeds, ["mabuk-darat"]);
});

test("loadDraft without a window returns an empty draft copy", () => {
  const draft = loadDraft();
  assert.deepEqual(draft.members, []);
  assert.equal(draft.lastStep, 1);
  draft.members.push(member("leak"));
  assert.deepEqual(loadDraft().members, []);
});

test("computeDurationDays counts the departure day and rejects bad ranges", () => {
  assert.equal(computeDurationDays("2026-12-13T06:00", "2026-12-14T11:00"), 2);
  assert.equal(computeDurationDays("2026-12-13T06:00", "2026-12-13T18:00"), 1);
  assert.equal(computeDurationDays("2026-12-13T06:00", "2026-12-13T06:00"), 0);
  assert.equal(computeDurationDays("2026-12-14T11:00", "2026-12-13T06:00"), 0);
  assert.equal(computeDurationDays("", "2026-12-14T11:00"), 0);
  assert.equal(computeDurationDays("not-a-date", "2026-12-14T11:00"), 0);
});

test("defaultSchedule is tomorrow 06:00 to the day after at 11:00", () => {
  const schedule = defaultSchedule(new Date(2026, 11, 12, 15, 30));
  assert.deepEqual(schedule, {
    departureAt: "2026-12-13T06:00",
    checkoutAt: "2026-12-14T11:00",
  });
});

test("validateStep3 flags empty route then a non-positive schedule", () => {
  const route = validateStep3({
    originName: " ",
    destinationName: "",
    departureAt: "2026-12-13T06:00",
    checkoutAt: "2026-12-14T11:00",
  });
  assert.equal(route.ok, false);
  assert.deepEqual(route.errors, { origin: "route", destination: "route" });
  assert.equal(route.first, "origin");

  const schedule = validateStep3({
    originName: "Jakarta",
    destinationName: "Lembang",
    departureAt: "2026-12-14T11:00",
    checkoutAt: "2026-12-13T06:00",
  });
  assert.equal(schedule.ok, false);
  assert.deepEqual(schedule.errors, { checkoutAt: "schedule" });
  assert.equal(schedule.first, "checkoutAt");

  const valid = validateStep3({
    originName: "Jakarta",
    destinationName: "Lembang",
    departureAt: "2026-12-13T06:00",
    checkoutAt: "2026-12-14T11:00",
  });
  assert.deepEqual(valid, { ok: true, durationDays: 2 });
});

test("namedPlace keeps map coordinates until the typed name changes", () => {
  const mapped = { name: "Jakarta", lat: -6.2, lng: 106.8 };
  assert.equal(namedPlace("Jakarta", mapped), mapped);
  assert.deepEqual(namedPlace("Bandung", mapped), { name: "Bandung" });
  assert.equal(namedPlace("   ", mapped), null);
});

test("isVehicleType accepts only the five chips", () => {
  for (const value of ["MPV", "SUV", "Sedan", "Kereta", "Pesawat"]) {
    assert.equal(isVehicleType(value), true);
  }
  assert.equal(isVehicleType("Bus"), false);
  assert.equal(isVehicleType(""), false);
});
