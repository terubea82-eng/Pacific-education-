# PacEdu alternate-page and evidence writer checkpoint — Stage 1160

Baseline main: `016ca8ec7f1c329a1e14c11b56562585629702f9`.
Repair branch: `repair/stage-1157-owner-approved-evidence-retention`.
Previous checkpoint: Stage 1159, commit `5bbb03bae6d2c5820909763c4bcfae823b1aa467`.

## Release and CI recheck

- Main SHA unchanged.
- Production authorization remains BLOCKED: productionApproved=false, productionEligible=false, and all 13 mandatory evidence flags remain false.
- PR #484 remains open, draft and unmerged.
- All five Stage 1159 PR workflows completed successfully: Prototype Validation, CodeQL, Feature Preservation Gate, Protected Voice Lock, and Guardian Defensive Technician/Security Preflight. This is CI evidence for this documentation commit, not proof of full application readiness or production readiness.

## HTML inventory

The repository tree reports 49 HTML paths. Source content was successfully inspected for 48 ordinary paths; the unusual nested filename `src/src/└── pacificEducationCentralBridgeRecoveryAuditIntegrityTestPage.html` did not resolve through the content API and remains an explicit retrieval gap.

Among the 48 readable pages:
- `src/index.html` is the primary application page and has 91 explicit script tags. It explicitly references the seven principal evidence modules: learner activity runtime, camera evidence, teacher review queue, evidence-based ability, teacher quick manual answer, role activity packs, and Core.
- No other readable page had script tags for the six evidence-specific modules. Two owner diagnostic pages reference Core, not the evidence writers.
- Test, pricing, marketing, policy and other alternate pages were checked for explicit evidence-module script references.
- `src/pacificEducationBuyPlansIntegrationTest.html` contains an inline sequential `loadScript(path,...)` loader. Its explicit targets are `js/pacificEducationAnnualGdpPricingEngine.js`, `js/pacificEducationPricingAuditGuard.js`, and the third pricing integration dependency. The inspected targets are not learner evidence modules.
- The previous checkpoint's three dynamic loaders remain separately bounded: Education Link Startup, Emergency Recovery Controller, and Production App Shell. No inspected manifest lists the learner evidence writer modules.

This materially narrows alternate-page registration but does not close the unusual nested filename or every indirect/runtime injection possibility.

## Exact evidence-writer risks reconfirmed

The source reads reconfirm the following issues:

1. `pacificEducationLearnerActivityRuntime.js` reads `pacificEducationActivityResponses`; parse exceptions fall through to an empty array, then the write persists only `items.slice(-500)`. Its daily audio path reads `pacificEducationHomeSubmissions`, also falls back to an empty array on parse error, then persists only the last 100.
2. `pacificEducationTeacherReviewQueue.js` has a reader that returns an empty array for parse errors or non-array shapes and a writer that persists `v.slice(-500)`. A review mutation can therefore overwrite the shared evidence list and discard older records.
3. `pacificEducationCameraEvidence.js` parses the shared response key and writes the array back. The parse/read boundary must be treated as fail-closed; malformed data cannot be replaced with a fresh empty list.
4. `pacificEducationRoleActivityPacks.js` updates the shared response key and writes the last 500 rows. It also writes role evidence/progress through separate keys, so a multi-key operation is not atomic.
5. `pacificEducationTeacherQuickManualAnswer.js` writes the shared response list with a last-500 slice; its UI displays a separate latest-25 view.
6. `src/js/assessments.js` writes formal assessment audio to `pacificEducationHomeSubmissions` with a last-100 slice. Its optional Firebase call is not proof of durable server acknowledgement; the source logs deferred/unavailable sync errors.
7. `pacificEducationTermBaselineAssessment.js` replaces a same learner/level/term record and caps the store at 500. Since each answer may contain `audioDataUrl`, the owner-approved no-expiry rule requires a historical-preserving design before this replacement behavior can be changed or allowed to discard evidence.
8. `js/dashboards.js` has generic `readStorage`, `writeStorage`, and `removeStorage` helpers. Its exact invocation against every evidence key remains to be mapped; a generic removal helper is not by itself proof of a destructive call to these specific evidence stores.

## Reset boundary

Search for `resetPrototypeProgress` returned the Core definition and the prototype test-session reset module, plus audit documentation. The reset module remains the identified source caller in the repository search. It must remain excluded from ordinary startup, resume, migration, evidence recovery and learner workflows. A global export or indirect dispatch path still requires complete caller tracing before reachability can be declared closed.

## Stage 1160 decision

**Alternate-page census: substantially narrowed, NOT COMPLETE** because one unusual nested path remains unresolved and indirect runtime invocation is not exhaustively excluded.

**Evidence writer matrix: direct writers reconfirmed; generic helper and event/indirect call matrix remains incomplete.**

**Synthetic fixture gate: CLOSED. Runtime implementation: NOT AUTHORIZED.**

No code, learner records, local storage, Firebase, APK, voice-navigation, workflows or deployments were changed. No storage caps were removed. Preserve all learner submissions, photos, audio, teacher decisions and evidence references without automatic expiry. Do not treat malformed or unreadable data as empty. Do not run reset functions as part of normal operation.

Next required checkpoint: resolve the unusual nested HTML path; complete the exact generic-helper/reset/event caller matrix; define immutable stable submission identity and review linkage; specify quota-aware archive/export/restore plus atomic multi-record commit/recovery; then run isolated synthetic fixtures before any production writer changes.
