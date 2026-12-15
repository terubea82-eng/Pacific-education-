# PacEdu examination report feedback — server authorization contract

**Status: CONTRACT DEFINED — no server implementation is present on this staging branch.**  
**Release state: FAIL-CLOSED.**  
**Applies to:** teacher-approved examination marks, evidence-linked report comments, improvement plans, certificates and report issuance.

## 1. Current verified repository boundary

- `firebase.json` configures Firestore rules and Storage rules.
- `firestore.rules` protects class membership writes and restricts learner submissions to the learner and active assigned teachers. Unmatched collections remain denied by default.
- `storage.rules` restricts learner photo evidence to the learner and an active teacher in the same class.
- No `functions/`, `api/`, `server/` or `backend/` implementation directory exists on this branch.
- The report feedback adapter is a pure calculation module. It does not authenticate a user, persist a decision or write an audit event.
- The browser review UI is preview-only and cannot record a final approval or rejection.
- The current rules for learner submission review are not examination marking, final report approval or certificate issuance.

These facts are repository inspection findings, not proof of deployed Firebase configuration or live security.

## 2. Client request contract

A future client may submit a review request containing only:
- examination record identifier;
- expected record version;
- action: `EDIT`, `APPROVE` or `REJECT`;
- proposed edited comments and improvement activities, where applicable;
- a non-empty rejection reason for `REJECT`;
- a client-generated idempotency key.

The client must not supply authoritative reviewer identity, role, school/class assignment, approval timestamp, audit identity, publishable state or report-issue permission. A supplied teacher ID may be retained only as untrusted diagnostic input and must never influence authorization.

## 3. Required server decision sequence

For every request, the trusted service must:
1. Verify Firebase Authentication token and account status from trusted request context.
2. Resolve the reviewer UID from that verified context; ignore client-claimed identity.
3. Verify the reviewer has an active teacher role and current assignment to the exact learner, class, subject and examination.
4. Read the authoritative examination record and its version from Firestore; do not trust client-submitted marks or question evidence.
5. Confirm marking is final, each question is teacher-marked and evidence-verified, question IDs are unique, and awarded marks are within available marks.
6. Confirm every cited curriculum outcome and improvement activity is `SOURCE_VERIFIED` and mapped to the same outcome.
7. Validate edited text and activity fields, reject unexpected fields, enforce length limits and preserve the original evidence references.
8. Apply the decision and append the audit event atomically in one Firestore transaction.
9. Enforce idempotency and reject stale versions or duplicate conflicting decisions.
10. Return a server-generated decision identifier and authoritative status. A client boolean such as `authorized`, `persisted` or `publishable` is never accepted as proof.

Any missing, revoked, ambiguous or unavailable authorization input must result in DENY with no approval, rejection finalization or publication.

## 4. Immutable audit requirements

Each final decision must append a server-controlled audit record containing:
- immutable event identifier;
- server-derived reviewer UID;
- action and outcome;
- examination and learner resource references;
- previous and new record version/status;
- hashes or immutable references for the evidence and reviewed content;
- approved edits or a protected content-version reference;
- rejection reason, when applicable;
- server timestamp;
- idempotency/correlation identifier.

Clients must have no create, update or delete permission for authoritative audit records. Corrections must be new events that reference the prior event; never overwrite or erase the history. Minimize child personal information in audit payloads.

## 5. Separate report and certificate issuance gate

Teacher approval of comments does not itself issue a report or certificate.

A separate trusted issuance operation must verify:
- approved final marks and approved grading scale for the applicable jurisdiction/year/level;
- teacher decision and immutable audit record;
- complete learner identity and correct examination/subject/academic period;
- no unresolved scan, evidence, curriculum-source or marking exceptions;
- authorized issuer and report version;
- no duplicate issuance for the same report version, unless a controlled reissue is recorded.

The report must distinguish a PacEdu-generated record from a government-issued or Ministry-endorsed certificate. No government endorsement may be implied.

## 6. Required security tests before enabling the endpoint

All of the following must deny or remain non-publishable:
- unauthenticated caller;
- inactive account;
- student, parent or wrong-role caller;
- teacher assigned to another class, learner, subject or examination;
- revoked teacher assignment;
- forged client teacher ID or role;
- changed learner/examination identifier;
- modified marks or evidence not present in the authoritative record;
- unverified curriculum outcome/activity;
- duplicate question ID;
- stale record version;
- replayed idempotency key with conflicting payload;
- duplicate approval/rejection;
- attempt to alter/delete audit history;
- direct client write to approval, audit, report or certificate collections;
- backend/database outage;
- report issuance without final authorized approval.

Positive tests must also prove that a correctly assigned active teacher can review only the assigned examination, that a valid decision and audit event are committed atomically, and that report issuance remains a separate permission.

## 7. Operational prerequisites

Before implementation can be enabled:
- select and provision the trusted Firebase Functions or equivalent server runtime;
- define the authoritative examination/marking data schema and migrate/test it;
- configure secrets and service identity outside source control;
- deploy least-privilege rules and callable/API endpoint in a non-production test project;
- run Firebase Emulator Suite rules and function tests;
- test authenticated requests, revocation, concurrency, replay and outage behavior;
- perform independent security review;
- document retention, child-data privacy and correction/reissue procedures.

Do not add a client-only substitute when any prerequisite is missing. Do not deploy to the existing PacEdu Firebase project as part of staging source changes.

## 8. Completion gate

This contract is documentation only. It does not establish an operational backend, deployed rules, a successful security test, teacher authorization, audit persistence, report issuance or production readiness.

**Current disposition: UI preview allowed; final decision, report publication and certificate issuance blocked.**
