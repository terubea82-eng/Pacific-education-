# PacEdu unified evidence storage — schema and transaction design (Stage 1150)

**Status:** design proposal only; not runtime implementation or authorization to migrate learner data.

**Branch baseline:** `main` at `c0b38059842ba65dda40fefe96116abd55a8d1b9`.
**Repair branch head reviewed:** `568231906b16e265b85e47c92a255f233b711f53`.
**Release gate:** `release/production-authorization.json` blob `5e8ea5f60bb63acbc14cb02afc7290d2c6801093`; production remains BLOCKED with all 13 evidence flags false.

## 1. Design objective

Replace scattered localStorage read/modify/write sequences with one versioned evidence repository. A successful evidence save must commit its metadata and any associated media together, or commit neither. Failed reads, quota errors, transaction aborts, malformed legacy data, and interrupted migration must never be represented as an empty successful queue.

This design is offline browser storage only. IndexedDB does not establish user identity, authorization, encryption at rest, off-device backup, or server acknowledgement. Those remain separate release requirements.

## 2. IndexedDB database and object stores

Proposed database name: `pacedu-evidence`; database version: `1`. All runtime modules must call a single adapter; feature modules must not open the database or write evidence stores directly.

### `evidenceRecords` — metadata and learner/teacher evidence

- Primary key: `recordId` (stable, globally unique string).
- Unique index: `eventId` (idempotency key).
- Non-unique indexes: `[studentId, academicYear, term, subjectId]`, `[classId, reviewStatus, createdAt]`, `[recordType, createdAt]`, and `createdAt`.
- Fields: schemaVersion, recordId, eventId, recordType, sourceFeature, studentId/studentReference (retain verification status; never promote an unverified identifier), classId, schoolId, countryCode, academicYear, calendarVersion, level, subjectId, term, activityId, dayNumber, actorRole, createdAt, updatedAt, reviewStatus, assessmentStatus, payload, mediaIds, legacySourceKey, legacySourceRecordId, and provenance.
- Store only bounded structured metadata and text. Enforce a documented per-record byte ceiling before opening a write transaction. Never silently trim history to the last N rows.

### `evidenceMedia` — photos and audio as Blob values

- Primary key: `mediaId`; index by `recordId` and `mediaType`.
- Fields: mediaId, recordId, mediaType (photo/audio), Blob, MIME type, byteLength, checksum, createdAt, sourceFeature, and validation metadata.
- Store actual Blob/File values, not Base64 data URLs. Validate MIME, size, and media-to-record relationship before the transaction.
- Camera's current approximately 850,000-character photo data URL cannot be forced into the prototype's 131,072-byte metadata record limit. Convert and store media separately; do not lower image quality or discard media as an implicit workaround.

### `evidenceQuarantine` — recoverable malformed/conflicting input

- Primary key: `quarantineId`; indexes by `sourceKey` and `capturedAt`.
- Fields: sourceKey, rawPayload (or a bounded immutable backup reference), byteLength, reasonCode, parser/schema version, checksum, capturedAt, recoveryStatus, and operator/recovery notes.
- Quarantine must preserve the original bytes/value before any repair attempt. If quota prevents safe quarantine, stop and request an explicit export/recovery path; do not overwrite the source.

### `migrationRuns` and `storeMetadata`

- `migrationRuns`: runId, sourceKey, sourceFingerprint, sourceByteLength, sourceRecordCount, importedCount, skippedCount, quarantinedCount, status, cursor/checkpoint, startedAt, updatedAt, completedAt.
- `storeMetadata`: schema version, adapter version, readiness marker, and verified source inventory version.
- Readiness is false until every configured source has a verified outcome and post-migration integrity checks pass. No automatic startup migration.

## 3. Required transaction contract

Expose a small adapter API such as:

- `appendEvidence(record, media[])`
- `updateEvidence(recordId, expectedRevision, patch)`
- `getEvidence(recordId)`, `queryEvidence(filters, cursor, limit)`
- `getEvidenceMedia(mediaId)`
- `quarantineLegacySource(sourceKey, rawValue, reason)`
- `prepareMigration(sourceInventory)`, `resumeMigration(runId)`, `verifyMigration(runId)`
- `exportRecoverySnapshot()`, `restoreRecoverySnapshot(snapshot)`

For `appendEvidence`:

1. Validate and normalize metadata and media outside the transaction; assign stable record/event/media IDs before retry.
2. Open one IndexedDB `readwrite` transaction spanning `evidenceRecords` and `evidenceMedia`.
3. Check `eventId`. If it already exists with the same canonical payload/checksum, return idempotent success. If it exists with different content, abort with an explicit identity-collision error.
4. Insert the evidence record and all linked Blob rows in the same transaction.
5. Resolve success only on transaction completion. On error/abort, report failure and do not show completion or clear the user's pending input.
6. Retry only with the same event/media IDs. Never retry by creating a new identity for the same user action.

For updates, require an expected revision/version and perform the read/check/write within the same transaction. An IndexedDB readwrite transaction over the relevant object stores is the serialization boundary for concurrent tabs; do not implement a localStorage compare-before-write as a substitute.

