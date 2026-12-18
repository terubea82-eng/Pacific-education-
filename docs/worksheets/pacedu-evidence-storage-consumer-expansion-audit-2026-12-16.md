# PacEdu evidence-storage consumer expansion audit — 2026-12-16

Status: read-only repository code search on current main. This is an integration inventory extension, not a code change or test run.

## Additional stores and consumers found

| Storage key | Source consumers/writers found | Immediate risk to address |
|---|---|---|
| `pacificEducationHomeSubmissions` | `src/js/assessments.js`, `src/js/pacificEducationLearnerActivityRuntime.js`, `src/js/pacificEducationTeacherReviewQueue.js` | Parse failures become empty arrays in writer paths; review writer has bounded retention. Keep pending submissions until acknowledged; distinguish audio/home evidence from ordinary activity responses. |
| `pacificEducationTermExaminationMarksV1` | `src/js/pacificEducationEvidenceBasedAbility.js` | Shared evidence helper has fallback reads and bounded exam/review histories; exam evidence needs immutable identity and teacher authorization. |
| `pacificEducationGuardianReviewQueue` | `src/js/pacificEducationGuardianReviewController.js` | Queue bounded to 100; malformed input handling and acknowledgement semantics must be explicit; do not evict pending guardian review. |
| `pacificEducationExternalReviewerCloudSyncQueue` | `js/pacificEducationExternalReviewerPortal.js` | Failed cloud submission is queued locally with bounded retention; do not remove pending items before server acknowledgement. |
| `pacificEducationApprovedHomeAssessments` | `js/dashboards.js`, `src/js/pacificEducationStudentProgressDashboardUI.js`, and related dashboard readers | Multiple readers interpret local data as approved evidence; approval provenance, learner scope and immutable record IDs must be preserved. |
| `pacificEducationCoreState` | `js/pacificEducationCore.js`, plus compatibility/auto-switch readers and tests | Core state includes identity, student, curriculum, activities, learning history, assessments, marks, interventions, audit and events. Migration must preserve the whole state and avoid default-state overwrite on parse errors. |

## Integration consequences

1. The shared evidence store cannot be integrated only into `pacificEducationActivityResponses`; it must model separate record classes and lifecycle rules for home submissions, exam marks, guardian review, external reviewer retries, approved home assessments and core state.
2. Pending queues are not retention histories. They must remain durable until an explicit acknowledgement is recorded, with failed/rejected states retained for retry or review.
3. Approval records must preserve who approved, when, under which learner/class/subject/term context, and the evidence/version reviewed. A dashboard's display of a row is not proof of approval.
4. Core state migration must be staged and reversible. It must not silently replace malformed or inaccessible source state with defaults.
5. Existing localStorage keys must remain untouched until a separately tested migration and rollback/recovery protocol is accepted.

## Required test additions

Use synthetic stores to test: queue acknowledgement and retry; no eviction of pending records; guardian and external-reviewer queue isolation; exam evidence immutability; approved-home provenance; multi-reader compatibility; malformed core-state quarantine; complete count and digest reconciliation; interrupted/restarted migration; and concurrent writes across distinct record types.

## Result

This expands the verified integration scope. It does not assert that all possible repository consumers have been exhaustively discovered, and it does not claim runtime repair or test completion. Production remains blocked pending implementation, CI evidence and physical Android acceptance.
