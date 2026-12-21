"use strict";

/*
 * Synthetic-only persistence safety harness.
 * This module is deliberately NOT imported by PacEdu runtime entry points.
 * It never opens, reads, migrates, clears, or writes existing learner stores.
 * Production integration requires a separately reviewed transactional adapter.
 */

function stable(value) {
  if (Array.isArray(value)) return "[" + value.map(stable).join(",") + "]";
  if (value && typeof value === "object") {
    return "{" + Object.keys(value).sort().map(k => JSON.stringify(k) + ":" + stable(value[k])).join(",") + "}";
  }
  return JSON.stringify(value);
}

function checksum(value) {
  const input = typeof value === "string" ? value : stable(value);
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return "fnv1a32:" + (hash >>> 0).toString(16).padStart(8, "0");
}

function makeEnvelope(records, revision) {
  const payload = { schemaVersion: 1, revision, records };
  return JSON.stringify({ ...payload, checksum: checksum(payload) });
}

function parseEnvelope(raw) {
  if (raw === null || raw === undefined) return { ok: true, revision: 0, records: [], empty: true };
  try {
    const value = JSON.parse(raw);
    if (!value || value.schemaVersion !== 1 || !Number.isInteger(value.revision) ||
        value.revision < 0 || !Array.isArray(value.records) || typeof value.checksum !== "string") {
      return { ok: false, reason: "INVALID_ENVELOPE" };
    }
    const payload = { schemaVersion: value.schemaVersion, revision: value.revision, records: value.records };
    if (checksum(payload) !== value.checksum) return { ok: false, reason: "CHECKSUM_MISMATCH" };
    return { ok: true, revision: value.revision, records: value.records };
  } catch (_) {
    return { ok: false, reason: "MALFORMED_JSON" };
  }
}

/*
 * Adapter contract:
 *   read() -> { raw, quarantine: [...] }
 *   compareAndSwap(expectedRaw, nextRaw) -> boolean
 *   quarantine(raw, reason) -> durable adapter operation
 * Adapter operations must themselves be atomic/durable in production.
 */
