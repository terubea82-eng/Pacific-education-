# PacEdu All-Subjects Bulk Worksheet Production Standard

**Status:** STAGING PRODUCTION SPECIFICATION — NOT A COMPLETION OR RELEASE CLAIM

## Existing PacEdu source-of-truth documents

Use and reconcile the existing project documents rather than creating a parallel subject catalogue:

- [All-level subject and concept activity blueprint](../../curriculum/fiji-all-level-subject-concept-activity-blueprint.md) — provisional stage-based subject catalogue and subject-specific concept/activity design.
- [15-subject concept distribution draft](../../curriculum/fiji-15-subject-concept-distribution-draft.md) — separate subject-box concept progressions; explicitly a draft, not an official syllabus map.
- [Curriculum coverage inventory](../../curriculum/coverage-inventory.md) — existing audit of implemented/prototype content and official mapping gaps.
- [English curriculum mapping register](../../curriculum/english-curriculum-mapping-register.md) — existing English source and coverage register.
- [Year 1 subject-box daily sequence](../../education/activities/fiji-year-1-subject-box-daily-sequence.md) — cross-subject routing and source-verification rules.

The 15 subject-box document is a product/content architecture, not proof that all 15 subjects apply at every level. The all-level blueprint's stage-based catalogue is provisional and must be reconciled with official subject prescriptions and school offerings. Preserve separate subject boxes where applicable; never merge Basic Science with Social Science, Agriculture with Home Economics, or separate language subjects into English.

## Mandate

Produce the complete daily worksheet programme as one coordinated, subject-by-subject and level-by-level bulk production effort. Do not treat Mathematics as the only subject in scope or require each subject to be finished before the others can enter the production pipeline. Work in validated batches while maintaining one master programme and one common worksheet structure.

## Coverage model

- Levels: ECE, Classes 1–8, Forms 3–7 (14 level labels).
- School-year structure: 9 + 9 + 5 weeks = 23 weeks = 115 teaching days, subject to confirmation against the school's approved calendar.
- Day 1: a distinct baseline/skill assessment for each applicable subject, level and ability pathway.
- Days 2–115: daily teaching and learning worksheets for each applicable subject, level and ability pathway.
- Ability pathways: Copper, Bronze, Silver and Gold. Maintain four distinct learner versions; do not combine them into one worksheet.
- Production order within each batch: Gold first, then Copper, Bronze and Silver. This is a drafting order only, not a learner ranking or fixed placement.

The target for each applicable subject-level pairing is 115 × 4 = **460 worksheet-day versions**, including Day 1. The total programme target must be calculated only after the actual subjects offered at each level have been verified. Do not multiply by an assumed universal subject list.

## Common worksheet structure

Every learner worksheet uses the same metadata and quality framework:

1. Learner name; level/class; subject; term; week; teaching day; date; ability pathway.
2. Curriculum alignment record: country, official syllabus title and edition, strand/domain, exact outcome or achievement indicator, code if published, page/reference, and verification status.
3. Clear learner-facing objective and complete instructions.
4. A short passage, worked example, model, demonstration or resource prompt where appropriate to the subject.
5. Differentiated learner tasks with adequate response space or an accessible response method.
6. Formative check / evidence of learning.
7. Teacher-only answer key, expected responses, rubric or marking guide, kept separate from learner-facing content.
8. Accessible alternatives appropriate to the task: large print, read-aloud, tactile/real objects, pointing, sign/AAC, dictation or other suitable options.
9. Section and total timing labelled `PACEDU_SUGGESTED_TIME` unless an exact official timing source is documented.
10. Teacher administration, safety, adjustment and follow-up notes.
11. Explicit source, review, quality and release statuses.

## Fiji level-structure alignment

The level and subject mapping must reflect the authorized framework: pre-primary/ECE is not interchangeable with Years 1–8 primary; the official 2025 PPE policy describes one pre-primary year for five-year-olds and primary Years 1–8. The 2009 *Na Noda Mataniciva* guidelines describe FALD as informing Classes 1–2 and linking to KLAs from Class 3 onwards. Apply those distinctions while retaining PacEdu's required `ECE` display label. Do not invent a class-level subject list from the six FALD headings.

## Subject-specific alignment

The common structure must not flatten differences between subjects. The task design, evidence and marking criteria must fit the discipline:

