# PacEdu learner evidence inventory — Stage 1158

Baseline: main 016ca8ec7f1c329a1e14c11b56562585629702f9, 21 December 2026.
Scope: source audit only. No runtime edits, fixtures, learner data, Firebase, APK, voice controller, or deployment changed.
Policy: owner approved no automatic expiry for learner submissions, photographs, and audio until safe archive, export, and recovery are approved.

## Shared response/photo store

Key: pacificEducationActivityResponses.

Writers verified:
- src/js/pacificEducationLearnerActivityRuntime.js — appends learner responses; persists only items.slice(-500). It separately writes daily audio to pacificEducationHomeSubmissions using home.slice(-100). Malformed JSON is caught and treated as an empty list.
- src/js/pacificEducationTeacherReviewQueue.js — updates review status/guidance by array index; write helper persists v.slice(-500). A teacher review can discard older rows, including photo records. Malformed reads appear as an empty queue. Array-index mutation can be stale under concurrent changes.
- src/js/pacificEducationCameraEvidence.js — appends photo-bearing records and writes the full array. Malformed or wrong-shaped data becomes an empty list before append.
- src/js/pacificEducationRoleActivityPacks.js — appends linked role-work responses and persists reviewRows.slice(-500); errors are swallowed, so role evidence may save without its linked review record.
- src/js/pacificEducationTeacherQuickManualAnswer.js — appends teacher-entered responses and persists responses.slice(-500); fallback reads can be treated as an empty list.

Readers/listeners verified:
- src/js/paceduTeacherTwoResourceWorkspace.js — reads teacher-reviewed marked evidence for matching learner/class/subject.
- src/js/pacificEducationEvidenceBasedAbility.js — reads reviewed evidence for learner/class/term/subject.
- js/dashboards.js — reads response rows for dashboard display.
- src/js/pacificEducationTeacherReviewQueue.js — displays pending responses; latest-25 display is pagination, not a retention rule.
- src/js/pacificEducationDashboardRepair.js — listens to the browser storage event for this key and refreshes dashboards.

Exact-string repository search found these five source writers and principal readers/listeners. This does not yet exclude indirect aliases, generated scripts, or dynamically loaded callers. The dynamic registration and complete caller census remain open.

## Home/audio submission store

Key: pacificEducationHomeSubmissions.

- src/js/pacificEducationLearnerActivityRuntime.js — appends daily-activity audio submissions and writes home.slice(-100); malformed JSON can be treated as empty.
- src/js/assessments.js — appends formal assessment audio submissions and writes items.slice(-100); malformed JSON is replaced with an empty list. It optionally calls a Firebase submission method, but this audit does not establish a durable server acknowledgement.
- src/js/pacificEducationTeacherReviewQueue.js — reads this store for audio/special-education submissions; no write found in this module.

Exact-string search found two source writers. Daily audio and formal assessment audio are distinct workflows and need separate acknowledgement/recovery semantics.

## Other audio-bearing evidence

- pacificEducationTermBaselineAssessments in src/js/pacificEducationTermBaselineAssessment.js stores optional audioDataUrl fields inside each answer. Saving replaces an existing record for the same student/level/term and applies a 500-record cap. Whether this is a current snapshot or longitudinal history remains unresolved. Existing audio must not be silently discarded during repair or migration.
- pacificEducationBlindAttemptAuditV1 in src/js/pacificEducationBlindAttemptProtocol.js is capped at 500. The protocol records audio during a session, but this audit has not yet established whether the audio payload itself is persisted in the audit record. Do not infer it is an audio archive.

## Reset/deletion boundary

