# PacEdu 115-Day Calendar Integration Sequence
Date: 2026-12-06
Status: DESIGN ONLY — PENDING OWNER AND TEACHER REVIEW

## Purpose
Define a safe, staged route for connecting the approved PacEdu instructional-day contract to existing application workflows. This document does not change runtime behaviour, learner records, Firebase, deployment, or APKs.

## Fixed instructional calendar contract
- Term 1: instructional days 1–45 (9 weeks × 5 days).
- Term 2: instructional days 46–90 (9 weeks × 5 days).
- Term 3: instructional days 91–115 (5 weeks × 5 days).
- Total: exactly 115 instructional days.
- Do not synthesize official school dates. Until a dated calendar is verified and approved, use PENDING_SCHOOL_CALENDAR.
- Revision and examination periods are separate scheduling decisions, not extra instructional-day slots. If revision is completed in one week, examination resumption remains a teacher choice.

## Existing compatibility hazards
The current main branch contains multiple consumers that still assume a 365-day year or legacy ability identifiers. The existing audit identified, among others:
- pacificEducationIndividualUserAlignment.js
- pacificEducationPilotRuntimeRepair.js
- js/assessments.js
- pacificEducationInteractionRepair.js
- pacificEducationCurriculumLessonRenderer.js
- pacificEducationSequentialRoleWorkspaces.js
- pacificEducationDailyProgressFlow.js
- pacificEducation856BoxActivation.js
- pacificEducationAdaptiveLearningController.js
- js/dailyLessons.js
- pacificEducationLinkedTeacherPlans.js
- pacificEducationEnglishWorksheetLibrary.js
- pacificEducationTeacherQuickManualAnswer.js
- pacificEducationRoleActivityPacks.js

The pilot-user-readiness-gate workflow and existing tests also assert 365-day coverage. Do not change a single module in isolation.

## Required canonical identity
Before runtime migration, approve a versioned instructional identity envelope containing:
- eventId: stable opaque identifier reused on retries
- schemaVersion and calendarVersion
- academicYearId and termId
- dayOfTerm and instructionalDayNumber (1–115)
- optional legacyDayNumber, retained only for compatibility/audit
- authoritative classId, studentId, subjectId and activityId where available
- occurredAt as event time, not as a source of inferred academic year
- explicit identity/source status and provenance

The uniqueness contract must be reviewed before adoption. Candidate tuple:
academicYearId + calendarVersion + termId + dayOfTerm + classId + studentId + subjectId + activityId.
Do not infer academic year from device date, auto-map legacy 1–365 records, or invent missing class/student/subject identity. Quarantine unresolved or contradictory records for human review.

## Legacy history and ability compatibility
- Preserve historical progress identifiers and their original meaning.
- Do not rewrite historical records to 115-day numbering without an approved, reversible mapping.
- Keep legacy ability identifiers (foundation, developing, expected, advanced) readable during transition.
- Do not automatically assign Copper/Bronze/Silver/Gold from historic score thresholds.
- New four-band worksheet variants must share one verified learning objective while remaining distinct tasks. Placement is teacher-directed and revisable, not a permanent learner classification.

## Staged integration sequence

### Gate 0 — policy and source approval
Required before runtime changes:
1. Owner approves calendar version, academic-year identity, event identity and legacy compatibility policy.
2. Curriculum/teacher reviewer confirms the applicable Fiji curriculum sources and indicator provenance. Unverified indicators remain NOT_YET_MAPPED / PENDING_TEACHER_REVIEW.
3. Owner approves data retention, export, recovery, privacy and browser-quota policy.
4. Confirm written rights/permissions for any Ministry material adapted or reproduced.
5. Record rollback and independent Android verification requirements.

### Gate 1 — pure calendar contract
Keep calendar logic pure and deterministic:
- Validate term/day combinations strictly.
- Reject out-of-range values; never clamp, wrap or silently substitute.
- Keep school-date mapping separate from instructional-day numbering.
- Add boundary tests for 1, 45, 46, 90, 91 and 115, plus invalid values and missing calendar version.
- No persistence or UI side effects.

