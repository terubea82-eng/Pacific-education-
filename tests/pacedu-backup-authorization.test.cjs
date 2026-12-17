"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { authorizeEvidenceBackup, MAX_BACKUP_KEYS } = require("../functions/backupAuthorization");

test("rejects missing Firebase authentication", () => {
  assert.deepEqual(authorizeEvidenceBackup(null), {
    authorized: false, reason: "UNAUTHENTICATED"
  });
});

test("rejects non-owner and owner without explicit backup claim", () => {
  assert.equal(authorizeEvidenceBackup({ uid: "u1", token: { role: "teacher", paceduEvidenceBackup: true } }).authorized, false);
  assert.equal(authorizeEvidenceBackup({ uid: "u1", token: { role: "owner" } }).reason, "BACKUP_SCOPE_NOT_GRANTED");
});

test("rejects client-supplied or missing key claims", () => {
  assert.equal(authorizeEvidenceBackup({ uid: "u1", token: { role: "owner", paceduEvidenceBackup: true } }).reason, "BACKUP_KEY_CLAIM_INVALID");
});

test("rejects malformed, duplicate, and oversized key claims", () => {
  const base = { role: "owner", paceduEvidenceBackup: true };
  assert.equal(authorizeEvidenceBackup({ uid: "u1", token: { ...base, paceduEvidenceBackupKeys: ["../../private"] } }).authorized, false);
  assert.equal(authorizeEvidenceBackup({ uid: "u1", token: { ...base, paceduEvidenceBackupKeys: ["paceduEvidence", "paceduEvidence"] } }).authorized, false);
  assert.equal(authorizeEvidenceBackup({ uid: "u1", token: { ...base, paceduEvidenceBackupKeys: Array.from({ length: MAX_BACKUP_KEYS + 1 }, (_, i) => "paceduKey" + i) } }).authorized, false);
});

test("returns only validated, sorted keys from trusted custom claims", () => {
  const result = authorizeEvidenceBackup({
    uid: "owner-1",
    token: {
      role: "owner",
      paceduEvidenceBackup: true,
      paceduEvidenceBackupKeys: ["paceduTeacherEvidence", "paceduLearnerEvidence"]
    }
  });
  assert.deepEqual(result, {
    authorized: true,
    scopes: ["evidence:backup"],
    keys: ["paceduLearnerEvidence", "paceduTeacherEvidence"]
  });
});

test("never accepts a key allowlist from callable request data", () => {
  const auth = {
    uid: "learner-1",
    token: { role: "student" }
  };
  const result = authorizeEvidenceBackup(auth);
  assert.equal(result.authorized, false);
  assert.equal(Object.hasOwn(result, "keys"), false);
});
