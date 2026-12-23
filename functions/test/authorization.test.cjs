"use strict";

const { test } = require("node:test");
const assert = require("node:assert/strict");
const { evaluateClassAccess } = require("../authorization");

const base = {
  uid: "synthetic-learner-001",
  classId: "synthetic-class-001",
  account: { status: "ACTIVE" },
  membership: { role: "student", active: true },
};

test("active student membership is authorized", () => {
  assert.deepEqual(evaluateClassAccess(base), {
    allowed: true, reason: "AUTHORIZED", role: "student",
  });
});

test("active teacher membership is authorized", () => {
  assert.equal(evaluateClassAccess({
    ...base, membership: { role: "teacher", active: true },
  }).allowed, true);
});

test("missing account is denied", () => {
  assert.equal(evaluateClassAccess({ ...base, account: null }).reason, "ACCOUNT_NOT_ACTIVE");
});

test("suspended account is denied", () => {
  assert.equal(evaluateClassAccess({
    ...base, account: { status: "SUSPENDED" },
  }).allowed, false);
});

test("missing or inactive membership is denied", () => {
  assert.equal(evaluateClassAccess({ ...base, membership: null }).reason, "CLASS_MEMBERSHIP_NOT_ACTIVE");
  assert.equal(evaluateClassAccess({
    ...base, membership: { role: "student", active: false },
  }).allowed, false);
});

test("unknown and self-elevated roles are denied", () => {
  assert.equal(evaluateClassAccess({
    ...base, membership: { role: "owner", active: true },
  }).reason, "CLASS_ROLE_NOT_ALLOWED");
  assert.equal(evaluateClassAccess({
    ...base, requestedRole: "owner",
  }).reason, "REQUESTED_ROLE_MISMATCH");
});

test("invalid identity and class identifiers are denied", () => {
  assert.equal(evaluateClassAccess({ ...base, uid: "" }).reason, "INVALID_AUTHENTICATED_UID");
  assert.equal(evaluateClassAccess({ ...base, uid: "bad/uid" }).reason, "INVALID_AUTHENTICATED_UID");
  assert.equal(evaluateClassAccess({ ...base, classId: "" }).reason, "INVALID_CLASS_ID");
  assert.equal(evaluateClassAccess({ ...base, classId: "bad/class" }).reason, "INVALID_CLASS_ID");
});