- src/js/pacificEducationPrototypeTestSessionReset.js exposes a prototype test-session reset. It calls PacificEducationCore.resetPrototypeProgress(), removes compatibility progress keys, test evidence keys and pacificEducationOfflineProgressQueue, calls PacificEducationOfflineRuntime.clearQueue() when available, and clears selected prototype caches/service workers. Its inspected key lists do not include pacificEducationActivityResponses or pacificEducationHomeSubmissions. It remains destructive to other learner progress/test state and must never run during normal startup, resume, migration or evidence recovery.
- js/pacificEducationCore.js exports resetPrototypeProgress(), which resets Core progress and assessment history while preserving selected identity/workspace/student/curriculum context. It does not directly remove the shared response/photo or home/audio stores in the inspected function. Repository search found the explicit test-session reset as its only direct caller; dynamic invocation remains unexcluded.
- src/js/pacificEducationFullSystemTestReconciliationAcknowledgement.js exports clearAll() for its own acknowledgement key; no direct caller was found by repository search.
- src/js/pacificEducationOwnerPrototypeTestChecklist.js exports clearAll() for its own checklist key; no direct caller was found.
- src/js/pacificEducationTeacherStudentCalendarLink.js clearAll() writes an empty school-calendar schedule, not learner evidence.
- js/dashboards.js defines generic removeStorage(key); exact-key search did not establish a call against either learner evidence key.
- Test suites use localStorage.clear()/sessionStorage.clear() in isolated browser setup. These are harness resets, not application reset paths; tests must remain isolated from real learner profiles.

## Event and indirect callers

Teacher review dispatches pacificEducationTeacherReviewCompleted. Listeners include dashboard refresh, evidence-based ability refresh, guardian evidence/review handling, and student progress dashboard rendering. These are downstream consumers, not evidence of additional direct writers. Dashboard repair listens for the cross-tab storage event on pacificEducationActivityResponses.

Search found no direct call sites for the two evidence-adjacent clearAll exports and found only the explicit reset module calling resetPrototypeProgress. Search alone does not close dynamic invocation: script registration, delegated UI events, global registry dispatch and indirect-call paths remain to be verified.

## Open gates before synthetic fixtures or implementation

1. Complete script registration and dynamic-loader inventory for the modules above and alternate pages.
2. Trace every generic storage helper, global reset export, delegated UI event, registry dispatch and indirect invocation against the exact store owner.
3. Inspect remaining audio consumers, teacher review/authorization state and external sync acknowledgement.
4. Define stable response identity and safe review mutation; avoid array-index writes and lost-update races.
5. Define atomic/interrupted-write recovery and quota-aware archive/export/restore before changing caps.
6. Only then authorize synthetic fixtures for more than 500 response records, more than 100 home/audio records, malformed values, quota failure, concurrent updates and interrupted commits.

Status: inventory expanded, not complete. Runtime implementation and fixture execution remain gated.

## Script-registration and loader checkpoint

Inspected `src/index.html` on the same main snapshot. Each of these eight application modules has one explicit script reference there:
- `pacificEducationLearnerActivityRuntime.js`
- `pacificEducationCameraEvidence.js`
- `pacificEducationTeacherReviewQueue.js`
- `pacificEducationEvidenceBasedAbility.js`
- `pacificEducationTeacherQuickManualAnswer.js`
- `pacificEducationRoleActivityPacks.js`
- `paceduTeacherTwoResourceWorkspace.js`
- `pacificEducationCore.js`

The first seven are referenced from the primary application HTML. Core is also referenced from the primary HTML and is part of the service-worker core asset list. Exact occurrence count in `src/index.html` was one for each of the seven evidence modules and one for Core.

Inspected `src/js/pacificEducationMasterControl.js` `SCRIPT_LOAD_ORDER` (lines 760–840). Its own comment explicitly says the registry entry does not load files and actual application loading remains controlled by the approved application script configuration. The evidence modules listed above do not appear in the inspected `SCRIPT_LOAD_ORDER`; this registry must not be mistaken for an active dynamic loader.

`src/js/pacificEducationPrototypeTestSessionReset.js` has no script reference in `src/index.html`, and exact-name repository search found no other source caller beyond its own definition and the historical audit document. This supports that it is not directly loaded by the primary page, but alternate pages, runtime injection, and delegated/global dispatch still require exclusion before declaring it unreachable.

**Registration gate status:** primary-page registration for the evidence modules is identified; full alternate-page and dynamic-loader inventory is not complete. Do not mark the global caller/reset matrix complete.
