const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
let indexedDB = null;
try { indexedDB = require("fake-indexeddb").indexedDB; } catch (error) { /* dedicated offline workflow installs this test-only dependency */ }
const hasIndexedDB = Boolean(indexedDB);

function loadStore(databaseName) {
  const window = { indexedDB: indexedDB };
  const context = { window, indexedDB: indexedDB, console };
  context.globalThis = context;
  vm.runInNewContext(
    fs.readFileSync("src/js/pacificEducationEvidenceStore.js", "utf8"),
    context,
    { filename: "pacificEducationEvidenceStore.js" }
  );
  return window.PacificEducationEvidenceStore.create({
    indexedDB: indexedDB,
    databaseName
  });
}

function deleteDatabase(name) {
  return new Promise((resolve, reject) => {
    const request = indexedDB.deleteDatabase(name);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
    request.onblocked = () => reject(new Error("delete blocked"));
  });
}

test("IndexedDB evidence store serializes concurrent appends without losing events", { skip: !hasIndexedDB }, async () => {
  const name = "PacEduEvidenceConcurrentTest";
  await deleteDatabase(name);
  const store = loadStore(name);
  const writes = Array.from({ length: 40 }, (_, index) => store.append({
    eventId: "event-" + index,
    learnerId: "learner-" + (index % 2),
    subjectId: "mathematics",
    dayNumber: index + 1
  }));
  const results = await Promise.all(writes);
  assert.equal(results.every(result => result.success), true);
  const saved = await store.list();
  assert.equal(saved.success, true);
  assert.equal(saved.items.length, 40);
  await store.close();
  await deleteDatabase(name);
});

test("IndexedDB evidence store treats repeated event IDs idempotently", { skip: !hasIndexedDB }, async () => {
  const name = "PacEduEvidenceIdempotentTest";
  await deleteDatabase(name);
  const store = loadStore(name);
  const record = { eventId: "same-event", learnerId: "learner-1", dayNumber: 1 };
  const first = await store.append(record);
  const second = await store.append(record);
  assert.equal(first.success, true);
  assert.equal(first.duplicate, false);
  assert.equal(second.success, true);
  assert.equal(second.duplicate, true);
  assert.equal((await store.list()).items.length, 1);
  await store.close();
  await deleteDatabase(name);
});

test("legacy migration is transactional, restartable and leaves the original localStorage value intact", { skip: !hasIndexedDB }, async () => {
  const name = "PacEduEvidenceMigrationTest";
  await deleteDatabase(name);
  const store = loadStore(name);
  const raw = JSON.stringify([{ learnerId: "learner-1", result: "saved" }, { learnerId: "learner-2", result: "saved" }]);
  const storage = { getItem(key) { return key === "legacy-evidence" ? raw : null; } };
  const first = await store.migrateLegacy(storage, "legacy-evidence");
  const second = await store.migrateLegacy(storage, "legacy-evidence");
  assert.equal(first.status, "MIGRATED");
  assert.equal(first.migrated, 2);
  assert.equal(second.status, "ALREADY_MIGRATED");
  assert.equal(storage.getItem("legacy-evidence"), raw);
  assert.equal((await store.list()).items.length, 2);
  await store.close();
  await deleteDatabase(name);
});

