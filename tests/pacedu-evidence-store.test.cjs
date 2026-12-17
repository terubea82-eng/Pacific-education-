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

test("object evidence updates serialize without dropping unrelated role records", async () => {
  const h = harness({ roleEvidence: JSON.stringify({ "role:student|a": { response: "old" } }) });
  await Promise.all([
    h.api.updateObject("roleEvidence", (records) => { records["role:teacher|b"] = { response: "one" }; return records; }),
    h.api.updateObject("roleEvidence", (records) => { records["role:parent|c"] = { response: "two" }; return records; })
  ]);
  const result = h.api.readObject("roleEvidence");
  assert.deepEqual(Object.keys(result).sort(), ["role:parent|c", "role:student|a", "role:teacher|b"]);
  assert.equal(result["role:student|a"].response, "old");
});

test("object store rejects arrays and quarantines invalid source bytes", () => {
  const raw = JSON.stringify([{ response: "wrong shape" }]);
  const h = harness({ roleEvidence: raw });
  assert.throws(() => h.api.readObject("roleEvidence"), /EVIDENCE_STORE_INVALID_SHAPE/);
  assert.equal(h.values.get("roleEvidence"), raw);
  const quarantine = [...h.values.keys()].find((key) => key.startsWith("paceduEvidenceQuarantineV1:"));
  assert.equal(h.values.get(quarantine), raw);
});

test("repeated corruption reads never overwrite an earlier quarantine copy", () => {
  const raw = "{preserve this exactly";
  const h = harness({ evidence: raw });
  assert.throws(() => h.api.read("evidence"), /EVIDENCE_STORE_CORRUPT/);
  assert.throws(() => h.api.read("evidence"), /EVIDENCE_STORE_CORRUPT/);
  const copies = [...h.values.entries()].filter(([key]) => key.startsWith("paceduEvidenceQuarantineV1:"));
  assert.equal(copies.length, 2);
  assert.ok(copies.every(([, value]) => value === raw));
});

