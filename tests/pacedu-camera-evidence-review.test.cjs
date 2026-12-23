const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const camera = fs.readFileSync(path.join(root, "src/js/pacificEducationCameraEvidence.js"), "utf8");
const runtime = fs.readFileSync(path.join(root, "src/js/pacificEducationLearnerActivityRuntime.js"), "utf8");
const queue = fs.readFileSync(path.join(root, "src/js/pacificEducationTeacherReviewQueue.js"), "utf8");
const index = fs.readFileSync(path.join(root, "src/index.html"), "utf8");

test("camera evidence requires roster-matched learner and class context", () => {
  assert.match(camera, /identityVerified !== true/);
  assert.match(camera, /assignmentStatus !== "roster-matched-prototype"/);
  assert.match(camera, /assigned\.studentRefs\.indexOf\(String\(c\.studentReference\)\) < 0/);
});

test("photo submissions remain pending and never claim automatic marking", () => {
  assert.match(camera, /reviewStatus: "pending-teacher-review"/);
  assert.match(camera, /autoMarkStatus: "not-auto-marked"/);
  assert.match(camera, /not automatically marked correct/);
  assert.match(camera, /it is not sent to your teacher or another device/);
  assert.match(camera, /Photo evidence pending teacher review; not auto-marked/);
});

test("photo evidence uses the active activity identity and exact subject/term context", () => {
  assert.match(runtime, /currentContext: function\(\) \{ return Object\.assign/);
  assert.match(camera, /activityId: activityId/);
  assert.match(camera, /subject: String\(ctx\.subjectId/);
  assert.match(camera, /term: String\(ctx\.term/);
});

test("teacher queue previews only strictly validated local image data", () => {
  assert.match(queue, /function safePhoto/);
  assert.match(queue, /Student work photo — teacher review required/);
  assert.match(queue, /Photo evidence is not automatically marked/);
  assert.match(queue, /img\.setAttribute\("src",photo\)/);
});

test("teacher review queue shows learner name and reference for camera evidence", () => {
  assert.match(queue, /x\.studentName\|\|x\.displayName\|\|x\.learnerNameOrReference/);
  assert.match(queue, /x\.studentReference\|\|x\.learnerReference/);
  assert.match(queue, /pe-review-learner-identity/);
  assert.match(queue, /Learner reference:/);
  assert.match(camera, /studentReference: learner\.studentReference/);
});

test("teacher queue renders submitted text as text and avoids HTML injection sinks", () => {
  assert.match(queue, /textContent=String\(text\)/);
  assert.match(queue, /root\.replaceChildren\(wrap\)/);
  assert.doesNotMatch(queue, /\.innerHTML\s*=/);
  assert.doesNotMatch(queue, /onclick\s*=/i);
  assert.match(queue, /addEventListener\("click"/);
});

test("camera evidence module is loaded after the learner activity runtime", () => {
  assert.match(index, /pacificEducationLearnerActivityRuntime\.js[^<]*<\/script><script src="js\/pacificEducationCameraEvidence\.js\?v=20261223-canonical-camera-evidence-v1"/);
});


test("camera is optional and never required for registration", () => {
  assert.match(camera, /Optional: take a clear photo/);
  assert.match(camera, /A camera is not needed to register or use PacEdu/);
  assert.match(camera, /it is not sent to your teacher or another device/);
  assert.match(camera, /Do not include faces or private information/);
});

test("registration save message discloses session-only storage and no cross-device sync", () => {
  assert.match(index, /Registration saved for this open app session only/);
  assert.match(index, /Registration is saved for this open app session only/);
  assert.match(index, /does not sync to another device/);
});

test("camera evidence refuses to overwrite an unreadable learner response store", () => {
  assert.match(camera, /return Array\.isArray\(value\) \? value : null/);
  assert.match(camera, /Cannot save this photo safely: existing learner evidence is unreadable/);
  assert.match(camera, /var items = readItems\(\);/);
  assert.match(camera, /if \(!Array\.isArray\(items\)\)/);
});

test("camera photos commit metadata and verified Blob media to canonical evidence before legacy mirroring", () => {
  assert.match(camera, /function commitPhotoEvidence\(metadata, dataUrl, learner\)/);
  assert.match(camera, /runtime\.start\(\)/);
  assert.match(camera, /store\.appendEvidence\(canonicalRecord, \[\{/);
  assert.match(camera, /recordType: "camera-evidence"/);
  assert.match(camera, /mediaType: "photo"/);
  assert.match(camera, /blob: blob/);
  assert.match(camera, /sourceFeature: "pacificEducationCameraEvidence"/);
  assert.ok(camera.indexOf("store.appendEvidence(canonicalRecord") < camera.indexOf("var rows = readItems();"));
  assert.ok(camera.includes('["committed", "already_committed"]'));
});

test("camera retries retain stable IDs and reject changed media through the canonical checksum path", () => {
  assert.match(camera, /paceduCameraEvidencePendingV1/);
  assert.match(camera, /fingerprint: fingerprint/);
  assert.match(camera, /recordId: "photo-evidence-record-" \+ window\.crypto\.randomUUID\(\)/);
  assert.match(camera, /eventId: "photo-evidence-event-" \+ window\.crypto\.randomUUID\(\)/);
  assert.match(camera, /mediaId: "photo-evidence-media-" \+ window\.crypto\.randomUUID\(\)/);
  assert.match(camera, /already_committed/);
  assert.match(camera, /legacyMirrored: false/);
});

test("camera canonical media metadata excludes the data URL and legacy evidence is retained", () => {
  const canonicalStart = camera.indexOf("var canonicalRecord = {");
  const canonicalEnd = camera.indexOf("store.appendEvidence(canonicalRecord");
  const canonicalRecord = camera.slice(canonicalStart, canonicalEnd);
  assert.doesNotMatch(canonicalRecord, /photoDataUrl|dataUrl/);
  assert.match(camera, /photoDataUrl: dataUrl/);
  assert.match(camera, /window\.localStorage\.setItem\(RESPONSE_KEY, JSON\.stringify\(rows\)\)/);
  assert.match(camera, /if \(!Array\.isArray\(items\)\)/);
});
