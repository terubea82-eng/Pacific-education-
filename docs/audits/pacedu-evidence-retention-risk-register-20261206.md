# PacEdu shared learner-evidence retention risk register

**Date:** 2026-12-06  
**Baseline:** `main` at `91385f707b7c7dd5d4413e461021c6f395a4e252`  
**Status:** Audit-only; no runtime repair or migration authorized by this register.

## Purpose and safety boundary

This register consolidates source-level evidence-retention risks found during Phase A synthetic testing and read-only source review. It distinguishes persistent-storage truncation and destructive malformed-data fallback from display pagination. Findings are based on the named source files at the baseline commit and should be rechecked against the current branch before any repair.

The approved IndexedDB architecture remains the target design, but this document does not authorize runtime changes, migration, deletion, expiry, export, cloud sync, Firebase writes, APK replacement, Pages deployment, or production release. Existing localStorage values must remain untouched until any future migration has been copied, read back, and verified per the approved design.

## Confirmed persistent-storage risks

| Area / key | Source location | Observed behavior | Risk classification |
|---|---|---|---|
| Learner Activity responses / `pacificEducationActivityResponses` | `src/js/pacificEducationLearnerActivityRuntime.js:133` | Writes only `items.slice(-500)` after a learner response save. | **Confirmed destructive storage cap:** older response/photo evidence can be dropped on a later save. |
| Learner Activity home submissions / `pacificEducationHomeSubmissions` | `src/js/pacificEducationLearnerActivityRuntime.js:175` | Writes only `home.slice(-100)`. | **Confirmed destructive storage cap:** older home submissions can be dropped. |
| Teacher Review Queue / shared evidence key | `src/js/pacificEducationTeacherReviewQueue.js:7-8` | Reader converts malformed JSON or a non-array value to an empty array; writer serializes only the latest 500 records. | **Confirmed destructive fallback and cap:** reviewing/saving can overwrite malformed evidence or discard older records. |
| Role Activity review queue | `src/js/pacificEducationRoleActivityPacks.js:776` | Writes only `reviewRows.slice(-500)`. | **Confirmed destructive storage cap:** older review rows can be dropped. |
| Role Activity evidence store | `src/js/pacificEducationRoleActivityPacks.js:49-52` | Read fallback returns an empty object after parse failure; write helper serializes the supplied value. | **Confirmed unsafe fallback path:** a subsequent write based on the fallback can replace an unreadable evidence object. Verify every caller before changing behavior. |
| Teacher Quick Manual responses / `pacificEducationActivityResponses` | `src/js/pacificEducationTeacherQuickManualAnswer.js:16,199` | Generic reader returns its fallback on parse failure; save writes only `responses.slice(-500)`. | **Confirmed destructive cap; malformed-data overwrite is caller-dependent:** inspect caller path and test before repair. |
| Camera Evidence / shared response key | `src/js/pacificEducationCameraEvidence.js:18,173` | Reader returns an empty array on parse failure; photo append writes the array returned by that reader. | **Confirmed destructive fallback path:** malformed shared evidence can be replaced during a subsequent photo append. The camera writer itself has no last-N cap at this write. |
| Home / Absence submissions / `pacificEducationHomeSubmissions` | `src/js/pacificEducationHomeSubmission.js:7-8,22`; `src/js/assessments.js:39-45` | Home workflow reader returns an empty array on parse failure; primary write and approved-progress update retain only the latest 100. Formal assessment audio writer also resets to an empty array on parse failure and writes only the latest 100. | **Confirmed destructive fallback and cap:** new submissions, assessment-audio saves, or review updates can discard older records or replace malformed content. |
| Ability examination marks / `pacificEducationTermExaminationMarksV1` | `src/js/pacificEducationEvidenceBasedAbility.js:108` | Saves only the latest 2,000 records. | **Confirmed destructive storage cap.** |
| Ability review history / `pacificEducationAbilityReviewRecordsV1` | `src/js/pacificEducationEvidenceBasedAbility.js:125` | Saves only the latest 2,000 records. | **Confirmed destructive storage cap.** |
| Ability evidence readers | `src/js/pacificEducationEvidenceBasedAbility.js:25-26` | Returns a fallback value after JSON parse failure. | **Confirmed unsafe fallback:** downstream behavior may treat unreadable evidence as absent; overwrite risk depends on caller. |

