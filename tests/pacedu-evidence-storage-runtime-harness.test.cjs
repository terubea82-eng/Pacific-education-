"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const sourcePath = path.join(__dirname, "..", "src", "js", "pacificEducationTeacherReviewQueue.js");
const source = fs.readFileSync(sourcePath, "utf8");
const KEY = "pacificEducationActivityResponses";

function loadReviewQueue(initialRaw, options = {}) {
  let raw = initialRaw;
  const writes = [];
  const localStorage = {
    getItem(key) { return key === KEY ? raw : null; },
    setItem(key, value) {
      if (options.failWrites) throw new Error("synthetic quota exceeded");
      if (key === KEY) raw = String(value);
      writes.push({ key, value: String(value) });
    }
  };
  const document = {
    addEventListener() {},
    dispatchEvent() {},
    getElementById() { return null; }
  };
  const window = { localStorage };
  const context = {
    window, document,
    CustomEvent: function CustomEvent(type, init) { this.type = type; this.detail = init && init.detail; },
    Date, JSON, Array, Object, String, Number, Math
  };
  vm.runInNewContext(source, context, { filename: sourcePath });
  return { api: window.PacificEducationTeacherReview, getRaw: () => raw, writes };
}

test("actual teacher review writer preserves every older learner record when reviewing record 501", () => {
  const records = Array.from({ length: 501 }, (_, i) => ({
    responseId: "synthetic-" + (i + 1),
    response: "synthetic learner evidence " + (i + 1),
    reviewStatus: "pending-teacher-review"
  }));
  const harness = loadReviewQueue(JSON.stringify(records));
  harness.api.review(500, "approved");
  const saved = JSON.parse(harness.getRaw());
  assert.equal(saved.length, 501, "review must not truncate the evidence history");
  assert.equal(saved[0].responseId, "synthetic-1", "oldest learner evidence must remain");
  assert.equal(saved[500].reviewStatus, "teacher-approved", "requested review status must persist");
});

test("malformed shared storage is left byte-for-byte unchanged by a review attempt", () => {
  const malformed = "{synthetic-invalid-json";
  const harness = loadReviewQueue(malformed);
  harness.api.review(0, "approved");
  assert.equal(harness.getRaw(), malformed);
  assert.equal(harness.writes.length, 0);
});

test("a synthetic storage quota failure does not replace the original shared evidence", () => {
  const records = [{ responseId: "synthetic-preserved", reviewStatus: "pending-teacher-review" }];
  const original = JSON.stringify(records);
  const harness = loadReviewQueue(original, { failWrites: true });
  harness.api.review(0, "approved");
  assert.equal(harness.getRaw(), original);
});