Do not await unrelated network work, timers, or UI work inside a live IndexedDB transaction. Keep transaction callbacks short and deterministic.

## 4. Legacy migration and recovery

Legacy keys include, at minimum:

- `pacificEducationActivityResponses` (learner, camera, teacher review, role pack, manual-answer and ability consumers)
- `pacificEducationTermExaminationMarksV1`
- `pacificEducationAbilityReviewRecordsV1`
- `pacificEducationTermBaselineAssessments`
- `pacificEducationHomeSubmissions` and formal assessment audio/media keys discovered by inventory
- Any associated pending queues, review state, and provenance/context keys needed to interpret those records.

Migration must be an explicit, reviewed operation, not a page-load side effect:

1. Inventory all keys and every reader/writer, including synchronous dashboard consumers and any day/calendar compatibility aliases.
2. Read and preserve each original raw value. Reject malformed JSON, wrong shapes, duplicate/colliding IDs, missing identity context, and unrecognized media formats into quarantine; never substitute an empty list.
3. Compute a stable source fingerprint and capture byte length/count. Do not delete or mutate the source localStorage key.
4. Import in restartable bounded batches with deterministic event IDs and per-batch transaction commits. Record checkpoints only after a batch transaction completes.
5. Before final readiness, reread each source and verify its fingerprint is unchanged; verify imported counts, media links, uniqueness, indexes, and quarantine outcomes.
6. If a source changes during migration, mark the run blocked and restart/reconcile from a fresh source snapshot. Never set readiness based on a partial import.
7. Keep the legacy source in place through a defined observation period and until explicit recovery/export and Android acceptance are complete. No silent cleanup.

A legacy record without a verified FEMIS/student identifier must remain explicitly unverified; migration must not infer identity from display name or current session.

## 5. Retention, pagination and quota

- Storage retention and screen pagination are separate. UI queries use cursors/limits; the underlying evidence history is not truncated to 500/2,000 rows.
- Define policy separately for baseline snapshots, learner attempts, teacher reviews, exam marks, pending audio/photo submissions, and governance/audit records. Do not alter baseline snapshot semantics until product/owner review.
- Quota errors must preserve pending user input and existing evidence, show a clear recovery state, and expose an export/backup path. No automatic oldest-first deletion.
- Media size limits, total per-learner quotas, and cleanup eligibility require measured Android WebView/device tests and approved retention policy before enforcement.

## 6. Required test matrix before any live integration

1. Concurrent appends from multiple tabs/workers: no lost records, duplicate event IDs idempotent, conflicting event IDs rejected.
2. Metadata + one or more Blobs: success commits all; forced abort commits none.
3. Quota exhaustion during metadata and media writes: source/pending input remains recoverable.
4. Corrupt/wrong-shape legacy keys: raw value preserved, quarantine recorded, readiness blocked.
5. Migration interruption at every batch boundary: resume without duplication or skipped records.
6. Source mutation during migration: readiness blocked and reconciliation required.
7. Duplicate IDs, hash mismatch, missing media, invalid MIME, oversized media and dangling references.
8. Update revision conflict between tabs: stale writer rejected, latest evidence retained.
9. Backup/export and restore: checksum/schema validation, non-empty-target protection, no destructive overwrite.
10. Android WebView offline write, force-stop, reboot, resume, storage pressure, and browser/app update acceptance.
11. All existing feature tests plus full exact-head regression suite, Protected Voice Lock, navigation/voice regressions, accessibility and privacy/security review.

## 7. Integration order

1. Implement and test the adapter in isolation; do not load it in `src/index.html`.
2. Build an exhaustive producer/consumer and storage-key inventory. Add missing keys before integration.
3. Add adapter-backed compatibility read APIs for dashboards/workspaces; avoid a mixed state where one writer uses IndexedDB and another still rewrites the localStorage source.
4. Port one producer at a time behind a feature flag in a non-production test harness, starting with learner activity and then camera/media, teacher review, manual answers, role packs, assessment marks/reviews and baseline.
5. Port every reader and remove direct localStorage writes only after the adapter-backed path and regression tests pass.
6. Run explicit migration in a disposable test profile first; verify recovery and device acceptance before any real learner-data migration proposal.
7. Only then request independent review and a separate owner decision on live pilot integration.

## 8. Current stop conditions

- The live app remains localStorage-backed; current fail-closed patches reduce malformed-data overwrite risk but do not make writes atomic.
- Existing draft PR #456 is a useful prototype reference only. It is based on an older main commit, not loaded by the app, and requires careful porting and fresh tests.
- Exact latest PR #481 head `568231906b16e265b85e47c92a255f233b711f53` has no workflow runs returned by the exact-head workflow lookup; tests are not claimed as passed.
- Main release gate remains `productionApproved=false`, `productionEligible=false`, `release_status=BLOCKED`, with all 13 evidence flags false.

**No runtime code, learner data, localStorage, IndexedDB, Firebase, APK, deployment, release gate, or protected voice/navigation code is changed by this design document. Keep PR #481 draft and unmerged.**