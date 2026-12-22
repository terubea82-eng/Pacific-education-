"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const source = fs.readFileSync(
  path.join(__dirname, "../src/js/pacificEducationIdentityRegistry.js"),
  "utf8"
);

function loadRegistry() {
  let storageReads = 0;
  let storageWrites = 0;
  const registrationElement = { innerHTML: "" };
  const document = {
    readyState: "complete",
    getElementById(id) {
      return id === "pacificEducationIdentityRegistration"
        ? registrationElement
        : null;
    }
  };
  const sandbox = {
    window: {},
    document,
    localStorage: {
      getItem() { storageReads += 1; return null; },
      setItem() { storageWrites += 1; }
    },
    Date: {
      now() { throw new Error("Browser timestamp IDs are forbidden"); }
    }
  };

  vm.runInNewContext(source, sandbox, {
    filename: "pacificEducationIdentityRegistry.js"
  });

  return {
    api: sandbox.window.PacificEducationIdentityRegistry,
    registrationElement,
    getStorageActivity: () => ({ storageReads, storageWrites })
  };
}

test("identity registry remains explicitly prototype-only", () => {
  const { api } = loadRegistry();
  assert.equal(api.prototype, true);
  assert.equal(api.productionEligible, false);
  assert.equal(api.status, "SERVER_IDENTITY_SERVICE_REQUIRED");
  assert.equal(Object.isFrozen(api), true);
});

test("browser prototype refuses to issue a permanent ID", () => {
  const { api } = loadRegistry();
  assert.throws(
    () => api.createIdentity({ verifiedIdentityFingerprint: "synthetic-fingerprint" }),
    /cannot be issued by this browser prototype/
  );
  assert.throws(
    () => api.createIdentity(),
    /cannot be issued by this browser prototype/
  );
});

test("identity prototype never reads or writes localStorage or uses timestamps", () => {
  const { api, getStorageActivity } = loadRegistry();
  assert.throws(() => api.createIdentity({ verifiedIdentityFingerprint: "synthetic" }));
  assert.deepEqual(getStorageActivity(), { storageReads: 0, storageWrites: 0 });
});

test("registration notice clearly states that no permanent ID is issued", () => {
  const { registrationElement } = loadRegistry();
  assert.match(registrationElement.innerHTML, /Prototype only — no permanent ID issued/);
  assert.match(registrationElement.innerHTML, /authorised server service/);
});
