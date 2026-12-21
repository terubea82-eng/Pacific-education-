# PacEdu evidence-store caller matrix and non-destructive migration design

**Audit stage:** 1164  
**Branch:** `pacedu-calendar-storage-repair-1162`  
**Inspected baseline:** `73eb6ca93f742e6782016c3a2bbcd677893454ee`  
**Scope:** source-level caller/lifecycle inventory and design only.  
**Data boundary:** no browser profile, learner record, Firebase data, APK, or production storage was accessed or changed.

## 1. Completion status and limits

The repository tree was enumerated at the approved baseline (870 entries; GitHub reported `truncated=false`). Existing source-audit documents and current source files were reconciled for the high-risk evidence/progress stores below. This closes a **verified minimum matrix**, not a proof of every indirect/dynamically constructed caller: the historical audit itself identifies dynamic builders, embedded HTML, event-driven persistence and aliases as residual blind spots. A repository-wide scanner is therefore added to CI to emit a reproducible file/line inventory; its output must be reviewed before this matrix can be declared exhaustive.

The scanner is static evidence, not proof of runtime reachability. Aliased storage handles, computed property names, generated scripts, runtime-loaded code and connector/backend behavior require manual resolution. No Firebase/backend migration is in scope.

## 2. Evidence and progress caller matrix

| Store / identity | Verified writers and lifecycle effects | Verified readers / consumers | Reset / export / restore / migration disposition | Risk / required handling |
|---|---|---|---|---|
| `pacificEducationActivityResponses` | `pacificEducationLearnerActivityRuntime.js`; `pacificEducationRoleActivityPacks.js`; `pacificEducationTeacherQuickManualAnswer.js`; `pacificEducationTeacherReviewQueue.js`; `pacificEducationCameraEvidence.js` | `js/dashboards.js`; `pacificEducationDashboardRepair.js`; `pacificEducationEvidenceBasedAbility.js`; teacher workspace/review consumers | Reset/export/restore/migration not proven complete. Shared review writer and several producers use last-500 slicing. | CRITICAL: response/photo/evidence rows can be dropped by another writer's cap. Keep complete source history; no truncation, dedupe or cleanup in migration. |
| `pacificEducationHomeSubmissions` | `src/js/assessments.js` formal audio; `pacificEducationLearnerActivityRuntime.js`; `pacificEducationHomeSubmission.js`; teacher review queue updates | Home submission queue, teacher review queue and dashboard/review surfaces | No complete lifecycle/export/restore proof. Current paths include last-100 writes. | CRITICAL: pending photo/audio submissions must not be evicted. Audio callback must update by immutable submission ID, never array-last position. |
| `pacificEducationRoleActivityEvidenceV1` | Role activity packs/workspace flows | Role activity review and learner evidence consumers | No complete reset/export/restore/migration proof | Preserve every attempt and source reference; don't merge into home submissions or shared responses. |
| `pacificEducationStudentDailyActivityProgressV1` | Sequential/role activity workspaces and role activity flows | Learner/teacher workspaces and progression consumers | Lifecycle incomplete | Keep separate from attempt evidence; no inferred replacement of evidence from progress summaries. |
| `pacificEducationCoreState.learningHistory` | Core lesson-completion authority | Dashboards, progress views, daily recorder and assessment adapters | Existing reset semantics are not an approved migration path; no migration/restore proof | Preserve every legacy history row, order and optional field. Do not renumber legacy 1–365 day values. |
| `pacificEducationOfflineProgressQueue` | Offline runtime enqueue; sync controller acknowledges and clears only after positive acknowledgement; prototype reset utility also has destructive clear | Offline runtime/sync UI and retry/conflict handling | Explicit `clearQueue()` and reset helper are destructive; no safe migration/export demonstrated | Never clear during migration. Existing item identity lacks learner/class/subject/term/year/calendar version; retain old entries unchanged and mark ambiguity for manual reconciliation. |
| `pacificEducationTermBaselineAssessments` | Term baseline assessment save | Evidence-based ability / assessment consumers | Existing same-identity replacement and last-500 cap; no complete archive/restore | Preserve original snapshots and history. Replacement policy requires separate owner decision. |
| `pacificEducationTermExaminationMarksV1`, `pacificEducationAbilityReviewRecordsV1` | Assessment/evidence review workflows | Ability and teacher-review consumers | Lifecycle not completely reconciled | Preserve marks, review reasons, timestamps and links; never recompute or overwrite during calendar migration. |
| `pacificEducationBlindAttemptAuditV1` | Blind-attempt/voice audit writer; bounded history | Accessibility/attempt audit consumers | Last-500 retention observed in historical source audit; export/restore not proven | Treat as accessibility/audit evidence, not cache. |
| Adaptive class/student keys (`pacificEducationCapability:student:{class}:{student}`, `pacificEducationAdaptiveLastScore:{class}:{student}`, `pacificEducationAdaptiveLearningStatus:{class}:{student}`, `pacificEducationAdaptiveNextActivity:{class}:{student}`, last-signature/review keys) | `pacificEducationAdaptiveLearningController.js` | Adaptive UI, dashboards and baseline event consumers | Separate per-key localStorage writes; no atomic multi-key lifecycle demonstrated | Calendar migration must not recalculate, reset or partially update adaptive state. |
| National calendar V2 keys (`pacificEducationNationalCalendarV2`, `pacificEducationNationalCalendarVersionV2`, `pacificEducationNationalCalendarAuditV2`, `pacificEducationNationalCalendarSourcesV2`) | `js/js/nationalTermCalendar.js`; calendar event after separate writes | Calendar engine consumers; duplicate prototype owner isolated in Stage 1163 | Clear removes calendar/version but retains audit/source; no export/backup/restore/migration API verified | Move calendar + version + audit/source to one transactional commit only after all callers use the adapter. Keep all four legacy keys unchanged during migration. |
| `pacificEducationGuardianReviewQueue`, `pacificEducationGuardianPilotEvidence` | Guardian review workflows | Guardian review surfaces | Historical source audit found 100-row bounds; reset/export/restore lifecycle incomplete | Pending safeguarding/review evidence cannot be silently evicted. |
| Governance/release evidence stores (production gate audit, release decisions/evidence/issues, independent review requests, specialist completion/evidence, curriculum evidence/source mappings/document refs, full-system test evidence/reconciliations) | Individual registry/controller modules | Release gates, audit lists, review and export UIs | Many modules expose distinct reset methods and caps; not one shared lifecycle; no global migration proof | Keep outside learner calendar migration. Never invoke reset APIs; preserve audit lineage and retention policy. |

