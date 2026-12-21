# PacEdu Stage 1135 — Evidence-storage repair sequence

**Status:** IMPLEMENTATION PLAN COMMITTED TO ISOLATED BRANCH — NOT A RUNTIME REPAIR  
**Baseline:** `main` at `016ca8ec7f1c329a1e14c11b56562585629702f9` (20 December 2026)  
**Branch:** `repair/stage-1135-evidence-storage-sequence`  
**Production authorization:** NOT GRANTED  
**Data scope:** synthetic fixtures only; no real learner records may be read, copied, migrated, rewritten or deleted during this stage.

## Objective

Establish a safe, testable order for repairing PacEdu persistence before adding new features. The primary invariant is:

> A failed, malformed, interrupted, concurrent, quota-limited or retried operation must never silently erase, replace, duplicate, detach or falsely acknowledge an existing learner record or its linked evidence.

This plan consolidates the existing bounded-store classification, malformed-storage findings, backup/recovery specification and earlier storage-owner/caller audits. It does not claim that runtime safeguards already exist.

## Non-negotiable protections

1. Preserve every existing raw value and valid record until a verified replacement and recovery copy exist.
2. Do not treat malformed or wrong-shaped data as an empty collection.
3. Do not use reset, clear-queue, automatic expiry, FIFO eviction or a last-N truncation as a recovery mechanism.
4. Keep learner responses, photos, audio, assessments, teacher reviews, guardian evidence, payment records and audit records distinct, with explicit relationship identifiers.
5. Do not log raw learner evidence, images, audio, credentials or sensitive payloads.
6. Do not use production learner data in automated tests. Use synthetic fixtures and synthetic media blobs.
7. Keep production authority server-side. Browser storage is an offline cache/queue, not proof of identity, role, payment, approval or server acknowledgement.
8. Preserve protected Android voice/navigation behavior and the existing pilot APK; this repair sequence does not authorize APK changes.

## Ordered implementation gates

### Gate 0 — Freeze scope and establish an auditable baseline

- Reconfirm current `main` SHA before creating the repair branch; stop if it changes.
- Inventory every storage key, producer, consumer, reset/clear operation, migration, export, backup, restore and media-blob owner.
- Record key name, schema/version, data classification, owner module, readers, writers, maximum record size, current bound, acknowledgement state, and cross-record links.
- Trace dynamic key builders and inline HTML, not just direct string matches.
- Identify all consumers before changing a shared storage contract.
- Keep this inventory read-only. No runtime data is touched.

**Exit evidence:** complete key/caller matrix; all known writers and destructive paths accounted for; unresolved owners explicitly marked BLOCKED.

### Gate 1 — Preserve and quarantine malformed records

- Introduce a typed read result distinguishing: missing key, valid empty collection, valid collection, valid non-collection JSON, malformed JSON, read exception and unsupported schema version.
- On malformed, wrong-shaped, unreadable or unknown-version data, fail closed for writes to that key. Do not append, review, clear, migrate or replace it as though it were empty.
- Capture the exact raw bytes/string and a content hash in a protected recovery workflow before any repair attempt.
- Do not copy large photo/audio payloads into another `localStorage` key; that can worsen quota exhaustion. Prefer an isolated, access-controlled recovery/export path with documented capacity and privacy controls. If no safe destination is available, leave the original untouched and stop.
- Quarantine metadata must not contain raw child data. Record only minimal opaque key reference, schema/version, timestamp, failure class and hash where approved.
- Require an explicit authorized human decision before restoring a repaired copy. Keep the original until restore verification is complete.

**Exit evidence:** synthetic malformed JSON, valid non-array JSON, unsupported schema, read exception and quarantine-capacity failure tests all prove byte-for-byte source preservation and blocked writes.

### Gate 2 — Prevent interrupted and partial writes

- Define a single persistence owner/API per data domain; remove direct competing writes only after the caller matrix is complete.
- Prefer transactional persistence (for example, IndexedDB read/write transactions for local offline records) rather than pretending multiple `localStorage` calls are atomic.
- Use a versioned envelope with schema version, record ID, operation ID, revision, timestamps and integrity metadata; keep media blobs separately addressable with verified references.
- Use a write-ahead operation/journal or equivalent recoverable commit protocol: prepare, validate, commit, verify, then acknowledge.
- On failure at any point, preserve the previous committed state and retain enough journal information to resume or roll back without guessing.
- Do not delete the journal or old snapshot until the new state and all referenced blobs have been verified.
- A failed storage write or quota error must be visible to the caller; never report success or clear a pending submission.

**Exit evidence:** synthetic fault injection at every write boundary proves restart recovery returns either the complete old state or complete new state, never a partial mixture.

### Gate 3 — Prevent concurrent-write loss and duplicate operations

- Route all writes through the canonical storage owner.
- Use database transactions and revision checks for local multi-record updates; reject stale revisions and retry only through a bounded, observable policy.
- Where browser multi-tab coordination is required, use a supported coordination mechanism with an explicit safe fallback; do not rely on `storage` events as a lock.
- Assign stable operation IDs and idempotency keys to submissions, reviews, exports, restores and sync attempts.
- Server endpoints must enforce idempotency and authorization in the same transaction as the state change; client-only deduplication is insufficient.
- Do not use array indexes as durable record identity. Address records by immutable IDs and validate their learner/class/term/subject ownership before mutation.
- Preserve event ordering and link integrity across response, photo/audio blob, teacher review and acknowledgement.

