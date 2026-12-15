# PacEdu examination trusted-service contract — proposal

**Date:** 2026-12-16  
**Status:** DESIGN CONTRACT — NOT IMPLEMENTED OR DEPLOYED  
**Branch:** `pacedu/teacher-marking-station-staging-20261215`

## 1. Security boundary

All authoritative examination actions must execute in a trusted server environment. Browser code, Android clients, localStorage, request-body role fields, display names, claimed teacher IDs, and class roster UI are untrusted.

The server derives the actor from a verified Firebase Authentication token and a server-controlled UID-to-person link. It must re-check account state, institution scope, learner enrolment, and exact teacher assignment on every sensitive request. Missing, stale, ambiguous, or unavailable authorization data means deny.

No endpoint in this document exists yet. Paths and payloads below are logical API names for review, not deployed URLs or database collection names.

## 2. Logical operations

| Operation | Required authority | Result |
|---|---|---|
| Read assigned examination | Active teacher assignment for exact institution + class + subject + period; learner enrolment in that class/period | Examination version and permitted learner scope |
| Save question marks | Same exact assignment; examination open; marker authenticated | New draft marking version |
| Confirm marking | Same assignment; all required question states valid; evidence/provenance valid | Immutable confirmed marking version |
| Request feedback draft | Confirmed marking plus verified outcome/evidence inputs | Non-publishable draft |
| Approve/reject feedback | Same assigned teacher or separately authorized reviewer; optimistic version match | Immutable decision event and approved/rejected draft version |
| Generate report | Confirmed result, applicable grading policy, approved feedback where required | Report artifact with provenance |
| Issue/reissue certificate | Explicit institution-level issuance permission; valid report; idempotency key | Immutable issuance event and artifact reference |
| Revoke access/grant assignment | Authorized institution administrator within own institution | Server-side grant/revocation event |

The client must not call a generic write operation to create final marks, approvals, reports, audit records, or certificates.

## 3. Mandatory authorization evaluation

For every read or write involving examination content, marks, evidence, reports, or certificates, the service must establish:

1. Valid, non-revoked authentication principal.
2. Active server-controlled principal-to-person mapping.
3. Active institution role grant for the requested operation.
4. Exact institution match.
5. Exact class and subject assignment match for the examination.
6. Assignment effective at the examination's academic period and current request time, including no revocation.
7. Learner enrolment in the same institution/class and applicable period.
8. Examination state permits the requested operation.
9. Caller is not relying on a role, person ID, institution ID, subject, learner ID, or assignment ID supplied only in the request body.
10. Every evidence object reference is bound to the same examination, learner, and permitted scope.

Do not trust a client-provided `teacherId`, `role`, `approvedBy`, `reviewedBy`, `institutionId`, or `assignmentActive` as proof. These may be recorded only as non-authoritative input or ignored; authoritative values are derived server-side.

## 4. Marking state and invariants

Allowed question states:

- `NOT_SUBMITTED`
- `SUBMITTED_PENDING_MARKING`
- `MARKING_IN_PROGRESS`
- `MARKED_CONFIRMED`
- `VOIDED` (reason required)

A confirmed question mark must have:
- unique question ID within the pinned examination version;
- awarded marks numeric, finite, and between zero and the approved maximum inclusive;
- marker identity derived from the verified request principal;
- marking timestamp assigned by the server;
- marking rubric/answer-key version and evidence references where applicable;
- a new immutable version identifier.

A genuine zero is `MARKED_CONFIRMED` with awarded marks exactly zero. Missing responses, absent learners, unsubmitted papers, pending marking, and voided questions are separate states and must never be converted into zero.

A total/percentage is calculated server-side from eligible confirmed question marks and the pinned maximum-mark denominator. No percentage or grade submitted by a client is authoritative. Grade calculation requires a verified jurisdiction + year + level + subject policy version; otherwise return raw marks and percentage with grade `PENDING_POLICY`. ECE remains descriptive.

## 5. Feedback review and report workflow

