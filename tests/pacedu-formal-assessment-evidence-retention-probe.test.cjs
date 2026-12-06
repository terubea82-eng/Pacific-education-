"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

function source(file) {
  return fs.readFileSync(path.join(__dirname, "..", "src", "js", file), "utf8");
}

test("formal assessment audio preserves all home-submission records", () => {
  const text = source("assessments.js");
  assert.doesNotMatch(text, /items\.slice\s*\(\s*-100\s*\)/,
    "formal assessment audio must not truncate the shared home-submission history");
});

test("formal assessment audio does not replace malformed home-submission bytes", () => {
  const text = source("assessments.js");
  assert.doesNotMatch(text, /catch\s*\([^)]*\)\s*\{\s*items\s*=\s*\[\s*\]\s*;?\s*\}/,
    "malformed shared evidence must be reported and preserved, not treated as an empty collection");
});

test("teacher two-resource workspace distinguishes malformed evidence from valid empty evidence", () => {
  const text = source("paceduTeacherTwoResourceWorkspace.js");
  assert.doesNotMatch(text, /catch\s*\([^)]*\)\s*\{\s*return\s*\[\s*\]\s*;?\s*\}/,
    "a read failure must not silently present prior reviewed evidence as absent");
});
