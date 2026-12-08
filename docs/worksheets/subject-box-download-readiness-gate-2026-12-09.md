# PacEdu subject-box delivery gate — current evidence and download readiness — 9 December 2026

**Branch:** `pacedu/worksheet-subject-box-rollout-20261209`  
**Scope:** ECE, Classes 1–8, Forms 3–7; non-language worksheet production only.  
**Status:** `BLOCKED_FROM_BULK_GENERATION_AND_LIVE_INSERTION`

## What the current official evidence supports

1. The 2007 Fiji Islands National Curriculum Framework provides a broad progression of Key Learning Areas and subjects from Class 1 to Form 7. It is a framework-level source, not a complete current 115-day indicator bank.
   - https://neqmap.bangkok.unesco.org/wp-content/uploads/2019/08/The-Fiji-Islands-National-Curriculum-Framework.pdf
2. The Ministry's 2022–2023 Annual Report describes revised Literacy and Numeracy curriculum work, scope-and-sequence and teacher guides for Years 1–4, and says syllabus/curriculum documents are available through FEMIS and Moodle. The report does not reproduce the full controlled indicator tables.
   - https://www.parliament.gov.fj/wp-content/uploads/2025/04/Ministry-of-Education-Annual-Report-2022%E2%80%932023.pdf
3. The Ministry's Y6/Y8 Teachers Guide, Term 3, 2015 includes some outcome/achievement-indicator/scope content. It is limited to that guide and term; it cannot substantiate a complete current annual programme for every subject and level.
   - https://www.education.gov.fj/wp-content/uploads/2022/07/Y6_Y8_Guideline_2-Teachers_Guide.pdf
4. Education Act 2026 Sections 23 and 29 place curriculum frameworks, syllabi and learning standards under the National Curriculum and Assessment Authority's approval/review functions. The Act is an authority instrument, not an outcome bank.
   - https://www.parliament.gov.fj/wp-content/uploads/2026/06/Act-5-Education-Act-2026.pdf

## Delivery decision

Do not create empty or speculative subject-box files and do not claim downloadable worksheet coverage from a candidate subject list. Each downloadable pack must have an exact level, verified subject applicability, controlled source edition/status, outcome/indicator traceability, reuse/permission status, and its own review state.

For a subject-level box to receive a daily package, all of the following must be true:
- current official indicator and exact source reference verified;
- school actually offers the subject (and Forms 5–7 learner enrolment/choice confirmed);
- day belongs to the approved 115-teaching-day schedule, or remains explicitly `PENDING_SCHOOL_CALENDAR`;
- four separate school-age learner files exist (ECE uses inclusive FALD activity/observation resources instead);
- separate teacher-only answer/marking guide and accessibility/safety checks exist;
- teacher review, quality check, reuse permission and release approval are independently recorded;
- downloadable files and manifest are staged and tested against the correct subject box;
- live insertion is authorised only after the release gates pass.

## Current output accounting

| Deliverable | Verified count in this increment |
|---|---:|
| Additional current full-year controlled indicator registers obtained | 0 |
| New complete downloadable worksheet packs | 0 |
| New subject-box live insertions | 0 |
| New teacher-reviewed / quality-checked / release-approved packs | 0 / 0 / 0 |

Existing ECE gross-motor and fine-motor Day 001 ZIPs remain draft-only and `NOT_FOR_RELEASE`; their exact source/permission and educator review gates remain open. Existing Class 3 Mathematics drafts in PR #406 remain separate, suggested drafts with source and teacher-review gaps. They are not promoted or inserted by this checkpoint.

## Exact next actions

1. Obtain authorised access to the controlled revised Years 1–4 Literacy and Numeracy syllabus/scope-and-sequence/teacher-guide files referenced by the Ministry (FEMIS/Moodle or direct Ministry/Authority provision).
2. Obtain the Authority's current approved syllabus/standards register and transition list.
3. Continue the level-by-level source audit for Classes 3–8 and Forms 3–7; record source, version, level, subject, strand, exact outcome/indicator and applicability. Do not let a blocked subject halt the next eligible level.
4. Reconcile actual school subject offerings and senior-secondary learner choices before creating each subject box sequence.
5. Generate 115 teaching-day packages only from verified indicators, in review-gated batches; keep language worksheets paused.
6. Only after approvals, test and insert each download into its corresponding PacEdu subject box.

## Repository safety

PR #406 was rechecked during this run and remains open, draft, unmerged and `mergeable=false` (head `fe3b84ba72ac030b21aae71936750c54077c3f38`; 2,340 changed files; 3,552 commits). No changes were made to that PR.

No merge, production deployment, Pages publishing, Firebase write, learner-data change, protected voice/navigation change, APK build/replacement or live subject-box insertion was performed.
