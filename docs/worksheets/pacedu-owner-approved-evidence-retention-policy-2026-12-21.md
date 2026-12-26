# PacEdu owner-approved learner evidence retention decision — 21 December 2026

## Decision and authority

The PacEdu owner explicitly approved the following decision in the project conversation on 21 December 2026:

**Preserve all learner submissions, photographs, and audio without automatic expiry until a safe archive, export, and recovery system has been designed, implemented, verified, and approved.**

This is an interim preservation policy. It is not approval for production activation, indefinite accumulation in browser localStorage, or removal of all storage limits without a quota-aware design.

## Mandatory preservation requirements

1. No automatic expiry, rolling truncation, last-N replacement, or silent deletion of learner submissions, photographs, audio, teacher review decisions, or evidence references.
2. Do not treat malformed, unreadable, wrong-shaped, or unavailable storage as an empty collection. Fail closed for mutation of the affected store and preserve the original raw value.
3. Do not overwrite an existing evidence store after a failed parse, partial read, failed write, quota exception, or interrupted operation.
4. A storage-full or persistence error must be visible to the user. PacEdu must not claim a submission was saved or received unless the write/acknowledgement actually succeeded.
5. Keep display pagination (for example, showing the latest 25 items) separate from persistence. A UI limit must never rewrite or truncate the underlying evidence.
6. Pending submissions, photos, and audio remain pending until an explicitly defined, verified durable acknowledgement or owner-approved archival process establishes safe custody. A network request being sent is not an acknowledgement.
7. Do not copy large photo/audio payloads into additional localStorage keys as a naive quarantine mechanism; this may worsen quota exhaustion. Recovery design must account for per-record size, device quota, and privacy.
8. Preserve existing legacy evidence and identifiers. Do not deduplicate, renumber, bulk migrate, or reinterpret historic records without a separately approved, tested compatibility plan.
9. Keep prototype/browser storage clearly distinct from production/server authority. This decision does not authorize Firebase writes, backend activation, data export to third parties, or production deployment.
10. No routine startup, resume, migration, test setup, or recovery flow may invoke destructive reset/clear APIs against learner evidence.

## Required technical design before runtime changes

- Complete the exact inventory of every reader, writer, reviewer, deletion/reset API, event-driven caller, and indirect/dynamic caller for each learner evidence store.
- Define stable record identity and idempotent retry behavior, including learner, class/enrolment, academic-year/calendar identity, subject/activity, evidence type, and source references where applicable.
- Define a recoverable write protocol for interrupted operations, including atomicity or an equivalent journal/commit protocol, validation, integrity checks, and safe restart behavior.
- Define archive/export/restore formats, integrity metadata, access controls, authorization, audit trail, and verification of restored records.
- Define quota-aware storage behavior for text, images, and audio, including explicit size limits that reject rather than silently discard evidence, and a user-visible safe recovery path.
- Define server acknowledgement semantics before any pending local item may be marked durably synchronized or eligible for local archival.
- Review privacy, safeguarding, accessibility, and retention obligations before selecting any eventual archive location or deletion authority.

## Required synthetic regression tests

Use isolated in-memory or temporary synthetic fixtures only. Do not use real browser profiles, real learner records, production data, or Firebase.

- More than 500 response records, with an older photo/audio record and teacher-review state at the earliest index; all must remain present after every writer/reviewer operation.
- Malformed JSON and valid-but-wrong-shaped JSON; attempted append/review/reset must leave the original raw value unchanged.
- Storage read exception, quota exception, partial/failed write, and simulated interruption between prepare and commit; prior committed evidence must remain recoverable.
- Duplicate retry of the same stable event must be idempotent; distinct evidence must not be collapsed.
- Pending audio/photo items must remain until a simulated explicit durable acknowledgement; merely sending a request must not release them.
- Display pagination must not mutate persisted record count or order.
- Restore from an archive must verify integrity and preserve identifiers, timestamps, evidence references, and review lineage.
- Tests must assert no destructive reset or clear API was called.

## Current implementation findings to carry forward

At the inspected main snapshot `016ca8ec7f1c329a1e14c11b56562585629702f9`, the shared key `pacificEducationActivityResponses` is written by at least five modules:

- `src/js/pacificEducationLearnerActivityRuntime.js` — appends learner responses and writes only the last 500.
- `src/js/pacificEducationTeacherReviewQueue.js` — updates review state and writes only the last 500.
- `src/js/pacificEducationCameraEvidence.js` — appends photo-bearing records to the same array without a common retention boundary.
- `src/js/pacificEducationRoleActivityPacks.js` — links role-work responses and writes only the last 500.
- `src/js/pacificEducationTeacherQuickManualAnswer.js` — appends teacher-entered learner responses and writes only the last 500.

Readers include at least `src/js/paceduTeacherTwoResourceWorkspace.js`, `src/js/pacificEducationEvidenceBasedAbility.js`, and `js/dashboards.js`. This list is not yet a complete caller or reset inventory. Several paths silently fall back to empty arrays on malformed JSON; this must be resolved before shared-store mutation is implemented.

The teacher review display currently paginates to the latest 25 pending text responses. This is a presentation limit and must not be confused with a storage retention rule.

## Explicit non-authorizations

This decision does not authorize:
- Removing the 500-record cap before the quota-aware archive/recovery design and tests are complete.
- Introducing unbounded localStorage growth.
- Any migration, deletion, cleanup, compaction, or reset of existing learner data.
- Any Firebase, Firestore, hosting, production, workflow, Android APK, or protected voice-navigation changes.
- Merging a repair pull request or changing the production authorization gate.

## Status

**Owner policy decision: APPROVED.**

**Runtime implementation: NOT STARTED.** The current shared-store writer/caller/reset inventory remains incomplete. Synthetic fixtures remain gated until the inventory and storage contract are complete. Production remains blocked until its independent release evidence is satisfied.
