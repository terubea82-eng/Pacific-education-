# PacEdu examination feedback — Firebase integration checkpoint

**Checkpoint:** 2026-12-16  
**Branch:** `pacedu/teacher-marking-station-staging-20261215`  
**Disposition:** source-only findings; no deployment or live Firebase inspection performed.

## Verified findings

1. `firebase.json` configures Firestore rules and Storage rules for project configuration, with Firestore region `asia-southeast1`.
2. `.firebaserc` names `pacedu-fe868` as the default Firebase project. This is a local repository selection, not proof that the deployed app is connected to it.
3. The root `package.json` declares Firebase SDK `^12.19.0`, but the inspected `src/index.html` does not load a Firebase initialization module or Firebase browser SDK script.
4. The inspected HTML loads `paceduTeacherReportFeedbackReviewUI.js`; it does not load `paceduTeacherConfirmedMarkingResult.js`, `paceduEvidenceLinkedReportFeedback.js` or `paceduExaminationFeedbackAdapter.js` as browser scripts.
5. No Firebase initialization file was found at the checked candidate paths `src/js/firebase.js`, `src/js/firebaseConfig.js`, `src/js/firebase-init.js` or `src/js/paceduFirebase.js`.
6. Existing Firestore rules contain `users`, `feedback`, `progress`, `learnerSubmissions`, and class membership paths. They do not define an examination marking, report-feedback decision, immutable audit, or certificate-issuance schema.
7. Existing `learnerSubmissions` review permissions are for submission review statuses; they are not sufficient authorization for final examination marks, report approvals or certificate issuance.
8. The Firebase SDK dependency alone does not initialize Firebase, authenticate teachers, authorize assignments, or persist audit decisions.
9. The report-feedback security workflow is defined, but no successful run was returned for the latest checkpoint commit when checked.

## Safe conclusion

The current browser UI is a preview surface, not a connected Firebase marking or approval workflow. There is no verified app-side Firebase initialization or authoritative examination data model to safely bind a trusted callable endpoint to.

Do not create a guessed collection schema, trust a browser-provided teacher ID, or deploy a Functions endpoint against the existing project. The next implementation must begin with a reviewed authoritative data model and an explicitly selected non-production Firebase Emulator/test configuration.

## Required next gate

- Identify and approve authoritative school, class, teacher assignment, learner, examination, question-evidence and grading-scale schemas.
- Confirm how authenticated users and active teacher assignments are provisioned.
- Add a non-production Firebase Functions/Emulator test harness with no production credentials.
- Add the server endpoint and restrictive rules together, then test authorization, revocation, concurrency, replay, audit immutability and report issuance.
- Only after those tests pass may the browser review UI be connected to the trusted endpoint.

No Firebase deployment, Firestore write, learner-data mutation, merge, Pages publish or APK replacement was performed for this checkpoint.
