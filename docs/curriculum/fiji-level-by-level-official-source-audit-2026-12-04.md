# PacEdu Fiji Curriculum Source Audit — Level-by-Level Register

**Audit date:** 2026-12-04  
**Working branch:** `pacedu/curriculum-source-audit-20261204`  
**Status:** Initial official-source inventory committed for review. **NOT a current syllabus/achievement-indicator map and NOT production-ready.**  
**Scope:** ECE, Classes 1–8, Forms 3–7 (cross-reference Fiji Ministry Year 1–13 terminology).

## 1. Non-negotiable interpretation rules

1. A Ministry-hosted textbook list proves that a resource was listed for a level in that publication. It does **not**, by itself, prove that the resource or subject is still current in 2026, compulsory at every school, or that a particular indicator is covered.
2. A Ministry annual report proves the work/resource status it explicitly reports for that reporting period. It is not a substitute for the applicable current syllabus.
3. Frameworks, policies, textbook lists, teacher guides, assessment reports and syllabi are different source types. Do not treat them as interchangeable.
4. Never invent official indicator IDs, outcome wording, term placement or a school offering. Preserve exact wording and page/section only after obtaining the applicable authorized syllabus/guide.
5. The school’s actual approved subject offering and approved timetable remain a separate required input. No school-specific offering list was found in the repository materials inspected for this audit.
6. Fiji's 2025 Pre-Primary Education Policy states that the 2013 National Curriculum Framework is the framework context, while the Ministry's 7 October 2025 Cabinet decisions endorsed a review of the 2013 framework. Until the Ministry publishes/identifies the resulting current framework and effective date, record the NCF version status as **review outcome not verified**.
7. Subject status labels used here:
   - `OFFICIAL_RESOURCE_LISTED_HISTORICALLY`: official Ministry publication lists a resource for that level/year.
   - `OFFICIAL_POLICY_OR_FRAMEWORK_CONTEXT`: official policy/framework supports scope or design, not a subject indicator.
   - `OFFICIAL_REPORTED_CURRICULUM_WORK`: Ministry annual report describes curriculum development/review/implementation for that level.
   - `CURRENT_SYLLABUS_NOT_VERIFIED`: current applicable syllabus and exact indicators still required.
   - `SCHOOL_OFFERING_NOT_VERIFIED`: school-specific approval/timetable not yet supplied or verified.
   - `SUPPLEMENTARY_ONLY_OR_UNVERIFIED`: do not generate as a national official subject without further evidence.

## 2. Source register

| ID | Official source | What this audit uses it for | Limitation |
|---|---|---|---|
| FJ-PPE-2025 | Ministry of Education, *Pre-Primary Education Policy* (April 2025), https://www.education.gov.fj/wp-content/uploads/2025/04/PPE_Policy_WEB.pdf | Defines kindergarten/PPE, identifies *Na Noda Mataniciva* as national guidance for ages 3–6, says NCF sets curriculum structure from early childhood to Year 13, and primary covers Years 1–8. | Policy context, not subject-by-subject outcomes or a replacement for the detailed syllabus. |
| FJ-NNM-2009 | Ministry-hosted *Na Noda Mataniciva: Kindergarten Curriculum Guidelines for the Fiji Islands* (2009), https://www.education.gov.fj/wp-content/uploads/2022/06/Na-Noda-Mataniciva.pdf | ECE developmental outcomes and Foundation Areas of Learning and Development (FALD); continuity into Classes 1–2. | Verify whether a newer/revised ECE curriculum has superseded or supplemented it; not a subject syllabus for Classes 3–Form 7. |
| FJ-FER-2016 | Ministry of Education, *Policy on Free Educational Resources*, approved 1 Dec 2015, Appendix A: 2016 primary textbook list and Appendix B: 2016 secondary prescribed textbook list, https://www.education.gov.fj/wp-content/uploads/2022/11/Policy_on_Free_Educational_Resources_FINAL.pdf | Ministry-issued historical level/resource associations Years 1–8 and Years 9–11+; resource names and listed year levels. | Appendix is explicitly a 2016 list. It does not certify 2026 current status, compulsory school offering, exact outcomes, or all subject coverage. |
| FJ-AR1819 | Ministry of Education, *Annual Report 2018–2019*, https://www.education.gov.fj/wp-content/uploads/2024/06/Ministry-of-Education-Heritage-and-Arts-Annual-Report-2018%E2%80%932019.pdf | Reports curriculum resource review/development for TEST subjects, including Home Economics, Basic Technology, Basic Graphics Technology, Agricultural Science, Computer Studies, Office Technology and Primary Enterprise Education; reports selected Years 9–13 assessment/resource work. | Historical progress report; some resources explicitly described as in progress or vetting. Not proof of present syllabus status. |
| FJ-AR1617 | Ministry of Education, *Annual Report 2016–2017*, https://www.education.gov.fj/wp-content/uploads/2022/06/MEHA-Annual-Report-2016-2017.pdf | Reports new syllabus development in Year 13 Accounting, Biology, Chemistry, Economics, English, Geography, Hindi, History, Mathematics, Physics; Year 11 Physical Education; Year 12 Urdu. | Historical development record; must not be used as proof of the current syllabus/version. |
| FJ-ASSESS | Ministry, *Policy in National Curriculum, Assessment and Reporting*, https://www.education.gov.fj/wp-content/uploads/2022/11/POLICY-IN-NATIONAL-CURRICULUM-ASSESSMENT-AND-REPORTING.pdf | Assessment policy context; mentions LANA diagnostic tests at Classes 4, 6 and 8. | Does not provide the detailed subject outcomes or current assessment blueprint. |

## 3. Level-by-level audit register

The year/class crosswalk below follows the Ministry's published structure: primary Years 1–8; secondary Years 9–13. PacEdu labels are retained as requested (ECE, Classes 1–8, Forms 3–7); Forms 3–7 are provisionally cross-referenced to Years 9–13 respectively and must be reconciled with the actual school timetable.

| PacEdu level | Ministry cross-reference | Official resource evidence located | Mapping result and production gate |
|---|---|---|---|
| ECE | Kindergarten/PPE, ages 3–6 | FJ-PPE-2025 and FJ-NNM-2009. *Na Noda Mataniciva* identifies FALD including physical development, health and wellbeing; learning to know; language, literacy and communication; living and learning together; aesthetics, creativity and the arts; spiritual and moral development. | `OFFICIAL_POLICY_OR_FRAMEWORK_CONTEXT`. Map FALD outcomes only after verifying current applicability and exact outcome/page. Do not create primary-style subject boxes as if they were the national ECE curriculum. `CURRENT_SYLLABUS_NOT_VERIFIED`; `SCHOOL_OFFERING_NOT_VERIFIED`. |
| Class 1 | Year 1 | FJ-FER-2016 lists English, Mathematics, Healthy Living, Elementary Science, Social Studies, Vosa Vakaviti, Hindi, Urdu, Rotuman, Performing Arts/Music and Visual Arts resources. | `OFFICIAL_RESOURCE_LISTED_HISTORICALLY`; historical resource list only. Verify current syllabus, whether language/arts offerings apply to this school, and exact outcomes. `CURRENT_SYLLABUS_NOT_VERIFIED`; `SCHOOL_OFFERING_NOT_VERIFIED`. |
| Class 2 | Year 2 | FJ-FER-2016 lists English, Mathematics, Healthy Living, Elementary Science, Vosa Vakaviti, Hindi, Urdu, Rotuman, Performing Arts/Music and Visual Arts resources. The list's Social Studies entry is blank/dash in the extracted table; do not infer a Year 2 textbook from that row. | `OFFICIAL_RESOURCE_LISTED_HISTORICALLY` for named resources; Social Studies textbook evidence is absent from this appendix row. Current subject/outcome and school offering need verification. |
| Class 3 | Year 3 | FJ-FER-2016 lists English, Mathematics, Healthy Living, Elementary Science, Social Studies, Vosa Vakaviti, Hindi, Urdu, Rotuman, Performing Arts and Visual Arts resources. | `OFFICIAL_RESOURCE_LISTED_HISTORICALLY`. Exact current outcomes/indicators and subject offering remain unverified. |
| Class 4 | Year 4 | FJ-FER-2016 lists English, Mathematics, Healthy Living, Elementary Science, Social Studies, Vosa Vakaviti, Hindi, Urdu, Rotuman, Performing Arts and Visual Arts resources. FJ-ASSESS identifies Class 4 LANA diagnostic testing. | Historical resource association plus assessment-policy context. LANA is not a subject syllabus. Exact current outcomes and school offering remain unverified. |
| Class 5 | Year 5 | FJ-FER-2016 lists English, Mathematics, Healthy Living, Elementary Science, Social Studies, Vosa Vakaviti, Hindi, Urdu, Rotuman, Performing Arts and Visual Arts resources. | `OFFICIAL_RESOURCE_LISTED_HISTORICALLY`; current outcomes and school offering remain unverified. |
| Class 6 | Year 6 | FJ-FER-2016 lists English, Mathematics, Healthy Living, Elementary Science, Social Studies, Vosa Vakaviti, Hindi, Urdu, Rotuman, Performing Arts and Visual Arts resources. FJ-ASSESS identifies Class 6 LANA diagnostic testing. | Historical resource association plus assessment-policy context. Exact current outcomes and school offering remain unverified. |
| Class 7 | Year 7 | FJ-FER-2016 lists English, Mathematics, Healthy Living, Basic Science, Social Science, Vosa Vakaviti, Hindi, Rotuman, Urdu, Performing Arts and Visual Arts resources. | Note the Ministry list's label change from Elementary Science/Social Studies to Basic Science/Social Science in Years 7–8. Preserve source names; do not normalize them into a single subject without current syllabus evidence. |
| Class 8 | Year 8 | FJ-FER-2016 lists English, Mathematics, Healthy Living, Basic Science, Social Science, Vosa Vakaviti, Hindi, Rotuman, Urdu, Performing Arts and Visual Arts resources. FJ-ASSESS identifies Class 8 LANA diagnostic testing. | Historical resource association plus assessment-policy context. Exact current outcomes and school offering remain unverified. |
| Form 3 | Year 9 | FJ-FER-2016 lists English, Mathematics, Basic Science, Social Science, Commercial Studies, Vosa Vakaviti, Hindi, Music, Physical Education, Art and Craft, Urdu and Rotuman. FJ-AR1819 reports Year 9 syllabus/resource work for Home Economics, Basic Technology, Basic Graphics Technology and Agricultural Science; it reports Year 9 Agricultural Science syllabus/textbook review and teacher guide implementation. | `OFFICIAL_RESOURCE_LISTED_HISTORICALLY` and `OFFICIAL_REPORTED_CURRICULUM_WORK`. Agricultural Science has Year 9 evidence; do not place it in Class 1–8 on this evidence. Confirm current syllabus and whether the school offers each subject. |
| Form 4 | Year 10 | FJ-FER-2016 lists English, Mathematics, Basic Science, Social Science, Commercial Studies, Vosa Vakaviti, Hindi, Rotuman, Urdu, Music and Physical Education resources. | Historical resource association only. Confirm current syllabus, subject naming, options and school offering. |
| Form 5 | Year 11 | FJ-FER-2016 lists English, Mathematics, Biology, Chemistry, Physics, Accounting, and Physical Education resources. FJ-AR1819 reports Year 11 curriculum/resource review/development for Home Economics, Basic Technology, Basic Graphics Technology, Agricultural Science, Computer Studies and Office Technology. | Historical resource and reported curriculum-work evidence. Do not assume every school offers all listed options. Current syllabus/indicators and school approval remain unverified. |
| Form 6 | Year 12 | FJ-AR1617 reports Year 12 Urdu syllabus development; FJ-AR1819 refers to Year 12–13 assessment guidelines and selected Year 12/13 curriculum/assessment work. FJ-FER-2016 includes secondary textbook listings for Year 12 where present in Appendix B. | Partial historical evidence only. Exact current subject-by-subject Year 12 register must be extracted from the relevant current Ministry syllabus/subject prescriptions; do not infer from Form 5 or Form 7. |
| Form 7 | Year 13 | FJ-AR1617 reports Year 13 syllabus development for Accounting, Biology, Chemistry, Economics, English, Geography, Hindi, History, Mathematics and Physics. FJ-AR1819 reports Year 13 assessment guideline work and new Year 13 vernacular syllabi/resources for Urdu and Rotuman. | `OFFICIAL_REPORTED_CURRICULUM_WORK`, not current syllabus verification. Obtain current Year 13 syllabi, assessment prescriptions and exact indicators separately for every offered subject. |

## 4. Subject decisions carried into the audit