## Display-only limits (not evidence deletion findings)

- Teacher Review Queue renders at most 25 pending rows at a time (`pacificEducationTeacherReviewQueue.js:21`).
- Teacher Quick Manual queue display selects at most 25 rows (`pacificEducationTeacherQuickManualAnswer.js:241`).
- Role Activity computes a three-item recent display slice (`pacificEducationRoleActivityPacks.js:295`).

These are presentation limits in the inspected lines, not proof that the underlying stored records are deleted. Do not remove display pagination solely on the basis of this retention audit.

## Additional observations requiring caller-level review

- Role Activity also writes a progress key at `pacificEducationRoleActivityPacks.js:787`; its full lifecycle and any retention behavior have not yet been established.
- `pacificEducationTeacherDailyActivityCoordinator.js` trims an in-memory request list to 200 (`line 179`); confirm whether this is transient workflow state or persistent learner evidence before classifying it.
- Camera Evidence has a separate pending-photo workflow limit. It is not currently classified as deletion of previously stored evidence; verify the exact gating behavior and ensure a full queue blocks new submissions visibly rather than replacing older items.
- Audit is not yet exhaustive across every localStorage key or every browser writer. Search remaining modules and test shared-key writer interactions before claiming closure.

## Shared-key caller interaction findings

The source review confirms that `pacificEducationActivityResponses` is a shared collection, not an isolated module-owned store. Multiple independent workflows append or review records in the same key:

| Writer / workflow | Source lines | Shared-key operation | Cross-workflow consequence |
|---|---:|---|---|
| Learner Activity runtime | `pacificEducationLearnerActivityRuntime.js:113-133` | Reads the whole array, appends a learner response, writes only the latest 500. A JSON parse error is swallowed and the new array is still written. | A learner response save can truncate older teacher, camera, or role-activity evidence; malformed bytes can be replaced. |
| Camera Evidence | `pacificEducationCameraEvidence.js:14-18,173` | Reads the whole array, appends a photo record, writes the full array. Parse errors and wrong-shape data become an empty array. | A photo submission can replace malformed or wrong-shape content; a valid array is not capped by this writer. |
| Teacher Quick Manual Answer | `pacificEducationTeacherQuickManualAnswer.js:9-16,199` | Reads the shared key using a fallback reader, appends a teacher-entered response, writes only the latest 500. | A teacher manual answer can truncate earlier learner, camera, or role-activity evidence; malformed-data behavior depends on the caller using the fallback. |
| Role Activity Packs | `pacificEducationRoleActivityPacks.js:758-778` | Reads the shared array, resets a valid non-array value to `[]`, appends a response, writes only the latest 500. The parse/write block catches errors. | A role-activity save can truncate older records or replace a valid but unexpected shape; malformed JSON throws before its write and is caught without overwriting in this specific path. |
| Teacher Review Queue | `pacificEducationTeacherReviewQueue.js:6-8` | Reads the shared array and updates a reviewed record through a writer that keeps only the latest 500. Reader maps malformed or wrong-shape data to `[]`. | A review update can truncate older records or overwrite malformed/wrong-shape content when it proceeds to write. |

The same pattern exists for `pacificEducationHomeSubmissions`:
- Learner Activity runtime appends audio submissions and writes only the latest 100; parse errors are swallowed before the write (`pacificEducationLearnerActivityRuntime.js:155-175`).
- Home / Absence submission workflow appends submissions and updates review status through a reader that returns `[]` on parse failure and a writer capped at 100 (`pacificEducationHomeSubmission.js:6-8,13,22`).
- Formal assessment audio also appends to this same key, silently resets malformed JSON to `[]`, and writes only the latest 100 (`src/js/assessments.js:35-47`).
- Teacher Review Queue also reads and updates this key using the shared 500-record writer (`pacificEducationTeacherReviewQueue.js:6-8`).

