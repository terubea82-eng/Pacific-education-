const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const sharedKey = "pacificEducationActivityResponses";
const writers = [
  ["camera submission", "src/js/pacificEducationCameraEvidence.js"],
  ["learner activity runtime", "src/js/pacificEducationLearnerActivityRuntime.js"],
  ["role activity pack", "src/js/pacificEducationRoleActivityPacks.js"],
  ["teacher manual answer", "src/js/pacificEducationTeacherQuickManualAnswer.js"],
  ["teacher review update", "src/js/pacificEducationTeacherReviewQueue.js"]
];

for (const [label, relativePath] of writers) {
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

test("synthetic 501-record fixture demonstrates why display pagination must not rewrite evidence storage", () => {
  const rows = Array.from({ length: 501 }, (_, index) => ({
    responseId: "synthetic-" + index,
    photoDataUrl: index === 0 ? "data:image/jpeg;base64,SYNTHETIC_EVIDENCE" : ""
  }));
  const displayPage = rows.slice(-25);
  assert.equal(displayPage.length, 25);
  assert.equal(rows.length, 501);
  assert.equal(rows[0].photoDataUrl, "data:image/jpeg;base64,SYNTHETIC_EVIDENCE");
});
