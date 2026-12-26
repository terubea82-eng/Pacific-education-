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


## Additional Fiji curriculum governance check (16 December 2026)

### Education Act 2026 — enacted, commencement to be confirmed

Fiji Education Act 2026 (Act No. 5 of 2026) received presidential assent on 2 June 2026. Section 1(2) says it commences on a date or dates appointed by the Minister by notice in the Gazette. The Act's section 175(6) provides that curriculum, assessment and educational standards/frameworks already approved for and used in schools immediately before commencement continue until new standards/frameworks are developed for use by the National Curriculum and Assessment Authority. Sections 23 and 29 describe the Authority's approval and curriculum functions. Therefore, do not assume the Act's assent alone immediately replaced existing approved syllabi; verify the commencement Gazette notice and any subsequent Authority-approved replacement standards.

Official Act: https://www.parliament.gov.fj/wp-content/uploads/2026/06/Act-5-Education-Act-2026.pdf
Parliament Act register: https://www.parliament.gov.fj/acts/

### Revised Secondary Mathematics Curriculum evidence

A September 2026 Fiji Program Support Platform / DFAT AusConnect assignment notice states that the Ministry had developed and rolled out the Revised Secondary Mathematics Curriculum (RSMC) for Year 9, and was seeking support to develop the Year 10 Mathematics instructional package against the RSMC. This is strong evidence that the revised Year 9 programme exists, but it does not supply the actual approved Year 9 syllabus/outcomes and does not establish that Year 10 or Year 11–13/Form 7 has been replaced by the same RSMC. Obtain the current Ministry-approved syllabus and implementation circular for each year/level before worksheet alignment.

Reference: https://ausconnect.dfat.gov.au/opportunities/revised-secondary-maths-curriculum-rsmc-instructional-adviser-australia-fiji-education-fiji-program

### Form 7 Mathematics pathway caution

The Ministry's 2022–2023 Annual Report documents distinct Life Mathematics and Pure Mathematics programmes for Years 11–13. The EQAP SPFSC Mathematics with Calculus syllabus is a separate examination pathway reference and must not be used as a substitute for the Fiji Ministry's current Year 13 syllabus or learner subject choice. Obtain the current Year 13/Form 7 Life/Pure Mathematics syllabus and the learner's confirmed subject selection; if Pure Mathematics, confirm the official current syllabus before using the EQAP calculus outcomes as anything more than cross-reference.

Reference: https://www.parliament.gov.fj/wp-content/uploads/2025/04/Ministry-of-Education-Annual-Report-2022%E2%80%932023.pdf

**Status remains unchanged:** `SOURCE_VERIFIED: NO`, `NOT_FOR_RELEASE`, and `PENDING_TEACHER_REVIEW` until the primary current syllabus/indicator source and pathway are verified. No official curriculum approval is inferred from this research note.


## 2026 curriculum-framework status check — 16 December 2026

The Minister for Education's statement to Parliament on 25 May 2026 says the Ministry had officially launched the comprehensive review of the 2013 Fiji National Curriculum Framework. It records that the inception workshop was held on 13 May 2026 and that the reviewed framework and findings were still to be submitted for Cabinet endorsement after consultations and analysis. This confirms an active national framework review; it does not identify a replacement Form 7 Mathematics syllabus or publish approved Form 7 indicators.

Official primary source (Daily Hansard, 25 May 2026, Ministerial Statement, pp. 705–706): https://www.parliament.gov.fj/wp-content/uploads/2026/06/Daily-Hansard-Monday-25th-May-2026.pdf

The Education Act 2026 states that commencement is by Ministerial Gazette notice (section 1(2)); section 175(6) continues existing approved curriculum and assessment standards until replacement standards are developed for use by the National Curriculum and Assessment Authority. The Parliament Gazette index consulted for this audit did not visibly identify an Education Act commencement notice. This is a search/index limitation, not proof that no notice exists. Obtain confirmation from the Ministry or the official Gazette before making any legal or curriculum-transition assumption.

Official Gazette index: https://www.parliament.gov.fj/gazette/

### Curriculum decision

- Do not infer that the revised National Curriculum Framework is already approved or in force.
- Do not infer that the RSMC Year 9 rollout supplies Form 7 outcomes.
- Do not substitute the EQAP SPFSC Mathematics with Calculus syllabus for a current Ministry-approved Form 7 programme without confirming the learner pathway and Ministry prescription.
- Keep the Form 7 indicator register and all worksheet files at `SOURCE_VERIFIED: NO`, `PACEDU_SUGGESTED — NOT OFFICIAL`, `PENDING_TEACHER_REVIEW`, and `NOT_FOR_RELEASE`.

No official curriculum approval is inferred from this research. No runtime, Firebase, learner data, APK, Pages deployment or production configuration was changed.
