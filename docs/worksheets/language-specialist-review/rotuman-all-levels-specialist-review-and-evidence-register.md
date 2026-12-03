# PacEdu Rotuman Language — All-Level Specialist Review and Evidence Register

**Scope:** ECE; Classes 1–8; Forms 3–7 (all 14 PacEdu levels)  
**Programme:** 2027 pilot  
**Status:** STAGING ONLY — EVIDENCE_PENDING — NOT_FOR_RELEASE  
**Owner:** PacEdu curriculum/worksheet team  
**Language gate:** Independent fluent Rotuman specialist approval required

## 1. Purpose

This register extends Rotuman language review beyond Class 3 to every PacEdu level in scope. It establishes a separate review and evidence record for each level, and prevents Rotuman content from being substituted with English, Fiji Hindi, Vosa Vakaviti or another language.

**This is not a Rotuman syllabus, a Ministry-approved progression, an indicator register, or a set of learner worksheets.** It is an evidence and specialist-review framework. Do not generate or label level-specific learner worksheets as curriculum-aligned until the relevant course, school offering, official sources and specialist-reviewed learning sequence have been confirmed.

## 2. Important Fiji curriculum evidence located

### 2.1 Education Act 2026

The Fiji Parliament-published Education Act 2026, section 23(3)(c), includes the formal learning of Vosa Vaka Viti, Hindi, Rotuman and other prescribed languages among the thematic areas the National Curriculum and Assessment Authority must ensure the curriculum covers.

Source: Fiji Parliament, *Education Act 2026*, section 23(3)(c):  
https://www.parliament.gov.fj/wp-content/uploads/2026/06/Act-5-Education-Act-2026.pdf

**Interpretation limit:** This is strong current statutory evidence that Rotuman is named for formal learning in Fiji's curriculum framework. It does not, by itself, specify the exact Rotuman syllabus, outcomes, content, teaching days, class-by-class progression, school offering or examination requirements. Obtain the current Authority/Ministry-approved curriculum instruments before claiming any of those details.

### 2.2 Ministry annual report evidence

The Ministry of Education, Heritage and Arts 2018–2019 Annual Report states that new Year 13 vernacular syllabi and textbooks had been developed for Urdu and Rotuman. Its curriculum-resource table also lists a Rotuman Culture Book for Years 1–8.

Source: Ministry of Education, Heritage and Arts, *Annual Report 2018–2019*, curriculum resources section (PDF page 65):  
https://www.education.gov.fj/wp-content/uploads/2024/06/Ministry-of-Education-Heritage-and-Arts-Annual-Report-2018%E2%80%932019.pdf

**Interpretation limit:** This is historical evidence of Ministry development activity and a Years 1–8 cultural resource. It is not proof that the listed book or syllabus remains the currently approved edition, that a language syllabus exists for every level, or that every school offers Rotuman.

### 2.3 Existing PacEdu concept draft

The repository's `docs/curriculum/fiji-15-subject-concept-distribution-draft.md` lists a separate Rotuman box and provisional learning-focus suggestions for Classes 1–8 and Forms 3–7. The file explicitly describes itself as a working concept draft, not an official syllabus or approved achievement-indicator map.

**Use:** The draft may guide questions for a specialist and curriculum officer. It must not be copied into official indicator fields or treated as a verified sequence.

### 2.4 Current implementation gap

The repository's `src/js/paceduFijiNineSubjectMapping.js` currently records Rotuman with empty worksheet and weekly arrays and status `missing`. The current Class 3 Rotuman specialist pack also records that no Rotuman worksheet files or Rotuman indicator register were found in the PR #406 changed-file inventory at its preparation.

**Conclusion:** Rotuman is named in national-level curriculum/legal evidence, but PacEdu's level-by-level implementation and source mapping are incomplete. Keep each level pending until its evidence is checked.

## 3. All-level coverage register

The following rows are the required PacEdu review coverage. The learning-focus text is a **PacEdu discussion prompt only**, derived from the existing internal concept draft where available. It is not an official outcome or a specialist-approved progression.

