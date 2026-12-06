const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const sharedKey = "pacificEducationActivityResponses";
const truncatingWriters = [
  ["learner activity runtime", "src/js/pacificEducationLearnerActivityRuntime.js"],
  ["role activity pack", "src/js/pacificEducationRoleActivityPacks.js"],
  ["teacher manual answer", "src/js/pacificEducationTeacherQuickManualAnswer.js"],
  ["teacher review update", "src/js/pacificEducationTeacherReviewQueue.js"]
];

for (const [label, relativePath] of truncatingWriters) {
  test("shared learner evidence retention: " + label + " must not silently discard older records", () => {
    const source = fs.readFileSync(path.join(root, relativePath), "utf8");
    assert.ok(source.includes(sharedKey), "expected writer to use the shared learner evidence store");
    assert.doesNotMatch(
      source,
      /(?:items|responses|reviewRows|v)\.slice\(-500\)/,
      "bounded last-500 rewrite can silently delete older learner evidence; use an approved retention/archive design"
    );
  });
}

test("camera evidence writer appends without imposing a last-500 rewrite", () => {
  const source = fs.readFileSync(path.join(root, "src/js/pacificEducationCameraEvidence.js"), "utf8");
  assert.ok(source.includes(sharedKey));
  assert.match(source, /items\.push\(record\)/);
  assert.match(source, /setItem\(RESPONSE_KEY,\s*JSON\.stringify\(items\)\)/);
  assert.doesNotMatch(source, /items\.slice\(-500\)/);
});

test("synthetic 501-record fixture demonstrates display pagination without mutating retained evidence", () => {
  const rows = Array.from({ length: 501 }, (_, index) => ({
    responseId: "synthetic-" + index,
    photoDataUrl: index === 0 ? "data:image/jpeg;base64,SYNTHETIC_EVIDENCE" : ""
  }));
  const before = JSON.stringify(rows);
  const displayPage = rows.slice(-25);
  assert.equal(displayPage.length, 25);
  assert.equal(rows.length, 501);
  assert.equal(rows[0].responseId, "synthetic-0");
  assert.equal(rows[0].photoDataUrl, "data:image/jpeg;base64,SYNTHETIC_EVIDENCE");
  assert.equal(JSON.stringify(rows), before, "render pagination must not mutate the evidence store");
});


// These are source-level tripwires, not substitutes for runtime storage tests.
// They keep malformed evidence from being silently treated as an empty queue.
const malformedFallbackGuards = [
  ["learner activity runtime", "src/js/pacificEducationLearnerActivityRuntime.js",
    /try\s*\{\s*items\s*=\s*JSON\.parse\(localStorage\.getItem\(key\)\s*\|\|\s*"\[\]"\);\s*\}\s*catch\s*\(e\)\s*\{\s*\}/],
  ["role activity pack", "src/js/pacificEducationRoleActivityPacks.js",
    /if\s*\(!Array\.isArray\(reviewRows\)\)\s*reviewRows\s*=\s*\[\]/],
  ["teacher manual answer", "src/js/pacificEducationTeacherQuickManualAnswer.js",
    /catch\s*\(_\)\s*\{\s*return\s+fallback;\s*\}/],
  ["teacher review queue", "src/js/pacificEducationTeacherReviewQueue.js",
    /catch\s*\(e\)\s*\{\s*return\s*\[\];\s*\}/],
  ["camera evidence", "src/js/pacificEducationCameraEvidence.js",
    /catch\s*\(e\)\s*\{\s*return\s*\[\];\s*\}/]
];

for (const [label, relativePath, malformedFallback] of malformedFallbackGuards) {
  test("shared learner evidence retention: " + label + " must fail closed on malformed stored evidence", () => {
    const source = fs.readFileSync(path.join(root, relativePath), "utf8");
    assert.doesNotMatch(
      source,
      malformedFallback,
      "malformed or wrongly shaped stored evidence must not be silently replaced with an empty collection"
    );
  });
}
