# 2026-12-04 Ministry source cross-check and worksheet run decision

Status: **SOURCE REVIEW RECORDED — PRODUCTION COMPILER STILL BLOCKED — NOT FOR STUDENT RELEASE**

## Official Ministry evidence checked

1. **Na Noda Mataniciva (Kindergarten Curriculum Guidelines)** — Ministry-hosted PDF: https://www.education.gov.fj/wp-content/uploads/2022/06/Na-Noda-Mataniciva.pdf . The document is organised around six Foundation Areas of Learning and Development: Physical Development, Health and Well-being; Learning to Know; Language, Literacy and Communication; Living and Learning Together; Aesthetics, Creativity and the Arts; Spiritual and Moral Development. Use ECE play-based experiences, observations and developmental evidence, not four ranked worksheet bands.

2. **ECE Policy** — Ministry-hosted PDF: https://www.education.gov.fj/wp-content/uploads/2022/06/ECE_Policy_.pdf . The policy covers ECE services for ages 3–8 and states that programmes are to be based on Na Noda Mataniciva and its six Foundation Areas. This is a policy/framework source, not a class-by-class subject schedule.

3. **Policy in National Curriculum, Assessment and Reporting** — Ministry-hosted PDF: https://www.education.gov.fj/wp-content/uploads/2022/11/POLICY-IN-NATIONAL-CURRICULUM-ASSESSMENT-AND-REPORTING.pdf . Sections 2.8 and 7.8 state assessment from Preschool to Class 2 and from Class 3 through Form 4 is for supporting learning/development, not selection/ranking. Section 6.8 recommends descriptive, informal evidence for Preschool–Class 2, including observation, anecdotal evidence and journals. This policy must be reflected in PacEdu: no formal ECE test; no ranked learner placement; any Gold/Copper/Bronze/Silver versions are differentiated learning materials only, not Ministry grades or learner ranks.

4. **Policy on Free Educational Resources** — Ministry-hosted PDF: https://www.education.gov.fj/wp-content/uploads/2022/11/Policy_on_Free_Educational_Resources_FINAL.pdf . Its appendices contain historical textbook/resource tables, including lower-secondary and senior-secondary subjects. These are discovery leads, not proof of the current 2026/27 syllabus, compulsory status, school offering, or a student's Form 5–7 subject selection.

5. **Ministry Annual Report 2019–2020** — Ministry-hosted PDF: https://www.education.gov.fj/wp-content/uploads/2024/06/Ministry-of-Education-Heritage-and-Arts-Annual-Report-2019%E2%80%932020.pdf . It describes Curriculum Advisory Services functions including curriculum design/review and primary/secondary scope and sequencing. It is not itself a current syllabus or outcome register.

## Decisions for the PacEdu engine

- ECE scope: six Foundation Areas; play-based activities and observation records; no formal test or ranked bands.
- Preschool–Class 2: formative/descriptive diagnostic evidence only; no learner ranking or ability selection.
- Class 3–Form 4: assessment used to support learning and development; avoid ranking/selection.
- Forms 5–7: build subject-specific packs only for current approved subjects and the learner's confirmed subject enrolment; do not assume every learner takes every senior subject.
- Historical textbook lists and broad policy/framework documents cannot populate exact current syllabus outcome IDs or exact school subject allocations.
- The current source search did not surface a complete, current Ministry class-by-class syllabus/achievement-indicator register or a school-specific approved timetable/FEMIS allocation.
- No official outcome codes or wording have been invented. No candidate subject has been silently converted to a confirmed school offering.

## Run result and release gate

The previously recorded Batch A workflow run (GitHub Actions run 47244856415) passed syntax/regression checks but returned BLOCKED_NO_COMPLETE_PACKS because the curriculum-outcomes input directory contained zero fully authored/verified mapping JSON files. The engine compiles complete inputs; it does not independently discover every current syllabus, decide school subject offerings, or author and specialist-review all 115 days.

No fresh dispatch was available through the connected GitHub actions operations in this session. No claim is made that a new 115-day run executed. Current state remains HOLD / NOT_FOR_RELEASE. Do not count worksheets as completed until actual student worksheets, separate teacher guides/keys, source mappings, differentiation and review records are produced and validated.

## Next production-ready work

Populate only after the current Ministry syllabus/prescription and the school's approved offering evidence are available. Where a Ministry document is publicly hosted but its current status/adoption cannot be established, record it as a source lead and request confirmation from Curriculum Advisory Services or the school curriculum authority; do not infer currency.

User review and official source verification must remain separate fields.