**Conclusion:** Fixing only one module will not protect either shared collection. A later write from another workflow can still truncate or replace the same evidence. The repair must centralize validated read/append/update/write behavior or ensure every writer follows the same preservation contract. Do not implement that repair as part of this audit-only change.


Additional readers of the shared activity key are read-only in the inspected paths:
- `src/js/paceduTeacherTwoResourceWorkspace.js:21-25` returns an empty list for malformed or wrong-shape data. This can hide previously reviewed evidence from teacher planning, but the inspected function does not itself write the key.
- `js/dashboards.js:572-575` reads the collection for the Special Education dashboard; parse errors are swallowed and the display falls back to an empty queue. The nearby `slice(-10)` is a display limit, not a storage cap.
- `src/js/pacificEducationDashboardRepair.js:162-170` listens for storage changes and refreshes dashboards; it does not write learner evidence.

## Repair priority (proposal only)

1. **Stop destructive writes first:** no writer may serialize a truncated list or use an empty fallback as the basis for overwriting an unreadable evidence key.
2. **Make read/write outcomes explicit:** distinguish missing key, valid empty collection, malformed content, wrong shape, quota failure, and transaction failure. Preserve original bytes on malformed content.
3. **Test shared-key interactions:** exercise learner, camera, teacher-review, quick-manual, and role-activity writers against the same synthetic evidence key; verify full record identity and content after every operation.
4. **Implement the already-approved IndexedDB migration only after tests:** idempotent and interruption-safe; preserve localStorage bytes until read-back, record-count, and per-record integrity checks pass.
5. **No automatic expiry or last-N retention policy:** no deletion, archive, compaction, or source cleanup without separate explicit approval.

## Phase A test evidence

The following draft pull requests contain isolated synthetic test probes; none is a runtime repair and none is approved for merge by this register:

- PR #424 — Teacher Review Queue writer harness.
- PR #425 — Learner Activity writer harness.
- PR #426 — Role Activity and Teacher Quick Manual probes.
- PR #427 — Camera Evidence and Teacher Review malformed-storage probes.
- PR #428 — Home / Absence and ability evidence probes.

CI failures in these test-only PRs are expected where probes expose current defects. Other unrelated gate failures must be diagnosed independently; do not bypass or weaken gates.

## Exit criteria before runtime repair

- Every writer of each shared learner-evidence key is inventoried.
- Tests cover append, update/review, malformed JSON, wrong-shape values, quota errors, retries, and interruption.
- Tests prove no record is lost and no original localStorage bytes are changed on failed migration or invalid input.
- Display pagination is verified independently from storage retention.
- A separate, narrowly scoped runtime repair proposal is reviewed before implementation.


## Further writer paths identified in the expanded source scan

The following stores are separate from the two main shared arrays and require their own retention contract and synthetic tests:

| Store / workflow | Source location | Observed behavior | Risk |
|---|---|---|---|
| Term baseline assessments / `pacificEducationTermBaselineAssessments` | `src/js/pacificEducationTermBaselineAssessment.js:4,8-9` | Reader catches malformed JSON and returns an empty array; save replaces the same learner/level/term record, appends the new record, then writes only `a.slice(-500)`. | **Confirmed fallback and 500-record cap.** Same-scope baseline replacement may be intended update behavior, but it must preserve prior versions/history if baseline attempts are audit evidence; that retention requirement needs an explicit product decision. |
| Guardian review queue / `pacificEducationGuardianReviewQueue` | `src/js/pacificEducationGuardianReviewController.js:22-45` | Reader returns an empty array for malformed or wrong-shape data; writer serializes only the latest 100 queue entries. | **Confirmed fallback and 100-record cap** for user-comment review queue. |
| Guardian pilot evidence / `pacificEducationGuardianPilotEvidence` | `src/js/pacificEducationGuardianReviewController.js:267-278` | Fallback local queue appends payloads and writes only the latest 100; parse/write errors return a not-recorded result. | **Confirmed 100-record cap.** The function reports failure on parse errors rather than writing an empty fallback, but successful writes still discard older entries beyond the cap. |
| Teacher Two-Resource Workspace reader | `src/js/paceduTeacherTwoResourceWorkspace.js:9,21-25` | Reads `pacificEducationActivityResponses`; malformed JSON and non-array data are returned as an empty list. The inspected path is read-only. | **Evidence visibility risk, not a writer:** teacher planning may show no prior evidence when the shared store is unreadable. It does not itself overwrite the key in the inspected code. |

