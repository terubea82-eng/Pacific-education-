"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

function source(file) {
  return fs.readFileSync(path.join(__dirname, "..", "src", "js", file), "utf8");
}

test("Role Activity evidence writer has no silent fixed 500-record review-queue cap", () => {
  const text = source("pacificEducationRoleActivityPacks.js");
  assert.doesNotMatch(text, /reviewRows\.slice\s*\(\s*-500\s*\)/,
    "role activity must not silently discard older teacher-review evidence");
});

test("Role Activity malformed evidence is not converted into an empty store", () => {
  const text = source("pacificEducationRoleActivityPacks.js");
  assert.doesNotMatch(text, /function\s+readAll\s*\([\s\S]{0,900}?catch\s*\([^)]*\)\s*\{\s*return\s*\{\s*\}\s*;?\s*\}/,
    "malformed evidence must be surfaced, not treated as an empty evidence set");
});

test("Teacher Quick Manual Answer has no silent fixed 500-record evidence cap", () => {
  const text = source("pacificEducationTeacherQuickManualAnswer.js");
  assert.doesNotMatch(text, /responses\.slice\s*\(\s*-500\s*\)/,
    "manual teacher entries must not discard older learner evidence");
});

test("Teacher Quick Manual Answer does not silently replace malformed evidence with fallback", () => {
  const text = source("pacificEducationTeacherQuickManualAnswer.js");
  assert.doesNotMatch(text, /catch\s*\(_\)\s*\{\s*return\s+fallback\s*;?\s*\}/,
    "malformed shared evidence must be reported and left unchanged");
});