| PacEdu level | Provisional discussion focus only — not an official indicator | Evidence required before worksheet drafting | Current gate |
|---|---|---|---|
| ECE | Listening, oral interaction, familiar words, songs/rhyme and play-based cultural language experiences; no formal written test | Confirm whether/how Rotuman is included in the ECE programme; approved early-childhood guidance and community/specialist-approved oral resources | PENDING_EVIDENCE |
| Class 1 | Familiar oral vocabulary, greetings, simple phrases and sound awareness | Current approved Year/Class 1 language prescription; school offering; approved oral vocabulary and orthography guidance | PENDING_EVIDENCE |
| Class 2 | Familiar expressions, listening and simple retelling | Current approved Class 2 outcomes/materials; specialist-confirmed progression from Class 1 | PENDING_EVIDENCE |
| Class 3 | Familiar vocabulary and sentence patterns with a fluent model | Current approved Class 3 outcomes/materials; school offering; specialist-approved examples | PENDING_EVIDENCE |
| Class 4 | Oral storytelling and community-checked texts | Current approved Class 4 outcomes/materials; permissions and cultural review for texts | PENDING_EVIDENCE |
| Class 5 | Reading and writing only where approved orthography and materials are confirmed | Current approved literacy/orthography guidance, prescribed text and Class 5 outcomes | PENDING_EVIDENCE |
| Class 6 | Language structures, comprehension and communication | Current approved Class 6 syllabus/outcomes and specialist-checked progression | PENDING_EVIDENCE |
| Class 7 | Narrative/descriptive communication and cultural texts | Current approved Class 7 syllabus/outcomes, source texts and cultural review | PENDING_EVIDENCE |
| Class 8 | Formal language study only where the approved syllabus and qualified teacher are confirmed | Current approved Class 8 syllabus, examination/assessment requirements if applicable, school offering and teacher | PENDING_EVIDENCE |
| Form 3 | Formal Rotuman course outcomes only if an approved course is offered | Current approved Form 3/Year 9 syllabus, course code/title, outcomes, assessment and school subject selection | PENDING_EVIDENCE |
| Form 4 | Formal course-specific language/literature only where prescribed; no assumed enrichment substitution | Current approved Form 4/Year 10 syllabus, course code/title, examination/assessment requirements and school offering | PENDING_EVIDENCE |
| Form 5 | Senior course-specific language, literature and writing only where prescribed | Current approved Form 5/Year 11 syllabus and selected school course; assessment requirements and prescribed texts | PENDING_EVIDENCE |
| Form 6 | Advanced language/literature or research only as specified by the approved course | Current approved Form 6/Year 12 syllabus, course selection, assessment and prescribed resources | PENDING_EVIDENCE |
| Form 7 | Senior-level language/literature outcomes only as specified by the approved course | Current approved Form 7/Year 13 syllabus, examination specification, prescribed texts and assessment guidance | PENDING_EVIDENCE |

**Important level naming note:** Confirm the Ministry's official year/form labels and map them to PacEdu's internal level names before building the indicator register. Do not assume that a historical resource's “Year” label maps directly to every current PacEdu label without checking.

## 4. Specialist approval required at every level

A single general language approval is not enough. For each level and each file/version, the fluent Rotuman specialist must check:

- accepted written orthography, spelling, diacritics, punctuation and any approved variants;
- pronunciation guidance and sound examples where included;
- natural vocabulary, grammar, idiom and sentence structure;
- age/developmental appropriateness and progression from the prior level;
- cultural accuracy, community protocols, names, stories, songs and permissions;
- clarity of learner instructions and read-aloud suitability;
- each Copper, Bronze, Silver and Gold version separately;
- teacher-only answers, marking guidance and acceptable alternative responses;
- accessibility routes (oral response, pointing, drawing, AAC/symbol selection, eye gaze, practical demonstration or scribed response where suitable);
- accuracy of any translation/adaptation from the approved source text.

Record the specialist's name, competence/experience, orthographic convention, date, exact file path, commit/version, decision, corrections and recheck. Mark unresolved matters `QUERY_HOLD`.

## 5. Separate indicator registers

Create one independent Rotuman indicator register for each level only after official curriculum evidence is obtained:

