# Form 7 Mathematics Day 1 and Day 25 staging audit

**Audit date:** 2026-12-16  
**Branch:** `pacedu/worksheet-recovery-staging-20261216`  
**Status:** STAGING REVIEW ONLY — NOT_FOR_RELEASE  
**Scope:** 13 recovered candidate assets in PR #459.

## Checks completed

- Confirmed all 13 recovered paths were absent from current `main` before initial staging; no existing main-branch file was overwritten.
- Checked the four Day 1 learner drafts against their separate answer guide:
  - Learner 1: derivative, derivative value, stationary point, minimum classification and gradient are consistent.
  - Learner 2: polynomial expansion/derivative and stationary-point classifications are consistent; the inflection point at zero is non-stationary.
  - Learner 3: stationary points/classifications, tangent and rectangle optimisation are consistent.
  - Learner 4: product derivative, quartic stationary-point classifications and wall-side rectangle optimisation are consistent.
- Checked the four Day 25 learner variants against the teacher guide:
  - Copper derivative and vertex answers are consistent.
  - Bronze stationary-point coordinates and second-derivative classifications are consistent.
  - Silver stationary points, box-volume model, feasible domain and derivative equation are consistent.
  - Gold stationary points, cylinder surface-area model, positive-domain restriction and counterexample are consistent.
- Corrected the Day 25 Bronze teacher guide, which had reversed the second-derivative classifications at its two stationary points.
- Expanded the answer/work areas in all eight learner worksheets (four Day 1 and four Day 25) to provide three working lines per question.

## Curriculum authority gate — unresolved

The EQAP *South Pacific Form Seven Certificate Mathematics with Calculus Syllabus 2023–2025*, fifth edition (January 2023), is a genuine examination-syllabus reference. It is not proof that this is the current Ministry-prescribed programme for every Fiji Form 7 learner in 2026.

The Fiji Ministry's 2022–2023 Annual Report describes separate Year 11–13 Life Mathematics and Pure Mathematics programmes. The Ministry's Policy on Free Educational Resources also lists a Form 7 Mathematics textbook, but a textbook list is not a verified achievement-indicator register.

Sources for authority review:
- EQAP SPFSC Mathematics with Calculus syllabus (2023–2025): https://eqap.spc.int/sites/default/files/resources/2024-05/SPFSC%20MathsCalculus%20Syllabus_2023-2025_Final_EQAP_SR%20Checked.pdf
- Fiji Ministry Annual Report 2022–2023: https://www.parliament.gov.fj/wp-content/uploads/2025/04/Ministry-of-Education-Annual-Report-2022%E2%80%932023.pdf
- Fiji Ministry Policy on Free Educational Resources: https://www.education.gov.fj/wp-content/uploads/2022/11/Policy_on_Free_Educational_Resources_FINAL.pdf

Therefore the candidate EQAP outcome codes remain cross-references only. Do not mark `SOURCE_VERIFIED: YES`, assign official indicator status, or treat the worksheets as pilot-ready until the current Ministry-approved Form 7 programme, learner's selected Mathematics pathway and exact prescribed outcomes/indicators are confirmed.

## Still not completed

- Official/current curriculum and learner subject-selection verification.
- Independent teacher/specialist review and final accessibility review.
- Confirmed 115-day calendar mapping and dates.
- Subject-box integration; the manifest remains `STAGED_NOT_INSERTED`.
- Complete daily sequence Days 1–115 and the full applicable ECE–Form 7 subject library.
- Automated checks on this latest PR head, physical Android acceptance and release approval.

## Release decision

**NOT_FOR_RELEASE.** This audit is a content-staging review, not an official curriculum approval, independent certification, device acceptance or release authorization.
