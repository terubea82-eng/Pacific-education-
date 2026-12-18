# PacEdu evidence-store integration map and migration boundary — 16 December 2026

## Source snapshot

Current main snapshot reviewed: `f05916234d931dec96046e26f4d3f0070a2a2938`.

This is a read-only source analysis. It does not inspect or migrate live browser data.

## Shared response store: integration must be atomic across all consumers

Legacy key: `pacificEducationActivityResponses`.

Observed writers:
- `src/js/pacificEducationLearnerActivityRuntime.js` — appends learner responses and may also append audio/home evidence.
- `src/js/pacificEducationRoleActivityPacks.js` — appends role activity evidence.
- `src/js/pacificEducationTeacherQuickManualAnswer.js` — appends teacher-entered answers.
- `src/js/pacificEducationTeacherReviewQueue.js` — updates review status and applies a 500-row cap.
- `src/js/pacificEducationCameraEvidence.js` — appends photo evidence into the same array.
- `src/js/pacificEducationEvidenceBasedAbility.js` — reads evidence for decisions and stores examination/review records in separate keys.

Observed readers also include:
- `src/js/paceduTeacherTwoResourceWorkspace.js`
- `src/js/pacificEducationStudentProgressDashboardUI.js`
- `js/dashboards.js`

Required migration boundary: all writers and readers above must switch as one coordinated release to a shared asynchronous repository interface, or a temporary compatibility adapter must preserve identical semantics. A partial switch creates split-brain state where new and legacy readers see different records.

## Other evidence and queue stores

| Key | Writers / readers identified | Migration requirement |
|---|---|---|
| `pacificEducationHomeSubmissions` | learner activity runtime; formal assessment audio in `src/js/assessments.js`; teacher review queue | Separate pending submissions from general learner responses; preserve audio payloads and queue state until acknowledged. |
| `pacificEducationOfflineProgressQueue` | offline runtime and sync controller | Preserve complete event identity and conflict semantics; do not collapse events across learners/classes/subjects; do not remove until durable acknowledgement. |
| `pacificEducationTermBaselineAssessments` | term baseline assessment module | Preserve all prior records; no same-learner/level/term replacement until owner defines snapshot/history semantics. |
| `pacificEducationTermExaminationMarksV1` | evidence-based ability module | Preserve mark history and teacher attribution. |
| `pacificEducationAbilityReviewRecordsV1` | evidence-based ability module | Preserve review decisions and reasons. |
| `pacificEducationBlindAttemptAuditV1` | blind attempt protocol | Separate accessibility evidence/audit from general activity responses. |
| `pacificEducationGuardianReviewQueue` | guardian review controller | Preserve pending requests and authorization context. |
| `pacificEducationExternalReviewerCloudSyncQueue` | external reviewer portal | Retain failed/unacknowledged submissions until receipt reconciliation. |
| `pacificEducationCoreState` | root core state and many consumers | Requires a separately planned aggregate-state migration; do not blindly flatten or replace its nested history. |
| `pacificEducationAIWorkflowAudit` | AI workflow module | Operational audit stream; define separate retention and privacy rules. |
| `pacificEducationProductionGateAudit` | production gate audit | Governance record; reset API excluded from migration and routine operations. |

## Additional correctness defect candidate: offline event identity

The existing offline queue audit documents that duplicate detection compares only lesson ID, day number and completion state. It omits learner, class, subject, term, academic year, calendar version, activity identity and stable event ID. This can collapse otherwise similar events from distinct contexts. The new event schema must use a stable unique event ID and include the full context needed for authorization and reconciliation. Existing legacy events must be migrated without inventing missing context; mark missing fields as unknown and require review where identity cannot be established.

## Proposed logical IndexedDB schema (not yet implemented)

Database: `pacedu-evidence`, versioned upgrades only.

Object stores:
- `records`: keyPath `recordId`; indexes `learnerId`, `classId`, `subjectId`, `termId`, `recordType`, `createdAt`.
- `outbox`: keyPath `eventId`; indexes `status`, `learnerId`, `createdAt`; stores payload reference, retry metadata and server receipt separately.
- `legacyMigration`: keyPath `legacyKey`; stores source fingerprint, migration version, status, counts, and completion timestamp. Never store sensitive raw payloads here.
- `quarantine`: keyPath `quarantineId`; stores source key, exact raw value where size permits, parse/shape error code, capture time and recovery state. Large binary evidence requires an approved quota-aware export/backup route rather than duplicating it locally.
- `audit`: keyPath `auditId`; append-only application-level events for migration/recovery/acknowledgement, with actor and reason metadata.

Every multi-record mutation must use one IndexedDB read-write transaction covering the affected records and associated audit/outbox metadata. A transaction abort must leave all affected stores unchanged. Cross-tab writes rely on IndexedDB transaction serialization plus uniqueness constraints; no read-modify-write cycle may happen outside the transaction.

## Migration protocol

1. Feature-flag the new repository off by default. Do not auto-run migration on app startup.
2. Inventory supported legacy keys and schemas using source code only; migration itself reads only the current user's browser after an explicit authorized maintenance action.
3. Open IndexedDB and verify required stores/indexes before touching legacy values.
4. Read each legacy raw value without modifying it. Classify missing, valid-empty, valid-array/object, wrong-shape, malformed, and read exception.
5. For parseable rows, normalize only envelope metadata; preserve original payload and unknown fields. Generate stable IDs only where a deterministic, collision-checked identity can be derived. Otherwise create a review-required record without pretending the original identity is known.
6. Insert in bounded batches inside transactions; store a migration checkpoint and counts in the same transaction.
7. On malformed/wrong-shape data, preserve exact raw bytes in quarantine or export it through an approved recovery route. Never treat it as empty.
8. Re-run safely after interruption: skip already-migrated IDs, compare source fingerprint, and reconcile counts/hashes. A changed legacy source invalidates the previous completion checkpoint.
9. Read back and verify record IDs, counts and integrity digests. Keep the legacy source unchanged.
10. Enable the new repository only after all consumers are switched and browser/device acceptance passes. Legacy retirement is a separate owner-approved change, never part of the initial migration.

## Blocking implementation prerequisites

- Complete exact writer/reader call-site inventory, including every direct access to each listed key.
- Define asynchronous API signatures and error states, then update all consumers together.
- Decide policy for identity-less legacy records, retention, media limits, server receipts and backup.
- Add unit, fault-injection, migration, concurrency, browser multi-tab and recovery tests.
- Provide a test runner/device browser environment; connector source fetch is not a test execution environment.

## Execution record

- Additional readers and offline duplicate-identity defect candidate documented.
- New IndexedDB schema and migration protocol proposed, not implemented.
- No source runtime file changed.
- No tests run.
- No live learner data, Firebase, production deployment, APK or merge affected.