**Exit evidence:** deterministic synthetic tests for two simultaneous writers, stale revisions, duplicate retries, reordered delivery, repeated review and cross-tab races prove no lost update, duplicate authoritative record or broken relationship.

### Gate 4 — Reconcile export, backup, restore and migration

- Enumerate every export, backup, restore, reset and migration caller and document exact ownership and effects.
- Produce versioned exports with manifest, schema version, record counts, per-record/blob hashes, relationship checks and explicit completeness status.
- Exports must distinguish pending, acknowledged, reviewed, rejected and quarantined records. No pending item may be omitted silently.
- Restore into an isolated synthetic environment first. Validate record counts, hashes, ownership links, media references, assessment/review relationships and audit chronology.
- Make migrations idempotent and resumable with checkpoints. Preserve the source snapshot; do not delete legacy data until independent verification and owner approval.
- Rollback must not overwrite newer valid records. Reconcile source and target by stable IDs/revisions and surface conflicts for review.
- Keep backup credentials and encryption keys out of repository files.

**Exit evidence:** synthetic export/restore round-trip, interrupted migration restart, rollback after reopen and old/new schema compatibility tests pass with exact expected counts and hashes.

### Gate 5 — Protect pending evidence and remove destructive retention behavior

- Separate display pagination from persistence; UI may show a limited page without truncating stored evidence.
- Pending photo/audio/guardian/assessment submissions remain until durable server acknowledgement and verified relationship reconciliation.
- Any retention or archival policy requires owner approval, privacy/safeguarding review, recoverable archive, and a documented deletion authority.
- No automatic expiry or eviction is introduced in this repair.
- Storage quota handling must stop safely, preserve old committed data, report the failure and offer a verified export/recovery route; never silently drop the oldest item.

**Exit evidence:** oldest-pending-record tests, capacity exhaustion tests and archive/restore tests prove no pending item is silently lost.

### Gate 6 — Integrate with server authority

- Keep Firebase/client integration disabled until server-side identity, membership, guardian relationship, authorization, idempotency, audit and acknowledgement paths are implemented and independently tested.
- Offline queue records must be re-authorized at reconnect; stale or revoked requests are rejected without deleting the local evidence.
- A local “saved” state must be distinct from “uploaded”, “server acknowledged”, “teacher reviewed” and “finalized”.
- Server transaction and audit-event consistency must be verified before enabling cross-device synchronization.

**Exit evidence:** emulator/isolated backend tests and independent authorization tests; no production write or deployment in this stage.

### Gate 7 — Regression, device verification and release gate

- Run synthetic-only unit, contract, fault-injection, migration, restore and regression tests on the isolated repair branch.
- Test restart, app close/reopen, force-stop, low storage, offline/online transitions, duplicate retry and Android WebView lifecycle on supported devices.
- Verify protected voice/navigation, accessibility, learner registration, activity completion, photo/audio capture, teacher review and existing APK compatibility.
- Independently review privacy, safeguarding, retention, authorization, backup/restore and migration evidence.
- Keep production activation and deployment disabled until all release approvals are separately satisfied.

**Exit evidence:** reproducible test report, exact commit SHA, artifact/test provenance, independent reviewer sign-off and explicit PASS/BLOCKED per gate.

## Synthetic acceptance matrix

| Fixture / failure | Required result |
|---|---|
| Missing key vs valid empty array | Remain distinguishable |
| Malformed JSON / valid object instead of array | Original raw value unchanged; writes blocked |
| Unknown schema version | Preserve and quarantine; no automatic downgrade |
| Read/write exception or quota exceeded | No false success; prior committed data retained |
| Crash before prepare / during write / after commit before acknowledgement | Restart recovers a complete valid state |
| Two concurrent writers / stale revision | Conflict detected; no silent lost update |
| Duplicate submission or retry | One authoritative operation; original evidence retained |
| Photo/audio blob missing or hash mismatch | Relationship marked incomplete; no false review/acknowledgement |
| Interrupted migration and rollback after reopen | Resume or restore deterministically; source remains preserved |
| Export/restore round trip | Counts, hashes, IDs and all links match |
| Oldest pending record under capacity pressure | Not evicted |
| Reset/clear called during recovery test | Test must fail; destructive API is prohibited |

## Stop conditions

Stop the affected gate immediately if:
- the main SHA changes before branch creation or reconciliation;
- any storage owner, writer or reset caller remains unknown;
- source raw data cannot be preserved safely;
- a migration would overwrite newer or unverified records;
- a test requires real learner data;
- a quota failure could cause silent data loss;
- the change affects protected Android voice/navigation or replaces the pilot APK;
- authorization, privacy, safeguarding or retention decisions are unresolved.

## Stage 1135 result

**PLAN CONSOLIDATED — runtime implementation NOT completed.** The sequence is intentionally gated. This document does not establish that PacEdu storage is repaired, unlimited, production-safe or 100% healthy. No learner data, Firebase data, production deployment, APK or main-branch file was changed by this plan.

**Next work item:** execute Gate 0 on the isolated branch: complete the current-main storage-key/caller/destructive-path matrix, then implement only the synthetic preservation/quarantine tests before touching runtime persistence.