test("malformed legacy data is quarantined exactly and never deleted from source storage", { skip: !hasIndexedDB }, async () => {
  const name = "PacEduEvidenceQuarantineTest";
  await deleteDatabase(name);
  const store = loadStore(name);
  const raw = '{"unfinished":';
  const storage = { getItem(key) { return key === "legacy-bad" ? raw : null; } };
  const result = await store.migrateLegacy(storage, "legacy-bad");
  assert.equal(result.success, true);
  assert.equal(result.status, "QUARANTINED");
  assert.equal(storage.getItem("legacy-bad"), raw);
  const db = await store.open();
  const quarantine = await new Promise((resolve, reject) => {
    const tx = db.transaction(["quarantine"], "readonly");
    const request = tx.objectStore("quarantine").getAll();
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  assert.equal(quarantine.length, 1);
  assert.equal(quarantine[0].rawValue, raw);
  assert.equal(quarantine[0].reason, "MALFORMED_JSON");
  await store.close();
  await deleteDatabase(name);
});

test("IndexedDB evidence store rejects missing event identity and oversized records", { skip: !hasIndexedDB }, async () => {
  const name = "PacEduEvidenceValidationTest";
  await deleteDatabase(name);
  const store = loadStore(name);
  assert.equal((await store.append({ learnerId: "learner-1" })).reason, "EVENT_ID_REQUIRED");
  assert.equal((await store.append({ eventId: "large", payload: "x".repeat(140000) })).reason, "RECORD_TOO_LARGE");
  await store.close();
  await deleteDatabase(name);
});

test("IndexedDB evidence store rejects an event ID reused for different content", { skip: !hasIndexedDB }, async () => {
  const name = "PacEduEvidenceCollisionTest";
  await deleteDatabase(name);
  const store = loadStore(name);
  const first = await store.append({ eventId: "event-fixed", learnerId: "learner-1", score: 5 });
  const collision = await store.append({ eventId: "event-fixed", learnerId: "learner-1", score: 9 });
  assert.equal(first.success, true);
  assert.equal(collision.success, false);
  assert.equal(collision.reason, "EVENT_ID_COLLISION");
  const saved = await store.list();
  assert.equal(saved.items.length, 1);
  assert.equal(saved.items[0].score, 5);
  await store.close();
  await deleteDatabase(name);
});

test("separate IndexedDB store instances reject a concurrent event-ID payload race", { skip: !hasIndexedDB }, async () => {
  const name = "PacEduEvidenceCrossInstanceRaceTest";
  await deleteDatabase(name);
  const firstStore = loadStore(name);
  const secondStore = loadStore(name);

  const results = await Promise.all([
    firstStore.append({ eventId: "racing-event", learnerId: "learner-1", score: 11 }),
    secondStore.append({ eventId: "racing-event", learnerId: "learner-1", score: 22 })
  ]);

  assert.equal(results.filter(result => result.success === true).length, 1);
  assert.equal(results.filter(result => result.reason === "EVENT_ID_COLLISION").length, 1);

  const saved = await firstStore.list();
  assert.equal(saved.success, true);
  assert.equal(saved.items.length, 1);
  assert.equal([11, 22].includes(saved.items[0].score), true);

  await firstStore.close();
  await secondStore.close();
  await deleteDatabase(name);
});

test("wrong-shape legacy data is quarantined without changing the source", { skip: !hasIndexedDB }, async () => {
  const name = "PacEduEvidenceWrongShapeTest";
  await deleteDatabase(name);
  const store = loadStore(name);
  const raw = JSON.stringify({ not: "an array" });
  const storage = { getItem(key) { return key === "legacy-object" ? raw : null; } };
  const result = await store.migrateLegacy(storage, "legacy-object");
  assert.equal(result.status, "QUARANTINED");
  assert.equal(storage.getItem("legacy-object"), raw);
  const db = await store.open();
  const records = await new Promise((resolve, reject) => {
    const tx = db.transaction(["quarantine"], "readonly");
    const request = tx.objectStore("quarantine").getAll();
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  assert.equal(records.length, 1);
  assert.equal(records[0].reason, "WRONG_SHAPE");
  await store.close();
  await deleteDatabase(name);
});

test("legacy migration refuses to silently skip a source that changed after migration", { skip: !hasIndexedDB }, async () => {
  const name = "PacEduEvidenceChangedSourceTest";
  await deleteDatabase(name);
  const store = loadStore(name);
  let raw = JSON.stringify([{ eventId: "legacy-one", score: 4 }]);
  const storage = { getItem(key) { return key === "legacy-changing" ? raw : null; } };
  const first = await store.migrateLegacy(storage, "legacy-changing");
  assert.equal(first.status, "MIGRATED");
  raw = JSON.stringify([{ eventId: "legacy-one", score: 4 }, { eventId: "legacy-two", score: 8 }]);
  const second = await store.migrateLegacy(storage, "legacy-changing");
  assert.equal(second.success, false);
  assert.equal(second.reason, "LEGACY_SOURCE_CHANGED");
  assert.equal((await store.list()).items.length, 1);
  await store.close();
  await deleteDatabase(name);
});

test("identical event payloads with different object-key order remain idempotent", { skip: !hasIndexedDB }, async () => {
  const name = "PacEduEvidenceStableCompareTest";
  await deleteDatabase(name);
  const store = loadStore(name);
  const first = await store.append({ eventId: "ordered-event", learnerId: "learner-1", details: { a: 1, b: 2 } });
  const second = await store.append({ details: { b: 2, a: 1 }, learnerId: "learner-1", eventId: "ordered-event" });
  assert.equal(first.success, true);
  assert.equal(second.success, true);
  assert.equal(second.duplicate, true);
  assert.equal((await store.list()).items.length, 1);
  await store.close();
  await deleteDatabase(name);
});


test("legacy migration never overwrites an existing evidence event ID", { skip: !hasIndexedDB }, async () => {
  const name = "PacEduEvidenceMigrationCollisionTest";
  await deleteDatabase(name);
  const store = loadStore(name);
  const raw = JSON.stringify([{ learnerId: "legacy-learner", score: 4 }]);
  const storage = { getItem(key) { return key === "legacy-collision" ? raw : null; } };
  const expectedId = "legacy:" + (function hash(value) {
    let result = 2166136261;
    for (let i = 0; i < value.length; i++) { result ^= value.charCodeAt(i); result = Math.imul(result, 16777619); }
    return (result >>> 0).toString(16);
  })("legacy-collision") + ":" + (function hash(value) {
    let result = 2166136261;
    for (let i = 0; i < value.length; i++) { result ^= value.charCodeAt(i); result = Math.imul(result, 16777619); }
    return (result >>> 0).toString(16);
  })(raw) + ":0";
  const seeded = await store.append({ eventId: expectedId, learnerId: "existing-learner", score: 99 });
  assert.equal(seeded.success, true);
  const migration = await store.migrateLegacy(storage, "legacy-collision");
  assert.equal(migration.success, false);
  assert.equal(migration.reason, "MIGRATION_TRANSACTION_FAILED");
  assert.equal(storage.getItem("legacy-collision"), raw);
  const saved = await store.list();
  assert.equal(saved.items.length, 1);
  assert.equal(saved.items[0].learnerId, "existing-learner");
  assert.equal(saved.items[0].score, 99);

  // Remove the conflicting seed and retry the same source. A successful retry
  // proves the failed transaction did not leave a migration marker behind.
  const db = await store.open();
  await new Promise((resolve, reject) => {
    const tx = db.transaction(["evidence"], "readwrite");
    tx.objectStore("evidence").delete(expectedId);
    tx.oncomplete = resolve;
    tx.onerror = tx.onabort = () => reject(tx.error || new Error("delete failed"));
  });
  const retry = await store.migrateLegacy(storage, "legacy-collision");
  assert.equal(retry.success, true);
  assert.equal(retry.status, "MIGRATED");
  assert.equal(retry.migrated, 1);
  assert.equal((await store.list()).items.length, 1);
  await store.close();
  await deleteDatabase(name);
});


test("evidence backup restores all stores to an empty database without deleting the source", { skip: !hasIndexedDB }, async () => {
  const sourceName = "PacEduEvidenceBackupSourceTest";
  const targetName = "PacEduEvidenceBackupTargetTest";
  await deleteDatabase(sourceName);
  await deleteDatabase(targetName);
  const source = loadStore(sourceName);
  assert.equal((await source.append({ eventId: "backup-event-1", learnerId: "learner-1", result: "saved" })).success, true);
  const malformedRaw = '{"broken":';
  const storage = { getItem(key) { return key === "backup-legacy" ? malformedRaw : null; } };
  assert.equal((await source.migrateLegacy(storage, "backup-legacy")).status, "QUARANTINED");
  const backupResult = await source.backup();
  assert.equal(backupResult.success, true);
  assert.equal(backupResult.snapshot.evidence.length, 1);
  assert.equal(backupResult.snapshot.quarantine.length, 1);
  const target = loadStore(targetName);
  const restored = await target.restoreBackup(backupResult.snapshot);
  assert.equal(restored.success, true);
  assert.equal(restored.restored.evidence, 1);
  assert.equal((await target.list()).items[0].eventId, "backup-event-1");
  const targetDb = await target.open();
  const quarantine = await new Promise((resolve, reject) => {
    const tx = targetDb.transaction(["quarantine"], "readonly");
    const request = tx.objectStore("quarantine").getAll();
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  assert.equal(quarantine.length, 1);
  assert.equal(quarantine[0].rawValue, malformedRaw);
  assert.equal(storage.getItem("backup-legacy"), malformedRaw);
  await source.close();
  await target.close();
  await deleteDatabase(sourceName);
  await deleteDatabase(targetName);
});

test("evidence restore rejects a non-empty target without overwriting existing records", { skip: !hasIndexedDB }, async () => {
  const sourceName = "PacEduEvidenceBackupOccupiedSourceTest";
  const targetName = "PacEduEvidenceBackupOccupiedTargetTest";
  await deleteDatabase(sourceName);
  await deleteDatabase(targetName);
  const source = loadStore(sourceName);
  await source.append({ eventId: "backup-source-event", learnerId: "learner-1" });
  const backup = await source.backup();
  const target = loadStore(targetName);
  await target.append({ eventId: "existing-target-event", learnerId: "learner-2" });
  const result = await target.restoreBackup(backup.snapshot);
  assert.equal(result.success, false);
  assert.equal(result.reason, "RESTORE_TARGET_NOT_EMPTY");
  const saved = await target.list();
  assert.equal(saved.items.length, 1);
  assert.equal(saved.items[0].eventId, "existing-target-event");
  await source.close();
  await target.close();
  await deleteDatabase(sourceName);
  await deleteDatabase(targetName);
});

test("evidence restore rejects a modified backup checksum before writing", { skip: !hasIndexedDB }, async () => {
  const sourceName = "PacEduEvidenceBackupChecksumSourceTest";
  const targetName = "PacEduEvidenceBackupChecksumTargetTest";
  await deleteDatabase(sourceName);
  await deleteDatabase(targetName);
  const source = loadStore(sourceName);
  await source.append({ eventId: "checksum-event", learnerId: "learner-1" });
  const backup = await source.backup();
  backup.snapshot.evidence[0].learnerId = "tampered-learner";
  const target = loadStore(targetName);
  const result = await target.restoreBackup(backup.snapshot);
  assert.equal(result.success, false);
  assert.equal(result.reason, "BACKUP_CHECKSUM_MISMATCH");
  assert.equal((await target.list()).items.length, 0);
  await source.close();
  await target.close();
  await deleteDatabase(sourceName);
  await deleteDatabase(targetName);
});


test("evidence restore is not replayed over a database after the first successful restore", { skip: !hasIndexedDB }, async () => {
  const sourceName = "PacEduEvidenceBackupReplaySourceTest";
  const targetName = "PacEduEvidenceBackupReplayTargetTest";
  await deleteDatabase(sourceName);
  await deleteDatabase(targetName);
  const source = loadStore(sourceName);
  assert.equal((await source.append({ eventId: "single-restore-event", learnerId: "learner-1", score: 7 })).success, true);
  const backup = await source.backup();
  const target = loadStore(targetName);
  const first = await target.restoreBackup(backup.snapshot);
  const replay = await target.restoreBackup(backup.snapshot);
  assert.equal(first.success, true);
  assert.equal(replay.success, false);
  assert.equal(replay.reason, "RESTORE_TARGET_NOT_EMPTY");
  const saved = await target.list();
  assert.equal(saved.success, true);
  assert.equal(saved.items.length, 1);
  assert.equal(saved.items[0].eventId, "single-restore-event");
  await source.close();
  await target.close();
  await deleteDatabase(sourceName);
  await deleteDatabase(targetName);
});

test("evidence restore rejects unsupported backup schema before opening the target", { skip: !hasIndexedDB }, async () => {
  const name = "PacEduEvidenceBackupSchemaTest";
  await deleteDatabase(name);
  const target = loadStore(name);
  const result = await target.restoreBackup({
    format: "PACEDU_EVIDENCE_BACKUP",
    schemaVersion: 999,
    evidence: [],
    metadata: [],
    quarantine: [],
    checksum: "not-a-valid-checksum"
  });
  assert.equal(result.success, false);
  assert.equal(result.reason, "INVALID_BACKUP_FORMAT");
  assert.equal((await target.list()).items.length, 0);
  await target.close();
  await deleteDatabase(name);
});


function loadMigrationCoordinator() {
  const window = {};
  const context = { window, console };
  context.globalThis = context;
  vm.runInNewContext(
    fs.readFileSync("src/js/pacificEducationEvidenceMigrationCoordinator.js", "utf8"),
    context,
    { filename: "pacificEducationEvidenceMigrationCoordinator.js" }
  );
  return window.PacificEducationEvidenceMigrationCoordinator;
}

test("migration coordinator is explicit-call only and opens readiness after verified migration", { skip: !hasIndexedDB }, async () => {
  const name = "PacEduEvidenceCoordinatorReadyTest";
  await deleteDatabase(name);
  const store = loadStore(name);
  const values = new Map([
    ["legacy-progress", JSON.stringify([{ learnerId: "learner-1", day: 1 }, { learnerId: "learner-1", day: 2 }])],
    ["legacy-assessments", JSON.stringify([{ learnerId: "learner-2", score: 8 }])]
  ]);
  const storage = { getItem(key) { return values.has(key) ? values.get(key) : null; } };
  const coordinator = loadMigrationCoordinator().create({
    store,
    storage,
    keys: ["legacy-progress", "legacy-assessments"]
  });
  assert.equal(coordinator.getStatus().status, "NOT_STARTED");
  assert.equal(coordinator.isReady(), false);
  assert.equal(values.has("legacy-progress"), true);
  const result = await coordinator.prepare();
  assert.equal(result.status, "READY");
  assert.equal(result.ready, true);
  assert.equal(result.checkedKeys.length, 2);
  assert.equal(coordinator.isReady(), true);
  assert.equal(values.get("legacy-progress"), JSON.stringify([{ learnerId: "learner-1", day: 1 }, { learnerId: "learner-1", day: 2 }]));
  assert.equal((await store.list()).items.length, 3);
  await store.close();
  await deleteDatabase(name);
});

test("migration coordinator keeps readiness closed for quarantined legacy data", { skip: !hasIndexedDB }, async () => {
  const name = "PacEduEvidenceCoordinatorQuarantineTest";
  await deleteDatabase(name);
  const store = loadStore(name);
  const raw = '{"malformed":';
  const storage = { getItem(key) { return key === "legacy-bad" ? raw : null; } };
  const coordinator = loadMigrationCoordinator().create({ store, storage, keys: ["legacy-bad"] });
  const result = await coordinator.prepare();
  assert.equal(result.status, "BLOCKED");
  assert.equal(result.ready, false);
  assert.equal(result.error, "LEGACY_QUARANTINED_REVIEW_REQUIRED");
  assert.equal(storage.getItem("legacy-bad"), raw);
  assert.equal(coordinator.isReady(), false);
  await store.close();
  await deleteDatabase(name);
});

test("migration coordinator detects a legacy source that changes during preparation", { skip: !hasIndexedDB }, async () => {
  const name = "PacEduEvidenceCoordinatorChangedSourceTest";
  await deleteDatabase(name);
  const store = loadStore(name);
  const original = JSON.stringify([{ learnerId: "learner-1", score: 4 }]);
  const changed = JSON.stringify([{ learnerId: "learner-1", score: 5 }]);
  let reads = 0;
  const storage = {
    getItem(key) {
      if (key !== "legacy-changing") return null;
      reads++;
      return reads >= 3 ? changed : original;
    }
  };
  const coordinator = loadMigrationCoordinator().create({ store, storage, keys: ["legacy-changing"] });
  const result = await coordinator.prepare();
  assert.equal(result.status, "BLOCKED");
  assert.equal(result.error, "LEGACY_SOURCE_CHANGED_DURING_PREPARE");
  assert.equal(coordinator.isReady(), false);
  await store.close();
  await deleteDatabase(name);
});

test("migration coordinator blocks readiness when IndexedDB verification count is incomplete", { skip: !hasIndexedDB }, async () => {
  const name = "PacEduEvidenceCoordinatorCountMismatchTest";
  await deleteDatabase(name);
  const actualStore = loadStore(name);
  const storage = { getItem(key) { return key === "legacy-count" ? JSON.stringify([{ learnerId: "learner-1" }]) : null; } };
  const store = {
    migrateLegacy: actualStore.migrateLegacy,
    list() { return Promise.resolve({ success: true, items: [], prototype: true }); }
  };
  const coordinator = loadMigrationCoordinator().create({ store, storage, keys: ["legacy-count"] });
  const result = await coordinator.prepare();
  assert.equal(result.status, "BLOCKED");
  assert.equal(result.error, "LEGACY_MIGRATION_COUNT_MISMATCH");
  assert.equal(result.expected, 1);
  assert.equal(result.actual, 0);
  assert.equal(coordinator.isReady(), false);
  await actualStore.close();
  await deleteDatabase(name);
});


test("migration coordinator fails closed when the legacy key inventory is absent or duplicated", () => {
  const factory = loadMigrationCoordinator();
  const validStoreStub = { migrateLegacy() { return Promise.resolve({ success: true, status: "NO_LEGACY_DATA", migrated: 0 }); }, list() { return Promise.resolve({ success: true, items: [] }); } };
  const noKeys = factory.create({ store: validStoreStub, storage: { getItem() { return null; } }, keys: [] });
  const duplicateKeys = factory.create({ store: validStoreStub, storage: { getItem() { return null; } }, keys: ["legacy-a", "legacy-a"] });
  return Promise.all([noKeys.prepare(), duplicateKeys.prepare()]).then(([empty, duplicate]) => {
    assert.equal(empty.error, "LEGACY_KEYS_REQUIRED");
    assert.equal(empty.ready, false);
    assert.equal(duplicate.error, "DUPLICATE_LEGACY_KEY");
    assert.equal(duplicate.ready, false);
  });
});

test("migration coordinator blocks when legacy storage cannot be read", () => {
  const coordinator = loadMigrationCoordinator().create({
    store: { migrateLegacy() { throw new Error("must not be reached"); }, list() { return Promise.resolve({ success: true, items: [] }); } },
    storage: { getItem() { throw new Error("storage unavailable"); } },
    keys: ["legacy-unreadable"]
  });
  return coordinator.prepare().then(result => {
    assert.equal(result.status, "BLOCKED");
    assert.equal(result.error, "LEGACY_READ_FAILED");
    assert.equal(coordinator.isReady(), false);
  });
});

test("migration coordinator accepts an explicitly checked empty legacy inventory", { skip: !hasIndexedDB }, async () => {
  const name = "PacEduEvidenceCoordinatorEmptyInventoryTest";
  await deleteDatabase(name);
  const store = loadStore(name);
  const storage = { getItem() { return null; } };
  const coordinator = loadMigrationCoordinator().create({ store, storage, keys: ["legacy-progress", "legacy-assessments"] });
  const result = await coordinator.prepare();
  assert.equal(result.status, "READY");
  assert.equal(result.ready, true);
  assert.equal(result.checkedKeys.every(item => item.status === "NO_LEGACY_DATA" && item.verified), true);
  await store.close();
  await deleteDatabase(name);
});


test("migration coordinator compares each stored payload with the preserved source", { skip: !hasIndexedDB }, async () => {
  const name = "PacEduEvidenceCoordinatorPayloadMismatchTest";
  await deleteDatabase(name);
  const actualStore = loadStore(name);
  const raw = JSON.stringify([{ learnerId: "learner-1", score: 4 }]);
  const storage = { getItem(key) { return key === "legacy-payload" ? raw : null; } };
  const store = {
    migrateLegacy: actualStore.migrateLegacy,
    list() {
      return Promise.resolve({
        success: true,
        items: [{ eventId: "legacy-event", legacySourceKey: "legacy-payload", legacyIndex: 0, payload: { learnerId: "learner-1", score: 99 } }]
      });
    }
  };
  const coordinator = loadMigrationCoordinator().create({ store, storage, keys: ["legacy-payload"] });
  const result = await coordinator.prepare();
  assert.equal(result.status, "BLOCKED");
  assert.equal(result.error, "LEGACY_MIGRATION_PAYLOAD_MISMATCH");
  assert.equal(result.ready, false);
  await actualStore.close();
  await deleteDatabase(name);
});
