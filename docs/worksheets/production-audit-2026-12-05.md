# PacEdu worksheet production audit — 5 December 2026

## Scope

Read-only review of the current `main` branch, followed by this audit note on the isolated branch `pacedu/worksheet-production-audit-20261205`. This is a production-readiness audit, not a curriculum approval.

## Class 3 Mathematics — result: BLOCKED from 115-day release

Files reviewed:

- `src/js/paceduDailyWorksheetContent.js`
- `src/js/paceduSeparateDailyResourceDownloads.js`
- `src/js/paceduDownloadableClassPacks.js`
- `docs/worksheets/class3-mathematics-ability-pack.md`
- `docs/worksheets/fiji-curriculum-subject-register.md`

### Verified findings

1. The Mathematics content bank currently contains **three seed lessons**: “Sharing books equally”, “Market money”, and “Rainfall data”.
2. The generic worksheet builder selects a seed with a modulo cycle: `(day - 2) % pack.length`. With three Mathematics seeds, scheduled days reuse those same three lesson records repeatedly. This is not 114 distinct daily lessons.
3. The four ability labels (Copper/support, Bronze/developing, Silver/expected, Gold/extension) do not currently create four independently authored Mathematics question sets in this builder. The question set is shared; task wording and scaffolding instructions vary by ability.
4. The existing `docs/worksheets/class3-mathematics-ability-pack.md` is a short pilot sample, not a 115-day pack and not four separate downloadable learner papers.
5. The source file itself labels its pilot content as original PacEdu material, not a verified import of Ministry achievement indicators. The generated worksheet status remains `DRAFT_REQUIRES_OFFICIAL_OUTCOME_MAPPING`.
6. The weekly download component can produce separate files, but file-generation capability does not establish that the underlying 115 days of distinct, verified lesson content exist.

## Release blockers to clear

- Build a 115-day Class 3 Mathematics scope-and-sequence: Day 1 baseline assessment, then 114 distinct teaching-day lessons distributed across T1=45, T2=45, T3=25.
- Map each lesson to a current Fiji Ministry syllabus strand/outcome/achievement indicator with document title, edition/revision, page or section. Never invent official codes. Clearly label any PacEdu-proposed indicator as non-official.
- Author genuinely differentiated Copper, Bronze, Silver and Gold learner papers for each day; do not merely change the group label or prepend a different instruction to identical questions.
- Include full learner instructions, accessible response spaces, answer key and teacher marking guidance. Keep answer keys teacher-only.
- Record suggested timing as `PACEDU_SUGGESTED_TIME` unless an authoritative Fiji source specifies it.
- Run automated completeness checks for all 115 days, four groups, answer-key coverage, source mapping, language and accessibility requirements before packaging.
- Keep every unapproved item marked `PENDING_TEACHER_REVIEW`; do not present it as officially aligned or approved for release.

## Safe next production order

1. Complete Class 3 Mathematics source map and unique daily content.
2. Complete Class 3 Elementary Science, Healthy Living and Social Studies in the same gated workflow.
3. Continue the remaining applicable classes and subjects only after confirming each subject applies at that level.

## Safety and deployment boundary

This audit does not change application runtime files, subject-box links, Firebase, workflows, APKs or production deployment. It does not merge anything. PR #341 is outside scope and must remain untouched. No worksheet download is labelled complete by this audit.

## Audit conclusion

**No complete Class 3 Mathematics 115-day download can honestly be issued from the current content bank.** The current generator can repeat a small seed set across many dates. The next implementation must create and validate real daily content before adding a “complete” download to the PacEdu Mathematics subject box.