1. Feedback generation consumes only a confirmed marking version and source-verified curriculum outcome references.
2. Every comment and improvement activity retains links to question-level evidence and the same verified outcome.
3. Draft status is `DRAFT_REQUIRES_TEACHER_REVIEW`; it is never publishable by the client.
4. Approval/rejection is a separate server operation. Require exact assigned reviewer, expected draft version, and idempotency key.
5. Approval creates an immutable decision event with server-derived actor and timestamp. Editing after approval creates a new draft version and invalidates the old approval for the changed content.
6. Rejection requires a reason; rejected content cannot appear as approved report feedback.
7. Report generation reads only confirmed results and approved feedback. It records exact versions and provenance.

## 6. Certificate workflow

Certificate issuance is separate from report creation and marking. It requires a valid report version and explicit issuance permission. A certificate record must bind:
- permanent PacEdu learner reference (not a public lookup secret);
- learner display name snapshot at issuance;
- institution, jurisdiction, academic period, level and subject/qualification scope;
- subject marks, percentages and grades only where policy permits;
- overall result calculation version;
- report and marking version references;
- issuer identity, issuance timestamp, unique certificate serial and artifact hash;
- PacEdu-generated status and a clear non-government/non-Ministry-endorsement statement.

Gold, Silver, Bronze and Copper are visual templates only. Template selection must not depend on marks, rank, ability, entitlement, or eligibility. Reissue creates a new immutable event and links the superseded version; it does not overwrite history. ECE certificates/reports use developmentally appropriate descriptive evidence rather than competitive grades.

## 7. Concurrency, replay and audit

- Every state-changing request includes an idempotency key scoped to actor + operation + resource.
- Every update includes an expected current version; stale versions fail with a conflict and do not overwrite newer work.
- Concurrent approvals must resolve to one accepted decision; the other request receives a conflict or the same idempotent result.
- Revocation is checked on each request, not only at login or page load.
- Audit events are append-only and server-authored; clients cannot create, update, or delete them.
- Audit records should minimize child personal data and reference protected evidence by opaque IDs.
- Service errors, unavailable identity links, missing curriculum provenance, invalid policy, and uncertain state fail closed.

## 8. Required emulator and service tests before activation

Use synthetic accounts and an isolated demo Firebase project only.

- assigned teacher succeeds for exact institution/class/subject/period/learner;
- same teacher denied for wrong subject, class, institution, learner, period, expired/revoked assignment;
- class membership alone denied for examination operations;
- teacher cannot grant or alter their own assignment;
- administrator cannot cross institution boundaries;
- former school denied current learner records after transfer, while historical records remain immutable;
- disabled/revoked auth principal denied;
- client-forged actor, role, marks, grade, approval, timestamp, or audit data ignored/rejected;
- duplicate question IDs, out-of-range marks, stale versions and replayed requests rejected safely;
- confirmed 0 preserved; pending/absent/unsubmitted/voided not treated as zero;
- unverified answer key or curriculum outcome blocks auto-scoring/feedback publication;
- draft feedback cannot publish; approval requires assigned reviewer and exact version;
- editing approved feedback requires a new version and reapproval;
- certificate issuance requires separate permission and is idempotent;
- cross-learner and cross-examination evidence access denied;
- emulator outage or unavailable authorization lookup fails closed.

## 9. Implementation gates

Do not implement against a guessed schema. Before implementation, approve:
1. authoritative institution and teacher-assignment provisioning source;
2. exact assignment and enrolment lifecycle semantics;
3. server runtime and deployment ownership;
4. isolated Firebase emulator/test project and CI acceptance gates;
5. jurisdictional grading policy registry and report/certificate legal wording;
6. data retention, evidence access and child privacy requirements.

After those decisions, implement server authorization and emulator tests before connecting any client UI. Keep final approval and issuance disabled until all negative tests pass and independent review signs off.

## 10. Non-actions and release status

This is a contract proposal only. It does not create endpoints, functions, collections, Firestore indexes, claims, identities, assignments, reports, certificates, or live data. It does not modify Firestore/Storage rules, install dependencies, deploy Firebase, publish Pages, merge a pull request, or replace an APK.

**Release status:** not production-ready for authoritative examination marking, report approval, or certificate issuance.
