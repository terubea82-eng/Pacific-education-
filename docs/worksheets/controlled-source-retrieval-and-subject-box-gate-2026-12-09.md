# PacEdu bulk worksheet run — controlled-source retrieval and subject-box gate — 9 December 2026

**Branch:** `pacedu/worksheet-subject-box-rollout-20261209`  
**Branch head checked before this commit:** `f1bac8f4a71d244d6f914dd4f0b5e2ce22e93ad2`  
**Status:** `SOURCE_RETRIEVAL_BLOCKED — SUBJECT_APPLICABILITY_UNVERIFIED — NOT_FOR_RELEASE`

## New official-source evidence

### Revised Years 1–4 literacy and numeracy curriculum

The Ministry's 2022–2023 Annual Report describes the revised Years 1–4 literacy and numeracy curriculum and its development process. It says the work included current-curriculum review, explicit year-level scope-and-sequence documents, revised syllabi and teacher guides, stakeholder consultation, trial in 90 schools, editing and printing final documents, teacher training and rollout. The report also says the Year 5–8 phase was still in trial at the reporting point.

Official source: Ministry of Education, Annual Report 2022–2023, pp.107–108:
https://www.parliament.gov.fj/wp-content/uploads/2025/04/Ministry-of-Education-Annual-Report-2022%E2%80%932023.pdf

**What this establishes:** there are more recent Years 1–4 curriculum materials than the legacy ECE guide and a specific Ministry-controlled retrieval route is needed. It does not expose the exact approved indicator tables, file editions, current approval status or subject applicability. It cannot itself be used to author daily worksheets.

The Ministry's 2020–2021 Annual Report independently describes the Y1–Y8 literacy/numeracy architecture as a curriculum framework, scope-and-sequence overviews, year-level scope and sequence, and teacher guides:
https://www.education.gov.fj/wp-content/uploads/2024/06/Ministry-of-Education-Heritage-and-Arts-Annual-Report-2020%E2%80%932021.pdf

A current DFAT/AusConnect numeracy curriculum specialist opportunity also describes a review of the primary Years 1–4 numeracy curriculum and its syllabi, teacher guides, scope and sequence and assessment expectations. This is a review lead, not a curriculum source:
https://ausconnect.dfat.gov.au/opportunities/independent-numeracy-curriculum-specialist-australia-fiji-education-fiji-program

### Rights and reuse

The Ministry's Years 3–4 Literacy Guide says it was developed in late 2015, piloted in 2015–2016, reviewed/revised for use in Fiji schools, and limits partial reproduction to specified educational/scientific/research purposes with acknowledgement; whole-document reproduction/translation requires written permission. It is not a substitute for the revised controlled syllabus and is not authority for copying its content into commercial PacEdu packs.
https://www.education.gov.fj/wp-content/uploads/2022/06/Literacy_Guide_-for_years_34.pdf

## Subject-box code inspection

`src/js/pacificEducationTeacherDailyOnlyWorkspace.js` currently defines a fixed global subject array containing language subjects and Agriculture alongside other subjects. The list is not itself proof that every subject is authorised for every level or offered by each school. It must not be used as a universal production subject catalogue. Language worksheet generation remains paused, and Agriculture applicability remains subject to controlled-source verification.

`src/js/paceduDailyWorksheetContent.js` explicitly labels its pilot question bank as original content not verified against Ministry achievement indicators. Its existence or presence in a subject box does not make it an approved indicator-derived worksheet library.

## Run outcome

- New official indicator rows extracted in this increment: **0**
- New current non-language learner worksheet packs: **0**
- New downloadable packs inserted into subject boxes: **0**
- New teacher-reviewed, quality-checked or release-approved packs: **0 / 0 / 0**
- Existing draft files remain draft-only; no placeholders were counted as completed work.

## Required next action and resume pointer

Obtain authorised access to the actual revised Years 1–4 syllabi, year-level scope-and-sequence and teacher guides, then extract exact non-language outcomes/achievement indicators with edition and page. In parallel, obtain current controlled non-language syllabi/indicators for other eligible levels rather than assuming the 2007 NCF or prototype subject list is a detailed current syllabus. Keep language worksheets paused.

Do not change subject-box routing to populate every hard-coded subject at every level. First derive each level's eligible subject list from verified Ministry sources and the school's approved offerings. Forms 5–7 additionally require the learner's enrolled subject choices.

No application code was changed. No learner or teacher records were changed. No Firebase writes, merge, production deployment, Pages publishing, voice/navigation changes or APK replacement occurred. PR #406 was rechecked and remains open, draft, unmerged and non-mergeable; it was not modified.
