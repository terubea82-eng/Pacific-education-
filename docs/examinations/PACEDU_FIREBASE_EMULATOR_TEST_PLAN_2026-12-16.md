# PacEdu Firebase Emulator test plan

**Date:** 2026-12-16  
**Status:** TEST PLAN ONLY — Emulator Suite is not configured or run on this branch.  
**Environment:** isolated synthetic-data test project only; never the existing PacEdu production project.

## 1. Verified starting point

- `package.json` declares `firebase ^12.19.0`, but has no Firebase CLI, Emulator Suite test dependency or emulator scripts.
- `firebase.json` configures Firestore and Storage rules only; no `emulators` block or Functions configuration is present.
- `firestore.rules` and `storage.rules` require server-provisioned class membership. Clients cannot create or edit membership.
- The current role selector and class roster are demo/localStorage prototypes and cannot be used as test identities or authorization claims.
- Existing tests cover marking result calculation, evidence-linked feedback and adapter behavior, but do not prove Firestore rules, Authentication, Storage or server endpoint authorization.
- No Emulator Suite execution, rules test result or server authorization test is claimed by this plan.

## 2. Isolation and safety requirements

1. Use a dedicated local/emulator environment and synthetic accounts only. Do not point tests at project `pacedu-fe868`.
2. Set explicit emulator host/ports and a test-only project identifier. Test startup must fail if it detects a non-emulator Firebase endpoint or a live project identifier.
3. Do not import, copy or seed real learner, parent, teacher, school, examination, photo, audio or payment records.
4. Do not deploy rules, indexes, Functions or Storage changes as part of emulator tests.
5. Use deterministic fixtures with clearly synthetic identifiers and reset emulator state between independent test suites.
6. Keep credentials and service-account keys out of source control. Emulator tests should not require production secrets.
7. Ensure test teardown stops emulator processes and removes only emulator-local data.

## 3. Proposed test layers

| Layer | Required tests | Pass condition |
|---|---|---|
| Authentication fixtures | anonymous, active teacher, inactive teacher, learner, parent, institution admin, wrong-institution teacher | Trusted claims and disabled-account states are explicit; client role fields are ignored |
| Firestore rules | user profile, class membership, learner submission, protected progress fields, future exam/decision/audit paths | Only documented owner/assigned-role operations succeed; all privilege escalation and direct final writes deny |
| Storage rules | learner upload, learner read, assigned teacher read, wrong-class teacher, overwrite, delete, unsupported type, oversized file | Private evidence access follows verified assignment; unauthorized operations deny |
| Identity service (future) | UID/person link, duplicate link, disabled account, recovery, duplicate-person conflict | One verified mapping; no client-created or silent identity merge |
| Assignment service (future) | provision, change subject/class, expire, revoke, cross-institution request | Only authorized administrator can grant; revocation is immediate for subsequent requests |
| Examination service (future) | question IDs, marks bounds, evidence references, grading provenance, versions | Server validates authoritative record and refuses forged or stale client data |
| Decision service (future) | edit, approve, reject, idempotency, concurrent decisions, audit append | Decision and audit commit atomically; replay is safe; audit is append-only |
| Issuance service (future) | authorized issuer, approved report, grade provenance, reissue | Separate permission; no issuance from draft, pending or unauthorized state |

## 4. Minimum negative security matrix

Every relevant operation must deny:

- unauthenticated request;
- disabled or revoked account;
- learner, parent or wrong-role caller attempting teacher action;
- teacher with no assignment, expired assignment or revoked assignment;
- teacher assigned to another institution, class, subject, learner or examination;
- administrator attempting cross-institution changes;
- caller supplying a forged teacher UID, role, institution, class, learner, marker, timestamp or `publishable` flag;
- client attempting to create or modify class membership, assignment, final marks, approval decision, audit event, report or certificate;
- caller altering question IDs, maximum marks, evidence references or curriculum/grading provenance;
- duplicate question IDs, marks below zero or above available marks, malformed evidence or unverified outcome;
- stale record version, conflicting replay, duplicate issuance or concurrent conflicting approval;
- direct read of another learner's private evidence or personal records;
- attempted evidence overwrite/delete or access after assignment revocation;
- database, identity provider or authorization dependency unavailable.

## 5. Required positive and edge-case tests

- Correctly assigned, active teacher can access only the assigned examination and learner records for the effective period.
- Correctly authorized administrator can provision a teacher assignment, but the teacher cannot self-provision or reactivate it.
- Revoking an assignment denies the next sensitive request even if the teacher still has an open browser session.
- A confirmed mark of zero remains a valid zero and appears as zero in the calculated result.
- `NOT_SUBMITTED`, `SUBMITTED_PENDING_MARKING` and `MARKING_IN_PROGRESS` are not converted to zero or a final result.
- Objective auto-scoring works only with the exact verified answer-key version; written, voice and image answers remain pending teacher marking unless an approved rule says otherwise.
- Valid partial marks remain within the question maximum and are traceable to the teacher and evidence.
- A teacher-approved comment cannot be changed after approval without a new version and audit event.
- Replayed identical request returns the same authoritative result; replay with conflicting content is denied.
- Concurrent decisions cannot both finalize incompatible versions.
- Report approval and certificate issuance are separate; a draft, pending mark, unverified grade scale or missing audit event blocks issuance.
- Gold/Silver/Bronze/Copper presentation has no relationship to grade, score, rank, ability or entitlement.

## 6. Test data model requirements

Fixtures must include at minimum: two institutions; two classes in each institution; two teachers with deliberately different subject/class assignments; one revoked and one expired assignment; two learners per class; one verified guardian link and one unverified link; two subjects; two examinations; and question sets covering full marks, partial marks, confirmed zero, pending, absent and duplicate IDs.

All fixtures must be synthetic and disposable. Use no real names, national identifiers, phone numbers, school registration numbers or actual learner work.

## 7. Exit criteria before any live integration

- Emulator configuration is reviewed and committed separately from production deployment configuration.
- Firestore and Storage rules tests run automatically in CI and report explicit pass/fail results.
- Server endpoint tests prove authentication, exact assignment scope, revocation, version checks, idempotency and immutable audit behavior.
- All negative cases above deny; positive cases pass.
- Tests prove fail-closed behavior when identity, assignment, evidence, grading provenance or persistence is unavailable.
- Independent review confirms no test path can silently target `pacedu-fe868`.
- A human reviewer signs off on the synthetic test results and deployment separation.

Until all exit criteria pass, keep the browser review UI preview-only and block final approval, report publication and certificate issuance.

## 8. Explicit non-actions

This plan does not install packages, alter `package.json`, add emulator configuration, create server functions, change Firestore or Storage rules, write Firebase records, deploy anything, merge branches, publish Pages or replace an APK. Those changes require the authoritative schema, approved isolated test project and a reviewed implementation plan.