### Legacy day aliases and progress callers

The exact compatibility keys `currentDayNumber`, `currentDay`, `dailyLessonDay`, `pacificEducationCurrentDay`, and `pacificEducationPilotTermDay` are read/written across daily progress flow, lesson rendering, assessment integration, term selection, navigation, workspace, dashboard, teacher-plan and worksheet modules. The existing historical audit identifies additional callers in `js/assessments.js`, `js/dailyLessons.js`, `pacificEducationTermSelector.js`, `pacificEducationCurriculumLessonRenderer.js`, `pacificEducationPilotRuntimeRepair.js`, `pacificEducationIndividualUserAlignment.js`, `pacificEducation856BoxActivation.js`, `pacificEducationInteractionRepair.js`, `pacificEducationLinkedTeacherPlans.js`, `pacificEducationEnglishWorksheetLibrary.js`, `pacificEducationStudentProgressDashboardUI.js`, `pacificEducationSequentialRoleWorkspaces.js`, `pacificEducationTeacherDailyActivityCoordinator.js`, `pacificEducationAssessmentIntegration.js`, `pacificEducationLessonAssessmentConnection.js`, `pacificEducationAdaptiveLearningController.js`, `paceduClass1GuidedStudentWorkspace.js` and `pacificEducationPilotUserWorkspaces.js`.

**Disposition:** retain legacy aliases as compatibility reads during transition; never infer that historical day 17 equals new instructional day 17. New 115-day records require explicit approved `calendarVersion`, `academicYearId`, `termId`, `dayOfTerm`, `instructionalDayNumber`, class, learner, subject and activity identity. No academic year may be guessed from device date.