- **Agricultural Science:** official historical Year 9 evidence exists in the Ministry's 2018–2019 annual report. Keep it out of Classes 1–8 unless a separate current Ministry source explicitly supports earlier levels.
- **Basic Technology / Basic Graphics Technology / Home Economics / Computer Studies / Office Technology:** Ministry annual-report evidence describes secondary curriculum review/resource work at specified levels. Treat as level-specific secondary options, not universal subjects.
- **Primary Enterprise Education:** annual report lists Years 5–6 syllabus review and Years 7–8 teaching resources. This is a historical resource signal, not proof of current compulsory status.
- **Standard Hindi:** keep distinct from Fiji Hindi and Urdu. The 2016 textbook list includes Hindi materials at primary and secondary levels; exact current syllabus and school language pathway still require verification.
- **Vosa Vakaviti, Rotuman and Urdu:** Ministry resource lists show level-specific resources. Verify current language syllabus, school offering and exact learning outcomes before generating.
- **Tamil:** prior research located 2024 school-based teaching programmes, not evidence of a national all-school syllabus; keep supplementary/school-specific pending current official syllabus evidence.
- **Punjabi and Sanskrit:** no verified national subject syllabus/resource pathway is established by the sources in this register; do not create official indicators.
- **Music/Performing Arts, Visual Arts, Art and Craft, Physical Education:** resource listings support historical resource associations at specified levels; exact current subject name, syllabus and school offering must be checked.
- Do not infer the existence or applicability of any subject merely because it appears in the PacEdu app's existing subject boxes.

## 5. Required source mapping record for every production activity

No activity can become production-eligible until all required fields below are populated from an applicable authorized source and reviewed:

| Field | Required value |
|---|---|
| Mapping ID | Stable unique ID |
| Level and Ministry year/form | Exact class/year/form cross-reference |
| Subject | Exact current Ministry subject name |
| School offering evidence | Approved subject list/timetable reference and approval date |
| Source ID | One of the registered source IDs or a new source record |
| Source authority/title/version | Exact title, issuing body, edition/version and publication/effective date |
| Source status | Current / superseded / under review / not verified |
| Exact outcome/indicator | Verbatim official wording and exact ID, if published |
| Page/section | Exact page, unit, strand or section |
| PacEdu interpretation | Clearly separated from official wording |
| Activity and assessment IDs | Original PacEdu content identifiers |
| Evidence | What the learner does that demonstrates the outcome |
| Reviewer | Authorized subject reviewer and review date |
| Release state | Pending / reviewed / approved / production-eligible |

If the source does not publish an indicator ID, record that fact; do not fabricate one. A PacEdu-suggested outcome must be labelled `PACEDU_SUGGESTED_NOT_OFFICIAL` and cannot satisfy an official-indicator gate.

## 6. Production hold

**Do not run the 115-day production worksheet generation yet.** The current evidence supports a verified historical resource catalogue and a framework/policy context, but not the complete current subject-by-level achievement-indicator map or the school's approved offering. Continue source collection and mapping only. Keep all generated materials in draft/review state; no production release, learner assignment, merge to production, or claim of Ministry alignment is authorized by this audit.

## 7. Official source links

