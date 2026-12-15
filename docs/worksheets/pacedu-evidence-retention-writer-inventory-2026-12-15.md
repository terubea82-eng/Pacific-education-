# PacEdu evidence retention and writer inventory — 2026-12-15

## Status

Staging design record only. No live learner storage was read or modified. No runtime writer is connected to `PacEduEvidenceRetention`.

The isolated helper in `src/js/paceduEvidenceRetention.js` refuses malformed JSON and wrong-shaped stores, avoids truncation, and reports write failures. It is **not a transaction**. Its read-modify-write sequence can lose concurrent updates from another tab, window, device sync path, or legacy writer. The helper must not be used by production/pilot runtime until all writers for a shared key are routed through one coordinated persistence design and tested.

## Confirmed local evidence stores and writer hazards

| Store | Observed writer / reader | Current hazard / required protection |
|---|---|---|
| `pacificEducationActivityResponses` | `src/js/pacificEducationLearnerActivityRuntime.js` appends learner answers; `src/js/pacificEducationCameraEvidence.js` appends photo evidence; `src/js/pacificEducationTeacherReviewQueue.js` updates review status; `src/js/pacificEducationTeacherQuickManualAnswer.js` adds teacher-entered responses; `src/js/pacificEducationRoleActivityPacks.js` writes role activity responses; `src/js/pacificEducationEvidenceBasedAbility.js` reads/writes related evidence | Multiple writers share one array. Several writers persist only `slice(-500)`; teacher review can therefore discard earlier response/photo evidence while updating one row. Some readers treat malformed/non-array data as empty. |
| `pacificEducationHomeSubmissions` | `src/js/assessments.js` saves formal assessment audio; `src/js/pacificEducationLearnerActivityRuntime.js` saves daily activity audio; teacher review queue reads it | Two writers retain only `slice(-100)`. Malformed JSON is caught and replaced with an empty array before a later write. |
| `pacificEducationOfflineProgressQueue` | `src/js/pacificEducationOfflineRuntime.js` queues and clears progress | Malformed JSON and wrong-shaped data can be treated as an empty queue. `clearQueue()` is destructive and must never be used for migration/recovery. Queue identity and concurrency need separate tests. |
| `pacificEducationCoreState` / `learningHistory` | `js/pacificEducationCore.js` | Core load fallback can produce default state after parse/merge failure; a later save may overwrite the original malformed raw value. Preserve raw bytes and stop writes when state is unreadable. |
| `pacificEducationRoleActivityEvidenceV1` | Role activity evidence writer | Object/keyed-map shape, not a generic event array. Keep out of array append APIs until its key schema and identity dimensions are formally specified. |
| `pacificEducationStudentDailyActivityProgressV1` | `src/js/pacificEducationRoleActivityPacks.js` | Keyed progress map has incomplete learner/class/year identity. Do not reinterpret or migrate it as event history. |

## Other related hazards requiring a separate audit

- `pacificEducationTermBaselineAssessments` and `pacificEducationBlindAttemptAuditV1` readers can return an empty array on parse errors before a later write.
- `pacificEducationAIWorkflowAudit` is an operational audit trail, not learner evidence; it still needs fail-closed malformed-data handling.
- Firebase submission/progress methods are separate persistence paths. They have not been modified or written during this work.
- The prototype test-session reset utility can delete queues and evidence keys. It must not be called by ordinary startup, migration, compatibility, or preservation tests.

## Mandatory gates before runtime integration

1. Inventory every writer, reader, sync path, reset path, and key schema for each shared store, including IndexedDB and Firebase.
2. Select an archive/retention policy approved by the owner and school data-governance requirements. Do not silently drop records to satisfy localStorage quotas.
3. Define a single persistence API per shared key. All writes, including review updates, camera submissions, voice submissions, teacher quick answers, offline replay, and Firebase reconciliation, must use it.
4. Define concurrency semantics. A browser lock is useful only if every writer participates; legacy writers bypassing the lock invalidate the guarantee. If reliable coordination cannot be guaranteed, use a transactional store such as IndexedDB with explicit migration and rollback design.
5. On malformed or unknown data, block writes and preserve the original raw value for manual recovery. Never convert corruption to an empty collection.
6. Test large records, photo/audio payload quotas, duplicate/retry idempotency, multi-tab contention, offline retry, app force-stop/restart, export/recovery, and rollback using synthetic fixtures only.
7. Only after these gates pass, propose a separate runtime integration PR and keep it behind a disabled feature flag pending Android owner verification.

## 115-day calendar boundary

The 115-day calendar adapter remains read-only and separate from the legacy runtime progression. Existing day 1–365 records must remain unchanged and classified as legacy/manual-review as appropriate. Do not clamp, renumber, bulk migrate, or overwrite history. New 115-day events require explicit schema/calendar metadata.

## Current safety boundary

- No learner data reads/writes, migration, deletion, or export.
- No Firebase writes.
- No Pages deployment or production release.
- No APK build/replacement.
- PR remains draft; no merge.