The baseline assessment's same-learner/level/term replacement is not automatically classified as a defect: it may be a deliberate "current baseline" upsert. Before implementation, decide whether the product requires a complete immutable attempt history, and test that policy explicitly. The 500-record global cap and malformed-data fallback remain confirmed technical risks either way.

The expanded scan is still not an exhaustive audit of every browser storage key or every localStorage writer in all 407 JavaScript modules. It adds these named paths to the inventory; do not claim audit closure until the remaining modules and indirect helper calls are checked.


## Additional independent stores from the continued module scan

| Store / workflow | Source location | Observed behavior | Risk classification |
|---|---|---|---|
| Adaptive Activity history / `pacificEducationAdaptiveActivities` | `src/js/pacificEducationAdaptiveActivityEngine.js:29-30,91-111,355-390,570-630,665-728,760-817` | `safeRead()` converts malformed JSON to an empty object; mutation paths then call `safeWrite()` with the changed object. Student records contain `activities`, `recommendations`, and `audit` arrays. The inspected mutation paths append audit entries and do not apply a last-N cap. | **Confirmed malformed-data overwrite risk; no storage cap found in inspected mutation paths.** Add synthetic malformed-storage, append, update, and quota-failure probes. |
| Skills & Earn draft workspace / `pacedu.skillsEarn.draft.v1` | `src/js/paceduSkillsEarnWorkspace.js:8,39-43,81-95` | Stores learner skill plans and portfolio notes in a separate local draft object; malformed data returns an empty object, then save may overwrite the key. | **Separate personal draft data, not formal school evidence.** Keep outside the learner-evidence retention repair unless product governance explicitly brings portfolio records into the evidence policy. |

The adaptive activity store is not one of the previously identified shared arrays, but it contains student-linked recommendations and audit history. Its malformed fallback is therefore included in the Phase A preservation test scope. The Skills & Earn draft store is recorded as adjacent user-generated data, not silently reclassified as formal assessment evidence.

## Scope of this scan

This pass inspected additional assessment, activity, learner, teacher, guardian, and evidence-oriented modules from the 407 JavaScript files under `src/js/`. It was a targeted source scan, not a byte-level static analysis of all 407 files or every dynamically constructed storage key. The register remains open; findings are not a declaration that all localStorage writes have been inventoried.


## Continued audit: blind-attempt and central Core evidence stores