- [FJ-PPE-2025 — Pre-Primary Education Policy](https://www.education.gov.fj/wp-content/uploads/2025/04/PPE_Policy_WEB.pdf)
- [FJ-NNM-2009 — Na Noda Mataniciva](https://www.education.gov.fj/wp-content/uploads/2022/06/Na-Noda-Mataniciva.pdf)
- [FJ-FER-2016 — Policy on Free Educational Resources and textbook appendices](https://www.education.gov.fj/wp-content/uploads/2022/11/Policy_on_Free_Educational_Resources_FINAL.pdf)
- [FJ-AR1819 — Ministry Annual Report 2018–2019](https://www.education.gov.fj/wp-content/uploads/2024/06/Ministry-of-Education-Heritage-and-Arts-Annual-Report-2018%E2%80%932019.pdf)
- [FJ-AR1617 — Ministry Annual Report 2016–2017](https://www.education.gov.fj/wp-content/uploads/2022/06/MEHA-Annual-Report-2016-2017.pdf)
- [FJ-ASSESS — Policy in National Curriculum, Assessment and Reporting](https://www.education.gov.fj/wp-content/uploads/2022/11/POLICY-IN-NATIONAL-CURRICULUM-ASSESSMENT-AND-REPORTING.pdf)
- [Fiji Government Cabinet decisions, 7 October 2025 — NCF review endorsed](https://www.fiji.gov.fj/14th-cabinet-meeting-decisions-7-october-2025/)


## 8. Indicator-level source found — Ministry Year 6 & Year 8 Term 3 Teacher Guide

**Source ID:** FJ-Y6Y8-T3-2015  
**Exact source:** Ministry of Education, Curriculum Development Unit, *Teachers Guide for Y6 & Y8 Teachers — Term 3*, Fiji, first edition 2015. Ministry-hosted PDF: https://www.education.gov.fj/wp-content/uploads/2022/07/Y6_Y8_Guideline_2-Teachers_Guide.pdf

The document's cover identifies the Ministry, CDU, Fiji, 2015, first edition, and states it is issued free to schools (PDF pages i–ii; extracted lines 0–29). The introduction says it was compiled to assist Year 6 and Year 8 teachers with lessons after the external examination (PDF page 1; extracted lines 100–105). The guide is therefore a **specific Term 3/post-examination teacher guide**, not a full-year syllabus.

### Exact outcome/indicator examples transcribed for traceability

| Level | Subject/domain in guide | Official reference as printed | Official wording or scope | Guide location | Mapping status |
|---|---|---|---|---|---|
| Year 6 / Class 6 | Physical Education — Fitness | PE 6.1.1.1a; PE 6.1.2.2a–d | Study and demonstrate the relationship between fitness and training methods; demonstrate aerobic and anaerobic training; describe training effects on fitness; analyse and explain fitness through training; explore and perform basic first aid in sports injuries. | PDF pp. 4–5 | `OFFICIAL_GUIDE_INDICATOR_LOCATED`; verify against current syllabus and actual approved school PE offering. |
| Year 8 / Class 8 | Physical Education — Skills and participation | PE 8.1.1.1a–b; PE 8.1.2.2a–d | Study/demonstrate skills in different sports; investigate similar and different skills; describe and take part in skills learning/execution; analyse and demonstrate relevant skills; explore/design and perform skills in chosen activities. | PDF pp. 5–6 | `OFFICIAL_GUIDE_INDICATOR_LOCATED`; verify against current syllabus and actual approved school PE offering. |
| Year 6 / Class 6 | English — Text types, media, everyday communication and literary texts | EN 6.1.1 | Evaluate a range of written texts and make meaning out of them. The guide's pointers include identifying text types and main ideas, skimming/scanning, summarising, fluent reading, vocabulary and comprehension. | PDF p. 7 | `OFFICIAL_GUIDE_OUTCOME_LOCATED`; exact additional indicator IDs must be copied only where printed; verify current syllabus. |
| Year 8 / Class 8 | English — Reading/literary texts | The guide presents outcome statements in the Year 8 English Reading Skills section; do not infer an ID not visibly printed in the source. | Includes reflecting on, clarifying and evaluating opinions/arguments about literary texts; analysing stories, characters, settings, genres and appeal. | PDF pp. 8–9 | `OFFICIAL_GUIDE_OUTCOME_LOCATED`; exact ID/current applicability needs verification. |

### How to use this source safely

- The guide provides genuine Ministry-authored outcome/indicator evidence for Years 6 and 8. It does **not** fill the missing Years 1–5, 7, 9–13 or ECE syllabus maps.
- The guide is explicitly Term 3 and post-examination. Do not copy its lesson numbering or time allocations into a 115-day annual production calendar.
- The guide also includes cross-curricular material such as disaster awareness, citizenship and financial education. Do not silently convert every topic into a standalone compulsory subject; record the source's actual domain/subject context.
- Before a Year 6 or Year 8 activity is marked current/approved, compare the exact printed outcome and indicator with the current authorized subject syllabus, current school scheme of work and approved school subject offering.
- Do not copy extended Ministry source text into learner worksheets. Write original PacEdu activities that assess the verified outcome and retain source/page traceability.

**Result:** Class 6 and Class 8 now have a concrete official Ministry guide candidate for indicator-level mapping in the documented domains. The current syllabus, term applicability and school-offering gates remain open.


## 9. Further exact indicator extraction — FJ-Y6Y8-T3-2015 (source pages 3–14)

The PDF was opened and its page text checked directly. The following entries are now transcribed with the distinction between an explicitly printed indicator code and an uncoded outcome/indicator statement. Source URL: https://www.education.gov.fj/wp-content/uploads/2022/07/Y6_Y8_Guideline_2-Teachers_Guide.pdf

| Level | Subject/domain | Exact source reference | Extracted official wording (brief) | PDF page | Evidence status |
|---|---|---|---|---:|---|
| Class 6 / Year 6 | Physical Education — Fitness | PE 6.1.1.1a | Study and demonstrate the relationship between fitness and training methods. | 4 | `GUIDE_INDICATOR_CODE_AND_WORDING_LOCATED` |
| Class 6 / Year 6 | Physical Education — Fitness | PE 6.1.2.2a | Demonstrate types of aerobic and anaerobic training. | 4 | `GUIDE_INDICATOR_CODE_AND_WORDING_LOCATED` |
| Class 6 / Year 6 | Physical Education — Fitness | PE 6.1.2.2b | Describe and show training effects on fitness. | 4 | `GUIDE_INDICATOR_CODE_AND_WORDING_LOCATED` |
| Class 6 / Year 6 | Physical Education — Fitness | PE 6.1.2.2c | Analyse and explain fitness through various types of training. | 4 | `GUIDE_INDICATOR_CODE_AND_WORDING_LOCATED` |
| Class 6 / Year 6 | Physical Education — Fitness | PE 6.1.2.2d | Explore and perform basic first aid in sports injuries. | 4 | `GUIDE_INDICATOR_CODE_AND_WORDING_LOCATED` |
| Class 8 / Year 8 | Physical Education — Skills and participation | PE 8.1.1.1a | Study and demonstrate the skills in different sports. | 5 | `GUIDE_INDICATOR_CODE_AND_WORDING_LOCATED` |
| Class 8 / Year 8 | Physical Education — Skills and participation | PE 8.1.2.2a | Investigate the types of skills similar and different in sports. | 5 | `GUIDE_INDICATOR_CODE_AND_WORDING_LOCATED` |
| Class 8 / Year 8 | Physical Education — Skills and participation | PE 8.1.2.2b | Describe and take part in skills learning and execution. | 5 | `GUIDE_INDICATOR_CODE_AND_WORDING_LOCATED` |
| Class 8 / Year 8 | Physical Education — Skills and participation | PE 8.1.1.1b | Explore and design skills needed in the chosen activity. | 6 | `GUIDE_INDICATOR_CODE_AND_WORDING_LOCATED` |
| Class 8 / Year 8 | Physical Education — Skills and participation | PE 8.1.2.2c | Analyse and demonstrate all the skills relevant in the chosen sports. | 6 | `GUIDE_INDICATOR_CODE_AND_WORDING_LOCATED` |
| Class 8 / Year 8 | Physical Education — Skills and participation | PE 8.1.2.2d | Explore and perform basic skills in sports chosen actively. | 6 | `GUIDE_INDICATOR_CODE_AND_WORDING_LOCATED` |
| Class 6 / Year 6 | English — Text types, media, everyday communication and literary texts | EN 6.1.1 | Evaluate a range of written texts and make meaning out of them. | 7 | `GUIDE_OUTCOME_CODE_AND_WORDING_LOCATED`; associated indicators are printed as bullets rather than separate codes in this table. |
| Class 8 / Year 8 | English — Literary texts | No separate indicator code visibly printed in this guide table | Share, reflect on, clarify and evaluate opinions and arguments about aspects of literary texts; recognise, explain and analyse how literary texts draw on readers' knowledge of other texts and enable new understanding and appreciation of aesthetic qualities. | 8–9 | `GUIDE_OUTCOME_WORDING_LOCATED`; do not invent an ID. |
| Class 6 / Year 6 | Financial Education — Income and wealth | No separate code visibly printed | Gather information and identify different sources of income and wealth in a place, setting or environment; identify types of income/wealth and explain how income and wealth contribute to personal, family and community wellbeing. | 10–11 | `GUIDE_OUTCOME_WORDING_LOCATED`; financial education appears as a domain in this guide, not proof of a separate standalone subject offering. |
| Class 8 / Year 8 | Financial Education — Income and wealth / financial planning | No separate code visibly printed | Compile and compare different sources of income and wealth in society; identify earned/unearned income, interpret income documents and explain the importance of overseas remittances to household income; identify expenses, budgets and savings programmes. | 11–12 | `GUIDE_OUTCOME_WORDING_LOCATED`; do not invent an ID or assume a standalone subject. |
| Class 6 / Year 6 | Road Safety | RS6.1.1; RS6.1.1.1 | Identify and develop strategies for difficult crossing situations; investigate types of difficult crossing situations in their locality. | 14 | `GUIDE_INDICATOR_CODE_AND_WORDING_LOCATED`. |
| Class 6 / Year 6 | Culture / iTaukei Culture | SS4.1.2.1 | Gather information and demonstrate how they can acknowledge their culture. | 13 | `GUIDE_INDICATOR_CODE_AND_WORDING_LOCATED`; source's printed code is SS4.1.2.1 even though the section is within the Y6/Y8 guide. Do not silently rewrite the code as SS6. |

### Interpretation and controls

- The guide is expressly for Year 6 and Year 8 Term 3 lessons after external examinations (source introduction, PDF page 1). These entries are **historical guide evidence**, not proof of current full-year syllabus status.
- The guide contains domains labelled English, Physical Education, Financial Education, Constitutional/Citizenship, Culture and Road Safety. Do not turn each domain into an independent school subject without the school's approved offering and current Ministry subject structure.
- The guide's English Year 8 section has outcome statements but no separate indicator IDs in the visible table. Preserve them as uncoded source text.
- The Culture section prints `SS4.1.2.1`; preserve exactly and flag the apparent level-code mismatch for Ministry/subject-reviewer clarification. Do not correct it by inference.
- These records may support a draft activity design for review only. They are not yet production-eligible because the current syllabus/version, current Term 3 applicability and approved school offering remain unverified.

## 10. Current curriculum-review evidence and what it does not prove

A 10 February 2024 FBC News report quoted the Ministry Permanent Secretary as saying the review of English and Mathematics curriculum for Classes 1–8 had been completed that year and literacy/numeracy was being piloted in Years 9–10. It also reported that a broader review would cover more than 23 subjects. Link: https://www.fbcnews.com.fj/news/curriculum-review-in-progress/

This is a **secondary-source report of Ministry statements**, not the revised syllabus itself. It strengthens the reason not to assume the 2015/2016 documents are current, but it does not identify the effective versions, exact achievement indicators, school rollout cohort or 2026 status. Therefore:
- mark English/Mathematics Classes 1–8 as `REVISED_CURRICULUM_REPORTED_2024_CURRENT_DOCUMENT_NOT_LOCATED`;
- mark Years 9–10 literacy/numeracy as `PILOT_REPORTED_2024_CURRENT_DOCUMENT_NOT_LOCATED`;
- do not create or infer the missing 2024 revised indicators from the news report;
- obtain the actual revised syllabus and implementation circular from the Ministry/Curriculum Advisory Services or authorized FEMIS/school copy before approving any mapped worksheet.

The Ministry's 2015 Free Educational Resources Policy states that the resources supplement teaching and learning and its appendix is a **2016 textbook list**. It is not a syllabus. Its appendix must remain historical resource evidence only (PDF pp. 6–7 onward): https://www.education.gov.fj/wp-content/uploads/2022/11/Policy_on_Free_Educational_Resources_FINAL.pdf

## 11. Updated verified extraction coverage

The audit now has source-backed historical indicator/outcome text for **Class 6 and Class 8 only**, from one Ministry-authored Term 3 teacher guide, in the limited domains listed above. It has not yet produced a complete subject-by-subject map for any full level, and it has no verified current full-year syllabus map for ECE, Classes 1–5, Class 7, or Forms 3–7.

Do not count historical textbook lists, broad policies, frameworks, annual-report descriptions, or third-party syllabus copies as exact current indicators. The 14-level mapping remains **INCOMPLETE — PRODUCTION HOLD**.


## 12. Additional Ministry annual-report evidence — TEST and secondary subject development

The Ministry's 2018–2019 Annual Report, Table 60 (PDF page 70; printed report page 69), explicitly records the following historical syllabus-review and textbook-development work:
- Home Economics: Year 9 syllabus reviewed in 2018; Year 11 textbook reviewed/developed in 2019.
- Basic Technology: Year 9 syllabus reviewed in 2018; Year 11 textbook reviewed/developed in 2019.
- Basic Graphics Technology: included in the Year 9 industrial-arts review work; report groups it with the Year 11 textbook development activity.
- Agricultural Science: Year 9 syllabus reviewed in 2018; Year 11 textbook reviewed/developed in 2019.
- Computer Studies: Year 11 syllabus review work; Years 11 and 12 textbook development.
- Primary Enterprise Education: Years 5 and 6 syllabus review; Years 7 and 8 teaching resource.
The same report says TEST resources were still in progress and Year 11 curriculum vetting was ongoing. These are historical development milestones, not confirmation of final/current syllabus versions. Source: Ministry Annual Report 2018–2019, https://www.education.gov.fj/wp-content/uploads/2024/06/Ministry-of-Education-Heritage-and-Arts-Annual-Report-2018%E2%80%932019.pdf

The Ministry's 2016–2017 Annual Report also records historical TEST syllabus development/review, including:
- Agricultural Science: Year 13 syllabus developed and Year 10 syllabus reviewed.
- Home Economics: Year 13 syllabus developed and Year 10 reviewed.
- Office Technology: Year 13 syllabus developed and Year 10 reviewed.
- Introduction to Technology: Year 13 new syllabus work.
- Basic Technology: Year 10 review.
- Basic Graphics Technology: Year 10 review.
- Primary Computer Studies: Years 7–8 prescription being rewritten at the time.
Source: Ministry Annual Report 2016–2017, https://www.education.gov.fj/wp-content/uploads/2022/06/MEHA-Annual-Report-2016-2017.pdf

### Consequence for level mapping

This report evidence helps narrow the historical subject/level discovery list, but **does not authorize worksheets for these subjects**. For each of these level/subject pairs, the audit still needs the actual current syllabus/prescription, exact outcomes/indicators, effective date/current status, school option approval and reviewer sign-off. In particular:
- Agricultural Science has documented historical Ministry syllabus work at Years 9, 10, 11 and 13 across different reporting periods; it is not supported as a Class 1–8 subject by these sources.
- The evidence shows subject availability/development varied by year level; it does not support a universal 15-subject template for every level.
- A subject listed in a development report may have been under review, in trial, or not yet finalized. Do not equate development with approval or implementation.

## 13. Source access gap log — next official records to obtain

The current web audit has not located accessible, current Ministry-hosted full syllabus/prescription PDFs for every subject and level. The following are explicitly open retrieval items, not assumed sources:

| Priority | Levels | Subject groups | Required source document |
|---|---|---|---|
| 1 | Years 1–8 / Classes 1–8 | English and Mathematics | The revised syllabus/achievement-indicator documents reported as reviewed in 2024, plus rollout/effective-date circulars and current school cohort confirmation. |
| 2 | Years 1–8 / Classes 1–8 | Healthy Living, Elementary/Basic Science, Social Studies, iTaukei/Vosa Vakaviti, Hindi, Urdu, Rotuman, Performing Arts/Music, Visual Arts, PE and any other applicable primary areas | Current subject syllabi/prescriptions and teacher guides with exact outcomes/indicators; verify subject names and year applicability. |
| 3 | Years 9–10 / Forms 3–4 | English, Mathematics/literacy/numeracy, Science, Social Science and approved option subjects | Current Years 9–10 pilot/revised syllabus and implementation cohort circular; exact syllabus by subject. |
| 4 | Years 11–13 / Forms 5–7 | English, Mathematics, Biology, Chemistry, Physics, Accounting, Economics, Geography, History, Hindi, Urdu, Rotuman, Agricultural Science, Home Economics, Technology, Computer Studies, Office Technology, and other school options | Current syllabus/prescription and external examination assessment specification for each subject/year; exact option and effective cohort. |
| 5 | ECE | Six Foundation Areas of Learning and Development | Current ECE guideline/learning outcomes and any replacement/supplement to the 2009 Na Noda Mataniciva guideline. |

**No inferred completion:** a source-access gap is not a blank to be filled with generic concepts. Keep the mapping pending until the actual document is obtained and inspected.

## 14. Progress snapshot at this commit

- 14 level rows inventoried: ECE, Classes 1–8, Forms 3–7.
- Historical Ministry resource evidence: located for primary and secondary levels via 2016 appendices.
- Ministry policy/framework context: located.
- Exact indicator/outcome text extracted: Year 6 and Year 8 only, from the 2015 Term 3 teacher guide, in PE, English, financial education, citizenship/culture and road safety sections.
- Current full-year subject syllabus mappings: **0 complete**.
- School-approved subject offering: **not yet available/verified in repository**.
- Production-eligible mappings: **0**.

The correct next step is to obtain and inspect the actual revised/current syllabus documents, beginning with the 2024-reviewed Years 1–8 English and Mathematics syllabi, then subject-by-subject primary and secondary sources. Do not start the 115-day production run until all applicable mappings, school offerings and review evidence are complete.


## 15. Further source audit — ECE framework and primary literacy/numeracy revision evidence (4 December 2026)

### 15.1 ECE / Kindergarten source inspected directly

**Official Ministry-hosted source:** *Na Noda Mataniciva: Kindergarten Curriculum Guidelines for the Fiji Islands* (2009), Ministry of Education, National Heritage, Culture and Arts. Ministry-hosted PDF: https://www.education.gov.fj/wp-content/uploads/2022/06/Na-Noda-Mataniciva.pdf

Direct inspection confirms:
- The publication is a 2009 Ministry copyright guideline (PDF front matter, printed page i; extracted lines 9–16 and 31–44).
- The foreword explicitly says the guideline sets out learning/development outcomes, not prescribed content; teachers contextualise outcomes locally (printed page iii; extracted lines 73–90).
- The six Foundation Areas of Learning and Development (FALD) are: Physical Development, Health and Well-being; Learning to Know; Language, Literacy and Communication; Living and Learning Together; Aesthetics, Creativity and the Arts; Spiritual and Moral Development (contents, printed pages vii–viii; extracted lines 240–265).
- The guideline states that FALD also informs Classes 1 and 2, with transition to Key Learning Areas from Class 3 onwards (printed page iii; extracted lines 82–90; printed page 4; lines 489–498).
- Its stated intended programme age is 3–6 years (printed page 4; lines 483–491). Do not equate this Kindergarten document with all ECE provision from birth to 8, or relabel it as a Class 1–2 subject syllabus.
- It defines ECCDE broadly as birth to 8 and includes playgroups, day care, Kindergarten and Classes 1–2 (printed page 5; lines 513–522).

**Audit decision:** This is a genuine Ministry-authored outcomes framework for Kindergarten, but its 2009 date means current status/replacement must still be confirmed against the 2025 Pre-Primary Education Policy and any later curriculum circular. The FALD structure can be recorded as source-grounded; no claim is made that the 2009 text is the latest operative version. The six FALD must not be converted into invented conventional subject names or artificial indicator codes.

### 15.2 Years 1–8 English and Mathematics — revised syllabus existence confirmed, source documents still missing

The Ministry's 2020–2021 Annual Report (published on the Ministry domain) reports a “Review of the Literacy and Numeracy Curriculum at the Y1-Y8 Levels” and says the Facility, in collaboration with the SCS for English and Maths at primary levels, made changes to the Y1–Y8 syllabus. It lists the curriculum framework, scope-and-sequence overviews, year-level scope and sequence, and teacher guides as associated curriculum artefacts. Source: https://www.education.gov.fj/wp-content/uploads/2024/06/Ministry-of-Education-Heritage-and-Arts-Annual-Report-2020%E2%80%932021.pdf (report printed page 50; Ministry search extract).

**Audit decision:** Mark the existence of a primary English/Maths revision package as Ministry-reported. Do not copy indicators from the older 2016 textbook list or assume the 2015 Y6/Y8 post-exam guide is that revised package. The actual year-level documents, full indicator wording, publication/version dates, and implementation/effective cohort remain unlocated. The 2024 FBC report about further English/Maths review is secondary reporting and does not replace the Ministry-issued syllabus.

### 15.3 Current extraction and release status

- New source inspected: 2009 Kindergarten guideline; framework architecture and applicability boundaries recorded, but current operative status remains unconfirmed.
- New Ministry revision evidence: Y1–Y8 literacy/numeracy/English/Maths syllabus changes reported in the 2020–2021 Annual Report; actual revised syllabus files not located.
- Exact current full-year indicator extraction remains **0 complete** for the 14-level production mapping.
- Year 6/8 Term 3 teacher-guide indicators already transcribed in Section 9 remain limited-purpose post-examination guidance, not a full-year syllabus map.
- Production-eligible mappings remain **0**. No worksheet production run, merge, or deployment is authorized by this audit update.


## 16. Follow-up document discovery — revised Y1–Y8 English/Mathematics package (4 December 2026)

### 16.1 Ministry evidence about the package structure

The Ministry's 2020–2021 Annual Report identifies the Y1–Y8 Literacy and Numeracy curriculum review and states that changes were made to the primary English and Mathematics syllabus. It names the associated artefacts as:
- Fiji National Curriculum Framework;
- curriculum framework;
- scope-and-sequence overviews;
- year-level scope and sequence; and
- teacher guides.

It also refers to improvements to the Reading and Viewing strand at primary level. Ministry report search extract: https://www.education.gov.fj/wp-content/uploads/2024/06/Ministry-of-Education-Heritage-and-Arts-Annual-Report-2020%E2%80%932021.pdf (printed page 50; search evidence captured 4 December 2026).

### 16.2 Current public-document discovery attempts

A targeted search of the Ministry-hosted education.gov.fj document index for:
- “Fiji National Curriculum Framework” with “Scope and Sequence” and English/Mathematics;
- “Reading and Viewing Strand” primary curriculum;
- “Y1-Y8” syllabus; and
- English/Mathematics “Achievement Indicators” for Year 1

did not surface the revised year-level scope-and-sequence files or the actual revised English/Mathematics syllabus. The only directly retrievable Y6/Y8 teacher guide found in this pass is the 2015 Term 3 post-examination guide already documented in Section 9; it is not a substitute for the revised full-year package. Search failure is an access/discovery gap, not evidence that the files do not exist.

### 16.3 Curriculum Advisory Services responsibility

The Ministry's 2019–2020 Annual Report describes Curriculum Advisory Services as responsible for designing, developing and reviewing curriculum, scope and sequencing of primary and secondary curriculum, teacher support, and learning/teaching resources. Source: https://www.education.gov.fj/wp-content/uploads/2024/06/Ministry-of-Education-Heritage-and-Arts-Annual-Report-2019%E2%80%932020.pdf (printed page 50; Ministry-hosted search extract).

### 16.4 Audit outcome

- No new exact English or Mathematics achievement indicator has been added in this pass because the revised primary documents were not retrieved.
- Keep Y1–Y8 English and Mathematics at `MINISTRY_REVISION_REPORTED_DOCUMENT_NOT_RETRIEVED`.
- Do not use the 2015 Y6/Y8 guide as the 2020–2021 revised curriculum, and do not infer missing year-level indicators from the framework graphic or historical textbooks.
- Current full-year production mapping remains **0 complete**; production eligibility remains **0**.
- Next authoritative route is to obtain the year-level scope-and-sequence / teacher-guide files from the Ministry's Curriculum Advisory Services or an official school-issued controlled copy, then record version, effective cohort, exact outcome/indicator, and page.


## 17. Primary science, healthy living and social studies — evidence classification pass (4 December 2026)

### 17.1 Ministry free-resource policy: confirm textbook/resource presence only

The Ministry-hosted *Policy on Free Educational Resources* includes year-by-year primary resource tables. Its appendix lists, among other items:
- Year 3: Healthy Living Year 3, Elementary Science Y3, Social Studies Year 3, English Communication Year 3, Mathematics Year 3, language readers and Performing Arts/Visual Arts resources (PDF printed page 9).
- Year 4: Healthy Living Year 4, Elementary Science Year 4 and Social Studies Year 4 (PDF printed page 10).
- Year 5: Healthy Living Year 5, Elementary Science Year 5 and Social Studies Year 5 (PDF printed page 11).
- Year 6: Healthy Living Year 6, Elementary Science Year 6 and Social Studies Year 6 (PDF printed page 11).

Source: https://www.education.gov.fj/wp-content/uploads/2022/11/Policy_on_Free_Educational_Resources_FINAL.pdf

**Evidence boundary:** These are historical resource/textbook supply lists in a policy appendix, not current subject prescriptions, achievement indicators, or proof of the present compulsory status of each subject. No outcome wording or indicator IDs have been extracted from these tables. They may help locate the correct historical textbooks but cannot authorize 115-day production mappings.

### 17.2 Years 7–8 terminology: Ministry annual report evidence

The Ministry's 2018–2019 Annual Report reports 20 video resources developed for “Basic Science Year 7–8” and broadcasts in “Social Studies and Social Science,” “Elementary and Basic Science,” and “Healthy Living.” Source: https://www.education.gov.fj/wp-content/uploads/2024/06/Ministry-of-Education-Heritage-and-Arts-Annual-Report-2018%E2%80%932019.pdf (printed page 67; Table 58).

**Evidence boundary:** This is evidence that the Ministry used those labels in its 2018–2019 resource/broadcast programme. It is not a current syllabus or indicator document. Preserve the exact source terminology in the historical register; do not silently map Year 7–8 “Basic Science” onto the Year 1–6 “Elementary Science” course or infer a subject equivalence without a Ministry crosswalk.

### 17.3 Search outcome and mapping status

A targeted Ministry-domain search for current primary Elementary Science, Healthy Living, Social Studies, Basic Science and Social Science syllabi did not retrieve the actual current syllabus/prescription files or year-level achievement-indicator tables. The policy appendix and annual-report resource references above are retained as discovery evidence only.

- New exact current achievement indicators extracted in this pass: **0**.
- Current full-year mappings for these subject groups: **pending source retrieval**.
- Keep each subject/year mapping blocked until its current syllabus or Ministry-authorized prescription is obtained and inspected.
- Do not use the historical textbook tables as a proxy for current syllabus content or as a basis for generated indicator codes.


## 18. Secondary TEST subject evidence — Agricultural Science and examination cohorts (4 December 2026)

### 18.1 Agricultural Science — stronger historical level evidence

The Ministry's 2018–2019 Annual Report provides more precise historical implementation evidence than the earlier broad subject list:
- Year 9: Agricultural Science syllabus and textbook reviewed in 2018; report says the reviewed syllabus/textbook were implemented in schools, and a Year 9 teacher guide was developed and implemented.
- Years 12 and 13: assessment guidelines were developed and implemented; the report says the 2019 assessment guidelines were compiled and sent to schools.
- Year 11: scoping and sequence reviewed in 2019; syllabus and textbook reviewed for 2020 implementation, with quality assurance described in the report.

Source: Ministry of Education, *Annual Report 2018–2019*, printed pages 75–76, Table 68 and accompanying text: https://www.education.gov.fj/wp-content/uploads/2024/06/Ministry-of-Education-Heritage-and-Arts-Annual-Report-2018%E2%80%932019.pdf

**Evidence boundary:** This is historical evidence of Ministry curriculum activity and implementation at the named year levels. It does not establish that the same syllabus remains current in 2026, nor provide the actual full syllabus/achievement indicators. Do not assign Agricultural Science to Classes 1–8. For secondary planning, retain Year 9, 11, 12 and 13 as documented historical year-level touchpoints only; verify current subject offering and current prescription separately.

### 18.2 External examination evidence is not a syllabus

The same report says Year 12 and Year 13 assessment guidelines were compiled and distributed to schools in 2019. The 2020–2021 Annual Report lists Year 12 and Year 13 examination subjects during the pandemic academic year, including English, Mathematics, Accounting, Economics and Biology in the visible table. These reports can help locate examination specifications and historical subject offerings but do not supply current achievement indicators.

Sources:
- 2018–2019 Annual Report, printed page 76.
- 2020–2021 Annual Report, printed page 51: https://www.education.gov.fj/wp-content/uploads/2024/06/Ministry-of-Education-Heritage-and-Arts-Annual-Report-2020%E2%80%932021.pdf

### 18.3 Audit outcome

- No current full-year Agricultural Science indicator has been extracted in this pass.
- Keep Agricultural Science year-level mappings blocked pending the current syllabus/prescription, assessment specification, and school's approved offering.
- Preserve the Ministry's exact historical Year 9/11/12/13 references; do not infer an uninterrupted or identical syllabus across those levels.
- Current full-year mappings remain **0 complete** and production eligibility remains **0**.


## 19. Secondary TEST curriculum status — 2019–2020 Ministry report evidence (4 December 2026)

### 19.1 What the Ministry reported as implemented or still under review

The Ministry-hosted 2019–2020 Annual Report, Table 18 “TEST Curriculum Review and Textbooks” (printed page 56), provides a more recent status snapshot than the 2016–2017 report:
- **Home Economics:** Year 11 reviewed resources and syllabus reported implemented in schools; Year 11 teacher guide designed and circulated; Year 12 questionnaires analysed and report submitted.
- **Industrial Arts:** Year 11 Applied Technology (AT) and Technical Drawing (TD) reviewed resources and syllabi reported implemented in schools; Year 12 AT/TD questionnaires analysed.
- **Computer Education (CE):** Year 12 reviewed resources implemented in 2019; Year 13 questionnaires analysed and relevant resources compiled; Year 12 and 13 teacher guides reviewed.
- **Agricultural Education:** Year 11 reviewed in 2019 and implemented in 2020; Year 11 reviewed syllabus implemented; Year 12 questionnaires analysed; Year 12 and 13 teacher guides developed and implemented; Agricultural Science Levels 1 and 2 were developed.
- **Office Technology:** Year 11 reviewed resources and syllabus implemented; Year 12 activity book developed; Year 12 syllabus questionnaires analysed; Year 12 and 13 teacher guides developed/circulated.

Source: Ministry of Education, *Annual Report 2019–2020*, Table 18, printed page 56: https://www.education.gov.fj/wp-content/uploads/2024/06/Ministry-of-Education-Heritage-and-Arts-Annual-Report-2019%E2%80%932020.pdf (Ministry search extract retrieved 4 December 2026).

### 19.2 Important subject-name and cohort controls

- The report uses “Agricultural Education” as the department label and “Agricultural Science” for qualification/course references. Keep both labels in the source register; do not silently rename the school subject.
- “Industrial Arts” is the department label; Applied Technology and Technical Drawing are the named Year 11 subject streams. Do not merge them into a single invented subject.
- “Computer Education” and “Computer Studies” appear in different historical Ministry records. Preserve each exact source label and require an official crosswalk before treating them as one continuous course.
- This report is a 2019–2020 implementation/status record. It does not prove that the same syllabi remain operative in 2026 or provide full exact achievement indicators.
- Qualification Levels 1 and 2 are not interchangeable with school year/form labels. Record them as separate qualification references until an official mapping is obtained.

### 19.3 Audit result

- This pass improves historical implementation status for TEST subjects but adds **no current full-year achievement indicators**.
- For each secondary TEST subject/year, the current syllabus/prescription, assessment specification, effective cohort and approved school offering remain required.
- Current full-year mappings remain **0 complete**; production eligibility remains **0**.


## 20. TEST Years 9–13 examination and syllabus-review cross-check (4 December 2026)

### 20.1 Ministry 2020–2021 review status

The Ministry's 2020–2021 Annual Report (printed page 55) states that Senior Education Officers coordinated analysis and preparation of review reports for Year 12 Agricultural Education (AE), Applied Technology (AT), Technical Drawing (TD), Home Economics (HE) and Office Technology (OT) syllabi, and Year 13 Computer Education (CE) syllabi. It says TEST subject syllabi and resources were reviewed and aligned to the Fiji National Curriculum Framework, and TEST officers were involved in reviewing/amending textbooks across Years 9–13.

Source: Ministry of Education, *Annual Report 2020–2021*, printed page 55: https://www.education.gov.fj/wp-content/uploads/2024/06/Ministry-of-Education-Heritage-and-Arts-Annual-Report-2020%E2%80%932021.pdf

**Interpretation:** This is a Ministry statement that a review/analysis process took place. It does not publish the resulting full syllabi, exact outcomes, indicator IDs, final approval date, or implementation cohort. Do not mark the review as a completed/current syllabus mapping.

### 20.2 TEST external examination subject/year matrix (historical)

The same report's Table 21 (printed page 57) identifies examination-paper subject labels and year levels:
- Basic Technology — Years 9–10;
- Basic Graphics Technology — Years 9–10;
- Technical Drawing — Years 11–13;
- Applied Technology — Years 11–13;
- Home Economics — Years 9–13;
- Agricultural Science — Years 9–13;
- Office Technology — Years 9–13;
- Computer Studies — Years 11–13.

This is evidence of the Ministry's 2020–2021 examination administration and subject/year nomenclature. It is not proof of each school's option offering, a current 2026 prescription, or the full set of teaching indicators. Keep “Computer Education” (review department/section label), “Computer Studies” (examination subject label), and any later naming changes separately until a formal crosswalk is obtained.

### 20.3 Audit controls and result

- Use the report to refine the historical year/subject register only.
- Do not infer that every subject is offered in every school or that all years 9–13 follow one identical syllabus.
- Obtain the current syllabus/prescription and assessment specification for each subject and cohort before mapping outcomes.
- New exact current achievement indicators extracted: **0**.
- Current full-year mappings remain **0 complete**; production eligibility remains **0**.


## 21. National Education Policy Framework 2024–2033 — curriculum and assessment controls (4 December 2026)

### 21.1 Framework status and what it does not provide

The Ministry-hosted *2023 Denarau Declaration — Fiji National Education Policy Framework 2024–2033* is a national policy framework, not a subject-by-subject syllabus or a table of classroom achievement indicators. It sets policy directions for curriculum reform, assessment, quality assurance and digital education. Source: https://www.education.gov.fj/wp-content/uploads/2024/02/2023-Denarau-Declration.pdf

### 21.2 Primary literacy and numeracy priorities

The framework states that Years 1–3 should continue to focus on foundational literacy and numeracy. It proposes a robust literacy and numeracy curriculum for the first eight years, review of LANA, and consideration of LANA administration at Years 3, 5 and 7. It also mentions possible Year 3 vernacular administration in line with a proposed Language of Instruction Policy (printed pages 15–16).

**Audit control:** These are national policy priorities/proposals. They do not publish the exact English/Mathematics year-level learning outcomes or establish that a proposed assessment schedule has been implemented. Do not treat proposed Year 3/5/7 LANA arrangements as current operational examination instructions without a separate Ministry implementation circular.

### 21.3 Secondary assessment and quality assurance

The framework proposes a Formative Assessment Framework for Years 9–11 and a Quality Assurance Framework, explicitly noting an assessment quality-assurance gap at Years 9–11 and the need to monitor internal assessment. It also proposes alignment of national assessment/examination procedures with curriculum reform (printed page 16).

**Audit control:** This is a policy development direction, not evidence that the frameworks have already been implemented or a replacement for the current subject prescription or EAU assessment specification.

### 21.4 Digital education policy direction

The framework proposes development and implementation of a Digital Education curriculum from ECE to Year 13 and says it should be compulsory (printed page 35). This is a proposed strategy in the framework. Do not automatically create a compulsory Digital Education subject box or assume year-level indicators exist until the Ministry publishes an approved curriculum and implementation direction.

### 21.5 Assessment safeguards for PacEdu baseline tests

The Ministry's *Policy in National Curriculum, Assessment and Reporting* says assessment from preschool to Class 2 is to support learning and development and not be used to select or rank children (policy sections 2.8 and 6.8; printed pages 2 and 7). It also defines learning outcomes as values, skills and attitudes and requires assessment to be equitable, developmentally appropriate, and based on explicit criteria (sections 2.1–2.7 and 4.10).

**PacEdu implementation control:** Day-1 subject baseline/skill checks may be used diagnostically to identify support and next learning steps. For ECE through Class 2, do not rank learners or use Copper/Bronze/Silver/Gold labels as public ability ranks or selection decisions. If ability bands are retained for internal differentiation, make them private, provisional, non-stigmatizing and instructional only; allow movement and teacher override. For every level, document criteria and accessibility accommodations.

### 21.6 Audit result

- National policy framework source verified and its policy directions separated from operational curriculum documents.
- No subject-specific current achievement indicators extracted from the 2024–2033 framework.
- Proposed initiatives (LANA years 3/5/7, Years 9–11 formative-assessment framework, ECE–Year 13 Digital Education) remain proposals until implementation evidence is located.
- Current full-year subject mappings remain **0 complete**; production eligibility remains **0**.


## 22. Year 13 new-syllabus rollout and Year 9 transition evidence (4 December 2026)

### 22.1 Year 13 subjects — teacher training in the new syllabi

The Ministry's 2018–2019 Annual Report, Table 50 (printed page 64), records 1,525 teachers trained in “the new syllabi” for Year 13, with subject-level counts:
- Mathematics 148;
- English 160;
- Chemistry 163;
- Biology 163;
- Physics 131;
- Accounting 153;
- Economics 154;
- History 143;
- Geography 159;
- Vosa VakaViti 118; and
- Hindi 33.

Source: Ministry of Education, *Annual Report 2018–2019*, Table 50, printed page 64: https://www.education.gov.fj/wp-content/uploads/2024/06/Ministry-of-Education-Heritage-and-Arts-Annual-Report-2018%E2%80%932019.pdf

**Evidence boundary:** This is strong evidence that the Ministry had new Year 13 syllabi and delivered subject-based teacher training in 2018–2019. It does not provide the syllabus documents or indicator wording, and does not establish that the 2018–2019 versions remain current in 2026. Preserve “Vosa VakaViti” and “Hindi” exactly as the report labels them; do not assume Hindi means Fiji Hindi without a syllabus definition.

### 22.2 Year 9 English and Mathematics — primary-to-secondary transition

The same report says specific Year 9 English and Mathematics teacher strategies were delivered in February 2019 to bridge gaps and ensure a smooth transition of English and Mathematics curriculum and assessment from primary to secondary. Table 51 records 346 teachers trained across education districts (printed page 64).

**Evidence boundary:** This confirms a transition-support initiative, not the current Year 9 syllabus or a current alignment map. It does not validate use of the 2015 Year 6/8 Term 3 teacher guide as the Year 9 course.

### 22.3 Audit result

- Year 13 new-syllabus implementation/training evidence added for 11 subjects.
- Year 9 English/Mathematics transition training evidence added.
- No exact current achievement indicators extracted from these annual-report tables.
- Current subject syllabus files, current effective cohort, and exact outcome/assessment specifications remain to be obtained.
- Current full-year mappings remain **0 complete**; production eligibility remains **0**.


## 23. Ministry Curriculum Advisory Services mandate and assessment-level evidence (4 December 2026)

### 23.1 Curriculum publication responsibility

The Ministry's 2020–2021 Annual Report describes Curriculum Advisory Services as responsible for reviewing and developing Early Childhood, Primary and Secondary curricula and syllabi; developing teaching and learning resources; developing external and final assessments; developing LANA; and procuring, printing and dispatching textbooks, syllabi and supplementary educational resources to schools.

Source: Ministry of Education, *Annual Report 2020–2021*, Curriculum Advisory Services, printed page 47: https://www.education.gov.fj/wp-content/uploads/2024/06/Ministry-of-Education-Heritage-and-Arts-Annual-Report-2020%E2%80%932021.pdf

**Evidence boundary:** This identifies the Ministry's responsible unit and its publication/distribution role. It does not itself contain subject syllabi or indicator statements. A report that says syllabi are dispatched does not prove that the report's own subject/year references are current.

### 23.2 National assessment levels — planning metadata only

The same 2020–2021 report lists external assessments for Years 6, 8, 10, 12 and 13, and final assessments for Years 7, 9 and 11. The 2018–2019 report independently lists the same broad assessment-level pattern.

Sources:
- Ministry of Education, *Annual Report 2020–2021*, printed page 47: https://www.education.gov.fj/wp-content/uploads/2024/06/Ministry-of-Education-Heritage-and-Arts-Annual-Report-2020%E2%80%932021.pdf
- Ministry of Education, *Annual Report 2018–2019*, printed page 60: https://www.education.gov.fj/wp-content/uploads/2024/06/Ministry-of-Education-Heritage-and-Arts-Annual-Report-2018%E2%80%932019.pdf

**PacEdu use:** This may be stored as assessment-cycle metadata to help plan review and moderation checkpoints. It must not be used to infer which subjects a school offers, to invent subject indicators, or to assume an assessment format or weighting.

### 23.3 Year 13 textbook list — resource evidence, not syllabus evidence

The Ministry's 2015 Free Educational Resources Policy appendix includes a Form 7/Year 13 resource list with entries for Mathematics, English, Biology, Chemistry, Physics, Accounting, Economics and Geography, among other resources. The list includes locally supplied, bookshop and other supplier titles, and therefore is not a definitive Ministry syllabus register.

Source: Ministry of Education, *Policy on Free Educational Resources*, appendix, printed page 21: https://www.education.gov.fj/wp-content/uploads/2022/11/Policy_on_Free_Educational_Resources_FINAL.pdf

**Evidence boundary:** This confirms historical resource references only. It does not prove current Year 13 subject availability, current school offering, syllabus status, or achievement-indicator wording. Keep the resource list separate from approved syllabus mappings.

### 23.4 Audit result and next retrieval target

- Ministry unit responsible for syllabus review/development and dispatch recorded.
- Assessment-level schedule recorded as planning metadata only.
- Year 13 resource appendix recorded as historical textbook/resource evidence only.
- No new subject-specific current achievement indicators extracted in this pass.
- Current full-year subject mappings remain **0 complete**; production eligibility remains **0**.
- Next retrieval target: obtain current controlled syllabus/prescription documents from Curriculum Advisory Services or an official Ministry curriculum repository, then capture each subject's exact level, version/effective date, outcomes/indicators, and assessment requirements. Reconcile all 14 levels against the school's approved timetable before authorising production.


## 24. Ministry curriculum publication channels and Year 1–8 literacy/numeracy document gap (4 December 2026)

### 24.1 Official Ministry policy confirms what counts as an educational resource

The Ministry's Policy on Free Educational Resources defines the resource set to include electronic textbooks, supplementary notes, manuals, teacher guides, pupil workbooks, syllabi, examination papers, solutions and reports. It says these resources supplement teaching and learning and identifies the Curriculum Advisory Section as policy owner (printed page 4).

Source: Ministry of Education, *Policy on Free Educational Resources*, printed page 4: https://www.education.gov.fj/wp-content/uploads/2022/11/Policy_on_Free_Educational_Resources_FINAL.pdf

**Audit implication:** A textbook list or policy appendix is not a substitute for the syllabus itself. For every subject mapping, retain the syllabus/prescription and its accompanying year-level scope-and-sequence or teacher guide where available. Record textbooks separately as teaching-resource evidence.

### 24.2 Year 1–8 English and Mathematics revision — actual documents not retrieved

The Ministry's 2020–2021 Annual Report explicitly states that changes were made to the Year 1–8 syllabus for English and Mathematics and displays a document suite comprising the Curriculum Framework, Scope and Sequence Overviews, Year Level Scope and Sequence, Teacher Guides, and Fiji National Curriculum Framework. The report's search-indexed text also describes improvements to the Reading and Viewing strand.

Source: Ministry of Education, *Annual Report 2020–2021*, printed page 50: https://www.education.gov.fj/wp-content/uploads/2024/06/Ministry-of-Education-Heritage-and-Arts-Annual-Report-2020%E2%80%932021.pdf

**Evidence boundary:** This is direct Ministry evidence of a revised document suite and of the types of documents expected. The report is not itself the revised syllabus or its full scope-and-sequence. No exact year-level indicator wording or codes are copied from this report. The revised documents remain a priority retrieval gap.

### 24.3 Framework revision status — do not assume replacement

The 2023 Denarau Declaration / Fiji National Education Policy Framework 2024–2033 describes review of the 2007 and 2013 National Curriculum Frameworks as a proposed strategy. It is not itself the revised NCF or a subject syllabus.

Source: Ministry of Education, *Fiji National Education Policy Framework 2024–2033 / Denarau Declaration*, printed page 12: https://www.education.gov.fj/wp-content/uploads/2024/02/2023-Denarau-Declration.pdf

The Ministry's 2025 Pre-Primary Education Policy continues to cite the Fiji National Curriculum Framework (2013) as a relevant authority. This confirms that the 2013 NCF remains referenced in that policy; it does not prove that no later review work exists.

Source: Ministry of Education, *Pre-Primary Education Policy*, printed page 8: https://www.education.gov.fj/wp-content/uploads/2025/04/PPE_Policy_WEB.pdf

### 24.4 Audit result and next step

- Ministry resource categories and policy owner recorded.
- Year 1–8 English and Mathematics revised document-suite evidence recorded.
- Current 2024–2033 policy framework treated as a policy document, not a curriculum framework or subject syllabus.
- No new exact subject indicators extracted in this pass.
- Current full-year mappings remain **0 complete**; production eligibility remains **0**.
- Next retrieval target: obtain the Ministry's actual Year 1–8 English and Mathematics scope-and-sequence and teacher guides, then locate controlled syllabi/prescriptions for the remaining primary and secondary subjects. Do not generate indicators from the annual report or policy framework.


## Section 25 — 2022–2023 Ministry report: revised primary Literacy/Numeracy status and secondary TEST subject/year matrix

**Source:** Ministry of Education, *Annual Report 2022–2023*, Parliamentary Paper No. 109/24. The PDF is hosted on the Parliament of Fiji website and identifies the Ministry as author: https://www.parliament.gov.fj/wp-content/uploads/2025/04/Ministry-of-Education-Annual-Report-2022%E2%80%932023.pdf

### 25.1 Primary Years 1–8 Literacy and Numeracy (English and Mathematics)

The report states that the Ministry engaged the Fiji Program Support Facility in 2019 to develop scope-and-sequence documents for Years 1–8 Literacy and Numeracy. The process included reviewing ECE–Year 8 curriculum, identifying gaps, developing vertical scope-and-sequence overviews, revising syllabi, developing year-level scope-and-sequence documents and revising teacher guides. The report explicitly says Years 1–4 were trialled in 90 schools, final copies were printed, and Years 5–8 were then in Phase 2 trial. (Printed pp.107–109; PDF text lines 5119–5155; source search/open reference: turn421990view0.)

The report records:
- 648 final syllabi and Literacy/Numeracy guides for Years 1–4 supplied to all primary schools;
- 250 draft copies for the Phase 1 trial schools;
- curriculum documents such as syllabi uploaded to FEMIS and Moodle;
- Years 1–4 implementation in all primary schools began in 2023;
- the Years 5–8 revised curriculum was still in Phase 2 trial at the reporting point.

**Important status qualification:** this is a 2022–2023 report and is the latest source retrieved in this pass. It establishes a historical implementation state, not the current 2026 status. It does not contain the actual year-by-year CLO/indicator text or the final syllabus documents. The report's references to CLOs and elaborations show that the revised curriculum uses those structures; they are not a substitute for the actual controlled documents. No exact Year 1–4 or Year 5–8 indicator wording or codes are extracted here.

**Retrieval route recorded:** the report says syllabi and related curriculum documents were uploaded to FEMIS and Moodle and that training/webinar links were distributed through district offices. These controlled Ministry/school channels are the next source route for the actual syllabus, year-level scope-and-sequence, and teacher guides. Public annual reports alone cannot complete the mapping.

### 25.2 Secondary TEST subject/year evidence — preserve the Ministry's exact names

The same report's printed page 114 contains a table headed “Subjects Offered” for technical subjects in secondary schools. It provides the following year applicability in the 2022–2023 reporting period:

| Ministry department | Exact subject name | Year(s) recorded |
|---|---|---|
| Home Economics | Home Economics | Y9, Y10, Y11, Y12, Y13 |
| Industrial Arts | Basic Technology | Y9, Y10 |
| Industrial Arts | Basic Graphics Technology | Y9, Y10 |
| Industrial Arts | Applied Technology | Y11, Y12, Y13 |
| Industrial Arts | Technical Drawing | Y11, Y12, Y13 |
| Agricultural Education | Agricultural Science | Y9, Y10, Y11, Y12, Y13 |
| Office Technology | Office Technology | Y9, Y10, Y11, Y12, Y13 |
| Computer Education | Computer Studies | Y11, Y12, Y13 |

Source: same Ministry Annual Report, printed p.114, “Subjects Offered” (PDF text lines 5512–5537 in turn421990view0).

The report notes Basic Technology incorporates woodwork/metalwork/technical drawing; Basic Graphics Technology incorporates technical drawing/graphics; Applied Technology incorporates metalwork and engineering technology; and Technical Drawing is listed separately for Y11–Y13, with Introduction to Technology phased out. The table is a Ministry-wide subject/year offering record for that reporting period. It does **not** prove that every school offers every subject, and it does not provide achievement indicators. Do not treat the table as the actual school's approved subject offering.

### 25.3 Mapping and production implications

- This is direct Ministry evidence that Agricultural Science was listed from Y9 through Y13 in the 2022–2023 secondary TEST matrix; it is not evidence for Classes 1–8.
- The 2022–2023 table gives a better level-applicability baseline for TEST than the older annual-report fragments already recorded. Preserve the 2022–2023 source date and do not silently apply it as current 2026 approval.
- The school's actual approved subject offering is still required before generating school-specific subject worksheets.
- No exact achievement indicators were extracted in this pass. Do not fabricate codes or CLO wording from this subject/year table.
- The revised Years 1–4 English/Mathematics documents are evidenced as final and rolled out in 2023; Years 5–8 were still in Phase 2 trial in the report. Current 2026 controlled versions still need retrieval/confirmation.

**Progress control:** all 14 levels remain in the audit scope. Current full-year, all-subject, source-verified mappings remain **0 complete**; production eligibility remains **0**. This section adds a dated primary curriculum-status record and a secondary TEST subject/year matrix only; it does not mark any level production-ready.

**Next retrieval priority:** obtain the actual controlled Years 1–4 final syllabus and LN guides, then the current Years 5–8 Phase 2 final/trial status and controlled documents; separately obtain current controlled syllabi/prescriptions and indicator pages for Forms 3–7. Use FEMIS/Moodle or an authenticated Ministry/school copy where the public annual report points to controlled access.


## Section 26 — Public parliamentary index cross-check for newer Ministry reports

The Parliament of Fiji's current “Annual Reports & Other Reports” index was checked as a route to a later Ministry curriculum report: https://www.parliament.gov.fj/annual-reports-other-reports/

The visible index lists the Ministry of Education report under the 2022 section, while the 2023 section shown in the index lists other agencies and does not show a later Ministry of Education annual report. This is only an index observation; it is **not** proof that no newer Ministry report or curriculum update exists elsewhere. The 2022–2023 Ministry report therefore remains the newest Ministry curriculum-status report located through this public parliamentary index in this audit pass.

**Retrieval result:** no new controlled syllabus, scope-and-sequence, teacher-guide, or achievement-indicator document was found from this index. The access path identified by the Ministry report itself remains FEMIS/Moodle and school/district distribution.

**Next work:** continue source retrieval by individual subject and level, prioritising official Ministry-hosted syllabi/prescriptions and authenticated school copies. Keep every source's issue/revision date, exact printed indicator/CLO, code, page, and level. Where a controlled document is not publicly accessible, record the gap rather than deriving indicator text from an annual report.

**Progress control unchanged:** 14 levels remain in scope; full-year all-subject verified mappings **0 complete**; production eligibility **0**.


## Section 27 — Agricultural Science source-chain audit (Years 9–13)

This pass focused on Agricultural Science because it is a named secondary subject in the Ministry's TEST curriculum and because the actual syllabus/teacher-guide files are still needed before any worksheet mapping.

### 27.1 Ministry evidence by year

| Year | Ministry evidence located | What it establishes | What it does not establish |
|---|---|---|---|
| Year 9 | 2018–2019 Annual Report says the Year 9 Agricultural Science syllabus and textbook were reviewed and implemented in schools in 2018; a Year 9 Agricultural Science Teacher's Guide was developed and implemented in schools. | A Year 9 syllabus/textbook/guide existed and was implemented in that reporting period. | It does not expose the guide's indicator text or prove the current 2026 version. |
| Year 10 | 2016–2017 Annual Report records the Year 10 syllabus as reviewed and a revised Year 10 textbook in trial for 2018. | Historical Year 10 curriculum development. | Not a current syllabus or indicator source. |
| Year 11 | 2018–2019 Annual Report says the Year 11 syllabus and textbook were reviewed for 2020 implementation and Year 11 scoping and sequence was reviewed in 2019. | Historical revision work and a scope-and-sequence review. | Does not provide the resulting approved sequence or exact outcomes. |
| Years 12–13 | 2018–2019 Annual Report says assessment guidelines for Years 12 and 13 were developed and implemented. | Assessment guidance existed for these years. | Assessment guidelines are not the full syllabus or achievement-indicator set. |
| Years 9–13 | Ministry 2020–2021 Annual Report's TEST student table reports Agricultural Science enrolments in Years 9, 10, 11, 12 and 13. The Ministry's 2022–2023 “Subjects Offered” table also lists Agricultural Science across Years 9–13. | The subject was present in the Ministry's secondary TEST programme across those year levels in those reporting periods. | Neither table proves every school's approved subject offering or provides outcomes. |

Sources:
- Ministry, *Annual Report 2018–2019*, printed p.75, Table 68 and accompanying paragraph: https://www.education.gov.fj/wp-content/uploads/2024/06/Ministry-of-Education-Heritage-and-Arts-Annual-Report-2018%E2%80%932019.pdf (search evidence: turn971592search0).
- Ministry, *Annual Report 2016–2017*, printed p.59, TEST curriculum review table: https://www.education.gov.fj/wp-content/uploads/2022/06/MEHA-Annual-Report-2016-2017.pdf (search evidence: turn971592search1).
- Ministry, *Annual Report 2020–2021*, printed p.60, Table 24: https://www.education.gov.fj/wp-content/uploads/2024/06/Ministry-of-Education-Heritage-and-Arts-Annual-Report-2020%E2%80%932021.pdf (search evidence: turn971592search3).
- Ministry, *Annual Report 2022–2023*, printed p.114, “Subjects Offered” (recorded in Section 25).

### 27.2 Exact indicator extraction result

**No exact Agricultural Science achievement indicator, CLO, learning outcome code, or full outcome wording was extracted in this pass.** The Ministry annual reports are programme-status evidence only. They are not acceptable substitutes for the controlled syllabus, prescription, scope-and-sequence, or teacher guide.

The Ministry's 2018–2019 report confirms that a Year 9 teacher guide was distributed/implemented, but a public Ministry-hosted copy was not located in the targeted search. The report also refers to Year 11 scope-and-sequence review and Years 12–13 assessment guidelines, but the actual files were not retrieved. The exact current 2026 versions remain unconfirmed.

### 27.3 PacEdu mapping disposition

- Keep Agricultural Science out of Classes 1–8.
- Retain Years 9–13 as **Ministry-reported secondary subject applicability**, dated to the cited reports; do not silently treat this as the school's 2026 approved offering.
- Do not generate any Agricultural Science worksheet from the annual-report summaries.
- Await controlled Year 9 and Year 11 syllabus/guide files and Years 12–13 syllabus plus assessment documents. Extract each printed code and indicator verbatim with page and version metadata.
- If the school does not offer Agricultural Science at a particular year, exclude it from school production even if the Ministry programme table lists it.

**Next targeted source retrieval:** the Ministry/TEST or authenticated school-distributed Year 9 Agricultural Science Teacher's Guide, the reviewed Year 11 syllabus and scoping-and-sequence, and current Years 12–13 syllabus/assessment guidelines.

**Progress control:** this pass improves the dated source chain and level applicability only. Exact Agricultural Science indicators extracted in this pass: **0**. Full-year, all-subject, source-verified mappings across the 14 levels remain **0 complete**; production eligibility remains **0**.


## Section 28 — Home Economics source-chain audit (Years 9–13)

This pass audits the Ministry's Home Economics subject record and identifies the controlled documents still needed for exact outcome extraction.

### 28.1 Current subject structure and assessment by year (dated Ministry evidence)

The Ministry's 2022–2023 Annual Report, printed page 115, “Subjects Offered”, lists Home Economics as follows:

| Year | Ministry-recorded assessment | Ministry description |
|---|---|---|
| Year 9 | CBA | Integrated/amalgamated subject |
| Year 10 | CBA | Same subject |
| Year 11 | CBA | Same subject |
| Years 12–13 | CAT & examinations | Same subject |

The report explains that the integrated Home Economics subject combines three areas: **Clothing and Textiles; Food and Nutrition; and Home Management**. Preserve this as the Ministry's reported subject structure for the 2022–2023 period. It is not proof of the actual school's current subject offering and does not provide the syllabus indicators.

Source: Ministry of Education, *Annual Report 2022–2023*, printed p.115, “Subjects Offered”: https://www.parliament.gov.fj/wp-content/uploads/2025/04/Ministry-of-Education-Annual-Report-2022%E2%80%932023.pdf (search evidence: turn946627search0).

### 28.2 Historical development and document status

| Year/period | Ministry evidence | Evidence boundary |
|---|---|---|
| Year 9 | 2018–2019 Annual Report says the Year 9 Home Economics syllabus was reviewed in 2018. | Review record only; not the syllabus or its indicators. |
| Year 11 | 2018–2019 report lists a Year 11 Home Economics textbook reviewed/developed in 2019. | Textbook evidence, not the current syllabus. |
| Year 11 | 2020–2021 Annual Report records Year 11 textbook review in 2020 and implementation in 2021; an instructional/IA guide was designed and circulated to schools. | Establishes a guide distribution event; the guide itself and its outcomes have not been retrieved. |
| Year 12 | 2020–2021 report says Year 12 syllabus questionnaires were analysed and a report submitted. | Review activity only; does not identify the final approved syllabus. |
| Years 9–13 | COVID-19 curriculum alignment materials for Years 9–13 were compiled and sent to schools in the 2020–2021 reporting period. | Emergency alignment resources are not automatically the full approved syllabus or permanent achievement indicators. |
| Years 9–13 | 2021–2022 report says TEST textbooks were amended across all year levels 9–13; Home Economics Year 11 textbook review/implementation and Year 11 instructional guide circulation are specifically noted. | Textbook and guide status; no indicator wording in the report. |
| Year 12 | 2022–2023 report records analysis of Year 12 Home Economics syllabus questionnaires as part of syllabus review. | Review evidence; current approved version and outcomes remain unverified. |

Sources:
- Ministry, *Annual Report 2018–2019*, printed p.69, Table 60: https://www.education.gov.fj/wp-content/uploads/2024/06/Ministry-of-Education-Heritage-and-Arts-Annual-Report-2018%E2%80%932019.pdf (search evidence: turn644428search0).
- Ministry, *Annual Report 2020–2021*, printed p.56, Table 20: https://www.parliament.gov.fj/wp-content/uploads/2023/09/Ministry-of-Education-Heritage-and-Arts-Annual-Report-2020%E2%80%932021.pdf (search evidence: turn946627search4).
- Ministry, *Annual Report 2021–2022*, printed p.60, Table 23: https://www.parliament.gov.fj/wp-content/uploads/2025/04/Ministry-of-EducationHeritage-and-Arts-Annual-Report-2021%E2%80%932022.pdf (search evidence: turn946627search2).
- Ministry, *Annual Report 2022–2023*, printed p.118, Curriculum Review: https://www.parliament.gov.fj/wp-content/uploads/2025/04/Ministry-of-Education-Annual-Report-2022%E2%80%932023.pdf (search evidence: turn946627search3).

### 28.3 Exact indicator extraction result

**No exact Home Economics achievement indicators, CLOs, learning outcome codes, or full outcome statements were extracted in this pass.** The annual reports establish subject structure, assessment mode, and curriculum-development activity; they do not contain the controlled year-level syllabus outcomes.

A Ministry-hosted copy of the current Years 9–13 Home Economics syllabus, the Year 11 instructional guide, and the final Year 12/13 syllabus and assessment documents were not located in this targeted public search. The Ministry's annual-report references to a guide being circulated to schools point to school/district distribution or controlled Ministry channels as the next retrieval route.

### 28.4 PacEdu mapping disposition

- Preserve the exact subject title **Home Economics**.
- Preserve the three Ministry-described integrated areas: Clothing and Textiles; Food and Nutrition; Home Management.
- Record Years 9–11 as CBA and Years 12–13 as CAT & examinations, dated to the 2022–2023 report.
- Do not create three separate school subjects unless the school's approved offering explicitly lists them separately.
- Do not infer indicators from textbook titles, examination modes, annual-report descriptions, or practical activity examples.
- Keep the school-specific subject offering gate open; Ministry-wide TEST listings do not establish which subjects this school has approved or timetabled.
- Await controlled syllabus/guide versions with issue dates, exact outcomes, codes, and page numbers before worksheet generation.

**Next targeted retrieval:** current Home Economics syllabus for Years 9–13; Year 11 instructional guide circulated by the Ministry; Year 12/13 syllabus and assessment specifications; and any official revised subject scope-and-sequence.

**Progress control:** exact Home Economics indicators extracted in this pass: **0**. Full-year, all-subject, source-verified mappings across the 14 levels remain **0 complete**; production eligibility remains **0**.


## Section 29 — Office Technology source-chain audit (Years 9–13)

### 29.1 Ministry subject applicability and assessment

The Ministry's 2022–2023 Annual Report, printed page 115, lists Office Technology across Years 9–13:
- Years 9–10: CBA; the report remarks that Office Technology was introduced to align with Secretarial Studies.
- Year 11: CBA.
- Years 12–13: CAT and examinations.

The same report's Table 65 records student participation in Office Technology for each of Years 9–13. This corroborates programme delivery during the reporting period, but does not prove that the user's school currently offers it.

Source: Ministry of Education, *Annual Report 2022–2023*, printed p.115, “Subjects Offered” and Table 65: https://www.parliament.gov.fj/wp-content/uploads/2025/04/Ministry-of-Education-Annual-Report-2022%E2%80%932023.pdf (search evidence: turn370204search5).

### 29.2 Development and controlled-document status

The Ministry's 2020–2021 Annual Report (Table 20, printed p.56) records:
- Office Technology textbooks amended for Years 9–13;
- reviewed Year 11 resources implemented in schools;
- a Year 12 activity book developed;
- Year 12 syllabus questionnaires analysed;
- Year 12 and 13 instructional/IA guides developed and circulated to schools;
- Office Technology Level 1 and Level 2 national qualifications developed and approved by the National Qualifications Council;
- COVID-19 curriculum alignment materials for Years 9–13 compiled and sent to schools.

The Ministry's 2021–2022 Annual Report (Table 23, printed p.60) repeats the Office Technology Year 11 resource implementation, Year 12 activity book development, Year 12 syllabus questionnaire analysis, Years 12–13 guide circulation, and Level 1/2 qualification status.

Sources:
- Ministry, *Annual Report 2020–2021*, Table 20, printed p.56: https://www.parliament.gov.fj/wp-content/uploads/2023/09/Ministry-of-Education-Heritage-and-Arts-Annual-Report-2020%E2%80%932021.pdf (search evidence: turn370204search0).
- Ministry, *Annual Report 2021–2022*, Table 23, printed p.60: https://www.parliament.gov.fj/wp-content/uploads/2025/04/Ministry-of-EducationHeritage-and-Arts-Annual-Report-2021%E2%80%932022.pdf (search evidence: turn370204search1).

These are Ministry development and distribution records. The reports do not reproduce the controlled Office Technology syllabus, activity book, guide, or exact year-level outcomes. The Year 12 questionnaire analysis is evidence of review activity, not proof of the final approved syllabus. The National Qualifications Council approval relates to qualifications and must not be conflated with approval of the school syllabus or its achievement indicators.

### 29.3 Exact indicator extraction result

**No exact Office Technology indicator, CLO, learning outcome code, or full outcome statement was extracted in this pass.** A current controlled Years 9–13 syllabus/prescription and the circulated Years 12–13 instructional guides were not located in the targeted public Ministry search.

### 29.4 PacEdu mapping disposition

- Preserve the exact subject title **Office Technology**.
- Retain Years 9–10, Year 11, and Years 12–13 as Ministry-reported applicability and assessment bands from the 2022–2023 report.
- Keep the report's Secretarial Studies alignment remark as context only; do not rename the subject without an approved syllabus or school subject list.
- Do not use the Level 1/2 qualification approval as a proxy for syllabus indicator verification.
- Do not generate worksheets from annual-report activity descriptions, textbook amendments, or assessment categories.
- Obtain the current controlled syllabus and exact year-level outcome pages, plus the Years 12–13 guides, before mapping. Confirm the school's approved offering separately.

**Next targeted retrieval:** official Office Technology syllabi/prescriptions for Years 9–13, the Year 11 reviewed resources, Year 12 activity book, and Years 12–13 instructional guides; record version/date, exact code and wording, and page.

**Progress control:** exact Office Technology indicators extracted in this pass: **0**. Full-year, all-subject, source-verified mappings across the 14 levels remain **0 complete**; production eligibility remains **0**.


## Section 30 — Computer Studies source-chain audit (Years 11–13)

### 30.1 Ministry subject applicability and assessment

The Ministry's 2022–2023 Annual Report, printed page 115, “Subjects Offered”, lists Computer Studies under Computer Education:
- Year 11 — CBA;
- Years 12–13 — CAT and examinations.

The same report's Table 65 records Computer Studies student participation in Years 11, 12 and 13, with no Year 9 or Year 10 enrolments listed. The 2020–2021 Ministry report likewise lists Computer Studies enrolments only for Years 11–13. This is Ministry programme evidence for those reporting periods, not proof of the user's school's approved current offering.

Sources:
- Ministry, *Annual Report 2022–2023*, printed p.115: https://www.parliament.gov.fj/wp-content/uploads/2025/04/Ministry-of-Education-Annual-Report-2022%E2%80%932023.pdf (search evidence: turn786339search0).
- Ministry, *Annual Report 2020–2021*, printed p.59, Table 24: https://www.education.gov.fj/wp-content/uploads/2024/06/Ministry-of-Education-Heritage-and-Arts-Annual-Report-2020%E2%80%932021.pdf (search evidence: turn982660search5).

### 30.2 Development and controlled-document status

The Ministry's 2016–2017 Annual Report records:
- Year 12 Computer Studies syllabus review meetings conducted with the curriculum workgroup;
- Year 11 Computer Studies textbook review;
- development of a Year 11 practical book.

The Ministry's 2018–2019 Annual Report then records a Year 11 syllabus review and textbooks reviewed/developed for Years 11 and 12. It also states that TEST resources were still in progress and Year 11 curriculum vetting was ongoing at that reporting point.

Sources:
- Ministry, *Annual Report 2016–2017*, printed p.59, TEST curriculum review/textbooks table: https://www.education.gov.fj/wp-content/uploads/2022/06/MEHA-Annual-Report-2016-2017.pdf (search evidence: turn982660search1).
- Ministry, *Annual Report 2018–2019*, printed p.69, Table 60: https://www.education.gov.fj/wp-content/uploads/2024/06/Ministry-of-Education-Heritage-and-Arts-Annual-Report-2018%E2%80%932019.pdf (search evidence: turn982660search0).

The Ministry's 2020–2021 Annual Report confirms external examination papers were prepared for Computer Studies at Years 12 and 13 and records Year 12 and Year 13 examination participation/results. This demonstrates examination administration, not the contents or approval date of the current syllabus.

Source: Ministry, *Annual Report 2020–2021*, printed pp.57–59, Tables 21–24: https://www.parliament.gov.fj/wp-content/uploads/2023/09/Ministry-of-Education-Heritage-and-Arts-Annual-Report-2020%E2%80%932021.pdf (search evidence: turn786339search1; turn982660search2; turn982660search5).

### 30.3 Exact indicator extraction result

**No exact Computer Studies achievement indicator, CLO, learning outcome code, or full outcome statement was extracted in this pass.** The annual reports establish subject/year bands, historical syllabus review, textbook/practical-book development and examination administration. They do not reproduce the controlled syllabus or its year-level learning outcomes.

The current controlled Years 11–13 Computer Studies syllabus/prescription, Year 11 practical book, Years 11–12 textbooks and any Years 12–13 subject guide were not located in this targeted public search. The 2016–2017 report's “Year 12 syllabus review” is a review activity, not evidence that the final syllabus was approved. The 2018–2019 “Year 11 syllabus reviewed” record is historical and does not establish the version in force in 2026.

### 30.4 PacEdu mapping disposition

- Preserve the exact subject title **Computer Studies** and Ministry department **Computer Education**.
- Retain Year 11 (CBA) and Years 12–13 (CAT and examinations) as dated Ministry-reported assessment bands from 2022–2023.
- Do not infer a Year 9 or Year 10 offering from general technology or digital-literacy themes; the Ministry TEST records examined here list Computer Studies only at Years 11–13.
- Do not derive indicators from textbook titles, practical-book references, examination papers or results tables.
- Obtain the current controlled syllabus/prescription and year-specific outcomes before mapping. Confirm the actual school's approved subject offering separately.

**Next targeted retrieval:** current Computer Studies syllabus/prescription for Years 11–13; Year 11 practical book; Years 11–12 textbooks; and any official Year 12/13 teaching/assessment guides. Record each document's issue/revision date, exact printed indicator/CLO, code and page.

**Progress control:** exact Computer Studies indicators extracted in this pass: **0**. Full-year, all-subject, source-verified mappings across the 14 levels remain **0 complete**; production eligibility remains **0**.


## Section 31 — Industrial Arts: Basic Technology and Basic Graphics Technology (Years 9–10)

### 31.1 Ministry subject applicability and assessment

The Ministry's 2022–2023 Annual Report, printed page 115, lists both subjects under Industrial Arts:
- **Basic Technology** — Years 9 and 10; CBA; incorporates woodwork, metalwork and technical drawing.
- **Basic Graphics Technology** — Years 9 and 10; CBA; incorporates technical drawing and graphics.

The same report's Table 65 reports Industrial Arts student participation in Years 9–13 as a combined department total. It does not split student counts by Basic Technology versus Basic Graphics Technology, so those totals must not be used to estimate subject-specific enrolment.

Source: Ministry of Education, *Annual Report 2022–2023*, printed p.115, “Subjects Offered” and Table 65: https://www.parliament.gov.fj/wp-content/uploads/2025/04/Ministry-of-Education-Annual-Report-2022%E2%80%932023.pdf (search evidence: turn333023search12).

### 31.2 Historical development and examination evidence

- The Ministry's January–July 2016 Annual Report records Year 9 review activity for Basic Technology and Basic Graphics Technology, including textbook review work. This is historical development evidence, not the current syllabus. Source: printed p.45, Chapter 9 / TEST curriculum table: https://www.parliament.gov.fj/wp-content/uploads/2018/03/Ministry-of-Education-Heritage-and-Arts-AR-January-July-2016.pdf (search evidence: turn333023search15).
- The Ministry's 2019–2020 Annual Report lists Basic Technology and Basic Graphics Technology as Year 9–10 examination papers in its TEST examination table. Source: printed p.58, Table 19: https://www.parliament.gov.fj/wp-content/uploads/2023/09/Ministry-of-Education-Heritage-and-Arts-Annual-Report-2019%E2%80%932020.pdf (search evidence: turn333023search17).
- The Ministry's 2020–2021 Annual Report again lists both subjects for Years 9 and 10 in the TEST examination-paper table, with no Year 12/13 external paper. Source: printed p.57, Table 21: https://www.parliament.gov.fj/wp-content/uploads/2023/09/Ministry-of-Education-Heritage-and-Arts-Annual-Report-2020%E2%80%932021.pdf (search evidence: turn333023search16).
- The Ministry's 2021–2022 Annual Report likewise lists both subjects for Years 9 and 10 in Table 24. Source: printed p.62: https://www.parliament.gov.fj/wp-content/uploads/2025/04/Ministry-of-EducationHeritage-and-Arts-Annual-Report-2021%E2%80%932022.pdf (search evidence: turn333023search13).
- The Ministry's 2022–2023 report's Table 67 lists both as Year 9–10 papers with “NA” in the Years 12–13 external examination total. Source: printed p.118 (search evidence: turn333023search14).

### 31.3 Exact indicator extraction result

**No exact Basic Technology or Basic Graphics Technology achievement indicator, CLO, learning outcome code, or full outcome statement was extracted in this pass.** The annual reports establish the Ministry's subject titles, broad integrated content areas, Year 9–10 applicability and assessment/examination administration. They do not reproduce the controlled syllabi or year-level outcome pages.

The targeted public search did not locate current Ministry-hosted Year 9 and Year 10 syllabi, prescriptions, scope-and-sequence documents, or teacher guides for either subject. The 2016 textbook review entry and subsequent examination tables cannot substitute for those documents.

### 31.4 PacEdu mapping disposition

- Preserve **Basic Technology** and **Basic Graphics Technology** as two separate Ministry subject titles.
- Retain both at Years 9–10 only as Ministry-reported TEST applicability in the cited reporting periods.
- Preserve the Ministry's content descriptions as broad subject context, not as learning outcomes or indicators.
- Do not infer specific competencies (e.g. tool use, drawing conventions, workshop safety, design tasks) unless they are explicitly stated in the controlled syllabus/guide.
- Do not use the combined Industrial Arts enrolment totals as subject-specific student counts.
- Confirm whether the school actually offers one or both subjects in Years 9–10 before school-specific production.

**Next targeted retrieval:** controlled Basic Technology and Basic Graphics Technology syllabi/prescriptions for Years 9 and 10, year-level scope-and-sequence, teacher guides, and assessment specifications. Record exact version/date, printed code, verbatim indicator/CLO, and page.

**Progress control:** exact indicators extracted in this pass: **0** for Basic Technology and **0** for Basic Graphics Technology. Full-year, all-subject, source-verified mappings across the 14 levels remain **0 complete**; production eligibility remains **0**.


## Section 32 — Industrial Arts: Applied Technology and Technical Drawing (Years 11–13)

### 32.1 Ministry subject applicability and assessment

The Ministry's 2022–2023 Annual Report, printed page 115, “Subjects Offered”, distinguishes the two Year 11–13 Industrial Arts subjects:

| Subject | Year 11 | Years 12–13 | Ministry description |
|---|---|---|---|
| Applied Technology | CBA | CAT and examinations | Incorporated metalwork and engineering technology |
| Technical Drawing | CBA | CAT and examinations | Listed separately; Introduction to Technology phased out |

Source: Ministry of Education, *Annual Report 2022–2023*, printed p.115: https://www.parliament.gov.fj/wp-content/uploads/2025/04/Ministry-of-Education-Annual-Report-2022%E2%80%932023.pdf (search evidence: turn512860search0).

The Ministry's Table 67 (printed p.118) lists Applied Technology and Technical Drawing examination papers for Years 11–13, with two papers prepared for the 2023 Year 12/13 examination cycle for each subject. This is examination administration evidence, not the syllabus or its outcomes. Source: same report, printed p.118 (search evidence: turn512860search2).

### 32.2 Historical development and examination evidence

- The Ministry's 2016–2017 Annual Report records Year 13 “Introduction to Technology” as a new syllabus for Applied Technology/Technical Drawing, and records textbook development/review activity for Industrial Arts. It also says TEST prescriptions were reviewed and syllabi developed in alignment with the Fiji National Curriculum Framework. This is historical development evidence; the report's wording does not provide the later separate Applied Technology and Technical Drawing outcome sets. Source: printed p.59, Chapter 9 / TEST Curriculum Reviews and Textbooks Developed: https://www.education.gov.fj/wp-content/uploads/2022/06/MEHA-Annual-Report-2016-2017.pdf (search evidence: turn808538search1).
- The Ministry's 2019–2020 Annual Report lists both Applied Technology and Technical Drawing for Years 11–13 in the TEST examination-paper table, including Year 12/13 examination papers. Source: printed p.58, Table 19: https://www.education.gov.fj/wp-content/uploads/2024/06/Ministry-of-Education-Heritage-and-Arts-Annual-Report-2019%E2%80%932020.pdf (search evidence: turn512860search5).
- The Ministry's 2020–2021 Annual Report again lists both subjects for Years 11–13 in the TEST examination-paper table, with two external papers for Years 12 and 13 in each subject. Source: printed p.57, Table 21: https://www.education.gov.fj/wp-content/uploads/2024/06/Ministry-of-Education-Heritage-and-Arts-Annual-Report-2020%E2%80%932021.pdf (search evidence: turn512860search3).

### 32.3 Exact indicator extraction result

**No exact Applied Technology or Technical Drawing achievement indicator, CLO, learning outcome code, or full outcome statement was extracted in this pass.** The Ministry reports establish the year bands, assessment modes, broad subject description, historical curriculum-development activity, and examination administration. They do not reproduce the controlled Years 11, 12 and 13 syllabi or indicator pages.

The targeted public search did not locate current Ministry-hosted syllabi/prescriptions, year-level scope-and-sequence, teacher guides, or assessment specifications for either subject. The 2016–2017 “Introduction to Technology” record must not be used as if it were the current Technical Drawing syllabus; the 2022–2023 report explicitly says Introduction to Technology was phased out.

### 32.4 PacEdu mapping disposition

- Preserve **Applied Technology** and **Technical Drawing** as separate Ministry subject titles for Years 11–13.
- Record Year 11 as CBA and Years 12–13 as CAT and examinations, dated to the 2022–2023 Ministry report.
- Keep the report's metalwork/engineering description for Applied Technology as broad subject context only; it is not an achievement indicator.
- Record that Introduction to Technology was phased out according to the 2022–2023 report; do not generate it as a separate subject.
- Do not infer indicators from historical subject names, examination paper tables, or broad content descriptions.
- Confirm the actual school's approved subject offering separately before generating school-specific worksheets.

**Next targeted retrieval:** current controlled Applied Technology and Technical Drawing syllabi/prescriptions for Years 11, 12 and 13; year-level scope-and-sequence; teacher guides; and CAT/examination assessment specifications. Record issue/revision date, exact printed code, verbatim indicator/CLO, and page for each level.

**Progress control:** exact Applied Technology indicators extracted in this pass: **0**; exact Technical Drawing indicators extracted: **0**. Full-year, all-subject, source-verified mappings across the 14 levels remain **0 complete**; production eligibility remains **0**.


## Section 33 — Secondary mainstream subjects: English, Mathematics, Biology, Chemistry and Physics

This pass records Ministry evidence for the mainstream secondary subjects and separates syllabus-development history, assessment/examination records, supplementary teaching resources, and actual indicator documents.

### 33.1 English and Mathematics — Years 9–13

**English**
- The Ministry's 2016–2017 Annual Report lists a new Year 13 English syllabus and the associated *English Communications Year 13* resource.
- The 2018–2019 Annual Report records 160 Year 13 English teachers trained in the new syllabus. It also records transition workshops for Year 9 English teachers.
- The 2020–2021 Annual Report lists English among the Year 12 and Year 13 external examination subjects.
- The Ministry's 2016 Free Educational Resources Policy appendix lists historical Year 9 and Year 10 English textbooks and Year 12/13 prescribed reading resources. Those appendices are explicitly 2016 textbook lists, not current syllabi.

**Mathematics**
- The 2016–2017 Annual Report lists a new Year 13 Mathematics syllabus and a Year 13 Mathematics resource.
- The 2018–2019 Annual Report records 148 Year 13 Mathematics teachers trained in the new syllabus and Year 9 Mathematics transition workshops.
- The 2020–2021 Annual Report says the Years 11–13 Mathematics curriculum accommodated Applied Mathematics and Life Skills Mathematics; Life Skills Mathematics was piloted in Year 11 in 21 schools. Table 19 reports 1,125 of 2,237 Year 11 students in the pilot schools taking Life Mathematics (49.7%) and 1,112 taking Applied Mathematics (50.3%). This is a dated pilot snapshot, not evidence that the same course labels or curriculum are unchanged in 2026.
- The Ministry's 2022–2023 Annual Report describes Years 11–13 as offering Life Mathematics and Pure Mathematics; Year 12 Life Mathematics was rolled out after piloting. This shows a later pathway structure than the 2020–2021 report. Do not combine Life Skills/Applied Mathematics and Life/Pure Mathematics as if they were identical or assume the earlier labels remain current.
- The actual Year 11–13 course choice, current syllabus version, and year-level learning outcomes still need controlled confirmation.

Sources:
- Ministry, *Annual Report 2016–2017*, printed p.50, new syllabi list: https://www.education.gov.fj/wp-content/uploads/2022/06/MEHA-Annual-Report-2016-2017.pdf (turn802402search16 / turn464363search2).
- Ministry, *Annual Report 2018–2019*, printed p.63, Table 50 and transition workshop: https://www.education.gov.fj/wp-content/uploads/2024/06/Ministry-of-Education-Heritage-and-Arts-Annual-Report-2018%E2%80%932019.pdf (turn464363search0).
- Ministry, *Annual Report 2020–2021*, printed pp.51–53, examination list and Mathematics pilot: https://www.education.gov.fj/wp-content/uploads/2024/06/Ministry-of-Education-Heritage-and-Arts-Annual-Report-2020%E2%80%932021.pdf (turn802402search12, turn102364search0, turn102364search1).
- Ministry, *Annual Report 2022–2023*, printed p.99, Life/Pure Mathematics status: https://www.parliament.gov.fj/wp-content/uploads/2025/04/Ministry-of-Education-Annual-Report-2022%E2%80%932023.pdf (turn802402search14).
- Ministry, *Policy on Free Educational Resources*, 2016 secondary textbook lists, printed pp.14, 16, 19 and 21: https://www.education.gov.fj/wp-content/uploads/2022/11/Policy_on_Free_Educational_Resources_FINAL.pdf (turn621053search0, turn621053search2, turn621053search3, turn464363search3).

### 33.2 Biology, Chemistry and Physics — Years 11–13

The Ministry's 2016–2017 Annual Report lists new Year 13 syllabi for Biology, Chemistry and Physics and corresponding Year 13 textbook/resource development. The 2018–2019 Annual Report records subject-specific Year 13 teacher training: Biology 163, Chemistry 163 and Physics 131 teachers. It also records Biology, Chemistry and Physics laboratory manuals and teacher guides for Years 11–12 among resources developed for 2020.

The Ministry's 2020–2021 Annual Report includes Biology in its Year 12 and Year 13 external examination list; the report's Year 12/13 examination and curriculum records are evidence of subject delivery and assessment. The 2016 Free Educational Resources Policy lists historical Year 12 and Year 13 Biology, Chemistry and Physics textbooks/laboratory resources. These textbook lists and lab manuals do not constitute current syllabus indicators.

Sources:
- Ministry, *Annual Report 2016–2017*, printed p.50: https://www.education.gov.fj/wp-content/uploads/2022/06/MEHA-Annual-Report-2016-2017.pdf (turn802402search16 / turn464363search2).
- Ministry, *Annual Report 2018–2019*, printed pp.63–64, Tables 50 and 52: https://www.education.gov.fj/wp-content/uploads/2024/06/Ministry-of-Education-Heritage-and-Arts-Annual-Report-2018%E2%80%932019.pdf (turn464363search0, turn464363search1).
- Ministry, *Annual Report 2020–2021*, printed p.51, external examination list: https://www.education.gov.fj/wp-content/uploads/2024/06/Ministry-of-Education-Heritage-and-Arts-Annual-Report-2020%E2%80%932021.pdf (turn802402search12).
- Ministry, *Policy on Free Educational Resources*, 2016 textbook appendix, printed pp.19 and 21: https://www.education.gov.fj/wp-content/uploads/2022/11/Policy_on_Free_Educational_Resources_FINAL.pdf (turn621053search2, turn464363search3).

### 33.3 Exact indicator extraction result

**No new exact secondary English, Mathematics, Biology, Chemistry or Physics achievement indicators/CLOs were extracted in this pass.** The sources retrieved establish syllabus-development events, teacher training, assessment pathways, examination administration, and textbook/laboratory-resource records. They do not reproduce the controlled year-level indicator pages.

For English, Mathematics, Biology, Chemistry and Physics, the current controlled syllabi/prescriptions for Years 9–13, with exact course variants and year-level outcome pages, remain to be obtained. For Biology/Chemistry/Physics, the Years 11–12 laboratory manuals and teacher guides referenced in the Ministry report are useful supplementary resources but cannot replace the syllabus. For Mathematics, the exact current Years 11–13 Life/Pure course specifications must be distinguished.

### 33.4 PacEdu mapping disposition

- Preserve Ministry subject names and year-level/course distinctions.
- Do not infer the current Year 11–13 Mathematics course from a 2020–2021 pilot or merge older course labels with the 2022–2023 Life/Pure pathway.
- Do not treat 2016 textbook lists, 2018–2019 teacher-training totals, laboratory manuals, or examination participation as achievement indicators.
- Obtain controlled syllabi and scope-and-sequence documents, recording course, year, revision date, printed code, verbatim indicator/CLO, and page.
- Confirm the school's approved offering and the Mathematics pathway selected for each year before school-specific worksheet generation.

**Progress control:** exact new indicators extracted in this pass: **0** for English, **0** for Mathematics, **0** for Biology, **0** for Chemistry, and **0** for Physics. Full-year, all-subject, source-verified mappings across the 14 levels remain **0 complete**; production eligibility remains **0**.
