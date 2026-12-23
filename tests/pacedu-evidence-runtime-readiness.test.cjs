const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

const runtimeSource = fs.readFileSync(
  require("node:path").join(__dirname, "../src/js/pacificEducationEvidenceRuntime.js"),
  "utf8"
);

function createRuntime(unreadableKey) {
  const events = [];
  let currentUnreadableKey = unreadableKey;
  const window = {
    PacificEducationEvidenceStore: {},
    PacificEducationEvidenceMigration: {},
    localStorage: {
      getItem(key) {
        if (key === currentUnreadableKey) throw new Error("storage unavailable");
        return null;
      }
    },
    addEventListener() {}
  };
  const document = {
    readyState: "loading",
    dispatchEvent(event) { events.push(event); }
  };
  class CustomEvent {
    constructor(type, options) {
      this.type = type;
      this.detail = options && options.detail;
    }
  }
  vm.runInNewContext(runtimeSource, { window, document, CustomEvent, Promise, Object, Error });
  return {
    runtime: window.PacificEducationEvidenceRuntime,
    events,
    setUnreadableKey(value) { currentUnreadableKey = value; }
  };
}

test("evidence runtime is ready only when every legacy source is empty or verified", async () => {
  const { runtime, events } = createRuntime(null);
  const result = await runtime.start();
  assert.equal(result.status, "completed");
  assert.equal(result.ready, true);
  assert.deepEqual(Array.from(result.sources, source => source.status), ["empty", "empty", "empty", "empty", "empty", "empty", "empty", "empty"]);
  assert.deepEqual(Array.from(result.blockedSources), []);
  assert.equal(events.length, 1);
  assert.equal(events[0].detail.ready, true);
});

test("evidence runtime fails closed when any legacy source cannot be read", async () => {
  const blockedKey = "pacificEducationActivityResponses";
  const { runtime, events } = createRuntime(blockedKey);
  const result = await runtime.start();
  assert.equal(result.status, "blocked");
  assert.equal(result.ready, false);
  assert.equal(result.sources[0].status, "source_unreadable");
  assert.deepEqual(Array.from(result.blockedSources), [blockedKey]);
  assert.equal(events.length, 1);
  assert.equal(events[0].detail.status, "blocked");
  assert.equal(events[0].detail.ready, false);
});

test("evidence runtime can retry after a blocked source becomes readable", async () => {
  const blockedKey = "pacificEducationActivityResponses";
  const { runtime, events, setUnreadableKey } = createRuntime(blockedKey);

  const first = await runtime.start();
  assert.equal(first.status, "blocked");
  assert.equal(first.ready, false);

  setUnreadableKey(null);
  const second = await runtime.start();
  assert.equal(second.status, "completed");
  assert.equal(second.ready, true);
  assert.equal(events.length, 2);
  assert.equal(events[1].detail.ready, true);
});

test("evidence runtime shares one in-flight migration promise across concurrent callers", async () => {
  const { runtime } = createRuntime(null);
  const first = runtime.start();
  const second = runtime.start();
  assert.equal(first, second);
  const result = await first;
  assert.equal(result.ready, true);
  assert.equal(runtime.start(), first);
});
