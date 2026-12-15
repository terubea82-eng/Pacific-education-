# PacEdu teacher-review authorization migration plan

**Date:** 2026-12-16  
**Status:** SECURITY MIGRATION PLAN — NOT IMPLEMENTED  
**Branch:** `pacedu/teacher-marking-station-staging-20261215`

## 1. Verified current repository boundary

This plan is based on the staging branch's current `firestore.rules`, `storage.rules`, `tests/firestore-rules.test.cjs`, and `firebase.json`.

| Area | Current rule behavior | What it does not establish |
|---|---|---|
| Class membership | Authenticated user can read own membership; client create/update/delete denied | No client-visible provisioning workflow or proof of subject-specific assignment |
| Learner submission create | Learner UID must match auth UID and learner must have active student class membership | No authoritative school enrolment, subject offering, exam or academic-period record |
| Learner submission read/list | Owner learner OR active teacher class membership | No exact teacher subject assignment, exam scope, institution tenancy or period check |
| Learner submission update | Active teacher class membership; limited review fields; `reviewedBy` must equal auth UID | No subject-specific review grant or server-derived marker identity |
| Storage photo read | Learner owner with student class membership OR active teacher class membership | No examination/subject-specific evidence authorization |
| Storage photo upload | Learner's own path and active student class membership | No trusted examination registration or immutable evidence manifest |
| Other Storage paths | Denied by catch-all rule | No certificate/report artifact storage path is configured |
| Firebase configuration | Firestore and Storage rules configured | No Emulator Suite block or Functions configuration in `firebase.json` |

**Important:** These are repository rule definitions, not proof that the same versions are deployed to the live Firebase project. The existing teacher-review path is submission-review metadata, not authoritative exam marking, report approval, or certificate issuance.

## 2. Why immediate rule replacement is not safe

The current prototype may rely on class-level photo review. Replacing that authorization immediately with a new subject-assignment path would deny all teacher access until trusted assignment records and provisioning exist. Conversely, retaining class-only access as if it were exam authorization would over-authorize teachers.

Therefore:
- Do not broaden class membership into exam, report or certificate permissions.
- Do not invent assignment collection names or trust client-supplied subject/class fields.
- Do not silently remove the existing photo-review capability without checking whether pilot users depend on it and providing a safe transition.
- Keep final examination marking, feedback approval, report finalization and certificate issuance disabled until the trusted service is implemented and tested.
- Label class-only photo review as prototype functionality, not secure subject-level assessment authorization.

## 3. Migration sequence

### Phase A — freeze and inventory (documentation/read-only)
1. Record current Firestore and Storage rule file hashes.
2. Inventory all client reads/writes to `learnerSubmissions`, `classes/*/members/*`, and `learnerWork/*`.
3. Identify whether any real pilot records or active users depend on class-only review; do not read or export learner content for this code audit.
4. Identify all deployed Firebase environments and compare deployed rule versions through an authorized, read-only administrative process.
5. Keep current production data and rules unchanged during this phase.

Exit: owners know which prototype features depend on the existing class-level rule and which environments are actually deployed.

### Phase B — establish trusted authority
1. Approve the institution, person/auth-link, enrolment, role-grant and teacher-assignment authority.
2. Define exact assignment scope: institution, class, subject, academic period, effective start/end, revocation and grantor.
3. Define trusted provisioning, correction, revocation and transfer workflows.
4. Select server runtime and service owner.
5. Establish an isolated Firebase Emulator Suite project and synthetic fixtures.

Exit: schema and lifecycle are approved; no client can self-create or self-extend grants.

### Phase C — implement server-side authorization first
1. Build a shared server authorization function used by all sensitive endpoints.
2. Resolve actor from verified authentication and server-controlled identity link.
3. Check account state, institution role, exact assignment, enrolment, period and resource scope on every request.
4. Make revocation effective on the next request.
5. Keep Admin SDK credentials server-only; never embed service credentials in browser or APK code.
6. Add immutable audit events and idempotency/version controls.

Exit: negative authorization tests pass before client UI integration.

### Phase D — separate photo review from examination marking
1. Decide whether photo review remains a low-risk class activity or is migrated to exact subject/activity assignments.
2. If migrated, use server-verified metadata and private evidence references; do not authorize based only on the path or a client-provided subject string.
3. Keep exam paper scans, voice responses and marking evidence in a separate examination evidence scope.
4. Ensure former teachers lose current learner evidence access after assignment revocation/transfer, while permitted historical audit records remain protected.

Exit: photo evidence and exam evidence have explicit, independently tested access policies.

### Phase E — rules, client and release
1. Add rules tests for every new read/write path, including cross-institution, wrong-subject, expired/revoked assignment, disabled user and transfer cases.
2. Prefer clients calling trusted endpoints for final marks, approvals, report generation and certificate issuance; deny direct client writes to authoritative records.
3. Integrate the review UI only after endpoint authorization and response contracts are stable.
4. Verify emulator tests and CI on the staging branch.
5. Obtain independent security review and explicit release approval before any live rules or server deployment.

Exit: all required checks pass; no production release based solely on prototype UI tests.

## 4. Required regression matrix

| Scenario | Expected result |
|---|---|
| Active teacher, exact assignment and enrolled learner | Allow only scoped operation |
| Teacher in same class but different subject | Deny |
| Teacher in same subject but different institution/class | Deny |
| Expired or revoked assignment | Deny on next request |
| Learner transferred to another institution | Former school denied current records |
| Disabled/revoked authentication principal | Deny |
| Client self-grants teacher/administrator role | Deny |
| Client supplies another teacher's ID or claims approval | Ignore/reject; derive actor server-side |
| Learner reads own permitted submission | Allow |
| Learner reads another learner's submission/evidence | Deny |
| Class-only teacher attempts final exam marking | Deny |
| Teacher attempts direct final mark/report/certificate write | Deny |
| Unverified or missing subject/outcome provenance | Block finalization/publication |
| Service cannot verify assignment or identity | Fail closed |

## 5. Non-actions

No Firestore or Storage rules changed. No client code changed. No assignment collections or server functions created. No dependencies installed. No emulator configured or run. No live Firebase reads/writes, learner data changes, deployment, Pages publication, merge, or APK replacement.

**Release status:** teacher class-level submission review remains prototype-level. Authoritative examination marking, report approval and certificate issuance remain unavailable until the trusted service and authorization migration pass the stated gates.