| Store / workflow | Source location | Observed behavior | Risk classification |
|---|---|---|---|
| Blind learner voice-attempt audit / `pacificEducationBlindAttemptAuditV1` | `src/js/pacificEducationBlindAttemptProtocol.js:29-35,125-135` | `readAudit()` returns an empty array after malformed JSON; `writeAudit()` appends then truncates to the latest 500 records. Storage write errors are swallowed. | **Confirmed malformed-data overwrite and 500-record cap.** Quota failure leaves raw storage unchanged in the synthetic probe, but the audit writer does not surface a save failure to its caller. |
| Central Core state / `pacificEducationCoreState` | `js/pacificEducationCore.js:134-170,177-216,700-850,1230-1360` | Malformed JSON loads as default state; module initialization emits/saves Core state, replacing the malformed bytes. Core history, activity attempts, assessments, marks, audit, and events append without a last-N cap in inspected paths. `saveState()` catches quota errors but callers can still return a successful record. | **Confirmed malformed-state overwrite and false-success-on-quota risk; no storage cap found in inspected append paths.** Central store may accumulate multiple classes of evidence and eventually approach browser quota. |
| Role Activity learner evidence / `pacificEducationRoleActivityEvidenceV1` | `src/js/pacificEducationRoleActivityPacks.js:47-53,732-758` | The primary record key includes role, activity, country, class, level, subject, and term, but not learner reference. A second learner saving the same activity in the same context overwrites the first learner's local role-activity record. | **Confirmed learner-record collision risk.** A synthetic two-learner probe has been added; CI result is pending. |
| Role Activity daily completion / `pacificEducationStudentDailyActivityProgressV1` | `src/js/pacificEducationRoleActivityPacks.js:783-788`; reader in `src/js/pacificEducationSequentialRoleWorkspaces.js:673-680` | Progress map key is only `day:subject`, not learner or class. A later learner can overwrite the same day/subject entry, and the reader may treat that entry as the current learner's completion. | **Confirmed under-keyed progress state / cross-learner collision risk.** Include in identity-scoped progress design and synthetic tests before any repair. |
| Curriculum Quality Register / `paceduCurriculumQualityRegisterV1` | `src/js/pacificEducationCurriculumQualityRegister.js:36-46` | Malformed JSON returns an empty record list; a subsequent save writes a new envelope. No last-N cap was found in the inspected writer. Records can include curriculum source, coverage, and teacher-entered learner-evidence notes. | **Adjacent educator audit register with malformed-data overwrite risk.** Keep separate from formal learner assessment history, but preserve it under the same no-destructive-fallback rule. |

### Phase A probes added for these paths

- PR #432 — blind voice-attempt audit. Offline Sync Regression confirmed two failures: the append probe observed 500 records instead of 502, and malformed bytes were replaced. The synthetic quota-preservation probe passed.
- PR #433 — central Core state. Offline Sync Regression confirmed malformed Core state was replaced with default state and a quota failure still returned a record as if saved. The synthetic 501-record learning-history append probe passed.
- PR #434 — Role Activity learner isolation. Draft synthetic test only; CI had not started at the time of this update.

All three pull requests are draft/test-only and remain unmerged. These failures are evidence of defects, not permission to change runtime behavior. Do not weaken Offline Sync, Cross-Device Browser, Guardian Main Control, or other gates to make these probes pass.

### Additional audit boundaries

- The Core state has multiple independent arrays in one serialized localStorage value. The next repair design must account for transaction consistency across history, activities, assessments, marks, audit, and events rather than migrating only one array.
- Role Activity writes the shared review queue separately from its own evidence record and then writes daily completion separately. These are non-atomic writes; a successful primary save can coexist with a failed review-queue or progress update. Test and report each result independently.
- The curriculum quality register stores curriculum review metadata and optional learner-evidence descriptions. It is not automatically equivalent to a learner's formal work record; keep its governance classification distinct.


### PR #434 result update

PR #434's Offline Sync Regression run completed and the new learner-isolation probe failed as expected: after two distinct synthetic learner references saved the same class/day/subject activity, the primary Role Activity evidence store contained one matching learner record rather than two. The run also reports failures in Cross-Device Browser and Guardian Main Control; those gates remain failures and must be diagnosed independently. Feature Preservation, Protected Voice Lock, Voice Feature Regression, Prototype Validation, and dependency audit passed; CodeQL was still running at the last poll.

PR #434 remains draft and unmerged. The failed probe confirms the same-context learner-key collision described above; it does not authorize a runtime key change or data migration.


### Daily progress alias cross-check and expanded PR #434 probe

A second writer of `pacificEducationStudentDailyActivityProgressV1` is present in `src/js/pacificEducationSequentialRoleWorkspaces.js:864-880`. Its fallback student activity panel also writes a `day:subject` key and stores the response without learner/class identity. The same module's reader at lines 673-680 checks only that shared key before allowing the learner to continue. Therefore the under-keying is not confined to Role Activity Packs: both the primary role activity flow and fallback sequential workspace can set the same unscoped completion flag.

