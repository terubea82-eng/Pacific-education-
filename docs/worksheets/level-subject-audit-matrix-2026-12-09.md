# PacEdu level-by-level subject audit matrix — 9 December 2026

**Branch:** `pacedu/worksheet-subject-box-rollout-20261209`  
**Purpose:** turn the existing provisional Fiji subject catalogue into a controlled audit matrix.  
**Status:** discovery/audit only. No row below is automatically an approved or compulsory subject offering.

## Authority and inclusion rules

- Confirm the exact current syllabus and subject name for each level from an authorised Fiji curriculum source.
- Confirm the subject is actually offered by the school and, for Forms 5–7, that the learner is enrolled in it.
- Do not infer that a subject offered in one class, form or school is offered in another.
- Keep language subjects in the audit register if needed for completeness, but **do not generate language worksheets in this rollout**.
- ECE is organised by the six Foundation Areas of Learning and Development (FALD), not forced into primary/secondary subject boxes.
- A missing source or uncertain status remains `PENDING_SOURCE_VERIFICATION`; suggested content must be labelled `PACEDU_SUGGESTED_INDICATOR — NOT OFFICIAL` and `PENDING_TEACHER_REVIEW`.
- Never substitute content from a neighbouring level or another subject.

## Level matrix

| PacEdu level | Candidate non-language learning areas / subject families to verify | Language production | Verification status |
|---|---|---|---|
| ECE | Physical Development, Health and Well-being; Learning to Know / early mathematics and discovery; Living and Learning Together; Aesthetics, Creativity and the Arts; Spiritual and Moral Development only under the authorised school programme | Paused | Exact sub-strand outcomes and permissions must be checked |
| Class 1 | Mathematics; Science; Social Studies; Healthy Living; Physical Education; Arts/Crafts; Music; Digital Literacy or other subjects only if prescribed/offered | Paused | Verify each subject against current Class 1 syllabus and school programme |
| Class 2 | Mathematics; Science; Social Studies; Healthy Living; Physical Education; Arts/Crafts; Music; Digital Literacy or other subjects only if prescribed/offered | Paused | Verify each subject against current Class 2 syllabus and school programme |
| Class 3 | Mathematics; Science; Social Studies; Healthy Living; Physical Education; Arts/Crafts; Music; Digital Literacy or other subjects only if prescribed/offered | Paused | Verify each subject against current Class 3 syllabus and school programme |
| Class 4 | Mathematics; Science; Social Studies; Healthy Living; Physical Education; Arts/Crafts; Music; Digital Literacy or other subjects only if prescribed/offered | Paused | Verify each subject against current Class 4 syllabus and school programme |
| Class 5 | Mathematics; Science; Social Studies; Healthy Living; Physical Education; Arts/Crafts; Music; Digital Literacy or other subjects only if prescribed/offered | Paused | Verify each subject against current Class 5 syllabus and school programme |
| Class 6 | Mathematics; Science; Social Studies; Healthy Living; Physical Education; Arts/Crafts; Music; Digital Literacy or other subjects only if prescribed/offered | Paused | Verify each subject against current Class 6 syllabus and school programme |
| Class 7 | Mathematics; Science; Social Studies; Healthy Living; Physical Education; Arts/Crafts; Music; Digital Literacy or other subjects only if prescribed/offered | Paused | Verify each subject against current Class 7 syllabus and school programme |
| Class 8 | Mathematics; Science; Social Studies; Healthy Living; Physical Education; Arts/Crafts; Music; Digital Literacy or other subjects only if prescribed/offered | Paused | Verify each subject against current Class 8 syllabus and school programme |
| Form 3 | Mathematics; Basic Science (name to be checked against the current syllabus); Social Science; Physical Education; Agricultural Science; Commercial Studies; Office Technology/ICT; Home Economics; technical/design subjects where offered | Paused | Verify exact syllabus title, subject and school offering |
| Form 4 | Mathematics; Basic Science (name to be checked against the current syllabus); Social Science; Physical Education; Agricultural Science; Commercial Studies; Office Technology/ICT; Home Economics; technical/design subjects where offered | Paused | Verify exact syllabus title, subject and school offering |
| Form 5 | Mathematics; Biology; Chemistry; Physics; Accounting; Economics; Geography/History and other approved senior subjects where offered | Paused | Verify current syllabus, school offering and each learner's approved choices |
| Form 6 | Mathematics; Biology; Chemistry; Physics; Accounting; Economics; Geography/History and other approved senior subjects where offered | Paused | Verify current syllabus, school offering and each learner's approved choices |
| Form 7 | Mathematics; Biology; Chemistry; Physics; Accounting; Economics; Geography/History and other approved senior subjects where offered | Paused | Verify current syllabus, school offering and each learner's approved choices |

**Interpretation:** this is a candidate discovery matrix, not a verified official subject timetable. The exact subjects to activate must be derived from the current syllabus and actual school/learner programme. The register must be expanded with exact source records before any subject is marked curriculum-verified.

## Mandatory fields for each activated level/subject row

`level`, `subject_id`, `official_subject_name`, `school_offering_confirmed`, `learner_enrolment_confirmed` (senior secondary), `source_title`, `issuing_authority`, `edition_or_revision`, `effective_status`, `source_url`, `strand`, `outcome_id`, `exact_outcome_reference_or_permitted_summary`, `printed_page_or_section`, `indicator_status`, `reviewer`, `review_date`, `reuse_permission_status`.

Do not store a fabricated indicator ID or claim an unverified source is current.

## Scheduling defect found during audit

The existing `src/js/pacificEducationAchievementDistributionEngine.js` currently:
- defaults the annual range to days 1–365;
- uses `180` as the fallback `authorizedTeachingDays` when the calendar does not supply a valid value;
- marks generated assignments as `prototype: true` and `productionEligible: false`.

This conflicts with the locked PacEdu target of **115 teaching days**. It must be fixed in a separate, narrowly scoped code change with tests for:
1. exactly 115 authorized teaching-day slots when the approved configuration says 115;
2. no invented dates when a school calendar is missing;
3. no silent 180-day fallback;
4. exclusion of weekends, holidays, revision and examination days according to the approved calendar;
5. stable indicator-to-day assignment and no cross-subject substitution;
6. unverified indicators remaining non-production-eligible.

Do not change the engine in this audit-only commit: first inspect all consumers and tests so the fix does not break progress history, calendars, revision/exam scheduling or offline behavior.

## Next execution sequence

1. Complete the read-only dependency/test audit of the distribution engine and its consumers.
2. Resolve the 115-day default/fallback defect in a separate staging-only change.
3. Populate the exact subject/source register from controlled official documents.
4. Map verified outcomes/indicators to the relevant level and subject.
5. Generate 115-day sequences and four separate learner versions only for verified, school-applicable subjects.
6. Keep teacher guides/marking guides separate and learner release blocked pending educator approval and permissions.

**No production deployment, merge, Firebase writes, learner-data changes or APK replacement are authorised by this document.**