- `docs/curriculum/indicators/rotuman/ece-rotuman-indicator-register.md`
- `docs/curriculum/indicators/rotuman/class1-rotuman-indicator-register.md`
- `docs/curriculum/indicators/rotuman/class2-rotuman-indicator-register.md`
- `docs/curriculum/indicators/rotuman/class3-rotuman-indicator-register.md`
- `docs/curriculum/indicators/rotuman/class4-rotuman-indicator-register.md`
- `docs/curriculum/indicators/rotuman/class5-rotuman-indicator-register.md`
- `docs/curriculum/indicators/rotuman/class6-rotuman-indicator-register.md`
- `docs/curriculum/indicators/rotuman/class7-rotuman-indicator-register.md`
- `docs/curriculum/indicators/rotuman/class8-rotuman-indicator-register.md`
- `docs/curriculum/indicators/rotuman/form3-rotuman-indicator-register.md`
- `docs/curriculum/indicators/rotuman/form4-rotuman-indicator-register.md`
- `docs/curriculum/indicators/rotuman/form5-rotuman-indicator-register.md`
- `docs/curriculum/indicators/rotuman/form6-rotuman-indicator-register.md`
- `docs/curriculum/indicators/rotuman/form7-rotuman-indicator-register.md`

These are planned paths, not files claimed to exist. Do not create empty or placeholder registers merely to make a file count. Each register must include exact official source title, edition/version, page/section, URL, verified wording, school/course applicability, mapping rationale and review status. Where no official indicator is located, any PacEdu suggestion must be explicitly labelled `PACEDU_SUGGESTED — NOT OFFICIAL` and `SOURCE_VERIFIED: NO`.

For ECE, use the relevant Foundation Areas of Learning and Development and developmentally appropriate observation/play evidence. Do not impose formal worksheet testing or four ranked ability groups on ECE learners.

## 6. Worksheet production requirements once evidence is approved

For every applicable level/course and every actual school teaching day:

- three sequential batches: Days 1–50, Days 51–100, and Days 101–115;
- complete and audit one batch before beginning the next;
- four separate standalone school-age pathway worksheets per applicable day: Copper, Bronze, Silver and Gold;
- separate teacher-only answer key/marking guide;
- a separate indicator register for each level/course;
- clear learner metadata, exact indicator/source traceability, objective, full instructions, response space and accessible response options;
- age-appropriate timing labelled `PACEDU_SUGGESTED_TIME` unless an authoritative source specifies it;
- current approved Fiji school calendar dates only after the official calendar is obtained;
- explicit independent statuses for `SOURCE_VERIFIED`, `LANGUAGE_REVIEWED`, `USER_REVIEWED`, `TEACHER_REVIEWED`, `QUALITY_CHECKED` and `RELEASE_APPROVED`.

No placeholders, generic repeated content, generator-only records or unverified file counts satisfy completion. A specialist review template does not count as a worksheet or as completed production.

## 7. Required evidence collection checklist

- [ ] Obtain the current Authority/Ministry-approved Rotuman syllabus or prescription for every applicable year/form.
- [ ] Obtain current approved Rotuman learner textbooks, teacher guides, scope/sequence and assessment specifications.
- [ ] Confirm the current status/edition of the historic Rotuman Culture Book for Years 1–8.
- [ ] Confirm whether Rotuman is offered at each participating school and level; record school-specific exceptions.
- [ ] Confirm ECE applicability and the appropriate play-based approach.
- [ ] Confirm current senior course names, codes and examination requirements for Forms 3–7.
- [ ] Obtain an approved orthography reference and record community/variety decisions.
- [ ] Identify a fluent Rotuman specialist and a qualified teacher/curriculum reviewer for each level or a documented cross-level review plan.
- [ ] Build and independently verify the 14 level-specific indicator registers.
- [ ] Complete specialist and teacher reviews before any worksheet release.

## 8. Independent status controls

| Gate | Current all-level status |
|---|---|
| Rotuman named in Fiji statutory curriculum evidence | EVIDENCE_LOCATED — Education Act 2026 s.23(3)(c) |
| Historic Ministry Rotuman materials evidence | EVIDENCE_LOCATED — 2018–2019 Annual Report |
| Current approved syllabus/source for each of 14 PacEdu levels | NOT_YET_VERIFIED |
| Participating-school offering for each level | NOT_YET_VERIFIED |
| Specialist orthography/variety decision | PENDING_SPECIALIST |
| 14 level-specific official indicator registers | NOT_CREATED / PENDING_SOURCE |
| Complete 115-day batches for each applicable level | NOT_COMPLETE |
| Four pathway files and teacher guide per applicable school-age day | NOT_COMPLETE |
| Teacher review and independent quality checks | PENDING |
| Release approval | NO |
| Learner release | NOT_FOR_RELEASE |

