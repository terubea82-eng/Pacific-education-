# PacEdu examination backend — identity and class-assignment readiness audit

**Audit date:** 2026-12-16  
**Branch:** `pacedu/teacher-marking-station-staging-20261215`  
**Disposition:** STAGING ONLY — NO AUTHENTICATED EXAMINATION BACKEND  
**Purpose:** Record repository evidence before any Firebase Emulator or server implementation is introduced.

## Verified repository evidence

1. `package.json` declares the Firebase web SDK (`firebase ^12.19.0`), but the inspected `src/index.html` script list contains no Firebase initialization module and no Firebase Auth/Firestore client bootstrap. A dependency declaration alone does not connect the app to Firebase.
2. The app loads `pacificEducationPilotUserWorkspaces.js`. Its source describes the role selector as a synthetic demonstration, explicitly says it does not authenticate users, and invokes the prototype Core authorization session with a caller-provided role and `authorized: true`. This is not an identity or authorization boundary.
3. `pacificEducationTeacherClassRosterContext.js` stores class rosters and selected class in browser `localStorage`; its returned context marks itself `prototype: true` and `productionEligible: false`.
4. `paceduCountrySchoolTeacherClassList.js` labels the class list as demo-only, states that school and learner IDs are not verified, and persists class/school metadata locally on the device.
5. Firestore rules expect a trusted provisioned membership document at `classes/{classId}/members/{uid}`, with role and active status. The client rules deny writes to this membership path. No inspected registration/roster flow provisions those trusted membership documents.
6. Firestore `learnerSubmissions` is a photo-evidence review workflow. Its teacher update permission changes only `reviewStatus`, `teacherFeedback`, `reviewedBy`, and `reviewedAt`; it is not an examination marks or final report approval schema.
7. `firebase.json` configures Firestore and Storage rules only. No Emulator Suite configuration or Firebase Functions configuration was found in the inspected repository root files. The package manifest has no emulator/test setup script and no Firebase Emulator Suite dev dependency.
8. The examination feedback adapter and result calculator are pure modules. Only the review UI is loaded by the inspected HTML script list; the result/feedback modules are not loaded as browser scripts. The UI remains preview-only.
9. The server authorization contract already specifies trusted reviewer identity, exact assignment checks, authoritative question marks/evidence, transactional decisions, immutable audit events, idempotency, and separate issuance permission. None of those server operations is implemented by the reviewed files.

## Consequence

Do not connect the existing localStorage class roster or selectable demo role to an examination approval endpoint. Doing so would let client-controlled state masquerade as teacher identity or assignment. Do not create live membership records, alter production rules, or write learner data as part of this staging work.

## Required design decisions before implementation

- Identify the authoritative school, teacher, learner, class, subject and examination records, including their stable identifiers and current source of truth.
- Define how a trusted administrator provisions and revokes teacher-to-class/subject assignments; ordinary clients must not grant themselves membership.
- Define the relationship between authenticated Firebase UID and PacEdu's permanent user ID without treating either as a password or trusting client claims.
- Define the authoritative examination record, question IDs, available marks, teacher-entered awarded marks, evidence references, marking status, grading-scale provenance and versioning.
- Define migration/compatibility rules for existing demo/localStorage records. Do not silently promote demo data to authoritative records.
- Select the intended server runtime and non-production Firebase project, then configure Emulator Suite and automated rules/function tests.
- Only after those decisions are approved, implement a server-side authorization and transactional audit service. Keep report issuance as a separate server permission and operation.

## Fail-closed acceptance gates

The first backend milestone is not certificate generation. It is proof, in an isolated emulator/test project, that:
- unauthenticated, wrong-role, inactive, unassigned and revoked users are denied;
- a teacher cannot alter their own role or assignment;
- cross-school, cross-class, cross-learner, cross-subject and cross-examination access is denied;
- duplicate/replayed requests and stale versions cannot create conflicting decisions;
- audit history cannot be client-created, modified or deleted;
- a genuine teacher-marked zero remains zero, while absent, not-submitted and pending-marking states remain distinct;
- no report or certificate can issue without an authorized final decision and approved grading provenance.

**No deployment, Firebase writes, learner-data changes, merge, Pages publication or APK replacement is authorized by this audit.**
