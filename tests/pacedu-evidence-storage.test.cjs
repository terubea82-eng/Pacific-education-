const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

function loadStore(initial) {
  const values = new Map(Object.entries(initial || {}));
  let failWrites = false;
  const localStorage = {
    getItem(key) { return values.has(key) ? values.get(key) : null; },
    setItem(key, value) { if (failWrites) throw new Error("quota"); values.set(key, String(value)); },
    removeItem(key) { values.delete(key); }
  };
  const window = { localStorage };
  const context = { window, globalThis: window, Date, JSON };
  vm.runInNewContext(fs.readFileSync("src/js/paceduEvidenceStorage.js", "utf8"), context);
  return { store: window.PacEduEvidenceStore, values, localStorage, window, setFailWrites(value) { failWrites = value; } };
}

test("malformed evidence is preserved and normal writes fail closed", () => {
  const raw = "{not valid json";
  const { store, values } = loadStore({ evidence: raw });
  const result = store.write("evidence", [{ id: "new" }]);
  assert.equal(result.ok, false);
  assert.equal(result.reason, "CORRUPT_DATA_PRESERVED");
  assert.equal(values.get("evidence"), raw);
  assert.equal(store.read("evidence", []).ok, false);
});

test("quarantine retains the exact damaged bytes before resetting the active key", () => {
  const raw = "{damaged learner evidence";
  const { store, values } = loadStore({ evidence: raw });
  const result = store.quarantine("evidence", []);
  assert.equal(result.ok, true);
  assert.equal(values.get(result.backupKey), raw);
  assert.equal(values.get("evidence"), "[]");
});

test("quota failure leaves the original malformed evidence untouched", () => {
  const raw = "{corrupt";
  const { store, values, setFailWrites } = loadStore({ evidence: raw });
  setFailWrites(true);
  const result = store.quarantine("evidence", []);
  assert.equal(result.ok, false);
  assert.equal(result.reason, "QUARANTINE_STORAGE_FAILED");
  assert.equal(values.get("evidence"), raw);
});

test("updates detect a changed snapshot instead of silently overwriting it", () => {
  const { store, values } = loadStore({ evidence: '[{"id":"one"}]' });
  const result = store.update("evidence", [], function (items) {
    values.set("evidence", '[{"id":"other-tab"}]');
    return items.concat([{ id: "two" }]);
  });
  assert.equal(result.ok, false);
  assert.equal(result.reason, "WRITE_CONFLICT");
  assert.equal(values.get("evidence"), '[{"id":"other-tab"}]');
});

test("storage writes preserve all records beyond former display caps", () => {
  const { store } = loadStore({ evidence: "[]" });
  const records = Array.from({ length: 1200 }, (_, index) => ({ id: "e-" + index }));
  const result = store.write("evidence", records);
  assert.equal(result.ok, true);
  assert.equal(store.read("evidence", []).value.length, 1200);
});

test("legacy arrays and objects remain readable without envelope conversion", () => {
  const { store } = loadStore({ array: '[{"id":"legacy"}]', object: '{"day:English":4}' });
  assert.equal(store.read("array", []).value[0].id, "legacy");
  assert.equal(store.read("object", {}).value["day:English"], 4);
});

test("empty stored strings are treated as damaged data and preserved", () => {
  const { store, values } = loadStore({ evidence: "" });
  const result = store.write("evidence", []);
  assert.equal(result.ok, false);
  assert.equal(result.reason, "CORRUPT_DATA_PRESERVED");
  assert.equal(values.get("evidence"), "");
});

test("all shared evidence writers use the safety layer and no longer truncate records", () => {
  const writers = [
    "src/js/pacificEducationLearnerActivityRuntime.js",
    "src/js/pacificEducationCameraEvidence.js",
    "src/js/pacificEducationTeacherReviewQueue.js",
    "src/js/pacificEducationTeacherQuickManualAnswer.js",
    "src/js/pacificEducationRoleActivityPacks.js",
    "src/js/assessments.js",
    "src/js/pacificEducationOfflineRuntime.js",
    "src/js/pacificEducationSequentialRoleWorkspaces.js"
  ];
  for (const path of writers) {
    const source = fs.readFileSync(path, "utf8");
    assert.match(source, /PacEduEvidenceStore/, path + " must use the shared safety layer");
    assert.doesNotMatch(source, /slice\(-(?:500|100)\)/, path + " must not silently evict stored evidence");
  }
});

