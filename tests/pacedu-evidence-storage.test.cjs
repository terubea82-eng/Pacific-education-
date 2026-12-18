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
  return { store: window.PacEduEvidenceStore, values, setFailWrites(value) { failWrites = value; } };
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