### Reset, backup, restore and migration findings

- Prototype reset utility `src/js/pacificEducationPrototypeTestSessionReset.js` is destructive and includes offline progress queue clearing. It is not a migration tool and must never run during startup, resume, migration or recovery.
- Owner test pages `owner/lesson-progress-test.html` and `owner/assessment-gate-test.html` snapshot/clear/restore selected keys. They are test-only and are not approved against real learner profiles.
- Existing historical audits found no complete evidence-store export/backup/restore/migration implementation covering all listed stores.
- Reset method names and diagnostics are not proof of actual storage keys. The exact plural stores `pacificEducationOwnerPrototypeTestSessions` and `pacificEducationFullSystemTestReconciliations` must not be confused with singular diagnostic labels.
- No reset, clear, migration, restore or export function was executed in this stage.

## 3. Transactional migration architecture (design only)

### 3.1 Data model and transaction boundary

Use IndexedDB as the future transaction authority, with one versioned database and object stores at minimum:

- `records`: immutable record envelopes keyed by deterministic migration ID and source store.
- `media`: separately keyed binary media blobs only after a separately tested data-URL conversion; preserve original relationship/reference IDs.
- `manifests`: source-key, source raw-byte digest, schema version, row count, ordered record IDs, media-reference count and checksum.
- `journal`: migration ID, source key, phase, chunk cursor, expected revision, retry count and last verified checkpoint.
- `quarantine`: malformed/wrong-shape raw source representation plus reason and digest, with strict access and quota policy.
- `meta`: active schema/version pointer and commit generation.

All writes for a single migration chunk—including record rows, media references, manifest/checksum, journal checkpoint and generation update—must occur in one IndexedDB `readwrite` transaction spanning every participating object store. A transaction abort means none of that chunk is committed. Never dispatch a success event or advance the active-version pointer before transaction completion.

### 3.2 Source capture and concurrency fencing

1. Inventory and freeze the exact source-key set and owning callers. Do not begin while any writer bypasses the common storage adapter.
2. Read each legacy raw value without changing it. Distinguish missing, valid empty, valid expected shape, valid wrong shape, malformed JSON and read exception.
3. Compute deterministic digests and record counts outside the IndexedDB transaction. Never put photo/audio payloads into calendar indexes or diagnostic logs.
4. Acquire an origin-wide migration lock where Web Locks are supported; use an IndexedDB lease/generation as a second fence. Unsupported locking is a fail-closed condition until a tested fallback exists.
5. Immediately before committing each chunk, reread and compare source raw value/revision with the captured value. Any mismatch means abort that chunk and restart/reconcile from a fresh snapshot; do not overwrite concurrent writes.
6. Because localStorage offers no atomic compare-and-swap and existing callers write directly, the migration must remain disabled until every writer is routed through the versioned adapter and cross-tab concurrency tests pass.

### 3.3 Additive, resumable copy and cutover

- Assign a stable migration identity from source store + original record identity (or source array position when no stable ID exists) + exact source digest. Preserve duplicate rows and original order; do not deduplicate by learner/day or array position.
- Copy in bounded chunks. Each chunk and its journal cursor commit atomically. Replaying a chunk is idempotent and verifies identical digest/content rather than replacing a differing row.
- Keep all legacy localStorage keys intact and readable throughout copy, verification, rollback and pilot. No `removeItem`, `clear`, truncation or expiry.
- Keep legacy source as authoritative until every required store passes full count, order, digest, relationship and media-reference reconciliation.
- Perform cutover by changing one active-schema pointer inside a single IndexedDB transaction. Readers must support old and new envelopes before this pointer is eligible to change.
- If any source is malformed, wrong-shaped, unreadable, conflicting or too large for safe quota headroom, stop that source in a blocked/quarantined state. Preserve its exact raw representation; never interpret it as an empty collection and never overwrite it with a default.
- If quota is insufficient, abort without deleting source or previously committed target data. Report recoverable failure; do not attempt automatic pruning.

### 3.4 Recovery, rollback and evidence invariants