PR #434 has been extended with a second synthetic test that requires separate daily completion entries for two synthetic learner references in the same class/day/subject context. The updated head is `1bafb7e22932946d0b26aa6e6aec57fc1e62fc58`; its new CI run had not appeared at the time of this update. The earlier head's first probe already failed with one retained learner record instead of two.


PR #434's updated Offline Sync Regression run now confirms both isolation probes fail:
- Primary Role Activity evidence: one matching record remains after two synthetic learners save.
- Daily completion progress: neither learner reference is represented in the shared progress entries; the current stored progress is keyed only by day and subject.

The updated PR remains draft/unmerged. Cross-Device Browser and Guardian Main Control also remain failed; CodeQL was still in progress at the last poll.


## Additional assessment and Guardian review boundary checks

| Store / workflow | Source location | Observed behavior | Risk classification |
|---|---|---|---|
| Evidence-based ability term marks / `pacificEducationTermExaminationMarksV1` | `src/js/pacificEducationEvidenceBasedAbility.js:20-31,49-55,101-110` | The shared read helper returns the supplied fallback after malformed JSON. A new term mark then appends to that fallback and writes it, replacing the malformed original bytes. The writer retains only the latest 2,000 marks. A quota/write error is correctly returned as `success:false`. | **Confirmed malformed-data overwrite and 2,000-record cap.** Quota failure is fail-closed in this writer. |
| Evidence-based ability teacher review history / `pacificEducationAbilityReviewRecordsV1` | `src/js/pacificEducationEvidenceBasedAbility.js:20-31,57-64,112-127` | Same malformed-data fallback and 2,000-record cap. The write helper returns false on storage failure and the caller reports that failure. | **Confirmed malformed-data overwrite and 2,000-record cap.** Quota failure is surfaced. |
| Formal assessment completion summary / `pacificEducationAssessments` | `src/js/assessments.js:94-113` | Completion parses the existing array without a protective try/catch, appends a result containing assessment, score, total, percentage, class ID and date, but no student ID, then writes the array without a cap or checking write success. | **Confirmed identity/provenance gap and unchecked write result.** It does not truncate history in this path; the current result cannot be reliably attributed to a specific learner from this record alone. |
| Guardian comment review queue / `pacificEducationGuardianReviewQueue` | `src/js/pacificEducationGuardianReviewController.js:20-45,89-120,190-225` | Malformed JSON is read as an empty queue; a subsequent comment submission can overwrite the original bytes. Queue writer retains only 100 items and silently catches write failures, while `submitComment` returns the created item regardless of persistence success. | **Confirmed malformed-data overwrite, 100-item cap, and false-success risk on quota failure.** Browser queue is explicitly prototype-only and not proof of Guardian verification. |

### Scope distinction

The formal assessment completion summary is a class-level aggregate in its current implementation, not a per-learner record. It must not be retroactively assigned to a learner during migration. The separate audio evidence records use a student field (currently with a demo fallback in the source) and are already covered by the Home / Absence evidence probes. Any future repair must preserve provenance and must not invent learner identity for older aggregate entries.

The Evidence-Based Ability term-mark and teacher-review stores were already covered by PR #428's retention probes. This update records the additional confirmed malformed-store overwrite and write-failure distinctions; it does not change runtime code or authorize data cleanup.


## Newly identified: curriculum coverage evidence store

| Store / workflow | Source location | Observed behavior | Risk classification |
|---|---|---|---|
| Curriculum coverage / `pacificEducationCurriculumCoverage` | `src/js/pacificEducationCurriculumCoverageEngine.js:22-40,47-110,120-160` | Stores class- and optional student-linked indicator coverage and indicator-stage evidence in one array. Malformed JSON or wrong shape is treated as an empty list. Every save slices the global array to the latest 5,000 records. The save helper swallows quota/write errors, while both stage and ordinary record paths return `success:true` without checking persistence. | **Confirmed malformed-data overwrite, global 5,000-record cap, and false-success-on-quota risk.** This store includes individual learner/indicator evidence and must be included in the eventual retention/migration design. |

