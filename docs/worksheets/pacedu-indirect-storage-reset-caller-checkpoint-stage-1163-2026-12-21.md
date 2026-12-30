# PacEdu indirect storage and reset-caller checkpoint — Stage 1163

Baseline main: `016ca8ec7f1c329a1e14c11b56562585629702f9`.
Repair branch: `repair/stage-1157-owner-approved-evidence-retention`.
Prior design checkpoint: Stage 1162, `2f7e41f8b3ae1060c184e38b508591691aaa8ae3`.

## Scope

Read-only source investigation recorded as documentation only. No runtime source, learner data, fixtures, local browser profile, Firebase, APK, protected voice controller, workflow or deployment was changed.

## Generic dashboard storage helper

Inspected `js/dashboards.js`:
- `readStorage(key, fallback)` returns the supplied fallback if localStorage is absent or throws. This generic behavior is unsafe for evidence mutation if a caller treats the fallback as authoritative.
- `writeStorage(key, value)` returns false on unavailable storage/write failure and logs a warning.
- `removeStorage(key)` removes exactly the supplied key and returns a boolean.
- The observed `removeStorage` call is inside `exitOwnerTestMode()` and passes `STORAGE.ownerTestDay`. The adjacent read is `STORAGE.currentDayNumber`. The observed call is not a deletion of `pacificEducationActivityResponses` or `pacificEducationHomeSubmissions`.
- Repository search for the exact shared response/home keys with `removeItem` did not establish an application removal call against either key. A generic key-parameter helper still requires complete argument-origin tracing to prove every indirect invocation.

## Reset and clear controls

### Prototype test-session reset

Inspected `src/js/pacificEducationPrototypeTestSessionReset.js`:
- Its global API exposes `reset()` and `clearPrototypeCachesAndWorker()`.
- Its own DOMContentLoaded path installs a button whose click handler requires a confirmation.
- The reset checks Core authorization when that API exists and calls `resetPrototypeProgress()`; on success it removes explicit compatibility-progress and local test-evidence key arrays.
- It explicitly removes `pacificEducationOfflineProgressQueue` and calls `PacificEducationOfflineRuntime.clearQueue()` when available. The offline runtime's `clearQueue()` writes an empty queue.
- It clears selected prototype caches/service-worker state and dispatches `pacificEducationPrototypeTestSessionReset`.
- Its explicit key arrays do not name `pacificEducationActivityResponses` or `pacificEducationHomeSubmissions`. Nevertheless, the queue clear is destructive to pending offline progress and is not a recovery path.
- No separate source caller was established by the current exact-name search. This does not exclude external script injection or an indirect caller not captured by exact-name search.

This reset must remain prohibited during ordinary startup/resume, learner evidence repair, migration, archive restoration or recovery. It must not be used in preservation tests.

### Other clearAll functions

- `pacificEducationFullSystemTestReconciliationAcknowledgement.clearAll()` removes its own reconciliation-acknowledgement key.
- `pacificEducationOwnerPrototypeTestChecklist.clearAll()` removes its own owner-prototype-checklist key; its rendered control is labelled “Clear Owner Test Evidence”.
- `pacificEducationTeacherStudentCalendarLink.clearAll()` clears its school-calendar schedule, not the shared learner response or home/audio stores.
- Current source search did not identify these as direct callers for the shared learner evidence keys. Their distinct storage ownership must be preserved; do not infer that a generic function named `clearAll` clears every PacEdu store.

## Offline queue boundary

`src/js/pacificEducationOfflineRuntime.js` has `clearQueue()`, which saves an empty array. Its normal queue reader also returns an empty list for malformed JSON or a non-array parsed value. A later queue append can therefore replace malformed raw queue data. This queue is a separate progress-persistence concern and must be included in the future fail-closed persistence boundary; clearing it is never evidence recovery.

## Stage 1163 findings and limits

1. The observed generic dashboard deletion call is scoped to the owner-test day key, not the shared learner evidence keys.
2. The prototype reset is an explicitly destructive, confirmation-gated test-session control; it clears offline queued progress and must remain excluded from normal learner flows.
3. The inspected clearAll controls own distinct acknowledgement, checklist and calendar stores; no direct shared learner-evidence deletion was established.
4. Exact-key search and inspected call sites narrow the known paths but do not yet establish complete indirect argument origins, external injection paths, event dispatch, registry dispatch or every reset/deletion API.
5. The shared response/photo/audio writer risks from Stage 1162 remain unchanged: missing stable identity, teacher review by array index, last-500/last-100 persistence, malformed-read fallback, and multi-key partial commits.
6. No evidence that a sent Firebase/network request is a durable acknowledgement was established.

## Gate decision

**Known generic-helper and reset paths: further reconciled, but complete indirect caller matrix NOT COMPLETE.**
**Synthetic fixture gate: CLOSED.**
**Runtime persistence implementation: NOT AUTHORIZED by this checkpoint.**
**Learner evidence policy: preserve submissions, photographs, audio, teacher decisions and evidence references without automatic expiry; malformed/unreadable values must not be replaced with empty collections.**
**Production: BLOCKED.**

Next: finish remaining global/event/registry caller tracing and evidence-store ownership matrix; then freeze the stable-ID, append-only review, atomic journal/recovery, quota-aware archive/export/restore and durable acknowledgement contract. Only after that gate may isolated synthetic fixtures be run. Do not remove browser-storage caps or migrate existing learner records before verified archive/recovery exists.