- Restart reads the durable journal and verifies committed chunk checksums before continuing. It never trusts a cursor without validating the matching manifest and rows.
- A failed/aborted transaction leaves the prior active pointer and prior committed records unchanged.
- Rollback is pointer rollback only; do not delete legacy sources or committed evidence rows. Orphaned staged rows remain inert until explicit, separately authorized cleanup.
- Preserve immutable submission IDs, learner/class/subject/term context, status transitions, teacher review IDs/reasons/timestamps, audio/photo references, original timestamps, queue order and audit links.
- Replace index-position review and “update last array item” behavior only in a separately tested writer repair: all updates must address immutable submission IDs and use optimistic revision checks.
- No migration may turn pending into acknowledged, reviewed or complete. Only an explicit server acknowledgement can advance sync state.
- No automatic expiry, truncation, deduplication, eviction, replacement or learner-evidence deletion.

### 3.5 Required synthetic acceptance tests before implementation

1. Source snapshot exact-byte retention, missing/empty/valid/wrong-shape/malformed/read-failure distinctions.
2. Concurrent tab writes before/during each chunk; changed source digest must block commit.
3. Quota failure at every object-store write; transaction abort preserves prior commit and legacy bytes.
4. Crash/reopen at every journal phase; retries are idempotent and resume from verified chunk.
5. Duplicate rows, absent IDs, same learner/day across class/subject/academic year; no accidental deduplication.
6. Pending photo/audio at oldest array position; teacher review and audio callback remain attached to the exact submission ID.
7. Full relationship graph: response↔media, submission↔review, role attempt↔progress, offline event↔ack/conflict, calendar↔version↔audit↔source.
8. Corrupt raw values are preserved byte-for-byte and block writes; no fallback-to-empty overwrite.
9. Export/backup immutability, manifest/checksum mismatch rejection, restore rollback after reopen.
10. No call to reset/clear APIs, no Firebase/network write, no service-worker/APK/navigation/voice changes, and no live storage access.

## 4. Explicit non-goals and release gates

- No migration code is activated by this design.
- No Firebase rules, Firebase clients, production database or server schema are changed.
- No learner evidence is read from a real profile, copied, reset, exported, deleted or modified.
- No retention duration or deletion authority is invented; owner policy is required.
- No release approval follows from a source matrix or synthetic CI pass.
- Before a runtime migration: complete scanner output review, resolve every dynamic/aliased caller, obtain owner decisions on identity/retention/quarantine capacity, implement all writers/readers against one adapter, pass synthetic regression and interrupted-recovery tests, then separately authorize pilot-device testing.

**Stage 1164 disposition:** verified minimum matrix and transactional migration design recorded; exhaustive caller sign-off remains blocked pending scanner artifact review and resolution of dynamic/aliased references.

## 5. CI static inventory result — 21 December 2026

Workflow `Calendar synthetic compatibility and caller inventory` completed successfully on commit `2b99ad12a132859c1d9e0811a0cb0bd22e94c1b6`.

- Tracked source files scanned: **594**
- Storage call sites: **841**
- Dynamic or unresolved storage-key call sites: **384**
- Event candidates: **204**
- Storage-alias candidates: **17**
- Global-owner candidates: **128**
- Reset/export/restore/migration lifecycle candidates: **84**
- Calendar ownership/API compatibility tests: **5 passed, 0 failed**
- Static inventory artifact uploaded: `pacedu-static-caller-matrix`, artifact ID `17458199558`, SHA-256 `6c5c674a486c2ab8403084e09f9b498a20dc35537da3c9287db7c415a770e3cc`.

Artifact and job: https://github.com/terubea82-eng/Pacific-education-/actions/runs/50849318967

**Interpretation:** CI proves the scanner ran and the artifact was uploaded. It does not resolve the 384 dynamic/unresolved storage-key sites, 17 alias candidates, event pairing, or 128 possible global owners. Therefore the all-caller matrix is **NOT CLOSED** and no migration implementation may begin. These unresolved rows must be grouped by builder/alias, traced to concrete key sets and exact read/write/reset/export/restore/migration callers, then independently reviewed. Static scan counts are candidates, not unique keys or confirmed defects.