- Languages and literacy: listening, speaking, viewing, reading, writing, vocabulary, grammar and communication as applicable to the official syllabus and language policy.
- Mathematics: concepts, representations, fluency, reasoning, problem solving and mathematical communication.
- Science: observation, questioning, investigation, evidence, explanation and safe practical work.
- Social Studies / humanities: people, place, time, community, evidence, citizenship and inquiry as applicable.
- Healthy Living: age-appropriate health knowledge, personal safety, relationships and practical healthy choices.
- Physical Education: movement skills, participation, safety, inclusion and observation-based performance evidence.
- Arts, crafts and music: making, performing, responding, creative process and practical evidence.
- Digital literacy / technology: age-appropriate design, digital skills, safe use and practical demonstration.
- Other official subjects: follow their own approved syllabus and assessment modes; do not force multiple-choice questions where they are unsuitable.

These are design reminders, not official Fiji syllabus indicators. The actual strand, outcome and content must be transcribed from the current authorized source.

## Curriculum source and status controls

- Fiji Ministry / government-controlled curriculum sources take priority.
- Record exact source title, edition/version, page, code and wording when available.
- Never invent an official code, outcome, strand or achievement indicator.
- If an exact official indicator cannot be located, label the focus `PACEDU_SUGGESTED` and the mapping `PENDING_SOURCE_VERIFICATION`; do not call it officially aligned.
- Keep these states separate: `SOURCE_VERIFIED`, `USER_REVIEWED`, `TEACHER_REVIEWED`, `QUALITY_CHECKED`, and `RELEASE_APPROVED`.
- A user's review does not itself prove the official source, and source verification does not itself constitute teacher approval.
- Do not import an unapproved or draft curriculum as if it were adopted.
- Verify subject availability separately for every level and school. A prototype subject list is not proof that a subject is required or offered at every level.
- Agriculture is not to be added to Class 1; its start level remains pending official verification.

## Completion gates

A subject-level-day-ability cell is complete only when:
- the correct level, subject, term, week and day are selected;
- the correct curriculum source or explicit suggested-focus status is attached;
- the learner worksheet is distinct and complete;
- answers / rubric are checked independently;
- age, ability and language are appropriate;
- accessibility and safety have been checked;
- teacher review status is recorded;
- the correct subject-box route is tested without cross-subject or cross-level substitution.

File existence, a reusable template, a generated placeholder, or a passing software test alone does not make a cell complete. Subject-box integration must be verified separately from content generation.

## Master register fields

Track one row per level × applicable subject × day × ability:
`level, subject, subject_applicability_source, term, week, day, ability, worksheet_path_or_generator_key, curriculum_source, strand, outcome_or_indicator, source_status, user_review_status, teacher_review_status, answer_key_check, accessibility_check, safety_check, subject_box_route_check, release_status, notes`.

Use explicit values such as `NOT_STARTED`, `DRAFTED`, `PENDING_SOURCE_VERIFICATION`, `PENDING_TEACHER_REVIEW`, `CHECK_FAILED`, `VERIFIED`, and `NOT_APPLICABLE`. Never silently convert a missing value to verified.

## Safe delivery

- Develop on the existing staging branch / draft PR.
- Do not merge, deploy, alter Firebase learner records, replace the APK, or change protected voice/navigation behaviour as part of worksheet production.
- Run the relevant content, route, accessibility and regression tests on the latest commit.
- Report actual generated coverage separately from planned coverage and runtime-generated variants separately from stored individual files.
- If a check fails or has no result, report that honestly and keep the affected work in draft.

## Additional blocking audit

See [All-Subject Daily Bank Reuse Audit](all-subject-daily-bank-reuse-audit.md). The current generic non-Mathematics daily path reuses its small authored example bank across later days; therefore scheduler availability is not proof of a unique daily worksheet sequence. Replace this reuse with subject- and level-specific day content and test for duplication before activation.

## Current implementation boundary (2026-12-02)

The repository has a Mathematics bulk-draft generator and a daily worksheet content bank containing other subject material. That does not yet prove that every applicable subject at all 14 levels has a complete Day 1–115 × four-ability programme, official source mapping, or verified subject-box routing. The master register must be populated from audited evidence; do not infer completion from the existence of a generic subject bank.