function createSyntheticPersistenceGuard(adapter, options = {}) {
  if (!adapter || typeof adapter.read !== "function" ||
      typeof adapter.compareAndSwap !== "function" ||
      typeof adapter.quarantine !== "function") {
    throw new TypeError("A transactional adapter is required");
  }
  const maxRetries = Number.isInteger(options.maxRetries) ? options.maxRetries : 32;

  async function load() {
    const state = await adapter.read();
    const parsed = parseEnvelope(state.raw);
    if (!parsed.ok) {
      await adapter.quarantine(state.raw, parsed.reason);
      return { ok: false, reason: parsed.reason, quarantined: true, rawPreserved: true };
    }
    return { ok: true, revision: parsed.revision, records: parsed.records };
  }

  async function append(record) {
    if (!record || typeof record !== "object" || typeof record.id !== "string" || !record.id) {
      return { ok: false, reason: "INVALID_RECORD" };
    }
    for (let attempt = 0; attempt < maxRetries; attempt++) {
      const state = await adapter.read();
      const parsed = parseEnvelope(state.raw);
      if (!parsed.ok) {
        await adapter.quarantine(state.raw, parsed.reason);
        return { ok: false, reason: parsed.reason, quarantined: true, rawPreserved: true };
      }
      const existing = parsed.records.find(item => item && item.id === record.id);
      if (existing) {
        if (stable(existing) === stable(record)) return { ok: true, duplicate: true, revision: parsed.revision };
        return { ok: false, reason: "IDEMPOTENCY_CONFLICT", recordId: record.id };
      }
      const records = parsed.records.concat([record]);
      const next = makeEnvelope(records, parsed.revision + 1);
      let committed = false;
      try { committed = await adapter.compareAndSwap(state.raw, next); }
      catch (_) { return { ok: false, reason: "WRITE_FAILED", recordsPreserved: true }; }
      if (committed) return { ok: true, duplicate: false, revision: parsed.revision + 1, count: records.length };
    }
    return { ok: false, reason: "CONCURRENT_WRITE_RETRY_EXHAUSTED", recordsPreserved: true };
  }

  async function backup() {
    const result = await load();
    if (!result.ok) return result;
    const payload = { schemaVersion: 1, revision: result.revision, records: result.records };
    return { ok: true, backup: payload, checksum: checksum(payload), count: result.records.length };
  }

  async function verifyBackup(bundle) {
    if (!bundle || !bundle.backup || bundle.checksum !== checksum(bundle.backup) ||
        !Array.isArray(bundle.backup.records)) return { ok: false, reason: "BACKUP_CHECKSUM_INVALID" };
    return { ok: true, count: bundle.backup.records.length, checksum: bundle.checksum };
  }

  async function restore(bundle) {
    const verified = await verifyBackup(bundle);
    if (!verified.ok) return verified;
    for (let attempt = 0; attempt < maxRetries; attempt++) {
      const state = await adapter.read();
      const current = parseEnvelope(state.raw);
      if (!current.ok) {
        await adapter.quarantine(state.raw, current.reason);
        return { ok: false, reason: current.reason, quarantined: true, rawPreserved: true };
      }
      const byId = new Map(current.records.map(item => [item.id, item]));
      for (const item of bundle.backup.records) {
        if (byId.has(item.id) && stable(byId.get(item.id)) !== stable(item)) {
          return { ok: false, reason: "RESTORE_ID_CONFLICT", recordId: item.id };
        }
        byId.set(item.id, item);
      }
      const records = Array.from(byId.values());
      const next = makeEnvelope(records, current.revision + 1);
      try {
        if (await adapter.compareAndSwap(state.raw, next)) {
          return { ok: true, revision: current.revision + 1, count: records.length };
        }
      } catch (_) { return { ok: false, reason: "RESTORE_WRITE_FAILED", recordsPreserved: true }; }
    }
    return { ok: false, reason: "RESTORE_CONCURRENT_RETRY_EXHAUSTED", recordsPreserved: true };
  }

  async function prepareMigration(transform) {
    if (typeof transform !== "function") return { ok: false, reason: "INVALID_MIGRATION" };
    const state = await adapter.read();
    const current = parseEnvelope(state.raw);
    if (!current.ok) {
      await adapter.quarantine(state.raw, current.reason);
      return { ok: false, reason: current.reason, quarantined: true, rawPreserved: true };
    }
    let migrated;
    try { migrated = transform(current.records.slice()); }
    catch (_) { return { ok: false, reason: "MIGRATION_TRANSFORM_FAILED", sourcePreserved: true }; }
    if (!Array.isArray(migrated)) return { ok: false, reason: "MIGRATION_RESULT_INVALID", sourcePreserved: true };
    return {
      ok: true,
      sourceRaw: state.raw,
      sourceChecksum: checksum(state.raw === null ? "" : state.raw),
      candidate: makeEnvelope(migrated, current.revision + 1),
      candidateCount: migrated.length
    };
  }

  async function commitMigration(plan) {
    if (!plan || !plan.ok || typeof plan.sourceChecksum !== "string" || typeof plan.candidate !== "string") {
      return { ok: false, reason: "INVALID_MIGRATION_PLAN" };
    }
    const state = await adapter.read();
    if (checksum(state.raw === null ? "" : state.raw) !== plan.sourceChecksum) {
      return { ok: false, reason: "MIGRATION_SOURCE_CHANGED", sourcePreserved: true };
    }
    const parsed = parseEnvelope(plan.candidate);
    if (!parsed.ok) return { ok: false, reason: "MIGRATION_CANDIDATE_INVALID" };
    try {
      const committed = await adapter.compareAndSwap(state.raw, plan.candidate);
      return committed
        ? { ok: true, revision: parsed.revision, count: parsed.records.length }
        : { ok: false, reason: "MIGRATION_COMMIT_CONFLICT", sourcePreserved: true };
    } catch (_) {
      return { ok: false, reason: "MIGRATION_COMMIT_FAILED", sourcePreserved: true };
    }
  }

  async function rollbackMigration(plan) {
    if (!plan || !plan.ok) return { ok: false, reason: "INVALID_MIGRATION_PLAN" };
    const state = await adapter.read();
    if (state.raw === plan.sourceRaw) return { ok: true, alreadyRolledBack: true };
    const current = parseEnvelope(state.raw);
    if (!current.ok || current.revision !== parseEnvelope(plan.candidate).revision) {
      return { ok: false, reason: "ROLLBACK_STATE_CONFLICT", currentPreserved: true };
    }
    try {
      const restored = await adapter.compareAndSwap(state.raw, plan.sourceRaw);
      return restored ? { ok: true, rolledBack: true } :
        { ok: false, reason: "ROLLBACK_CONCURRENT_CONFLICT", currentPreserved: true };
    } catch (_) { return { ok: false, reason: "ROLLBACK_FAILED", currentPreserved: true }; }
  }

  async function verifyLinks() {
    const result = await load();
    if (!result.ok) return result;
    const ids = new Set(result.records.map(item => item && item.id));
    const broken = [];
    for (const item of result.records) {
      for (const field of ["photoIds", "audioIds", "reviewIds"]) {
        for (const id of Array.isArray(item[field]) ? item[field] : []) {
          if (!ids.has(id)) broken.push({ recordId: item.id, field, targetId: id });
        }
      }
    }
    return { ok: broken.length === 0, count: result.records.length, brokenLinks: broken };
  }

  return Object.freeze({ load, append, backup, verifyBackup, restore, prepareMigration, commitMigration, rollbackMigration, verifyLinks });
}

module.exports = { checksum, makeEnvelope, parseEnvelope, createSyntheticPersistenceGuard };
