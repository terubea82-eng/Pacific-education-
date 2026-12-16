# PacEdu live entry-point storage integration gap — 16 December 2026

## Scope and method

Read-only inspection of the current PR #456 branch source at the time of this audit. This is a source inspection only; no browser profile, learner record, Firebase data, APK or deployed site was accessed or changed.

Files inspected:
- `src/index.html`
- `src/js/pacificEducationEvidenceStore.js`
- `src/js/pacificEducationEvidenceMigrationCoordinator.js`
- `src/js/pacificEducationLearnerActivityEvidenceAdapter.js`
- `src/js/pacificEducationOfflineRuntime.js`
- `src/js/pacificEducationOfflineSyncController.js`

## Verified live entry-point boundary

The current `src/index.html` includes the learner activity runtime and camera evidence scripts, then the root core script. Later script tags include the teacher review queue, evidence-based ability module and teacher quick manual answer module.

The inspected entry-point script tags do **not** load:
- `pacificEducationEvidenceStore.js`
- `pacificEducationEvidenceMigrationCoordinator.js`
- `pacificEducationLearnerActivityEvidenceAdapter.js`
- `pacificEducationOfflineRuntime.js`
- `pacificEducationOfflineSyncController.js`

Therefore these helper implementations are not yet wired into the inspected live page through those script tags. No conclusion is made about any separately generated or externally injected runtime.

## Actual IndexedDB primitive vs proposed architecture

The current store helper opens database `PacEduEvidenceStore`, version 1, with object stores `evidence` (keyPath `eventId`), `metadata` (keyPath `key`) and `quarantine` (auto-increment `id`). It does not yet implement the previously proposed `records`, `outbox`, `legacyMigration`, `quarantine`, and `audit` object-store architecture or the proposed scope indexes.

The migration coordinator and activity adapter are explicit-call helpers. They do not themselves establish a live startup barrier or convert every legacy consumer.

## Offline event identity boundary

The dashboard lesson-completion producer generates a UUID at capture time. The offline runtime now requires a valid caller-supplied `eventId` for every new queue append and rejects missing IDs with `DURABLE_EVENT_ID_REQUIRED`; it does not invent IDs during retry. Previously stored legacy queue rows may remain readable, but the sync controller refuses to batch any row without a persisted event ID and preserves the queue.

This is an intentional fail-closed sync boundary. The follow-on repair now rejects new queue captures without a caller-supplied event ID, matching the sync controller. Pre-existing legacy rows without event IDs remain readable but cannot be batched; they must be handled through an explicit, reviewed recovery path, never by inventing IDs during retry.

## Required next implementation gates

1. Define and approve the final database schema and version-upgrade policy before changing live consumers.
2. Add a tested entry-point dependency graph and explicit asynchronous startup barrier.
3. Confirm every queue producer generates and persists a stable event ID at origin. The offline queue now rejects missing IDs at capture; legacy persisted rows remain preserved and blocked from sync pending reviewed recovery.
4. Convert all evidence writers and readers together, preserving legacy semantics and pending records.
5. Implement restartable migration, raw-source preservation, quarantine/export recovery, transaction-level atomicity and scoped indexes.
6. Add real-browser IndexedDB transaction, multi-tab, quota, interruption and Android force-stop/restart tests.
7. Keep the new path feature-disabled until exact-head tests and independent review pass.

## Result

- This audit records a verified integration blocker; it is not an implementation claim.
- No live storage migration or learner-data operation was performed.
- No Firebase, deployment, APK, curriculum content or production gate was changed.
- PR #456 remains a draft review candidate; this document does not authorize merge or release.
