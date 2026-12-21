# PacEdu Stage 1154 — destructive-operation and bounded-history caller review

Audit base: `main` at `016ca8ec7f1c329a1e14c11b56562585629702f9`.
Prior repair-branch commit: `70d41397649c96ce9ce054dffabf9a0c3cac2e06`.
Scope: read-only lexical code search and targeted source inspection. No runtime learner data accessed.

## Search results

GitHub code search at the pinned audit base returned:
- `localStorage.removeItem`: 42 matching results.
- `localStorage.clear`: 4 matching results, all in test files.
- `sessionStorage.removeItem`: 4 matching results.
- `sessionStorage.clear`: 3 matching results, all in test files.
- `indexedDB.deleteDatabase`: 0 exact matches.
- `caches.keys`: 3 matching results.
- `slice(-500)`: 12 matching results (including a historical retention-classification document).
- `slice(-100)`: 5 matching results.

These are lexical result counts, not a complete count of call sites. Zero exact matches do not prove absence of aliases, wrappers or alternate API spellings.

## Newly confirmed bounded-history writes

Targeted source inspection confirms the following writes truncate stored arrays:
- `src/js/pacificEducationTeacherReviewQueue.js`: generic writer serializes `v.slice(-500)`.
- `src/js/pacificEducationTermBaselineAssessment.js`: baseline records are saved with `a.slice(-500)` after filtering the matching student/level/term.
- `src/js/pacificEducationTeacherQuickManualAnswer.js`: learner response records are saved with `responses.slice(-500)`.
- `src/js/pacificEducationLearnerActivityRuntime.js`: activity response history uses `items.slice(-500)`; home submissions use `home.slice(-100)`.
- `src/js/pacificEducationGuardianReviewController.js`: review queue writes are bounded by `MAX_QUEUE`; a separate queue writer uses `slice(-100)`.
- `src/js/pacificEducationRoleActivityPacks.js`: review rows are saved with `reviewRows.slice(-500)`.

These are retention/eviction behaviors in the current prototype source. They conflict with the preservation requirement unless the records are first safely archived and independently verified. This stage does not change those writers because changing shared runtime storage before the complete owner/caller matrix and migration plan would risk data loss.

## Reset, pointer and session distinctions

- `pacificEducationIndividualUserContext.js` removes the current-user pointer and user-ID pointer; those are not the same as deleting the identity registry.
- `pacificEducationTeacherClassRosterContext.js` removes selected-student context when the selection changes; the class roster itself is stored separately.
- `pacificEducationStudentCoverageContext.js` removes selected-student and selected-class pointers; distinguish these from evidence records.
- `pacificEducationSequentialRoleWorkspaces.js` moves pilot registration/session values into a saved registration record, removes session keys and may remove the learner level pointer on sign-out. This is a session transition, not a full data export.
- `pacificEducationPrototypeTestSessionReset.js` remains destructive to its explicit progress/test keys, offline queue and matching caches/service-worker registrations. It is not a recovery path.

## Export and restore reconciliation update

The targeted caller review found no new whole-system export or restore API. The current reviewed export functions remain domain-specific; owner-test snapshots are selective; the isolated IndexedDB adapter remains test-only and disconnected from runtime.

A complete recovery design must include every key and every media payload, preserve referential links between learner responses, photos/audio and teacher reviews, record counts and checksums, and distinguish session pointers from authoritative records. It must not depend on reset utilities or bounded writers.

## Required next steps

1. Finish AST-aware and manual call-site review across all source files, including computed keys, aliases, HTML inline scripts and wrapper APIs.
2. Enumerate every bounded write and determine whether it is learner evidence, review history, assessment, test-only data or UI history.
3. For each bounded writer, design a lossless archive/append strategy with verified counts/checksums before removing any retention limit.
4. Complete all key owners and readers/writers for identity, institution, country, payment, school, teacher approval, guardian review, curriculum, learner evidence, media, assessment and audit history.
5. Reconcile all export/restore/reset/migration callers and prove idempotent interrupted recovery on synthetic data before runtime integration.

## Safety boundary

No runtime code was modified. No live learner submissions, photographs, audio, marks, approvals or review history were read or changed. No live reset, deletion, migration, expiry or eviction was performed. No Firebase activation, APK change, merge or deployment occurred. Production remains blocked.