### Gate 2 — compatibility adapter and shadow validation
- Introduce a read-only adapter that can interpret new calendar identities and preserve legacy records without mutating them.
- Run shadow comparisons in synthetic fixtures only.
- Report ambiguous, duplicate, missing-identity and out-of-range records.
- Do not dual-write production data until duplicate, retry and rollback semantics are approved.
- No destructive reset, clear, truncate or bulk migration.

### Gate 3 — progress and reporting
- Integrate progress recording and reporting first behind a disabled feature flag.
- Ensure retries reuse eventId and cannot create duplicate progress events.
- Preserve source event timestamps and historical IDs.
- Verify class, learner, subject and activity provenance before accepting an event.
- Do not count a missing/ambiguous record as a completed instructional day.

### Gate 4 — learner and teacher workflows
- Connect learner activity and teacher daily planning to the same calendar identity.
- Teacher views must display term, week, instructional day and pending-calendar status consistently.
- Keep manual teacher review and correction auditable.
- Maintain offline-first operation and deterministic sync conflict handling.

### Gate 5 — worksheets and assessments
- Attach the same canonical identity to teacher plan, learner worksheet, assessment, marking guide and teaching aid.
- Require exactly 115 slots per approved level/subject plan: T1 45, T2 45, T3 25.
- Do not treat four ability labels as proof of four independently authored worksheets.
- Day 1 of each applicable subject-level sequence is a baseline/diagnostic activity before daily instruction.
- Each released worksheet must cite an authorized source and exact indicator; otherwise block release with a visible pending status.
- Language-specific worksheets must remain in their requested language and script.

### Gate 6 — verification and controlled activation
Required before any production activation:
- Unit and contract tests for all calendar boundaries and invalid inputs.
- Regression tests for registration, voice navigation, accessibility, offline save/resume/sync, teacher review, assessments and history.
- Synthetic migration/retry/quota/interruption tests with no real learner records.
- Independent Android device verification on the supported pilot APK.
- Privacy/safeguarding, retention, backup/restore and owner sign-off.
- Feature flag remains off until all approvals are recorded.

## Required test matrix
| Area | Required proof |
|---|---|
| Calendar | 115 valid slots; correct term boundaries; reject invalid day/term |
| History | Legacy records remain readable and unchanged |
| Identity | Stable eventId; retry idempotency; unresolved identity quarantined |
| Progress | No false completion; no duplicate event on retry |
| Offline | Save, force-stop/resume, reconnect and sync without loss/duplication |
| Teacher | Review/correction preserves event identity and audit trail |
| Worksheets | Shared identity across plan, four distinct variants, assessment and marking guide |
| Curriculum | Exact source, edition, indicator and permission state or blocked release |
| Accessibility | Screen reader, voice controls, large print, tactile/sign alternatives remain usable |
| Security | No weakening of auth, role controls, protected voice or security gates |

## Explicit non-goals
This plan does not authorize:
- Runtime edits or production activation
- Bulk conversion of existing learner progress
- Deleting, truncating or rewriting evidence stores
- Firebase schema/rules/data changes
- Deployments, Pages publishing or APK replacement
- Changing protected voice navigation or guardian controls
- Treating candidate curriculum indicators as officially verified

## Current status
- The 115-day pure calendar contract is proposed in draft PR #418 and is not yet part of the main branch or wired to workflows.
- The runtime compatibility audit exists in draft PR #417.
- Shared evidence retention risks are separately documented in draft PR #420; do not remove existing caps without an approved archive/retention design.
- The dependency security repair was merged in PR #416 (merge commit 8840f5ee4d673a4d53c87f6cb5ae944a3add8df7). This document is a sequencing proposal only; the merge does not authorize any calendar integration or production activation.
- This document is a sequencing proposal only. Every gate requires the named human approval before proceeding.
