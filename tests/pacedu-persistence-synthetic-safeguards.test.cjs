"use strict";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { makeEnvelope, createSyntheticPersistenceGuard } = require("../src/js/pacificEducationSyntheticPersistenceHarness.js");

function memoryAdapter(initial = null, options = {}) {
  let raw = initial;
  const quarantined = [];
  let failNext = false;
  let quotaFail = false;
  return {
    read: async () => ({ raw, quarantine: quarantined.slice() }),
    compareAndSwap: async (expected, next) => {
      if (quotaFail) throw new Error("synthetic quota");
      if (failNext) { failNext = false; throw new Error("synthetic interrupted write"); }
      if (raw !== expected) return false;
      raw = next; return true;
    },
    quarantine: async (value, reason) => { quarantined.push({ raw: value, reason }); },
    raw: () => raw,
    quarantineItems: () => quarantined.slice(),
    failOnce: () => { failNext = true; },
    setQuotaFailure: value => { quotaFail = value; }
  };
}

test("malformed data is quarantined byte-for-byte and never replaced", async () => {
  const original = "{broken-json-with-learner-like-payload";
  const adapter = memoryAdapter(original);
  const guard = createSyntheticPersistenceGuard(adapter);
  const result = await guard.append({ id: "synthetic-1" });
  assert.equal(result.quarantined, true);
  assert.equal(adapter.raw(), original);
  assert.equal(adapter.quarantineItems()[0].raw, original);
});

test("concurrent writers preserve every distinct synthetic record", async () => {
  const adapter = memoryAdapter();
  const guard = createSyntheticPersistenceGuard(adapter);
  const results = await Promise.all(Array.from({ length: 20 }, (_, i) =>
    guard.append({ id: "record-" + i, value: i })));
  assert.equal(results.every(x => x.ok), true);
  const loaded = await guard.load();
  assert.equal(loaded.records.length, 20);
  assert.equal(new Set(loaded.records.map(x => x.id)).size, 20);
});

test("duplicate retries are idempotent and conflicting reuse is rejected", async () => {
  const adapter = memoryAdapter();
  const guard = createSyntheticPersistenceGuard(adapter);
  assert.equal((await guard.append({ id: "same", value: 1 })).ok, true);
  assert.equal((await guard.append({ id: "same", value: 1 })).duplicate, true);
  assert.equal((await guard.append({ id: "same", value: 2 })).reason, "IDEMPOTENCY_CONFLICT");
  assert.equal((await guard.load()).records.length, 1);
});

test("interrupted write leaves last committed envelope intact and retry can recover", async () => {
  const adapter = memoryAdapter(makeEnvelope([{ id: "base" }], 1));
  const guard = createSyntheticPersistenceGuard(adapter);
  const before = adapter.raw();
  adapter.failOnce();
  const failed = await guard.append({ id: "interrupted" });
  assert.equal(failed.reason, "WRITE_FAILED");
  assert.equal(adapter.raw(), before);
  assert.equal((await guard.append({ id: "recovered" })).ok, true);
  assert.deepEqual((await guard.load()).records.map(x => x.id), ["base", "recovered"]);
});

test("quota failure preserves all previously committed records", async () => {
  const adapter = memoryAdapter(makeEnvelope([{ id: "kept" }], 1));
  const guard = createSyntheticPersistenceGuard(adapter);
  const before = adapter.raw();
  adapter.setQuotaFailure(true);
  assert.equal((await guard.append({ id: "new" })).reason, "WRITE_FAILED");
  assert.equal(adapter.raw(), before);
  assert.deepEqual((await guard.load()).records.map(x => x.id), ["kept"]);
});

test("photo, audio and teacher-review links remain resolvable", async () => {
  const adapter = memoryAdapter();
  const guard = createSyntheticPersistenceGuard(adapter);
  await guard.append({ id: "photo-1", kind: "photo" });
  await guard.append({ id: "audio-1", kind: "audio" });
  await guard.append({ id: "review-1", kind: "teacher-review" });
  await guard.append({ id: "response-1", kind: "response", photoIds: ["photo-1"], audioIds: ["audio-1"], reviewIds: ["review-1"] });
  const result = await guard.verifyLinks();
  assert.equal(result.ok, true);
  assert.equal(result.count, 4);
  assert.deepEqual(result.brokenLinks, []);
});

test("backup checksum detects tampering and restore preserves existing records", async () => {
  const source = memoryAdapter();
  const sourceGuard = createSyntheticPersistenceGuard(source);
  await sourceGuard.append({ id: "response", photoIds: ["photo"] });
  await sourceGuard.append({ id: "photo", kind: "photo" });
  const bundle = await sourceGuard.backup();
  assert.equal((await sourceGuard.verifyBackup(bundle)).ok, true);
  const tampered = { ...bundle, backup: { ...bundle.backup, records: [] } };
  assert.equal((await sourceGuard.verifyBackup(tampered)).reason, "BACKUP_CHECKSUM_INVALID");
  const target = memoryAdapter();
  const targetGuard = createSyntheticPersistenceGuard(target);
  await targetGuard.append({ id: "local" });
  assert.equal((await targetGuard.restore(bundle)).ok, true);
  assert.deepEqual((await targetGuard.load()).records.map(x => x.id).sort(), ["local", "photo", "response"]);
});

test("migration rollback restores exact synthetic source after committed migration", async () => {
  const adapter = memoryAdapter(makeEnvelope([{ id: "old", value: 1 }], 4));
  const guard = createSyntheticPersistenceGuard(adapter);
  const plan = await guard.prepareMigration(records => records.map(x => ({ ...x, value: x.value + 1 })));
  assert.equal(plan.ok, true);
  assert.equal((await guard.commitMigration(plan)).ok, true);
  assert.equal((await guard.load()).records[0].value, 2);
  assert.equal((await guard.rollbackMigration(plan)).rolledBack, true);
  assert.equal(adapter.raw(), plan.sourceRaw);
});

test("migration refuses to overwrite a source changed after preparation", async () => {
  const adapter = memoryAdapter(makeEnvelope([{ id: "old" }], 1));
  const guard = createSyntheticPersistenceGuard(adapter);
  const plan = await guard.prepareMigration(records => records.concat([{ id: "new" }]));
  await guard.append({ id: "concurrent" });
  assert.equal((await guard.commitMigration(plan)).reason, "MIGRATION_SOURCE_CHANGED");
  assert.equal((await guard.load()).records.some(x => x.id === "concurrent"), true);
});

test("no retention cap, expiry, eviction or deletion is applied", async () => {
  const adapter = memoryAdapter();
  const guard = createSyntheticPersistenceGuard(adapter);
  for (let i = 0; i < 650; i++) assert.equal((await guard.append({ id: "record-" + i })).ok, true);
  const loaded = await guard.load();
  assert.equal(loaded.records.length, 650);
});
