import assert from "node:assert/strict";
import { test } from "node:test";
import {
  MAX_ADDITIONAL_MEMBERS,
  defaultAgeGroup,
  draftFromVoice,
  isRosterFull,
  loadDraft,
  toggleSpecialNeed,
  validateMemberName,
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