test("evidence storage loads before all migrated app consumers", () => {
  const index = fs.readFileSync("src/index.html", "utf8");
  const storageIndex = index.indexOf("paceduEvidenceStorage.js");
  assert.ok(storageIndex >= 0);
  for (const name of [
    "pacificEducationLearnerActivityRuntime.js",
    "pacificEducationCameraEvidence.js",
    "pacificEducationSequentialRoleWorkspaces.js",
    "pacificEducationRoleActivityPacks.js",
    "pacificEducationTeacherReviewQueue.js",
    "pacificEducationTeacherQuickManualAnswer.js"
  ]) assert.ok(storageIndex < index.indexOf(name), name + " must load after the storage layer");
});

test("quarantine detects a changed original after copying and preserves the newer value", () => {
  const raw = "{original damaged bytes";
  const { store, values, localStorage } = loadStore({ evidence: raw });
  const originalSet = localStorage.setItem;
  localStorage.setItem = function (key, value) {
    originalSet.call(localStorage, key, value);
    if (key.indexOf("evidence::quarantine::") === 0) values.set("evidence", "{newer concurrent value");
  };
  const result = store.quarantine("evidence", []);
  assert.equal(result.ok, false);
  assert.equal(result.reason, "WRITE_CONFLICT");
  assert.equal(values.get(result.backupKey), raw);
  assert.equal(values.get("evidence"), "{newer concurrent value");
});

