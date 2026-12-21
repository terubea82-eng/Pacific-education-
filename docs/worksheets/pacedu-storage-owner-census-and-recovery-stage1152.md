# PacEdu storage ownership and recovery continuation — Stage 1152

**Audit base:** `main` at `016ca8ec7f1c329a1e14c11b56562585629702f9` (rechecked 2026-12-21).  
**Repair branch:** `repair/synthetic-persistence-safeguards`.  
**Scope:** source inspection and synthetic-only recovery tests. No production or learner records were accessed.

## 1. New verification evidence

The browser persistence test now verifies:

- IndexedDB state and photo/audio Blob writes, including byte equality and SHA-256 integrity.
- Backup export and restore into a fresh isolated database.
- Refusal to restore over a non-empty database.
- Response → photo/audio → teacher-review references before and after synthetic backup/restore.
- A failed restore transaction leaves neither the primary state nor partial quarantine records.
- After closing and reopening the database, the failed restore still leaves state absent and quarantine empty.
- A synthetic schema migration interrupted after queuing both the data update and journal marker rolls both writes back. After closing/reopening, the original schema version remains and no completion marker exists; rerunning the migration commits version 2 and its completion marker.

CI run `50720956430` passed:
- synthetic safeguards: 10 passed, 0 failed;
- real Chromium IndexedDB/media Blob browser test: 1 passed, 0 failed;
- full PacEdu regression suite: 320 passed, 0 failed.

This is evidence for the isolated test adapter and synthetic IndexedDB fixtures only. It is not evidence that PacEdu's live localStorage stores, Firebase backend, or production database have a tested recovery implementation.

## 2. Expanded storage-owner and destructive-caller findings

| Domain / key family | Observed owners or callers | Recovery concern |
|---|---|---|
| Learner response and evidence | `pacificEducationLearnerActivityRuntime.js`, `pacificEducationTeacherReviewQueue.js`, role activity/camera evidence modules; shared `pacificEducationActivityResponses` | Several writers parse locally and rewrite arrays; some cap with `slice(-500)`. Teacher review and media references share this store. |
| Audio/home submissions | `assessments.js`, learner activity runtime, teacher review; `pacificEducationHomeSubmissions` | Some writes use `slice(-100)`; no verified full export of the original audio payload plus all review/mark history. |
| Assessments and progress | `pacificEducationAssessments`, Core state, baseline/term/role/daily progress stores | Separate stores and compatibility keys require relationship-aware backup; not covered by the synthetic adapter's one-state envelope. |
| Offline queue | `pacificEducationOfflineProgressQueue`, `PacificEducationOfflineRuntime.clearQueue()` | Queue reader maps malformed/non-array content to an empty list; enqueue can overwrite it. Explicit clear operation is destructive. |
| Identity and registration | `pacificEducationAccountIdentity`, `pacificEducationAccountRecovery`, `pacificEducationIndividualUserContextsV1`, current-user pointers and saved registration/session keys | Some readers return empty objects on parse failure. Sign-out clears session/current-user pointers; identity records are separate and must not be conflated with learner evidence. |
| School and class | `pacificEducationPrototypeClassRosters`, school country/name/registration keys, selected class/student pointers | Roster and selected-context data are split across keys; class change can clear a selected-student pointer. |
| Country/curriculum | `pacificEducationCountryCurriculumSpacesV1`, linked curriculum country/version keys, curriculum imports/mappings/evidence registries | Several registries have their own export methods, but these are domain-specific, not whole-system backup. |
| Teacher/guardian review | teacher daily requests/approvals, teacher review queue, guardian review queues/evidence | Review/approval history is distributed and must be exported with response IDs and audit context. |
| Payment/fees | payment links and institution/university fee/pricing registries | Local payment-link configuration is not server payment authority or verified transaction history. |
| Release and external review | production gate audit, release evidence, external approvals, independent review requests and acknowledgements | Many have their own reset/remove APIs; these are not learner stores but must be kept distinct from operational learner recovery. |
| Browser cache / service worker | prototype reset utility and service workers | Reset utility deletes matching Cache API entries and unregisters scoped service workers. Service-worker cache cleanup is not data backup. |

## 3. Export, restore, reset and migration reconciliation

- `STAGE_20_5_BACKUP_RECOVERY_MIGRATION_IMPLEMENTATION_SPEC.md` is explicitly a specification; it states implementation and independent verification are required.
- `PacificEducationCurriculumAlignmentImportWorkspace.exportData()` exports only curriculum-import workspace records. It is not a full PacEdu export.
- Curriculum evidence/source mapping/document-reference registries expose domain-specific export methods; these do not establish a complete backup across learner evidence, media, assessments, reviews, identity, institution, payment and audit data.
- `owner/lesson-progress-test.html` and `owner/assessment-gate-test.html` snapshot and restore a fixed list of nine localStorage keys around owner tests. This is test isolation, not a general backup service; keys outside that list are not captured.
- `PacificEducationEmergencyRecoveryController` is not a verified learner-data restore service.
- `PacificEducationPrototypeTestSessionReset.reset()` invokes Core's prototype progress reset, removes configured progress/test-evidence keys, clears the offline queue, deletes matching prototype caches and unregisters matching service workers. It is destructive test-session functionality and must not be used for recovery or migration.
- Core's `resetPrototypeProgress()` replaces progress/assessment state while preserving selected identity/workspace/student/curriculum context. It is not a restore or migration rollback.
- Search and source inspection did not identify a production-ready, whole-system learner backup/export/restore or a live migration journal/recovery service at the audited main SHA.

## 4. Important preservation hazards

- Multiple JSON readers return empty arrays/objects on malformed input. A later write may replace the unreadable raw value instead of quarantining it.
- Shared learner-response writers have historical bounded writes (including 500-record caps); audio/home submissions include a 100-record cap. These are existing source behaviors, not changes made by this repair.
- Do not introduce more caps, expiry, automatic eviction, cleanup, reset, or deletion to solve persistence problems.
- Session sign-out and selection-pointer cleanup must remain separate from deletion of learner records, evidence, assessment history, teacher approvals and reviews.
- The current synthetic IndexedDB adapter is not imported by runtime code and does not back up localStorage, Cache API, Firebase, or any production database.

## 5. Census status and next work

This is an expanded, evidence-based partial census, not yet a complete key-by-key/indirect-caller census. GitHub code search results and inspected modules do not prove all dynamic keys, inline HTML, wrappers, aliases, and indirect callers have been enumerated. The next gate is to enumerate the remaining storage calls from the pinned repository tree, trace every export/restore/reset caller and its key coverage, then map each owner to a preservation-safe recovery contract. No production implementation should be connected until that matrix and the approved backend boundaries are complete.

## 6. Safety boundary

- No real learner records, photos, audio, marks, teacher approvals or review history were read or changed.
- No live migration, reset, expiry, eviction, truncation or deletion was executed.
- No Firebase activation, APK change, merge or deployment occurred.
- Production remains blocked; synthetic test success does not establish unlimited capacity or production readiness.