## 9. Related specialist review pack

The existing [Class 3 Rotuman specialist review pack](class3-rotuman-language-specialist-review-pack.md) contains the detailed per-file language checklist, correction log and specialist declaration. Apply that review method to every level, while adding the level-specific progression and evidence requirements in this register.

## 10. Governance

This document is documentation-only. Keep changes in the existing staging branch. Do not merge PR #406, do not deploy production, do not replace the APK, and do not alter live learner data. The all-level Rotuman scope does not waive the project's 50 + 50 + 15 worksheet completion and audit gate.


## Ministry resource-list evidence addendum (3 December 2026)

This addendum records a further Ministry source located during the all-level review. It strengthens the resource inventory but does not establish current approved learning outcomes or indicators.

### Source record

- **Source:** Fiji Ministry of Education, *Policy on Free Educational Resources* (document URL: https://www.education.gov.fj/wp-content/uploads/2022/11/Policy_on_Free_Educational_Resources_FINAL.pdf).
- **Document appendix:** Appendix A, 2016 textbook list.
- **Evidence located:** The list identifies Rotuman resources for Year 1 (including *Rotuma 1 [T/G]* and a Year 1 workbook), Year 2 (including *Rotuma 2 [T/G]* and alphabet resources), Year 3 (including *Rotuma 3 – a‘fo‘oua* and additional reading/culture resources), and Year 8 (including *Rotuma 8 – a‘fo‘oua*, *Ag Fak Rotuma*, a Rotuman dictionary and Rotuman proverbs).
- **Evidence limits:** This is a historical resource list, not proof that each item remains current, is still prescribed, is available in every school, or defines the full teaching sequence. It does not provide a complete level-by-level set of measurable learning indicators for all 14 PacEdu levels.

### Required follow-up before drafting

1. Obtain the actual teacher guides, student books/workbooks and any current syllabus or course prescription for each applicable level.
2. Confirm publication/edition, language orthography, intended level, school availability and whether the resource is still approved.
3. Extract only outcomes and indicators that are explicitly present in an authoritative source; preserve exact wording and page references.
4. Where no official indicator is located, label any planning statement `PACEDU_SUGGESTED — NOT OFFICIAL` and keep `SOURCE_VERIFIED: NO`.
5. Do not infer a Year 4–7 progression, ECE formal course, or Forms 3–7 Rotuman course solely from the Year 1–3 and Year 8 resource entries.
6. Keep every worksheet and indicator register `NOT_FOR_RELEASE` until fluent Rotuman language review, curriculum verification, teacher review and the full 115-day batch gates are satisfied.

### Current decision

**Evidence inventory updated; curriculum indicators not yet verified; no Rotuman worksheets counted complete; no release approval granted.**


## Additional Ministry evidence: primary resource inventory and Year 13 syllabus record (3 December 2026)

This section records a second pass against Ministry-published source material. It is an evidence inventory only; it is not a curriculum map.

### Primary resource inventory in the Ministry's 2016 textbook list

The Ministry's *Policy on Free Educational Resources*, Appendix A (2016 textbook list), contains Rotuman resource entries in the primary-school section:

- **Year 1:** *Rotuma 1 [T/G]*, a Year 1 workbook, early reading materials and an alphabet chart/resource.
- **Year 2:** *Rotuma 2 [T/G]*, alphabet materials and additional named Rotuman reading/culture resources.
- **Year 3:** *Rotuma 3 – a‘fo‘oua*, named reading/culture resources, alphabet materials, a dictionary and proverbs.
- **Year 8:** *Rotuma 8 – a‘fo‘oua*, *Ag Fak Rotuma*, a Rotuman dictionary, *The Land Has Eyes* (film) and Rotuman proverbs.

**Source:** Fiji Ministry of Education, *Policy on Free Educational Resources*, Appendix A, 2016 textbook list, printed pages 7–9 (PDF pages 7–9). URL: https://www.education.gov.fj/wp-content/uploads/2022/11/Policy_on_Free_Educational_Resources_FINAL.pdf

### Senior-level evidence

The Ministry's *Annual Report 2018–2019*, in its section on new Year 13 vernacular syllabi, states that new syllabi and textbooks were developed for Urdu and Rotuman. Its curriculum-resources table also lists a Rotuman Culture Book for Years 1–8.

**Source:** Fiji Ministry of Education, Heritage and Arts, *Annual Report 2018–2019*, printed page 64 / PDF page 65. URL: https://www.education.gov.fj/wp-content/uploads/2024/06/Ministry-of-Education-Heritage-and-Arts-Annual-Report-2018%E2%80%932019.pdf

### What this does and does not establish

- It establishes that Ministry publications have documented Rotuman learning resources for selected primary years and reported development of a Year 13 vernacular syllabus/textbooks.
- It does **not** establish current approval, current availability, current school offering, the precise official outcomes/indicators, the complete sequence for Years 4–7, or a continuous Forms 3–7 course.
- Year 13 evidence must not be used to invent a Forms 3, 4, 5 or 6 syllabus. Confirm the current Year 13 prescription and school offering directly before designing senior-course worksheets.
- The historic resource list is a discovery index. Obtain and inspect the actual teacher guides, student books and syllabus documents before extracting outcomes or reproducing activities.

### Revised evidence decision

1. Prioritise retrieval/authentication of the actual Rotuman teacher guides and student materials for Years 1, 2, 3 and 8.
2. Separately request/locate the Year 13 Rotuman syllabus, prescription, textbook and assessment guidance.
3. For Years 4–7 and Forms 3–6, record **NO VERIFIED SOURCE LOCATED** until an authoritative source is obtained; do not fill gaps by extrapolation.
4. Transcribe indicators only where they are explicit in the verified source, with exact edition and page references.
5. Keep all draft worksheets `NOT_FOR_RELEASE` until source, fluent-language, teacher and quality reviews are complete and the full 115-day requirements are met.

**Status:** stronger historic source inventory; no verified indicator register yet; no Rotuman worksheet days counted complete; no release approval.


## Additional secondary textbook-list evidence — Years 9 and 10 (3 December 2026)

A further check of Appendix B, the Ministry's *Secondary School Prescribed Textbook List 2016*, located two Rotuman-language entries:

- **Year 9:** the list names *FARAO 1* under “ROTUMAN LANGUAGE” (printed page 15 / PDF page 15).
- **Year 10:** the list says “Attached to this list” under “ROTUMAN LANGUAGE” (printed page 16 / PDF page 16). The attachment itself has not yet been obtained or inspected, so its title, contents, level scope and relationship to the Year 9 item remain unknown.

**Source:** Fiji Ministry of Education, *Policy on Free Educational Resources*, Appendix B, Secondary School Prescribed Textbook List 2016, printed pages 14–16 / PDF pages 14–16: https://www.education.gov.fj/wp-content/uploads/2022/11/Policy_on_Free_Educational_Resources_FINAL.pdf

**Evidence limits:** These are historical prescribed-textbook-list entries. They do not prove current approval, current course availability, the content or outcomes of *FARAO 1*, or that the Year 10 attachment is a complete syllabus. No indicator wording or code has been extracted. Do not treat the “attached” Year 10 reference as a verified resource until the attachment is obtained.

### Updated follow-up priorities

1. Obtain and inspect *FARAO 1*; record author, publication details, intended level, orthography, contents and any explicit learning outcomes/pages.
2. Obtain the actual Year 10 attachment referenced by Appendix B and verify whether it is a textbook, syllabus, prescription or another resource.
3. Obtain the Year 13 Rotuman syllabus/textbook mentioned in the Ministry's 2018–2019 Annual Report and verify its current status separately.
4. Continue to treat Years 4–8 and Forms 3–7 as unverified except for the exact historical resource leads already recorded; do not infer a continuous course or progression.

**Decision:** Historical evidence now includes primary resource entries and Year 9 *FARAO 1* / Year 10 attachment references. Current approved syllabus indicators remain **NOT_YET_VERIFIED**; no Rotuman worksheets are counted complete; all drafts remain **NOT_FOR_RELEASE**.
