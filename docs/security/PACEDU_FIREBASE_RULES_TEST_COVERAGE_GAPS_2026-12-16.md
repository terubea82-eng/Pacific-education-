# PacEdu Firebase rules test coverage gaps — 2026-12-16

**Status:** READ-ONLY SECURITY REVIEW — NO LIVE PROJECT ACCESS  
**Branch:** `pacedu/teacher-marking-station-staging-20261215`  
**Purpose:** Record the boundary between existing emulator rules tests and the security guarantees still required for examination marking.

## Verified repository facts

- `.github/workflows/firestore-rules-tests.yml` runs Firestore and Storage rules tests with Firebase Emulator Suite and project ID `demo-pacedu-firestore-rules`.
- The workflow now has a push trigger for `main` and this staging branch. Pull-request trigger remains targeted at PRs into `main`.
- `firebase.json` registers Firestore and Storage rules; Firestore region remains `asia-southeast1`.
- `firestore.rules` and `storage.rules` currently authorize a teacher through an active class membership with role `teacher`.
- `learnerSubmissions` stores photo-review metadata. Teacher read/update checks use class membership, not a subject-specific assignment.
- Storage object paths identify class and learner, but not subject, examination, or a separately verifiable teacher assignment.
- The current test suite explicitly proves that a class-member teacher can read/review submissions and download learner photo evidence.
- No authoritative teacher assignment collection, examination marking endpoint, report approval endpoint, or certificate issuance endpoint was found in the inspected staging files.
- The identity/assignment proposal is design-only and does not define a deployed schema.

## Critical distinction

An active teacher class membership is not proof of permission to mark every subject, examination, or learner in that class. The existing tests establish class-level access only. They do **not** establish the required exact institution + class + subject + academic-period + learner-enrolment authorization.

Do not describe the existing teacher tests as proof of subject-specific exam authorization.

## Missing emulator test coverage

1. Exact subject-specific teacher assignment and subject mismatch denial.
2. Institution tenancy boundaries and cross-institution administrator denial.
3. Assignment effective dates, expiry, suspension and revocation on every request.
4. Learner enrolment period and transfer history checks.
5. Disabled/revoked authentication account behavior using a trusted server identity source.
6. Teacher assignment grant/revoke authorization and prevention of self-grant.
7. Examination, question-level marks, evidence references, immutable marking versions and finalization.
8. Confirmed zero distinct from pending, absent, unsubmitted and voided states.
9. Report feedback approval/rejection by the assigned teacher through a trusted server operation.
10. Idempotency, stale-version rejection, replay protection and concurrent decision handling.
11. Certificate issuance separate from marking/report approval, including audit and reissue behavior.
12. Storage access bound to the exact subject/examination assignment, not merely class membership.

## Safe disposition

- Do not widen current class-level rules or create guessed assignment paths.
- Do not enable final teacher marking, report approval, or certificate issuance through client-side writes.
- Before enabling teacher access to examination evidence, agree the authoritative assignment schema and trusted provisioning/revocation service.
- Implement that schema in a dedicated emulator/test project with synthetic users and cross-scope negative tests.
- If exact assignment cannot yet be enforced for an existing photo-review path, treat that path as a prototype and do not claim it is production-secure for examination records.
- Confirm the emulator workflow actually ran and passed before treating its suite as an acceptance gate.

## Non-actions

This review does not edit Firestore or Storage rules, configure or connect a Firebase project, run emulators, install dependencies, create server functions, write learner records, deploy, merge, publish Pages, or replace an APK.