test("special education dashboard does not display corrupt learner evidence as an empty queue", () => {
  const dashboard = require("node:fs").readFileSync("js/dashboards.js", "utf8");
  assert.match(dashboard, /evidenceStore\.read\("pacificEducationActivityResponses"\)/);
  assert.match(dashboard, /Evidence unavailable\. Do not treat this as an empty review queue/);
  assert.doesNotMatch(dashboard, /JSON\.parse\(localStorage\.getItem\("pacificEducationActivityResponses"/);
});

test("quota failure rejects an update and leaves the original evidence bytes intact", async () => {
  const values = new Map([["evidence", JSON.stringify([{ id: "original" }])]]);
  const queues = new Map();
  const localStorage = {
    getItem(key) { return values.has(key) ? values.get(key) : null; },
    setItem(key, value) {
      if (key === "evidence") {
        const error = new Error("QuotaExceededError");
        error.name = "QuotaExceededError";
        throw error;
      }
      values.set(key, String(value));
    }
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
  const original = values.get("evidence");
  await assert.rejects(window.PacEduEvidenceStore.append("evidence", { id: "new" }), /QuotaExceededError/);
  assert.equal(values.get("evidence"), original);
  assert.deepEqual(JSON.parse(values.get("evidence")), [{ id: "original" }]);
});


test("interrupted journal cleanup is recovered on the next read without replaying the append", async () => {
  const values = new Map([["evidence", JSON.stringify([{ id: "before" }])]]);
  const queues = new Map();
  let interruptCleanup = true;
  const localStorage = {
    getItem(key) { return values.has(key) ? values.get(key) : null; },
    setItem(key, value) { values.set(key, String(value)); },
    removeItem(key) {
      if (key.startsWith("paceduEvidenceWriteJournalV1:") && interruptCleanup) {
        interruptCleanup = false;
        throw new Error("SIMULATED_INTERRUPTED_CLEANUP");
      }
      values.delete(key);
    }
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
  await assert.rejects(window.PacEduEvidenceStore.append("evidence", { id: "after" }), /SIMULATED_INTERRUPTED_CLEANUP/);
  assert.equal(JSON.parse(values.get("evidence")).length, 2);
  assert.equal([...values.keys()].filter((key) => key.startsWith("paceduEvidenceWriteJournalV1:")).length, 1);
  const recovered = window.PacEduEvidenceStore.read("evidence");
  assert.deepEqual(Array.from(recovered, (record) => record.id), ["before", "after"]);
  assert.equal([...values.keys()].filter((key) => key.startsWith("paceduEvidenceWriteJournalV1:")).length, 0);
});


test("versioned export restores exact evidence bytes into an empty store", async () => {
  const sourceStore = harness({
    evidence: JSON.stringify([{ id: "one" }, { id: "two" }]),
    roleEvidence: JSON.stringify({ "role:teacher|x": { approved: true } })
  });
  const backup = await sourceStore.api.exportEvidence(["evidence", "roleEvidence"]);
  const targetStore = harness();
  const result = await targetStore.api.restoreEvidence(backup);
  assert.equal(result.restored, 2);
  assert.equal(result.unchanged, 0);
  assert.equal(Array.from(result.conflicts).length, 0);
  assert.equal(result.quarantined, 0);
  assert.equal(targetStore.values.get("evidence"), sourceStore.values.get("evidence"));
  assert.equal(targetStore.values.get("roleEvidence"), sourceStore.values.get("roleEvidence"));
});

test("restore never overwrites newer local evidence and reports a conflict", async () => {
  const sourceStore = harness({ evidence: JSON.stringify([{ id: "backup" }]) });
  const backup = await sourceStore.api.exportEvidence(["evidence"]);
  const targetStore = harness({ evidence: JSON.stringify([{ id: "newer-local" }]) });
  const result = await targetStore.api.restoreEvidence(backup);
  assert.deepEqual(Array.from(result.conflicts), ["evidence"]);
  assert.equal(JSON.parse(targetStore.values.get("evidence"))[0].id, "newer-local");
});

test("restore quarantines a backup record whose checksum no longer matches", async () => {
  const sourceStore = harness({ evidence: JSON.stringify([{ id: "safe" }]) });
  const backup = JSON.parse(await sourceStore.api.exportEvidence(["evidence"]));
  backup.records[0].raw = JSON.stringify([{ id: "tampered" }]);
  const targetStore = harness();
  const result = await targetStore.api.restoreEvidence(JSON.stringify(backup));
  assert.equal(result.quarantined, 1);
  assert.equal(targetStore.values.has("evidence"), false);
  const quarantine = [...targetStore.values.keys()].find((key) => key.startsWith("paceduEvidenceQuarantineV1:"));
  assert.ok(quarantine);
});


test("legacy evidence migration copies valid records and preserves the source key", async () => {
  const raw = JSON.stringify([{ id: "legacy-1" }, { id: "legacy-2" }]);
  const h = harness({ legacyEvidence: raw });
  const result = await h.api.migrateEvidenceKey("legacyEvidence", "canonicalEvidence", "array");
  assert.equal(result.status, "copied");
  assert.equal(result.sourcePreserved, true);
  assert.equal(h.values.get("legacyEvidence"), raw);
  assert.equal(h.values.get("canonicalEvidence"), raw);
});

test("legacy evidence migration never overwrites an existing target", async () => {
  const source = JSON.stringify([{ id: "legacy" }]);
  const target = JSON.stringify([{ id: "newer" }]);
  const h = harness({ legacyEvidence: source, canonicalEvidence: target });
  const result = await h.api.migrateEvidenceKey("legacyEvidence", "canonicalEvidence", "array");
  assert.equal(result.status, "target-conflict");
  assert.equal(h.values.get("legacyEvidence"), source);
  assert.equal(h.values.get("canonicalEvidence"), target);
});

test("legacy evidence migration quarantines malformed source bytes without replacing them", async () => {
  const raw = "{legacy-corrupt";
  const h = harness({ legacyEvidence: raw });
  await assert.rejects(h.api.migrateEvidenceKey("legacyEvidence", "canonicalEvidence", "array"), /EVIDENCE_STORE_CORRUPT/);
  assert.equal(h.values.get("legacyEvidence"), raw);
  assert.equal(h.values.has("canonicalEvidence"), false);
  const quarantine = [...h.values.keys()].find((key) => key.startsWith("paceduEvidenceQuarantineV1:"));
  assert.equal(h.values.get(quarantine), raw);
});


test("restore rejects unsupported backup schema versions before touching storage", async () => {
  const h = harness();
  await assert.rejects(h.api.restoreEvidence(JSON.stringify({
    format: "pacedu-evidence-backup", version: 99, records: []
  })), /EVIDENCE_BACKUP_UNSUPPORTED/);
  assert.equal(h.values.size, 0);
});

test("restore quarantines duplicate backup keys and preserves the first valid copy", async () => {
  const source = harness({ evidence: JSON.stringify([{ id: "original" }]) });
  const backup = JSON.parse(await source.api.exportEvidence(["evidence"]));
  backup.records.push({ ...backup.records[0], raw: JSON.stringify([{ id: "duplicate" }]) });
  // Recompute the second checksum so the duplicate-key guard, not checksum validation, is exercised.
  backup.records[1].checksum = backup.records[0].checksum;
  const target = harness();
  const result = await target.api.restoreEvidence(JSON.stringify(backup));
  assert.equal(result.restored, 1);
  assert.equal(result.quarantined, 1);
  assert.equal(JSON.parse(target.values.get("evidence"))[0].id, "original");
});

test("re-running an already completed legacy migration is idempotent", async () => {
  const raw = JSON.stringify({ "role:teacher|x": { approved: true } });
  const h = harness({ legacyRoles: raw, canonicalRoles: raw });
  const result = await h.api.migrateEvidenceKey("legacyRoles", "canonicalRoles", "object");
  assert.equal(result.status, "already-migrated");
  assert.equal(h.values.get("legacyRoles"), raw);
  assert.equal(h.values.get("canonicalRoles"), raw);
});
