"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

function source(file) {
  return fs.readFileSync(path.join(__dirname, "..", "src", "js", file), "utf8");
}

test("Home / Absence submissions do not silently cap retained records at 100", () => {
  const text = source("pacificEducationHomeSubmission.js");
  assert.doesNotMatch(text, /items\.slice\s*\(\s*-100\s*\)/,
    "home submissions and review updates must not discard older evidence");
});

test("Home / Absence submissions do not silently treat malformed evidence as empty", () => {
  const text = source("pacificEducationHomeSubmission.js");
  assert.doesNotMatch(text, /function\s+read\s*\(\s*\)\s*\{[\s\S]{0,250}?catch\s*\([^)]*\)\s*\{\s*return\s*\[\s*\]\s*;?\s*\}/,
    "malformed home evidence must be reported and left unchanged");
});

test("evidence-based ability does not silently treat malformed learner evidence as empty", () => {
  const text = source("pacificEducationEvidenceBasedAbility.js");
  assert.doesNotMatch(text, /function\s+read\s*\([^)]*\)\s*\{[\s\S]{0,250}?catch\s*\([^)]*\)\s*\{\s*return\s+fallback\s*;?\s*\}/,
    "malformed evidence must not be interpreted as no learner evidence");
});

test("evidence-based ability does not silently cap term marks or review history at 2000", () => {
  const text = source("pacificEducationEvidenceBasedAbility.js");
  assert.doesNotMatch(text, /items\.slice\s*\(\s*-2000\s*\)/,
    "teacher-marked term evidence and review history must retain their full record set");
});
