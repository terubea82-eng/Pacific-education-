"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

function source(file) {
  return fs.readFileSync(path.join(__dirname, "..", "src", "js", file), "utf8");
}

test("camera evidence does not treat malformed shared evidence as an empty list", () => {
  const text = source("pacificEducationCameraEvidence.js");
  assert.doesNotMatch(text, /function\s+readItems\s*\([\s\S]{0,500}?catch\s*\([^)]*\)\s*\{\s*return\s*\[\s*\]\s*;?\s*\}/,
    "malformed evidence must not be silently replaced when a photo is appended");
});

test("teacher review queue does not silently cap shared evidence at 500", () => {
  const text = source("pacificEducationTeacherReviewQueue.js");
  assert.doesNotMatch(text, /JSON\.stringify\s*\(\s*v\.slice\s*\(\s*-500\s*\)\s*\)/,
    "review updates must preserve older learner and photo evidence");
});

test("teacher review queue does not silently convert malformed evidence to an empty list", () => {
  const text = source("pacificEducationTeacherReviewQueue.js");
  assert.doesNotMatch(text, /function\s+read\s*\([^)]*\)\s*\{[\s\S]{0,500}?catch\s*\([^)]*\)\s*\{\s*return\s*\[\s*\]\s*;?\s*\}/,
    "review must stop and surface malformed storage rather than overwrite it");
});
