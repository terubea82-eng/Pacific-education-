# PacEdu unified evidence-storage inventory — 16 December 2026

## Status and scope

Read-only source inventory prepared on branch `repair/pacedu-unified-evidence-storage-20261216`, based on main snapshot `f05916234d931dec96046e26f4d3f0070a2a2938`.

This document records observed storage hazards and implementation gates. It does not migrate, modify, clear, or inspect real browser/learner data. It does not authorize production use, data deletion, retention periods, or remote synchronization.

## Confirmed storage families

| Data family / key | Observed modules | Current behaviour / risk |
|---|---|---|
| `pacificEducationActivityResponses` | learner activity runtime; role activity packs; teacher quick manual answer; teacher review queue; camera evidence; teacher two-resource workspace | Shared evidence array has multiple writers. Several writers retain only the last 500 rows. Camera photo evidence shares this key; teacher review writes can therefore discard older evidence. Readers may treat malformed/wrong-shaped content as empty. |
| `pacificEducationHomeSubmissions` | learner activity runtime; formal assessment audio in `assessments.js` | Local submission queue is capped at 100. Formal audio writer can replace malformed raw content after parsing failure. Pending items need acknowledgement-aware retention. |
| `pacificEducationTermBaselineAssessments` | term baseline assessment | Replaces an existing row for the same student/level/term and retains at most 500 rows. Whether this is a snapshot or longitudinal history needs an owner decision. |
| `pacificEducationTermExaminationMarksV1` | evidence-based ability module | Mark records capped at 2,000. |
| `pacificEducationAbilityReviewRecordsV1` | evidence-based ability module | Teacher review records capped at 2,000. |
| `pacificEducationOfflineProgressQueue` | offline runtime | Malformed or wrong-shaped queue reads as empty; subsequent enqueue can replace original raw data. Save failure is surfaced as false, but caller-level behavior requires regression coverage. |
| `pacificEducationBlindAttemptAuditV1` | blind attempt protocol | Audit records capped at 500; malformed data reads as empty and write errors are swallowed. |
| `pacificEducationAdaptiveActivityEngine` store | adaptive activity engine | Malformed state reads as empty object; write failures return false. Must be inventoried by exact key and all callers before migration. |
| `pacificEducationCoreState` | root `js/pacificEducationCore.js` | Central state includes identity, learner, curriculum, activity, history, assessment, marks, intervention and audit fields. Malformed JSON falls back to defaults; save catches errors without read-back verification. |
| `pacificEducationGuardianReviewQueue` | guardian review controller | Queue capped at 100; write exceptions are swallowed. Pending items must not be silently evicted. |
| `pacificEducationExternalReviewerCloudSyncQueue` | external reviewer portal | Failed cloud submissions are queued locally, then capped at 200. Must not prune unacknowledged work. |
| `pacificEducationProductionGateAudit` | production gate audit | History capped at 200; a reset API exists. Reset must never be used by migration, startup or ordinary workflows. |
| `pacificEducationAIWorkflowAudit` | root AI workflow module | Audit history capped; malformed content is treated as empty. This is an operational audit stream, not learner evidence. |
| identity / previous-record registries | student external ID registry; identity integrity; previous records | Local browser state may silently fall back to defaults or swallow write errors. These are identity/history stores and require separate access, integrity and migration review. |

## Required storage contract

1. Treat missing, valid-empty, valid-nonempty, valid-wrong-shape, malformed, and inaccessible storage as distinct states.
2. Never convert malformed or wrong-shaped authoritative data into an empty writable collection.
3. Preserve the exact original legacy raw value before attempting migration. Do not overwrite or remove the legacy key until migration is fully reconciled and a tested recovery path is available.
4. Use IndexedDB transactions for atomic multi-record writes and cross-tab serialization. Do not claim that IndexedDB alone is a cloud backup or guarantees immunity from browser/device eviction.
5. Keep data domains separate: learner responses/media, pending submissions, marks/reviews, accessibility evidence, guardian workflows, external sync queues, identity/history, and governance/security audit.
6. Use stable record IDs and idempotent migration markers. Detect duplicates without dropping distinct evidence. Preserve unknown fields and original timestamps.
7. A pending queue item remains until an explicit durable acknowledgement is recorded. Network request success alone is not proof of durable remote storage unless the receiving service returns a verifiable receipt.
8. Quarantine malformed records without logging payload contents. Quarantine storage must be quota-aware; copying large audio/photo data into another localStorage key is not an acceptable recovery design.
9. Read-back verification must compare record IDs/counts and integrity metadata. Any mismatch leaves the legacy source intact and the feature fail-closed.
10. Display pagination must not truncate persisted records. Deletion/retention requires a separately approved policy and authorized workflow.

## Required test matrix (synthetic storage only)

- Missing key, valid empty array/object, valid non-array/wrong-shape JSON, malformed JSON, and storage read exception.
- Failed write, quota exhaustion, interrupted transaction, process restart and interrupted migration.
- Two concurrent writers, including separate tabs, updating distinct and same records.
- Duplicate migration replay; stable ID collision; unknown-field preservation.
- More records than every existing cap, with oldest photo/audio/pending record retained.
- Learner, class, subject, term and school isolation.
- Offline retry and acknowledgement semantics; no pending item pruned before durable acknowledgement.
- Quarantine/export/restore round trip and count/hash reconciliation.
- Existing regression suite, accessibility tests, assessment tests and offline sync tests.

## Owner decisions still required

- Retention period and authorized deletion roles for each evidence class.
- Whether baseline records are replaceable snapshots or longitudinal assessment history.
- Approved remote backup/sync service, data residency, access controls, encryption, retention and receipt semantics.
- Maximum media sizes and storage-full user recovery behavior.
- Whether any existing local data has already been exported or backed up; this cannot be inferred from source code.
- Approval for any production migration or data cleanup.

## Release gate

Evidence migration, learner progression, examination marking, certificates and production release remain blocked until the integrated migration and regression gates pass and the owner-approved recovery/retention policy is documented.

## Execution record

- Source snapshot reviewed: `f05916234d931dec96046e26f4d3f0070a2a2938`.
- Real learner/browser data accessed: no.
- Runtime migration executed: no.
- Automated tests executed by this audit: no.
- Firebase writes, production deployment, APK replacement or merge: none.