The Daily Progress Recorder (`src/js/pacificEducationDailyProgressRecorder.js`) delegates persistent indicator evidence to this Coverage Engine; it does not have a separate localStorage evidence array in the inspected writer path. Its return value currently counts the delegated record results but does not independently verify each persisted write. Avoid treating the recorder's successful return as proof that every coverage write reached storage until the underlying engine is repaired and tested.

### Phase A probe

PR #435 — [Curriculum Coverage evidence retention probes](https://github.com/terubea82-eng/Pacific-education-/pull/435) — exercises the actual engine with synthetic in-memory storage. It checks preservation beyond 5,000 stage records, malformed bytes remaining unchanged, and quota failures being reported rather than returned as success. Draft/test-only; CI results pending at the time of this register update.


### PR #435 Phase A result

PR #435's Offline Sync Regression run completed and all three synthetic runtime probes failed on the actual writer:
- 5,001 stage records expected, 5,000 persisted (the oldest record is discarded by the cap).
- Malformed original JSON bytes were replaced by a newly serialized one-record array.
- A simulated quota failure returned `success:true` even though no write occurred and the original bytes remained unchanged.

These failures confirm the three risks listed above. PR #435 remains draft/unmerged. Other CI gates were still in progress at the last poll; no gate bypass or runtime repair was attempted.


## Further inventory: Student Skills and curriculum evidence/audit registers

| Store / workflow | Source location | Observed behavior | Risk classification |
|---|---|---|---|
| Student Skills / `pacificEducationStudentSkills` | `src/js/pacificEducationStudentSkillsEngine.js:80-110,130-190,210-270` | Per-student object contains skills, evidence, recommendations and audit arrays. `safeRead()` converts malformed JSON to an empty object. `getStudentRecord()` can immediately write a new blank record over the malformed source; `addEvidence()` also reads the fallback and writes it. No last-N cap was found in the inspected append paths. `safeWrite()` returns false, but callers ignore it and `addEvidence()` returns an evidence item regardless. | **Confirmed malformed-data overwrite and false-success-on-quota risk; no explicit append cap found in inspected paths.** This is direct per-student evidence and a key IndexedDB migration candidate. |
| Curriculum Evidence Registry / `pacificEducationCurriculumEvidenceRegistry` | `src/js/pacificEducationCurriculumEvidenceRegistry.js:12-35,40-70` | Malformed JSON or wrong shape is treated as an empty list; registration then replaces the source. Writer retains only latest 5,000 references. It swallows write errors and `register()` returns the item regardless of persistence. | **Confirmed malformed-data overwrite, 5,000-record cap and false-success-on-quota risk.** These are curriculum-source evidence references, not necessarily learner work; keep their governance classification distinct. |
| Curriculum Verification Audit / `pacificEducationCurriculumVerificationAudit` | `src/js/pacificEducationCurriculumVerificationAuditTrail.js:14-35,40-70` | Malformed JSON or wrong shape is treated as empty array; next record replaces it. Writer retains latest 2,000 status transitions and swallows write errors; record returns the new item. | **Confirmed malformed-data overwrite, 2,000-record cap and false-success-on-quota risk.** Audit provenance should not be silently truncated. |
| Curriculum Alignment Review Decisions / `pacificEducationCurriculumReviewDecisions` | `src/js/pacificEducationCurriculumAlignmentReviewDecisionController.js:14-24,25-35` | Malformed JSON/wrong shape becomes empty array; decision writer keeps latest 2,000. It swallows storage failure while `record()` returns `ok:true`. | **Confirmed malformed-data overwrite, 2,000-record cap and false-success-on-quota risk.** Reviewer decisions are separate from source verification and must remain separately traceable. |
| Guardian Threat Intelligence / `pacificEducationGuardianThreatIntelligence` | `js/pacificEducationGuardianThreatIntelligence.js:10-42` | Defensive security event history is stored locally, malformed data falls back to empty array, latest 500 events retained, and storage failures are swallowed while record methods return events. | **Confirmed malformed-data overwrite, 500-event cap and false-success-on-quota risk.** This is a security incident/audit store rather than learner curriculum evidence; keep it in the wider retention inventory, not the learner evidence migration set by default. |

