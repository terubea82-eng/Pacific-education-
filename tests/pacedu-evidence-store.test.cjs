const test = require("node:test");
const assert = require("node:assert/strict");
const vm = require("node:vm");
const fs = require("node:fs");

const source = fs.readFileSync("src/js/paceduEvidenceStore.js", "utf8");

function harness(initial = {}) {
  const queues = new Map();
  const values = new Map(Object.entries(initial));
  const localStorage = {
    getItem(key) { return values.has(key) ? values.get(key) : null; },
    setItem(key, value) { values.set(key, String(value)); },
    removeItem(key) { values.delete(key); }
  };
  const window = {
    localStorage,
    navigator: { locks: { request(name, options, callback) {
      const previous = queues.get(name) || Promise.resolve();
      const next = previous.then(callback);
      queues.set(name, next.catch(() => {}));
      return next;
    } } }
  };
  vm.runInNewContext(source, { window, JSON, Date, Error, Promise, encodeURIComponent, Array, Object, String });
  return { api: window.PacEduEvidenceStore, values };
}

test("read preserves all records beyond the former 500-record cap", () => {
  const records = Array.from({ length: 650 }, (_, i) => ({ id: i, photoDataUrl: i === 0 ? "data:image/jpeg;base64,AA==" : "" }));
  const h = harness({ evidence: JSON.stringify(records) });
  assert.equal(h.api.read("evidence").length, 650);
  assert.equal(h.api.read("evidence")[0].photoDataUrl, "data:image/jpeg;base64,AA==");
});

test("malformed evidence is copied to quarantine and original bytes remain untouched", () => {
  const raw = "{broken evidence bytes";
  const h = harness({ evidence: raw });
  assert.throws(() => h.api.read("evidence"), /EVIDENCE_STORE_CORRUPT/);
  assert.equal(h.values.get("evidence"), raw);
  const quarantine = [...h.values.keys()].find((key) => key.startsWith("paceduEvidenceQuarantineV1:"));
  assert.ok(quarantine);
  assert.equal(h.values.get(quarantine), raw);
});

test("updates serialize and retain the complete record list", async () => {
  const h = harness({ evidence: JSON.stringify([{ id: "oldest" }]) });
  await Promise.all([
    h.api.append("evidence", { id: "one" }),
    h.api.append("evidence", { id: "two" })
  ]);
  const ids = h.api.read("evidence").map((record) => record.id);
  assert.deepEqual(Array.from(ids), ["oldest", "one", "two"]);
});

test("update fails closed when cross-tab locking is unavailable", async () => {
  const h = harness({ evidence: "[]" });
  h.api.prototypeOnly; // API remains explicitly non-production.
  const noLocks = harness({ evidence: "[]" });
  noLocks.api.update = noLocks.api.update.bind(noLocks.api);
  // Replace the lock provider in the captured window is intentionally impossible;
  // verify the advertised API refuses unsupported environments in a separate VM.
  const window = { localStorage: h.values, navigator: {} };
  vm.runInNewContext(source, { window, JSON, Date, Error, Promise, encodeURIComponent, Array, Object, String });
  await assert.rejects(window.PacEduEvidenceStore.update("evidence", (rows) => rows), /EVIDENCE_CONCURRENCY_UNAVAILABLE/);
});
