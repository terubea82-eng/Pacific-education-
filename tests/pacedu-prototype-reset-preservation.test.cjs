const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

const source = fs.readFileSync(
  "src/js/pacificEducationPrototypeTestSessionReset.js",
  "utf8"
);

function loadResetter(options = {}) {
  const values = new Map(Object.entries({
    pacificEducationOwnerPrototypeTestSessions: '[{"id":"owner-session"}]',
    pacificEducationOwnerPrototypeTestSession: '{"id":"legacy-owner-session"}',
    pacificEducationFullSystemTestMatrix: '{"id":"selected-evidence"}',
    pacificEducationTestEvidence: '{"id":"selected-test-evidence"}',
    pacificEducationOfflineProgressQueue: '[{"id":"pending"}]',
    pacificEducationProductionAuthorization: '{"approved":false}',
    pacificEducationCurriculumDocumentReferences: '[{"id":"curriculum"}]',
    currentDayNumber: "12"
  }));
  const removed = [];
  const events = [];
  const localStorage = {
    getItem(key) {
      return values.has(key) ? values.get(key) : null;
    },
    setItem(key, value) {
      values.set(key, String(value));
    },
    removeItem(key) {
      removed.push(key);
      values.delete(key);
    }
  };
  const window = {
    PacificEducationCore: {
      resetPrototypeProgress() {
        return options.coreResult === undefined ? true : options.coreResult;
      },
      isAuthorized() {
        return options.authorized === undefined ? true : options.authorized;
      }
    },
    dispatchEvent(event) {
      events.push(event);
      return true;
    }
  };
  const document = {
    readyState: "loading",
    addEventListener() {}
  };
  class CustomEvent {
    constructor(type, init) {
      this.type = type;
      this.detail = init && init.detail;
    }
  };
  const navigator = {
    serviceWorker: {
      getRegistrations() {
        return Promise.resolve([]);
      }
    }
  };

  vm.runInNewContext(source, {
    window,
    document,
    localStorage,
    navigator,
    CustomEvent,
    Promise
  });

  return { window, values, removed, events };
}

test("reset preserves current and legacy owner sessions while clearing only selected prototype evidence", async () => {
  const fixture = loadResetter();
  const result = await fixture.window.PacificEducationPrototypeTestSessionReset.reset();

  assert.equal(result.success, true);
  assert.equal(result.localTestEvidenceCleared, false);
  assert.equal(result.localTestEvidencePartiallyCleared, true);
  assert.equal(result.ownerPrototypeSessionsPreserved, true);

  assert.equal(fixture.values.has("pacificEducationOwnerPrototypeTestSessions"), true);
  assert.equal(fixture.values.has("pacificEducationOwnerPrototypeTestSession"), true);
  assert.equal(fixture.values.has("pacificEducationFullSystemTestMatrix"), false);
  assert.equal(fixture.values.has("pacificEducationTestEvidence"), false);
  assert.equal(fixture.values.has("pacificEducationOfflineProgressQueue"), false);
  assert.equal(fixture.values.has("currentDayNumber"), false);

  assert.equal(fixture.values.has("pacificEducationProductionAuthorization"), true);
  assert.equal(fixture.values.has("pacificEducationCurriculumDocumentReferences"), true);

  assert.equal(fixture.events.length, 1);
  assert.equal(fixture.events[0].type, "pacificEducationPrototypeTestSessionReset");
  assert.equal(fixture.events[0].detail.ownerPrototypeSessionsPreserved, true);
  assert.equal(fixture.events[0].detail.localTestEvidencePartiallyCleared, true);
});

test("reset stops before deleting storage when the core reset fails", async () => {
  const fixture = loadResetter({ coreResult: false });
  const result = await fixture.window.PacificEducationPrototypeTestSessionReset.reset();

  assert.equal(result.success, false);
  assert.equal(result.reason, "CORE_RESET_FAILED");
  assert.equal(fixture.removed.length, 0);
  assert.equal(fixture.events.length, 0);
});

test("reset stops before deleting storage when prototype authorization is denied", async () => {
  const fixture = loadResetter({ authorized: false });
  const result = await fixture.window.PacificEducationPrototypeTestSessionReset.reset();

  assert.equal(result.success, false);
  assert.equal(result.reason, "PROTOTYPE_AUTHORIZATION_REQUIRED");
  assert.equal(fixture.removed.length, 0);
  assert.equal(fixture.events.length, 0);
});