test("role activity review links have stable IDs and retryable reconciliation", () => {
  const source = fs.readFileSync("src/js/pacificEducationRoleActivityPacks.js", "utf8");
  assert.match(source, /function stableResponseId\(/);
  assert.match(source, /var assignmentId = \[role, activity\.id/);
  assert.match(source, /preparedAt\]\.join\(\":\"\)/);
  assert.match(source, /records\[key \+ "\\|attempt:" \+ records\[key\]\.responseId\] = records\[key\]/);
  assert.match(source, /reviewLinkStatus:"pending-recovery"/);
  assert.match(source, /function reconcilePendingReviewLinks\(/);
  assert.match(source, /row\.responseId === responseId/);
  assert.match(source, /record\.reviewLinkStatus = "linked"/);
  assert.match(source, /reconcilePendingReviewLinks\(\);/);
});

test("daily learner progress is scoped to verified learner class term and academic year", () => {
  const rolePacks = fs.readFileSync("src/js/pacificEducationRoleActivityPacks.js", "utf8");
  const sequential = fs.readFileSync("src/js/pacificEducationSequentialRoleWorkspaces.js", "utf8");
  assert.match(rolePacks, /pacificEducationStudentDailyActivityProgressV2/);
  assert.match(rolePacks, /verifiedProgressContext\(context\.term\)/);
  assert.match(rolePacks, /\["student","blind-learner","deaf-learner"\]\.indexOf\(context\.role\) === -1/);
  assert.match(rolePacks, /context\.assignmentStatus !== "roster-matched-prototype"/);
  assert.match(rolePacks, /studentReference:learnerProgressContext\.studentReference/);
  assert.match(sequential, /pacificEducationStudentDailyActivityProgressV2/);
  assert.match(sequential, /context\.identityVerified !== true/);
  assert.match(sequential, /studentReference:String\(context\.studentReference\)/);
  assert.match(sequential, /academicYear:String\(localStorage\.getItem\("pacificEducationAcademicYear"\)/);
  assert.doesNotMatch(rolePacks, /pacificEducationStudentDailyActivityProgressV1/);
  assert.doesNotMatch(sequential, /pacificEducationStudentDailyActivityProgressV1/);
});

test("pending role review links recover on startup without duplicating queue rows", () => {
  const roleKey = "pacificEducationRoleActivityEvidenceV1";
  const reviewKey = "pacificEducationActivityResponses";
  const record = {
    responseId: "pe-response-recovery-1", reviewLinkStatus: "pending-recovery",
    assignmentId: "student:english:class-a:day-1:attempt-1", activityId: "english-day-1",
    title: "Daily English", response: "Good morning", role: "student",
    classReference: "class-a", level: "Class 1", subject: "English", term: "Term 1",
    day: 1, learnerReference: "learner-1", learnerIdentityStatus: "verified",
    preparedDate: "2026-12-19", savedAt: "2026-12-19T00:00:00.000Z",
    evidenceType: "learner response"
  };
  const initial = {};
  initial[roleKey] = JSON.stringify({ "role:student|english": record });
  initial[reviewKey] = "[]";
  const { store, window } = loadStore(initial);
  const source = fs.readFileSync("src/js/pacificEducationRoleActivityPacks.js", "utf8");
  const context = { window, document: {}, Date, Math, JSON, String, Object, Array, Number, RegExp, encodeURIComponent };
  vm.runInNewContext(source, context);
  const linked = store.read(roleKey, {});
  const rows = store.read(reviewKey, []);
  assert.equal(linked.ok, true);
  assert.equal(linked.value["role:student|english"].reviewLinkStatus, "linked");
  assert.equal(rows.value.length, 1);
  assert.equal(rows.value[0].responseId, record.responseId);
  vm.runInNewContext(source, context);
  assert.equal(store.read(reviewKey, []).value.length, 1);
});

test("failed review-link recovery leaves the role record pending and preserves the queue", () => {
  const roleKey = "pacificEducationRoleActivityEvidenceV1";
  const reviewKey = "pacificEducationActivityResponses";
  const record = {
    responseId: "pe-response-recovery-failure", reviewLinkStatus: "pending-recovery",
    assignmentId: "student:english:class-b:day-2:attempt-2", activityId: "english-day-2",
    title: "Daily English", response: "I can read", role: "student", day: 2
  };
  const initial = {};
  initial[roleKey] = JSON.stringify({ "role:student|english-day-2": record });
  initial[reviewKey] = "[]";
  const { store, window, setFailWrites, values } = loadStore(initial);
  setFailWrites(true);
  const source = fs.readFileSync("src/js/pacificEducationRoleActivityPacks.js", "utf8");
  const context = { window, document: {}, Date, Math, JSON, String, Object, Array, Number, RegExp, encodeURIComponent };
  vm.runInNewContext(source, context);
  assert.equal(values.get(reviewKey), "[]");
  assert.equal(store.read(roleKey, {}).value["role:student|english-day-2"].reviewLinkStatus, "pending-recovery");
});

test("raw export preserves damaged bytes without changing the source", () => {
  const raw = "{unreadable original bytes";
  const { store, values } = loadStore({ evidence: raw });
  const result = store.exportRaw("evidence");
  assert.equal(result.ok, true);
  assert.equal(result.raw, raw);
  assert.equal(result.parsed, false);
  assert.equal(values.get("evidence"), raw);
});

test("restore accepts valid JSON only and refuses an occupied target without an expected snapshot", () => {
  const { store, values } = loadStore({ backup: '[{"id":"safe"}]', evidence: '[{"id":"current"}]' });
  const backup = store.exportRaw("backup");
  assert.equal(store.restore("restored", backup.raw).ok, true);
  assert.equal(values.get("restored"), backup.raw);
  assert.equal(store.restore("evidence", backup.raw).reason, "RESTORE_TARGET_NOT_EMPTY");
  assert.equal(store.restore("evidence", "{bad json", values.get("evidence")).reason, "RESTORE_DATA_CORRUPT");
  assert.equal(store.restore("evidence", backup.raw, '[{"id":"stale"}]').reason, "WRITE_CONFLICT");
  assert.equal(values.get("evidence"), '[{"id":"current"}]');
});

test("restore can replace an occupied target only when the exact current snapshot is supplied", () => {
  const { store, values } = loadStore({ backup: '{"version":2}', evidence: '{"version":1}' });
  const raw = store.exportRaw("backup").raw;
  const result = store.restore("evidence", raw, '{"version":1}');
  assert.equal(result.ok, true);
  assert.equal(values.get("evidence"), raw);
});
