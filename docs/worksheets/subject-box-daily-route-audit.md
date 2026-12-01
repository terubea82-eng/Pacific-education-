# PacEdu Subject-Box and Daily Worksheet Route Audit

**Audit date:** 2 December 2026  
**Branch:** `pacedu/class3-daily-worksheet-completion-ledger-20261202`  
**Status:** IMPLEMENTATION AUDIT — PARTIAL ROUTE COVERAGE; NOT A RELEASE APPROVAL

## Purpose

Compare the requested 15 PacEdu subject boxes with the actual daily worksheet content banks and the scheduled worksheet API. This is a code-path audit, not a curriculum applicability decision. It does not certify that a subject is required at a Fiji level or that any generated activity is Ministry-aligned.

## 1. Subject-box registry

`src/js/paceduFijiNineSubjectMapping.js` exports 15 requested boxes for ECE, Classes 1–8 and Forms 3–7. The file itself labels the registry non-activating and all subject statuses partial or missing. It exposes `resolve()` and `getCoverage()`; its `activeSelectorChanged:false` flag confirms that this registry does not replace the active navigation selector.

The mapping has important distinctions that must remain:
- Social Science box → Social Studies source bank (internal alias only).
- Health box → separate Healthy Living and Physical Education banks.
- Arts box → separate Arts and Crafts and Music banks.
- Technology box → Digital Literacy bank only; not a complete Technology curriculum.
- Phonics, Agriculture, Home Economics and Computer Studies still have weekly-activity source labels in the registry, but no matching daily worksheet bank in the inspected `packs` object. The registry's daily worksheet source arrays have now been corrected to empty for these boxes, so the learner daily worksheet route must treat them as unavailable rather than promise content.
- Fiji Hindi currently points to the generic Hindi weekly bank and has no daily worksheet source mapping.
- Science naming is conditional; Class 8 and Forms 5–7 are deliberately blocked pending course-specific mapping.

## 2. Actual daily worksheet banks

The current `src/js/paceduDailyWorksheetContent.js` `packs` object contains exactly 11 source-bank keys:

| PacEdu box / strand | Current daily bank key | Route finding |
|---|---|---|
| English | English | Present |
| Mathematics | Mathematics | Present; Class 3 Days 2–14 include separate reviewed-stage drafts; broader content remains draft |
| Phonics | — | No distinct daily bank |
| Science | Science | Present; generic content must not bypass level/course blocks in subject mapping |
| Social Science | Social Studies | Present as internal alias |
| Health | Healthy Living; Physical Education | Both banks exist separately |
| Agriculture | — | No daily bank |
| Arts | Arts and Crafts; Music | Both banks exist separately |
| Technology | Digital Literacy | One strand only; not a complete Technology bank |
| Home Economics | — | No daily bank |
| Computer Studies | — | No daily bank |
| Vosa Vakaviti (iTaukei) | iTaukei Language | Present, but uses teacher-inserted verified text placeholder rather than a complete language corpus |
| Fiji Hindi | Hindi | Present only as generic Hindi placeholder; not verified Fiji Hindi content |
| Urdu | — | No daily bank |
| Rotuman | — | No daily bank |

The scheduled API checks for an exact key in `packs`. If no exact bank exists, it returns `NOT_FOUND` and explicitly says not to substitute another subject. This fail-closed behaviour is correct and must be preserved.

## 3. Scheduled route and coverage limitations

`getCurriculumWorksheet(options)`:
- accepts the 14 configured level labels;
- checks term/week/day bounds for the 9/9/5 planning frame;
- reserves Day 1 for the separate baseline flow;
- computes a scheduled day for Days 2–115;
- calls the content bank for the exact subject key;
- creates a daily lesson with a five-step see/read/hear/try/check structure;
- keeps achievement indicators null and verification status `NOT_YET_MAPPED` unless a matching class-specific candidate is attached for review.

The content API's `subjects` array is `Object.keys(packs)`, i.e. the 11 bank keys above — not the 15 subject-box IDs. A supported level in the API does not prove subject applicability, level-specific syllabus alignment, or a complete 115-day unique lesson sequence.

The mapping contract test has now been expanded to cross-check all 15 box IDs × 14 levels against the exact daily-bank keys, and to reject registry entries that point to absent banks. The current tests still do **not** prove:
- all 15 subject boxes have daily worksheet content;
- every box has a correct baseline assessment for every level;
- each of the 11 banks has 115 unique, level-appropriate, subject-specific daily lessons;
- every four-pathway version is independently complete and teacher-reviewed;
- the student-facing subject-box click route correctly selects all box IDs and resolves internal aliases;
- every unsupported level/course is blocked in every learner, teacher, parent and download route.

## 4. Required implementation work — do not mark complete yet

1. Complete runtime/UI integration tests for learner and teacher subject-box selection across all 15 box IDs × 14 levels. The registry-to-bank contract test now exists; end-to-end UI route verification remains outstanding.
2. Add explicit alias resolution at the boundary between the visible subject box and its source bank. Keep the visible box label unchanged in learner screens and exports.
3. Add a level/course eligibility gate before any generic Science or other bank is rendered. Forms 5–7 Science must require the selected approved course; Class 8 Science remains blocked until mapped.
4. Keep Fiji Hindi separate from generic Hindi; Urdu and Rotuman must remain unavailable until their own language-specific content and review exist.
5. Build distinct content for Phonics, Agriculture, Home Economics and Computer Studies only after level applicability and source checks. Do not infer Class 1 Agriculture.
6. Verify Day 1 baseline coverage and scheduled daily content independently for each applicable box/level. The daily worksheet API deliberately returns `NOT_FOUND` for Day 1.
7. Add route-level UI tests for learner and teacher subject-box selection, printable/download output, and no-cross-subject substitution.
8. Count production only from the intersection of verified applicable subject-level pairs, working route, unique content, all four pathways, answer/marking guide and review gates.

## 5. Safe boundary

The non-activating subject registry and its tests were corrected so four boxes without an actual daily bank no longer advertise a daily worksheet source. No active subject-box navigation, selector, APK, Firebase data, learner records, protected voice/navigation, or production deployment was changed. No PR merge is authorised. The mapping remains provisional; all curriculum and teacher-review statuses remain pending.

## Evidence inspected

- `src/js/paceduFijiNineSubjectMapping.js`
- `src/js/paceduDailyWorksheetContent.js`
- `src/js/pacificEducationRoleActivityPacks.js`
- `src/js/pacificEducationEnglishWorksheetLibrary.js`
- `src/js/paceduFijiCurriculumWeeklyActivities.js`
- `tests/pacedu-fiji-nine-subject-mapping.test.cjs`
- `tests/pacedu-daily-worksheet-content.test.cjs`

