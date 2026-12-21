# PacEdu Stage 1145 — caller matrix and recovery-path reconciliation

**Audit base (main):** `016ca8ec7f1c329a1e14c11b56562585629702f9`  
**Repair branch reviewed:** `repair/synthetic-persistence-safeguards` at `c7eb1521588f226835a9f7a2c7d3ac1fc75dad4`  
**Scope:** read-only source audit plus review of the synthetic-only harness. No live learner store, Firebase data, photo, audio or teacher-review record was opened or changed.

## 1. Caller and storage-key matrix — verified findings, not complete

| Storage key / area | Verified callers and behaviour | Risk / remaining census |
|---|---|---|
| `pacificEducationActivityResponses` | `pacificEducationLearnerActivityRuntime.js` appends learner responses; `pacificEducationRoleActivityPacks.js` writes role evidence/review-linked rows; `pacificEducationCameraEvidence.js` stores photo-evidence response rows; `pacificEducationTeacherQuickManualAnswer.js` adds teacher-entered responses; `pacificEducationTeacherReviewQueue.js` reads and rewrites review state; teacher workspace reads for review/download. | Shared store and multiple writers. Existing helper paths can cap at 500. Malformed JSON may be treated as empty and later overwritten. Exact full caller set, indirect helpers and all read-only consumers still need enumeration. |
| `pacificEducationHomeSubmissions` | `src/js/assessments.js` stores formal assessment audio; `pacificEducationLearnerActivityRuntime.js` stores learner audio submissions; `pacificEducationTeacherReviewQueue.js` reads/re-writes the store. | Separate evidence domain; some paths retain last 100. Audio payload path and complete consumer/approval lifecycle still need exact mapping. |
| `pacificEducationOfflineProgressQueue` | Offline runtime reads/writes queue; explicit `clearQueue()`; prototype reset helper clears it. | Malformed reads may appear empty; queue clear must not be used as recovery. Server acknowledgement and full sync caller set remain to be verified. |
| `pacificEducationRoleActivityEvidenceV1`, `pacificEducationStudentDailyActivityProgressV1` | Role activity packs write; sequential role workspaces read progress context. | Distinct from response/audio evidence; no generic-store merge. |
| Identity / account | `pacificEducationIndividualUserContext.js` reads/writes identity context and clears current-user pointer keys; identity registry and account recovery modules also use browser-local state. | Full identity key census, caller closure, and safe malformed-data behaviour remain open. |
| Institution / country / school | Institution setup/information registry, country configuration/registration context, school identity/roster/transfer modules are known owners from earlier stages. | Exact complete read/write/reset matrix not established in this pass. |
| Payment / fees | Payment links, institution fee registry, university fee workflow and pricing modules are known owners from earlier stages. | No verified authoritative payment service or complete callback/reconciliation matrix established. |
| Teacher approvals / guardian review | Teacher daily activity coordinator and guardian review controller use separate browser-local keys and queues. | Full readers, writers, approval transitions and reset owners still need census. |
| Media | Camera evidence stores photo data in response rows; audio capture creates a `Blob` and converts it to a data URL through `FileReader` in the learner activity runtime / blind-attempt protocol. | No general media-blob archive/backup/restore path was identified. Actual binary integrity and response-to-media-to-review linkage are not tested by the existing harness. |

## 2. Export, backup, restore and migration reconciliation

- `STAGE_20_5_BACKUP_RECOVERY_MIGRATION_IMPLEMENTATION_SPEC.md` explicitly says implementation and independent verification are required. It defines requirements; it is not an implemented backup service.
- `pacificEducationCurriculumAlignmentImportWorkspace.js` exposes an `exportData()` function for that workspace's own records. It is not a full PacEdu learner export.
- `owner/lesson-progress-test.html` and `owner/assessment-gate-test.html` snapshot selected localStorage keys for an owner test and restore them in the test's finally path. This is scoped test isolation, not a general backup, media export or disaster-recovery workflow.
- `pacificEducationEmergencyRecoveryController.js` is a component/API fallback and safe-mode controller. It is not learner-data restore, database recovery, export or migration.
- `pacificEducationPrototypeTestSessionReset.js` and core prototype reset paths are destructive test utilities. They are not recovery or migration mechanisms and must not be invoked as a substitute.
- No general implementation was verified for complete export of learner response records, assessment submissions, photo/audio binary payloads, teacher review history, audit history, or their relationships; nor for an isolated full restore with count/checksum/relationship reconciliation.

## 3. Existing synthetic harness boundary

The branch harness provides an abstract compare-and-swap adapter and in-memory synthetic tests for malformed JSON preservation, concurrent appends, idempotency, interrupted writes, quota failure, ID relationships, checksum validation, restore merge and migration rollback/source-change detection.

It does **not** currently provide:
- a browser-native IndexedDB adapter with real readwrite transaction commit/abort semantics;
- transaction-completion handling and crash/reopen tests against actual IndexedDB;
- actual synthetic photo/audio `Blob` persistence and byte-for-byte digest checks;
- media-to-response-to-teacher-review graph verification against stored blob records;
- a complete repository-wide caller/key census.

Consequently, the existing synthetic tests cannot be represented as proof of real IndexedDB transaction safety or binary media recovery.

## 4. Safe next implementation gate

Before runtime integration or any learner-store migration:
1. Finish a source-tree-driven census of every storage API call and wrapper, including dynamic keys, session keys, cache/service-worker stores, reset paths and all direct/indirect callers.
2. Review all test utilities and export/download/import paths line-by-line and distinguish test snapshots from durable backups.
3. Add a separate synthetic-only IndexedDB adapter with transaction completion/abort semantics and browser-run tests in a real browser engine.
4. Store synthetic response, photo and audio records with deterministic IDs and actual Blob payloads; hash blob bytes and verify all response/media/review links after close/reopen, restore, retry and interrupted transaction.
5. Exercise backup and restore into a fresh isolated database; verify counts, checksums, duplicate/conflict rules and preservation of pre-existing target records.
6. Exercise migration with a source snapshot, staging store, atomic commit boundary, restart recovery, source-change conflict and rollback. Never delete the source until independently verified and explicitly approved.
7. Run the synthetic browser acceptance suite and full existing regression suite on the final repair commit.

## 5. Preservation and release decision

No live learner data was accessed or changed. No reset, clear, expiry, eviction, truncation change, live migration, Firebase write, APK change, merge or deployment was performed in this audit. No automatic expiry or eviction is proposed.

**Status: BLOCKED / INCOMPLETE.** The source census is partial; general export/backup/restore/migration is not verified; and a real IndexedDB transaction adapter plus actual media-blob tests have not yet been implemented or run. Do not claim complete caller coverage, full recoverability, unlimited capacity, 100% health or production readiness.