### PR #436 Phase A probes

PR #436 — [Student Skills and curriculum audit retention probes](https://github.com/terubea82-eng/Pacific-education-/pull/436) — adds synthetic tests against Student Skills, Curriculum Evidence Registry, and Curriculum Verification Audit. It is draft/test-only. CI was queued when this register update was made; no test result is claimed yet.

### Classification caution

Not every local audit record is learner evidence. The Curriculum Evidence Registry and Verification/Review Decision stores concern curriculum provenance and review governance; Guardian Threat Intelligence concerns defensive security events. Preserve these in the overall inventory, but do not automatically combine them into the learner's IndexedDB evidence object or expose them in learner-facing views. Migration should retain separate stores/object stores and access policies according to purpose.


### PR #436 test-quality correction

The first PR #436 Offline Sync run was green, but review of its assertions showed that several probes were asserting the current cap/fallback behavior rather than asserting the required preservation behavior. That green result was therefore not valid evidence that the risks were fixed. The harness has been corrected on head `24c6d945634aedfd37bc61b2ec9f1de7e28ec4e3` to assert:
- Student Skills malformed bytes remain unchanged and evidence save is blocked; quota failure is surfaced.
- Curriculum Evidence Registry retains all records beyond 5,000, preserves malformed bytes and surfaces quota failure.
- Curriculum Verification Audit retains all records beyond 2,000, preserves malformed bytes and surfaces quota failure.

The corrected PR #436 CI run had not appeared at the time of this note. Do not rely on the earlier green run; await the corrected run and inspect the failing assertions. This correction changes only the synthetic tests, not runtime code.


## Further inventory: five-minute practice completion history

- **Store:** `pacificEducationFiveMinutePractice`
- **Source:** `js/fiveMinutePractice.js` — `getFiveMinutePracticeHistory()`, `saveFiveMinutePracticeHistory()`, and `completeFiveMinutePractice()` (approximately lines 1270–1520 in the audited main snapshot).
- **Behavior:** malformed JSON or a wrong-shape value is converted to an empty object by the reader. Completing a practice day then writes a new object, replacing the original malformed bytes. Unlike several other stores, the save helper returns a boolean and `completeFiveMinutePractice()` checks it; a quota/write failure returns `false` and does not dispatch the completion event. No last-N cap was observed in the day-keyed history.
- **Classification:** learner practice-completion progress, distinct from the actual response/work evidence. Retain as a separate progress record and do not infer a learner identity where the stored structure does not contain one.

### PR #437 Phase A probe

PR #437 — [five-minute practice history retention probes](https://github.com/terubea82-eng/Pacific-education-/pull/437) — adds synthetic tests for preserving prior completed days, malformed storage behavior, and quota failure. It is draft/test-only; CI was queued at the time of this note.

### PR #436 corrected test results

The corrected PR #436 head is `8be10b20ff48ee4ca2f4b96196f37822c77f5d3e`. Its Offline Sync Regression still fails on the expected retention assertions: Student Skills malformed data is silently replaced and quota failure returns an evidence item; Curriculum Evidence Registry truncates at 5,000, replaces malformed bytes, and returns a record despite quota failure; Curriculum Verification Audit truncates at 2,000, replaces malformed bytes, and returns a record despite quota failure. The broader Cross-Device Browser and Guardian Main Control workflows also failed; diagnose those separately rather than bypassing them. CodeQL was still running when checked. No runtime fix or merge is authorized by these probes.


### PR #437 harness setup correction

The first PR #437 Offline Sync run did not reach the storage assertions: all three tests failed during harness initialization because the VM context omitted the `window` global. The harness now supplies `window` and `localStorage` in its synthetic context at head `6b8095604819b670b8ed5b4b755efffca5a54a46`. Await the rerun before drawing conclusions about this store. This was a test-harness-only correction.
