/**
 * Synthetic regression tests for PacEdu browser-prototype authorization.
 * These tests load the real Core module with isolated in-memory storage.
 * They do not use learner records, network access, Firebase, or production data.
 *
 * Policy under test:
 * - browser prototype sessions may be used for Student demonstration only;
 * - Owner, Admin, and Technician must never receive Core authorization from
 *   browser-supplied prototype flags;
 * - persisted prototype privilege flags must fail closed on reload.
 */
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const source = fs.readFileSync(
  path.join(__dirname, "..", "js", "pacificEducationCore.js"),
  "utf8"
);
const STORAGE_KEY = "pacificEducationCoreState";
const PRIVILEGED_ROLES = ["owner", "admin", "technician"];

function loadCore(seed) {
  const values = new Map();
  if (seed !== undefined) values.set(STORAGE_KEY, JSON.stringify(seed));

  const localStorage = {
    getItem(key) {
      return values.has(key) ? values.get(key) : null;
    },
    setItem(key, value) {
      values.set(key, String(value));
    }
  };
  class SyntheticCustomEvent {
    constructor(type, options) {
      this.type = type;
      this.detail = options && options.detail;
    }
  }
  const window = {
    localStorage,
    CustomEvent: SyntheticCustomEvent,
    dispatchEvent() {}
  };
  const context = {
    window,
    CustomEvent: SyntheticCustomEvent,
    console: { error() {} },
    Date,
    Math,
    JSON
  };

  vm.runInNewContext(source, context, {
    filename: "js/pacificEducationCore.js"
  });
  return {
    core: window.PacificEducationCore,
    readStoredState() {
      const raw = values.get(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    }
  };
}

test("Student prototype demonstration remains available", () => {
  const { core } = loadCore();
  assert.equal(core.authorizeUser({
    userId: "synthetic-student",
    role: "student",
    authorized: true,
    prototypeSession: true
  }), true);
  assert.equal(core.isAuthorized(), true);
  assert.equal(core.getIdentity().role, "student");
});

for (const role of PRIVILEGED_ROLES) {
  test(`browser prototype authorization rejects privileged role: ${role}`, () => {
    const { core } = loadCore();
    assert.equal(core.authorizeUser({
      userId: "synthetic-user",
      role,
      authorized: true,
      prototypeSession: true
    }), false);
    assert.equal(core.isAuthorized(), false);
  });

  test(`identity.set rejects a synthetic privileged identity: ${role}`, () => {
    const { core } = loadCore();
    assert.equal(core.setIdentity({
      userId: "synthetic-user",
      role,
      authorized: true,
      prototypeSession: true
    }), false);
    assert.equal(core.isAuthorized(), false);
  });

  test(`stored privileged prototype identity fails closed on reload: ${role}`, () => {
    const { core } = loadCore({
      identity: {
        userId: "synthetic-user",
        role,
        authorized: true,
        prototypeSession: true
      }
    });
    assert.equal(core.isAuthorized(), false);
    assert.equal(core.getIdentity().authorized, false);
  });
}

test("a rejected privileged role switch cannot retain prior Student authorization", () => {
  const { core } = loadCore();
  assert.equal(core.authorizeUser({
    userId: "synthetic-student",
    role: "student",
    authorized: true,
    prototypeSession: true
  }), true);
  assert.equal(core.authorizeUser({
    userId: "synthetic-owner",
    role: "owner",
    authorized: true,
    prototypeSession: true
  }), false);
  assert.equal(core.isAuthorized(), false);
});

test("prototype authorization without an explicit prototype flag remains denied", () => {
  const { core } = loadCore();
  assert.equal(core.authorizeUser({
    userId: "synthetic-user",
    role: "student",
    authorized: true
  }), false);
  assert.equal(core.isAuthorized(), false);
});
