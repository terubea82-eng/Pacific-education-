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


## Additional official-source check — 5 December 2026

A follow-up public-source search was completed before proceeding with Class 3 Mathematics mapping.

### Official sources located

- **Fiji Ministry of Education, National Curriculum Assessment and Reporting Policy** (official Ministry PDF, published on the Ministry website): requires assessment to be valid, reliable, equitable and relevant; assessment criteria should be explicit; student achievement should be reported against outcomes from the appropriate syllabuses. It also distinguishes assessment for learning in primary levels. Source: https://www.education.gov.fj/wp-content/uploads/2022/11/POLICY-IN-NATIONAL-CURRICULUM-ASSESSMENT-AND-REPORTING.pdf
- **Fiji Government Cabinet decisions, 7 October 2025**: records endorsement of a review of the 2013 Fiji National Curriculum Framework and establishment of a taskforce for initial planning. This confirms that the framework review is underway; it does not itself supply replacement Class 3 Mathematics indicators. Source: https://www.fiji.gov.fj/14th-cabinet-meeting-decisions-7-october-2025/
- **Education Act 2026**, published by the Parliament of Fiji: states that registered schools must meet curriculum, assessment and educational standards developed, designed and approved by the Authority. Source: https://www.parliament.gov.fj/wp-content/uploads/2026/06/Act-5-Education-Act-2026.pdf

### Mapping decision

The public-source check did **not** locate a current, Ministry-hosted Class 3 Mathematics syllabus or primary-level scope-and-sequence document containing the detailed official strand/outcome/achievement-indicator wording needed to certify the 115-day pack. A third-party curriculum page is not sufficient evidence for an official Ministry indicator.

Therefore:
- Keep the Class 3 Mathematics source-mapping gate **BLOCKED** pending the actual Ministry syllabus, prescription, teacher guide or other Ministry-controlled source.
- Do not invent indicator codes or convert generic lesson objectives into official outcomes.
- If content drafting proceeds before the official source is obtained, label the alignment as **PACEDU_SUGGESTED_INDICATOR — NOT OFFICIAL**, preserve the source gap, and keep every worksheet marked **PENDING_TEACHER_REVIEW**.
- Apply the Ministry policy's explicit-criteria and equitable-assessment principles to the worksheet QA checklist, without claiming this substitutes for syllabus alignment.


## Supplementary Year 3 Mathematics topic lead — non-official reference only

A public search located a third-party Fiji curriculum index that lists Year 3 Mathematics topics including units of time, reading minutes to and past the hour, analogue/digital time, fractions (halves, quarters, eighths), and comparing/ordering fractions. The index is not hosted by the Fiji Ministry of Education and does not provide sufficient source provenance to certify official indicators. It may be used only as a provisional topic-discovery checklist, not as the authoritative scope, achievement indicators or approval evidence.

Reference: FutureSchool, “Fijian Curriculum: School Subjects, Years and Syllabus” (third-party index): https://www.futureschool.com/fiji-curriculum/

Decision: do not convert this index into official indicator codes. Retain the source-mapping BLOCKED status until Ministry-controlled syllabus/teacher-guide evidence is available. If provisional lesson planning is undertaken, mark every objective `PACEDU_SUGGESTED_INDICATOR — NOT OFFICIAL` and `PENDING_TEACHER_REVIEW`.


## Download-generator verification — 5 December 2026

A fresh source inspection of `src/js/paceduSeparateDailyResourceDownloads.js` on `main` confirms the current download UI is a lesson/week tool, not a complete 115-day subject-pack exporter:

- `weeklyBookDownload()` iterates only the five days in the selected week and creates a five-day HTML classwork book. It does not assemble the 45 + 45 + 25 teaching days into one complete subject pack.
- `commonData()` loads the `expected` ability worksheet as its shared base. `teacherDownload()` then builds the teacher answer guide from that shared base's questions and answer key, not four separate group-specific assessment sets.
- The learner download path does request a group-specific worksheet, but this alone does not establish that the underlying subject bank contains 115 distinct daily lessons or four fully independent differentiated papers.
- The download UI itself says all four groups share the same learning objective. This may be appropriate for a common objective with differentiated tasks, but it does not satisfy the user's requirement for genuinely differentiated complete ability papers unless question/task sets, scaffolding, expected evidence and marking guidance are independently verified.
- Current download format is generated HTML, not the requested checked PDF/DOCX subject-pack delivery.

Decision: do not activate or advertise the existing weekly exporter as a complete 115-day download. Before subject-box insertion, build a validated pack manifest (level, subject, 115 days, 4 ability groups, separate teacher key, curriculum source/status, file checksums) and test the exporter against it. Preserve all current UI and protected voice/navigation behaviour while doing this work.


## Official Year 3 resource evidence — Ministry of Education

The Ministry-hosted *Policy on Free Educational Resources* (PDF, page 10) lists the following Year 3 resources in its subject/resource tables: Mathematics Year 3, Healthy Living Year 3, Elementary Science Year 3, and Social Studies Year 3. It also lists language and arts resources. This is Ministry-controlled evidence that these subject resource areas are recognised for Year 3 and supports the user's priority order for Class 3 work.

Official source: Ministry of Education, Fiji, *Policy on Free Educational Resources*: https://www.education.gov.fj/wp-content/uploads/2022/11/Policy_on_Free_Educational_Resources_FINAL.pdf (page 10).

Limit: a resource inventory is not the detailed syllabus or achievement-indicator register. It does not supply strand-level outcome wording, indicator codes, term sequence, or confirmation that any third-party topic list is the Ministry's current teaching sequence. Therefore Class 3 Mathematics detailed indicator mapping remains `SOURCE_VERIFICATION_PENDING`; do not label provisional topics official. Obtain the actual Year 3 Mathematics textbook/teacher guide and syllabus/prescription through the Ministry/Director Curriculum Advisory Services before final approval.


## Year 3 curriculum advisory source trail — 5 December 2026

A further Ministry-source check located two useful documents:

- The Ministry's *Policy on Free Educational Resources*, page 9, explicitly lists Year 3 Mathematics Year 3, Healthy Living Year 3, Elementary Science Y3 and Social Studies Year 3 resources. The document identifies the **Curriculum Advisory Section** as policy owner. This confirms a relevant Ministry curriculum-advisory pathway and the Year 3 resource set, but remains an inventory rather than the subject syllabuses or achievement indicators. Source: https://www.education.gov.fj/wp-content/uploads/2022/11/Policy_on_Free_Educational_Resources_FINAL.pdf (page 9).
- The Ministry's *National School Health Policy*, section 7.0.9.1, says the Curriculum Development Unit's Senior Education Officer Health and Senior Education Officer Family Life collaborate with the Ministry of Health while reviewing the existing school Healthy Living and Family Life syllabi. This is relevant governance context for Healthy Living; it is not the Year 3 syllabus itself. Source: https://www.education.gov.fj/wp-content/uploads/2022/06/National_School_Health_Policy.pdf (section 7.0.9.1).

### Next source request / verification target

For each of the four priority Year 3 subjects, obtain the current Ministry-controlled syllabus/prescription, teacher guide and relevant textbook/achievement-indicator pages through the Curriculum Advisory Section / Curriculum Development Unit. Record title, edition/revision, page/section and exact indicator wording. For Healthy Living, also verify the current syllabus status with the responsible Health/Family Life curriculum officers because the Ministry policy documents a syllabus review collaboration.

Status remains **SOURCE_VERIFICATION_PENDING** for detailed outcomes in all four subjects until those source documents are inspected. The Year 3 resource inventory must not be mistaken for outcome-level approval. No worksheets, downloads, subject-box links, app runtime, Firebase, APK or production deployment were changed by this source-trail note.


## Curriculum Advisory Services responsibility evidence — 5 December 2026

A Ministry-hosted annual report for 2016–2017 describes the Curriculum Advisory Services (CAS) responsibilities. It states that CAS refines and develops teaching/learning resources, provides professional advice on curriculum delivery, and has functions including developing/reviewing ECCE, Primary and Secondary syllabi; teacher in-service training; school visitations; developing teaching resources; printing/dispatching textbooks and syllabuses; and reviewing internal assessment guidelines. This supports routing the source request through Curriculum Advisory Services rather than treating a generic web topic list as authoritative.

Official source: Ministry of Education, *Annual Report 2016–2017*, Chapter 7, “Curriculum Advisory Section”, page 46: https://www.education.gov.fj/wp-content/uploads/2022/06/MEHA-Annual-Report-2016-2017.pdf#page=46.

Age/authority caveat: this is a historical annual report, not proof that every listed unit title, staffing arrangement or responsibility remains unchanged in 2026. Use it as a documented historical remit and confirm the current office/contact through the Ministry. It does not contain Year 3 subject indicators or authorize worksheet approval.

### Class 3 source register — current gate

| Priority subject | Ministry Year 3 resource listed | Detailed current syllabus / indicator evidence | Pack release gate |
|---|---|---|---|
| Mathematics | Yes — Mathematics Year 3 | Not yet obtained | SOURCE_VERIFICATION_PENDING |
| Elementary Science | Yes — Elementary Science Y3 | Not yet obtained | SOURCE_VERIFICATION_PENDING |
| Healthy Living | Yes — Healthy Living Year 3 | Not yet obtained; policy documents Health/Family Life syllabus review collaboration | SOURCE_VERIFICATION_PENDING |
| Social Studies | Yes — Social Studies Year 3 | Not yet obtained | SOURCE_VERIFICATION_PENDING |

No lesson has been promoted to SOURCE_VERIFIED by this register. No worksheets, downloads, subject-box links, app runtime, Firebase, APK or production deployment were changed.


## Stronger Curriculum Advisory Services remit and official directory check — 5 December 2026

A further Ministry-hosted annual report gives a more recent documented remit than the 2016–2017 report:

- **Ministry of Education, Annual Report 2019–2020**, Curriculum Advisory Services, page 50 (PDF page 51): CAS is described as the primary vehicle for quality curriculum and assessment delivery through teaching-resource development and teacher training. Listed functions include curriculum design/development/review, primary and secondary curriculum scope-and-sequence, teacher in-service support, professional advice, learning/teaching resources and examination/assessment work. This directly supports requesting the Primary Year 3 scope-and-sequence and source documents from CAS. Source: https://www.education.gov.fj/wp-content/uploads/2024/06/Ministry-of-Education-Heritage-and-Arts-Annual-Report-2019%E2%80%932020.pdf#page=51.
- **MyFiji@Gov official Ministry organisation directory** lists Curriculum Advisory Services as a Ministry division and lists a Director, Curriculum Advisory Services. Directory page: https://directory.digital.gov.fj/organisation?orgId=20. Treat the live directory as the contact-routing reference; verify the office's current personnel and contact details at the time of any correspondence.

### PacEdu action based on this evidence

The formal curriculum source request should be routed to the Ministry's Curriculum Advisory Services, requesting for Class/Year 3 each of Mathematics, Elementary Science, Healthy Living and Social Studies: (1) current syllabus/prescription and revision date; (2) primary scope-and-sequence; (3) teacher guide and relevant textbook; (4) strand/outcome/achievement-indicator wording with page references; (5) assessment guidance; and (6) confirmation of any curriculum revisions currently in force. Ask CAS to identify the responsible subject officer and any approved curriculum advisory contact for follow-up.

This strengthens the source-acquisition route but does NOT close the subject-level source gates. Detailed current Year 3 outcome evidence remains SOURCE_VERIFICATION_PENDING for all four subjects. No worksheet content, downloads, subject-box links, app runtime, Firebase, APK or production deployment were changed.


## Assessment-policy safeguard for Day 1 baseline tests — 5 December 2026

The Ministry's *Policy in National Curriculum Assessment and Reporting* contains important rules for PacEdu's baseline-assessment design:

- Section 6.6.2.4 says student achievement is reported using grades A–E from Class 3 onwards.
- Section 6.6.2.5 says grades must be accompanied by descriptive statements emphasising what students have demonstrated they can do.
- Section 6.8.1 says assessment from Preschool to Class 2 should be used only to improve student learning and development.
- Section 6.8.2 says assessment data must not be used to select and rank children from Preschool to Class 2.

Official source: Ministry of Education, *Policy in National Curriculum Assessment and Reporting*, sections 6.6.2.4–6.6.2.5 and 6.8.1–6.8.2: https://www.education.gov.fj/wp-content/uploads/2022/11/POLICY-IN-NATIONAL-CURRICULUM-ASSESSMENT-AND-REPORTING.pdf.

### PacEdu implementation rule to preserve

Day 1 baseline assessments remain subject-specific, but Preschool–Class 2 results must be used formatively to identify support and next learning steps; do not rank learners or use these results for selection. From Class 3 onwards, any achievement reporting must follow the applicable A–E grading policy and include descriptive evidence of demonstrated learning. Do not assume a worksheet score alone is a report grade or that this policy supplies the subject's achievement indicators.

This is a policy-alignment requirement for future implementation and QA, not a claim that the current app already enforces it. No runtime code, learner records, downloads, subject-box links, Firebase, APK or production deployment were changed.


## Correction and fuller interpretation — Fiji assessment policy safeguards — 5 December 2026

A closer check of the full policy text clarifies and extends the earlier Day 1 safeguard. The policy does not limit the non-selection/non-ranking rule to Preschool–Class 2:

- Policy section 2.8 says assessment methods from Preschool to Class 2, and in primary Classes 3–8 and secondary Forms 3–4, are to support learning and development, **not selection and ranking**. It identifies ranking/selection at Form 5 and 6 for the Fiji School Leaving Certificate examinations and at Form 7 for the Fiji Seventh Form Certificate examinations.
- Sections 6.6.2.4–6.6.2.5 say achievement is reported using A–E grades from Class 3 onwards and each grade must be accompanied by descriptive statements of what the learner has demonstrated.
- Sections 6.8.1–6.8.2 say Preschool–Class 2 assessment is for improving learning and development and data must not be used to select or rank children.
- Section 7.8 further warns that Preschool–Class 2 assessment should be descriptive and informal; recommends observation, anecdotal evidence and journals; says formal examinations and tests should not be used by preschool teachers; and cautions that tests/intrusive interviews can harm development unless specialist knowledge and expertise are applied in exceptional diagnostic circumstances.
- Section 7.6 says term grades are professional judgments based on a range of assessment evidence, are not comparative measures, and have little meaning without a description of demonstrated learning and areas for improvement.

Official source: Ministry of Education, *Policy in National Curriculum Assessment and Reporting*, especially sections 2.8, 6.6.2.4–6.6.2.5, 6.8.1–6.8.2, 7.6 and 7.8: https://www.education.gov.fj/wp-content/uploads/2022/11/POLICY-IN-NATIONAL-CURRICULUM-ASSESSMENT-AND-REPORTING.pdf.

### Required PacEdu baseline-design correction

Do not treat every level's Day 1 activity as a formal test. For ECE/Preschool, use developmentally appropriate informal observation, play/work samples, anecdotal records and learning journals; do not administer formal tests. For Classes 1–2, use developmentally appropriate formative tasks and observations, never ranking or selection. For Classes 3–8 and Forms 3–4, baseline tasks may inform teaching and learner support, but must not be used for selection or ranking; any reporting grade is a teacher's professional judgment from a range of evidence and must include descriptive feedback. Forms 5–7 require separate alignment with the applicable examination and course requirements; do not invent selection rules beyond the policy's stated examination context.

This supersedes any earlier shorthand suggesting that only Preschool–Class 2 are protected from ranking, or that a Class 3+ worksheet score automatically becomes an A–E grade. The policy evidence is a design/QA rule; it does not mean the current PacEdu app already enforces it. No runtime code, learner records, downloads, subject-box links, Firebase, APK or production deployment were changed.


## Assessment-policy acceptance checks for worksheet packs — 5 December 2026

The Ministry policy was checked against its actual wording in sections 2.8, 6.6.2.4–6.6.2.5, 6.8.1–6.8.2, 7.6 and 7.8. Apply the following as pack-level release gates; these are requirements for future content validation, not a claim that the current application already enforces them.

| Learner phase | Acceptable Day 1 evidence | Prohibited use / release check |
|---|---|---|
| ECE / Preschool | Play-based observation, work samples, anecdotal notes and learning journals | No formal tests or ranking; do not label a worksheet as a formal baseline examination |
| Classes 1–2 | Developmentally appropriate formative tasks, observation and feedback | No selection or ranking; avoid test-only judgments |
| Classes 3–8 | Subject-specific diagnostic/formative tasks and a range of classroom evidence | No selection or ranking; descriptive feedback accompanies any A–E achievement grade |
| Forms 3–4 | Course-aligned classroom assessment and evidence across learning | No selection or ranking; use applicable course outcomes and assessment guidance |
| Forms 5–6 | Assessment aligned to the approved course and Fiji School Leaving Certificate examination requirements | Do not create PacEdu ranking/selection rules or claim examination equivalence without authoritative guidance |
| Form 7 | Assessment aligned to the approved course and Fiji Seventh Form Certificate examination requirements | Do not invent examination requirements, ranking procedures or certification claims |

### Pack-level QA checklist

- [ ] Every Day 1 activity is correctly labelled for its phase: informal observation for ECE; formative assessment for Classes 1–2; diagnostic/formative baseline for Classes 3–8 and Forms 3–4; course/examination-aligned assessment for Forms 5–7.
- [ ] Copper, Bronze, Silver and Gold are learning-support pathways, not public rank labels, class positions or selection bands.
- [ ] A learner's group assignment is not derived from a public comparative ranking; the teacher can review support needs and adjust grouping.
- [ ] Marking guides describe evidence of learning and next steps, not only a score or pass/fail label.
- [ ] Any A–E reporting output is reserved for the school's reporting process and is not automatically generated from one worksheet or one Day 1 result.
- [ ] For Class 3 onwards, any proposed report-grade workflow requires multiple sources of evidence and a descriptive statement of demonstrated learning.
- [ ] ECE packs contain no formal examination-style paper, timed test or ranking table.
- [ ] Senior packs cite the exact approved subject/course and current examination guidance before being marked source-verified.
- [ ] All packs retain `PENDING_TEACHER_REVIEW` until reviewed; source verification and teacher approval remain separate statuses.

### Current production consequence

The 115-day schedule may still be structured as 45 + 45 + 25 teaching days, but Day 1 must use the phase-appropriate evidence type above. This policy audit does not establish that subject content or achievement indicators are verified. The four priority Class 3 subject indicator mappings remain pending primary Ministry syllabus/teacher-guide evidence. Do not generate a complete-download claim or activate subject-box links until content coverage, source mapping, differentiation and file-integrity gates all pass.

Official policy source: https://www.education.gov.fj/wp-content/uploads/2022/11/POLICY-IN-NATIONAL-CURRICULUM-ASSESSMENT-AND-REPORTING.pdf


## New curriculum-governance and Year 3 resource evidence — 5 December 2026

### Ministry Year 3 resource inventory clarified

The Ministry's *Policy on Free Educational Resources*, page 9, explicitly lists the Year Three resource set:
- Mathematics — Mathematics Year 3
- Healthy Living — Healthy Living Year 3
- Elementary Science — Elementary Science Y3
- Social Studies — Social Studies Year 3
- English Communication Year 3 and language resources are also listed.

This is stronger and more specific than merely confirming the four subject names: it establishes the existence of named Year 3 textbooks/resources in the Ministry's official inventory. It still does **not** expose the full textbook contents, current syllabus, scope-and-sequence, achievement-indicator wording, edition status or page references. Therefore it is resource-inventory evidence only, not outcome-level source verification.

Official source: Ministry of Education, *Policy on Free Educational Resources*, page 9: https://www.education.gov.fj/wp-content/uploads/2022/11/Policy_on_Free_Educational_Resources_FINAL.pdf

### Statutory governance update

The Education Act 2026, Part 5, section 23, establishes the National Curriculum and Assessment Authority framework and requires registered and recognised schools to meet curriculum, assessment and educational standards developed, designed and approved by the Authority. It also names thematic coverage including digital literacy/AI, civic responsibility, prescribed Fiji languages, health and nutrition, physical education/sports, music/arts, practical life skills, climate change/sustainability, and local cultures/history.

Official source: Education Act 2026, Part 5, section 23: https://www.parliament.gov.fj/wp-content/uploads/2026/06/Act-5-Education-Act-2026.pdf

This is a material governance update. Do not assume that historical Ministry Curriculum Advisory Services documents alone establish the current approval authority or that a historical syllabus remains current after the statutory change. For release-grade source verification, identify the currently approved curriculum documents and responsible authority, including any transition/commencement arrangements relevant to the specific syllabus.

### Updated Class 3 source gate

| Subject | Official Year 3 resource named in Ministry inventory | Detailed current outcome/indicator source |
|---|---|---|
| Mathematics | Mathematics Year 3 | Not yet retrieved |
| Elementary Science | Elementary Science Y3 | Not yet retrieved |
| Healthy Living | Healthy Living Year 3 | Not yet retrieved |
| Social Studies | Social Studies Year 3 | Not yet retrieved |

The next retrieval target is the actual Ministry-issued Year 3 textbook and accompanying current syllabus/scope-and-sequence/teacher guide for Mathematics, followed by the other three subjects. Any third-party repost or school worksheet is discovery evidence only until authorship, edition and current approval are independently established.

### PR metadata reconciliation

After the latest audit-file commit, the GitHub PR metadata now reports head SHA `e0acd146d8a3af0c9e0e19212602dce2bd406935`, matching the audit commit. The earlier stale-head discrepancy is resolved. PR #411 remains open, draft and unmerged.


## Education Act 2026 commencement verification — 5 December 2026

A legal-status qualification is required for the statutory curriculum-authority note above.

Section 1(2) of the Education Act 2026 states that the Act comes into force on a date or dates appointed by the Minister by notice in the Gazette. The Act's assent date (2 June 2026) is not itself proof of commencement. The official Act therefore establishes the intended statutory framework, including the National Curriculum and Assessment Authority and its functions in section 29, but the audit must not describe those provisions as operational without the relevant Gazette commencement notice.

Official Act: https://www.parliament.gov.fj/wp-content/uploads/2026/06/Act-5-Education-Act-2026.pdf (sections 1(2), 24 and 29).

A targeted public-web search did not locate the commencement notice. This is recorded as **COMMENCEMENT_NOTICE_NOT_VERIFIED**, not as proof that no notice exists. Before treating the Authority as the currently operational approval body for PacEdu source verification, retrieve the Gazette notice and any relevant regulations/transition provisions from an authoritative Fiji Government source or obtain confirmation from the Ministry.

### Current source-governance rule for worksheet release

- Continue to record the Ministry's named Year 3 textbooks as official resource-inventory evidence only.
- Record the 2013 Fiji National Curriculum Framework review as Cabinet-endorsed in October 2025; do not imply that the review has already replaced the framework.
- Record the Education Act 2026 as assented legislation whose commencement date requires Gazette verification.
- Do not infer current approval status, syllabus currency or achievement indicators from a textbook inventory, historical annual report, or third-party curriculum page.
- Mark each subject's current syllabus, scope-and-sequence, achievement indicators and teacher guide **SOURCE_VERIFICATION_PENDING** until the actual document, edition, issuing authority and effective status are evidenced.

Cabinet's official 7 October 2025 decision endorsed review of the 2013 Fiji National Curriculum Framework and stated that a taskforce was established for initial planning: https://www.fiji.gov.fj/14th-cabinet-meeting-decisions-7-october-2025/.

This qualification supersedes any wording in this audit that could be read as asserting the Authority is already operational solely because the Act was assented to.


## Class 3 Mathematics source-retrieval result — 5 December 2026

### What was located

1. The Ministry's *Policy on Free Educational Resources*, Appendix A, Year Three inventory (PDF page 9), names **Mathematics Year 3** and marks it as supplied by the Curriculum Development Unit. The same inventory names Healthy Living Year 3, Elementary Science Y3 and Social Studies Year 3. This is official evidence that a Ministry-issued Year 3 resource was listed in the 2016 textbook inventory.
   Source: https://www.education.gov.fj/wp-content/uploads/2022/11/Policy_on_Free_Educational_Resources_FINAL.pdf#page=9

2. The Ministry's 2019–2020 Annual Report describes Curriculum Advisory Services' responsibilities, including curriculum design/development/review, primary and secondary scope-and-sequence, teacher advice, teaching-resource development and examination work. It also reports dispatch of teaching and learning materials for the 2020 academic year.
   Source: https://www.education.gov.fj/wp-content/uploads/2024/06/Ministry-of-Education-Heritage-and-Arts-Annual-Report-2019%E2%80%932020.pdf#page=51

3. A public school-board resource page lists some Year 3 Mathematics worksheets, but it is a school resource repository, not a Ministry syllabus or achievement-indicator publication. It may be used only as a discovery lead and must not be used to certify official outcomes or reproduce content without rights/permission checks.
   Discovery lead: https://sangamedu.ac.fj/1856-2/

### What remains unavailable

The public search did not retrieve the actual Mathematics Year 3 textbook file, current syllabus/prescription, scope-and-sequence, teacher guide, or exact official achievement-indicator statements. The inventory is a 2016 list and does not by itself prove that the listed book/edition or any associated outcomes remain current and approved in December 2026.

**Status:** `RESOURCE_INVENTORY_VERIFIED`; `TEXTBOOK_CONTENT_NOT_RETRIEVED`; `CURRENT_SYLLABUS_NOT_RETRIEVED`; `ACHIEVEMENT_INDICATORS_NOT_VERIFIED`.

### Production decision

- Do not mark the Class 3 Mathematics pack `SOURCE_VERIFIED`.
- Do not infer indicator wording from third-party topic lists, school worksheets or generic curriculum summaries.
- Continue to label any interim PacEdu-created outcome as `PACEDU_SUGGESTED_INDICATOR — NOT OFFICIAL`, with `PENDING_TEACHER_REVIEW`.
- Keep the 115-day download and subject-box release gates closed until all 115 days, four independently differentiated ability papers, marking guidance, official-source mapping or clearly labelled suggested indicators, and file-integrity checks are evidenced.

### PR metadata check

At the time of this update, PR #411 was open, draft and unmerged. The previously noted metadata lag had resolved: PR head SHA `7a3d8b103288fff1808de7145f6cc870b7c0f48e` matched the current audit-branch commit before this new entry was written.


## Class 3 Elementary Science source-retrieval result — 5 December 2026

### Official resource inventory

The Ministry's *Policy on Free Educational Resources*, Year Three inventory (PDF page 9), names **Elementary Science Y3** and marks it as supplied by the Curriculum Development Unit. This confirms an official resource-inventory entry, not the contents or current approval status of the book.
Official source: https://www.education.gov.fj/wp-content/uploads/2022/11/Policy_on_Free_Educational_Resources_FINAL.pdf#page=9

### Public school resource discovery lead — not official source verification

A Sangam Education Board Year 3 home-study package hosted on a school resource site includes an Elementary Science page with:
- Strand 2: Matter
- Sub-strand S3.2.2: Materials
- A content-learning-outcome reference to S3.2.2.1 / S3.2.2.2
- An activity about describing physical properties of materials and identifying their uses.

Source: https://sangamedu.ac.fj/wp-content/uploads/2021/09/Home-Study-Package-Year-3-14.pdf#page=8

This is useful as a discovery lead and may help locate the underlying realigned curriculum documentation. It is not the Ministry-issued syllabus, full textbook or teacher guide. The school-board package does not independently establish whether the outcome codes, wording or curriculum version are current, complete or approved. Do not copy its worksheet text into PacEdu; verify source rights and independently develop original activities.

A second school-hosted Year 3 worksheet also contains Elementary Science questions about plant structures, animal adaptations and materials, but is likewise a school worksheet rather than an authoritative outcome source:
https://sangamedu.ac.fj/wp-content/uploads/2021/07/Worksheet-1-Year-3.pdf#page=4

### Current status and production decision

- `RESOURCE_INVENTORY_VERIFIED`
- `SCHOOL_PACKAGE_DISCOVERY_LEAD_FOUND`
- `MINISTRY_TEXTBOOK_CONTENT_NOT_RETRIEVED`
- `CURRENT_SYLLABUS_NOT_RETRIEVED`
- `OFFICIAL_ACHIEVEMENT_INDICATORS_NOT_VERIFIED`

Do not mark Class 3 Elementary Science `SOURCE_VERIFIED`. Preserve the school package's strand/sub-strand/outcome codes only as **unverified discovery references** pending comparison with an authoritative Ministry-issued syllabus, teacher guide or current approved curriculum document. Do not silently convert them into official indicators.

### Updated priority register

| Priority subject | Ministry Year 3 resource inventory | Additional discovery lead | Current official outcomes |
|---|---|---|---|
| Mathematics | Listed | Third-party topic index/school resources | Not retrieved |
| Elementary Science | Listed | School package cites S3.2.2 Materials and S3.2.2.1/.2 | Not verified |
| Healthy Living | Listed | Pending separate retrieval | Not verified |
| Social Studies | Listed | Pending separate retrieval | Not verified |

The 115-day and four-ability-group release gates remain closed until the complete content, current outcome mapping (or explicit PacEdu-suggested labels), differentiated question sets, teacher guides and file integrity are validated.


## Class 3 Healthy Living source-retrieval result — 5 December 2026

### Official resource inventory

The Ministry's *Policy on Free Educational Resources*, Year Three inventory (PDF page 9), lists **Healthy Living Year 3** as supplied by the Curriculum Development Unit. This confirms an official resource-inventory entry only; the inventory does not provide the book's contents, syllabus outcomes or current edition/approval status.
Official source: https://www.education.gov.fj/wp-content/uploads/2022/11/Policy_on_Free_Educational_Resources_FINAL.pdf#page=9

### Ministry Kindergarten curriculum guidance — related context, not Class 3 evidence

The Ministry-hosted *Na Noda Mataniciva: Kindergarten Curriculum Guidelines* identifies Healthy Living strands including Nutrition, Hygiene and Safe Practices in the early-years Foundation Area of Learning and Development. This is official early-childhood guidance, not a Class 3 syllabus and must not be used to assign Class 3 outcome codes.
Official source: https://www.education.gov.fj/wp-content/uploads/2022/06/Na-Noda-Mataniciva.pdf#page=25

### School-package discovery lead — not authoritative

A Sangam Education Board Year 3 home-study package lists:
- Strand 3: Safety
- Sub-strand H3.3.1: Personal Safety
- A recap reference to H3.3.1.2.

Source: https://sangamedu.ac.fj/wp-content/uploads/2021/10/Home-Study-Package-Year-3-1.pdf#page=5

This school-hosted package is a discovery lead only. The strand/sub-strand and outcome reference must be checked against the actual current Ministry-issued Year 3 syllabus, scope-and-sequence or teacher guide before being treated as official or current. The worksheet text is not to be copied into PacEdu; develop original learning tasks and verify any third-party copyright/licensing before reuse.

### Version-control caution for Healthy Living content

A 2017 Fiji Times clarification quoting the Ministry stated that Healthy Living textbooks had been revised in 2015, with revised copies distributed from 2016 to replace older copies and schools advised to shelve old versions. This reinforces the need to identify the actual edition/version before using any scanned or reposted Healthy Living textbook. The newspaper is secondary reporting of a Ministry statement, not a substitute for the Ministry's current edition record.
Source: https://www.fijitimes.com.fj/sex-education-clarification/

### Current status and production decision

- `RESOURCE_INVENTORY_VERIFIED`
- `SCHOOL_PACKAGE_DISCOVERY_LEAD_FOUND`
- `MINISTRY_YEAR_3_TEXTBOOK_CONTENT_NOT_RETRIEVED`
- `CURRENT_YEAR_3_SYLLABUS_NOT_RETRIEVED`
- `OFFICIAL_YEAR_3_ACHIEVEMENT_INDICATORS_NOT_VERIFIED`
- `TEXTBOOK_EDITION_AND_CURRENT_APPROVAL_NOT_VERIFIED`

Do not mark Class 3 Healthy Living `SOURCE_VERIFIED`. Do not infer Class 3 indicators from Kindergarten guidance or from the school package alone. In particular, sensitive or age-dependent content must follow the correct revised Ministry textbook, current syllabus and teacher guidance; do not restore material reported as removed from older editions.

### Updated priority register

| Priority subject | Ministry Year 3 resource inventory | Additional discovery lead | Current official outcomes |
|---|---|---|---|
| Mathematics | Listed | Third-party topic index/school resources | Not retrieved |
| Elementary Science | Listed | School package cites S3.2.2 Materials and S3.2.2.1/.2 | Not verified |
| Healthy Living | Listed | School package cites H3.3.1 Personal Safety / H3.3.1.2 | Not verified |
| Social Studies | Listed | Pending separate retrieval | Not verified |

All 115-day download and subject-box release gates remain closed until the complete content, current outcome mapping (or explicit PacEdu-suggested labels), differentiated question sets, teacher guides and file integrity are validated.


## Class 3 Social Studies source-retrieval result — 5 December 2026

### Official resource inventory

The Ministry's *Policy on Free Educational Resources*, Year Three inventory (PDF page 9), lists **Social Studies Year 3** as a Year Three resource supplied through the Curriculum Development Unit. This is official resource-inventory evidence only; it does not provide the book contents, current syllabus, scope-and-sequence, teacher guide or current approval/edition status.
Official source: https://www.education.gov.fj/wp-content/uploads/2022/11/Policy_on_Free_Educational_Resources_FINAL.pdf#page=9

### School resource discovery leads — not official source verification

Sangam Education Board Year 3 materials provide examples of possible strand/sub-strand and content-learning-outcome references:

- **Time, Continuity and Change — Understanding the Past:** family celebrations; the package states a content learning outcome about naming special events celebrated by families and communities.
  Source: https://sangamedu.ac.fj/wp-content/uploads/2021/07/Home-Study-Package-Year-3-16.pdf#page=7
- **Place and Environment — Features of Places:** compare and contrast features and functions of homes and schools.
  Source: https://sangamedu.ac.fj/wp-content/uploads/2021/08/Home-Study-Package-Year-3-Solution-4.pdf#page=4
- **Time, Continuity and Change — Understanding the Past:** outline family origin and identity.
  Source: https://sangamedu.ac.fj/wp-content/uploads/2021/08/Home-Study-Package-Year-3-29.pdf#page=6

These are school-board home-study packages/solutions, not the current Ministry syllabus or official achievement-indicator publication. Their codes and wording are discovery leads only. They must be checked against an authoritative current curriculum document before being treated as official. Do not copy their worksheet text into PacEdu; develop original learning activities and verify any third-party rights before reuse.

### Current status and production decision

- `RESOURCE_INVENTORY_VERIFIED`
- `SCHOOL_PACKAGE_DISCOVERY_LEADS_FOUND`
- `MINISTRY_YEAR_3_TEXTBOOK_CONTENT_NOT_RETRIEVED`
- `CURRENT_YEAR_3_SYLLABUS_NOT_RETRIEVED`
- `OFFICIAL_YEAR_3_ACHIEVEMENT_INDICATORS_NOT_VERIFIED`
- `TEXTBOOK_EDITION_AND_CURRENT_APPROVAL_NOT_VERIFIED`

Do not mark Class 3 Social Studies `SOURCE_VERIFIED`. Do not infer the current syllabus solely from school worksheet packages or their outcome statements.

### Four-subject Class 3 priority register

| Priority subject | Ministry Year 3 resource inventory | School/third-party discovery lead | Current official outcomes |
|---|---|---|---|
| Mathematics | Listed | Topic index/school resources | Not retrieved |
| Elementary Science | Listed | S3.2.2 Materials and S3.2.2.1/.2 cited in school package | Not verified |
| Healthy Living | Listed | H3.3.1 Personal Safety / H3.3.1.2 cited in school package | Not verified |
| Social Studies | Listed | Family celebrations; features of homes/schools; family origin and identity | Not verified |

### Next controlled action

The four priority subjects now have an initial source-retrieval record. The next step is not to label them curriculum-verified. It is to obtain current Ministry-issued Year 3 textbooks and the matching syllabus/prescription, scope-and-sequence and teacher guides, with issuing authority, edition, effective date and page references. If those cannot be obtained, PacEdu may continue original drafting only with `PACEDU_SUGGESTED_INDICATOR — NOT OFFICIAL` and `PENDING_TEACHER_REVIEW` labels.

The 115-day download and subject-box release gates remain closed until the complete 115-day coverage, four independent ability-group papers, marking guidance, source/status mapping and file-integrity checks are validated.


## Controlled 115-day production checklist — consolidated gate record

### Curriculum currency and authority gate

The Ministry's Year Three inventory confirms the four priority textbook/resource titles (Mathematics, Healthy Living, Elementary Science and Social Studies) are listed as supplied by CDU. It is an inventory, not the detailed curriculum specification. The same policy inventory separately identifies Year 3 English and language resources; subject coverage must still be reconciled against the approved PacEdu subject register rather than assuming this four-subject priority list is the complete Class 3 timetable.
Official inventory: https://www.education.gov.fj/wp-content/uploads/2022/11/Policy_on_Free_Educational_Resources_FINAL.pdf#page=9

A Ministry-hosted Year 6 & Year 8 teacher guide demonstrates that Ministry curriculum documents can contain a structured sequence of strand, sub-strand, content learning outcomes, achievement indicators and scope of content. It is useful as a document-structure reference only and must not be used to infer Year 3 outcomes.
Source: https://www.education.gov.fj/wp-content/uploads/2022/07/Y6_Y8_Guideline_2-Teachers_Guide.pdf#page=13

Cabinet endorsed a review of the 2013 Fiji National Curriculum Framework in October 2025 and established a taskforce for initial planning. This confirms a review process was endorsed; it does not by itself establish that a replacement framework or Year 3 syllabus has been approved or brought into force.
Source: https://www.fiji.gov.fj/14th-cabinet-meeting-decisions-7-october-2025/

### Production manifest required for every subject/class pack

Before any file is labelled complete, its manifest must identify:
1. Level/class and exact subject (no merging Health with PE, Arts with Music, or unrelated language subjects).
2. Exactly 115 teaching days: Term 1 = 45, Term 2 = 45, Term 3 = 25; 23 teaching weeks total.
3. Day 1 phase-appropriate baseline/diagnostic or observation plan; Days 2–115 are teaching and learning activities.
4. For each teaching day, the intended curriculum outcome or a clearly labelled `PACEDU_SUGGESTED_INDICATOR — NOT OFFICIAL`, with source, edition, page, strand and status.
5. Four independently authored and differentiated learner papers: Copper (Support), Bronze (Developing), Silver (Expected), Gold (Extension). A shared objective is acceptable; rewording the same question set is not proof of four independent papers.
6. Revised Bloom coverage across Remember, Understand, Apply, Analyse, Evaluate and Create over the pack, with age-appropriate progression and no artificial requirement to force every level into every short task.
7. Full learner metadata, instructions, answer space, scanner/CAM-compatible item IDs, teacher marking guidance and a separate teacher key.
8. Suggested timing clearly labelled `PACEDU_SUGGESTED_TIME` unless an authoritative Fiji source specifies it.
9. Language compliance: Vosa Vakaviti only in Vosa Vakaviti papers; Fiji Hindi only in Devanagari/Indian script in Fiji Hindi papers; English for other subjects unless an approved subject-specific language requirement applies.
10. Accessibility, print/offline usability, teacher-authorised voice writing and safe assessment treatment.
11. `PENDING_TEACHER_REVIEW` on all unapproved content; distinct statuses for `USER_REVIEWED`, `SOURCE_VERIFIED`, `TEACHER_REVIEWED` and `APPROVED_FOR_RELEASE`.
12. File validation: all 115 days present once, four group files present, no blank pages or broken links, marking guide matches questions, file opens on Android, and checksums recorded.

### Day 1 assessment safeguards

- ECE: play-based observation, work samples and anecdotal evidence; no formal test.
- Classes 1–2: developmentally appropriate formative tasks/observations; not selection or ranking.
- Classes 3–8 and Forms 3–4: diagnostic/formative evidence to guide teaching, not selection/ranking; a worksheet score alone is not a report grade.
- Forms 5–7: align baseline and teaching to the approved course and relevant Fiji examination requirements.

### Release sequence and current gate result

1. Retrieve and verify current official curriculum sources and editions.
2. Build the per-class/per-subject outcome map, recording official and PacEdu-suggested outcomes separately.
3. Complete the 115-day content map and day-by-day coverage audit.
4. Produce four independent learner papers plus teacher guide/key.
5. Run accessibility, language, timing, answer-key, file-integrity and Android-open tests.
6. Generate separate subject/class downloads and record checksums.
7. Insert only validated files into the matching subject boxes on a staging branch.
8. Verify subject-box download links read-only; obtain explicit release approval before any merge/deployment.

Current gate: **NOT READY FOR COMPLETE DOWNLOAD OR SUBJECT-BOX INSERTION.** The four priority Class 3 subjects have source-retrieval notes, but the current Ministry Year 3 syllabus, official achievement indicators and textbook editions have not been verified. Existing short sample content and weekly HTML exporters do not satisfy the 115-day/four-independent-paper manifest. No new complete downloads or subject-box insertions are claimed by this audit.


## Supplementary institutional source — Class 3 Social Studies (Parliament of Fiji)

A further source was located: the Parliament of the Republic of Fiji's *Our S.a.Y. Modules for Primary Schools* (2017), section “Years 3 and 4 — Social Studies” (printed pages 6–7; PDF pages 8–9). The document says the modules were developed by Parliament's Civic Education and Media Unit, with acknowledgement to Social Studies/Social Science Education officers at the Ministry's Curriculum Advisory Services and teachers who trialled the material in 2015–2016. It also says the Parliament topics sit within the Social Science syllabi and complement the strands and learning objectives (introductory page 5).
Source: https://www.parliament.gov.fj/newitems/A4Primarymodules.pdf#page=8

The Year 3/4 module identifies:
- Strand: Place and Environment.
- A broad strand outcome about people's interdependent relationship with places and environments.
- SS3.3.1 — compare and contrast features and functions of homes and schools.
- SS3.3.2.1 — formulate basic rules for home and school resources and explain why rules are important.

This is stronger institutional corroboration than an un-attributed worksheet repost, and it provides traceable wording and page references. However, it is a 2017 Parliament educational module, not the current Ministry-issued Year 3 syllabus or an official current achievement-indicator register. The introductory note describes the modules as complementary educational material; it does not certify that the cited outcomes remain current. Therefore record it as `INSTITUTIONAL_CURRICULUM_CORROBORATION_2017`, not `CURRENT_MINISTRY_SOURCE_VERIFIED`. Use the outcome references only as historical/discovery evidence pending current Ministry confirmation. Do not copy the module's activities or wording into PacEdu; create original tasks and confirm reuse permissions.

### Revised Class 3 Social Studies status

- `RESOURCE_INVENTORY_VERIFIED`
- `INSTITUTIONAL_CURRICULUM_CORROBORATION_2017`
- `SCHOOL_PACKAGE_DISCOVERY_LEADS_FOUND`
- `CURRENT_MINISTRY_YEAR_3_SYLLABUS_NOT_RETRIEVED`
- `CURRENT_OFFICIAL_YEAR_3_ACHIEVEMENT_INDICATORS_NOT_VERIFIED`
- `CURRENT_TEXTBOOK_EDITION_AND_APPROVAL_NOT_VERIFIED`

This additional source improves the evidence trail but does not open the complete-pack or subject-box release gate.


## Further Year 3 curriculum-source sweep — 5 December 2026

### Healthy Living: additional school-board discovery lead

A Sabeto Sangam School Year 3 Healthy Living worksheet lists the strand **Building Healthy Relationships**, content **Good Manners / Listening When Someone Is Talking**, and a learning outcome about identifying, valuing and coping with feelings and emotions in socially acceptable ways.
Source: https://sangamedu.ac.fj/wp-content/uploads/2021/07/Home-Study-Package-Year-3-3.pdf#page=7

This adds a second topic area beyond the previously recorded Personal Safety lead. It remains a Sangam Education Board school resource, not a current Ministry syllabus or official achievement-indicator publication. Record as `SCHOOL_PACKAGE_DISCOVERY_LEAD_FOUND`; do not treat its wording as an official current indicator and do not copy the worksheet.

### Curriculum edition caution: Year 4 is not Year 3

A search located a reposted Year 4 Elementary Science resource that identifies Curriculum Advisory Services, Ministry of Education, a 2023 revised edition and a copyright/issuance statement. The hosting site is not the Ministry's official domain, and the resource is explicitly Year 4. It is not evidence for Year 3 content or edition. It does, however, reinforce that subject resources may have revised editions and must be checked by exact year and issuing authority.
Discovery source (third-party host): https://fliphtml5.com/gjgbb/qpxi/YEAR_4_ELEMENTARY_SCIENCE_%282022_REVISED%29/

### Updated four-subject Class 3 evidence map

| Subject | Ministry Year 3 resource inventory | Additional non-current discovery evidence | Current Ministry Year 3 syllabus / indicators |
|---|---|---|---|
| Mathematics | Listed | School worksheet/topic discovery leads | Not retrieved / not verified |
| Elementary Science | Listed | School package cites materials strand; Year 4 revised book is not transferable to Year 3 | Not retrieved / not verified |
| Healthy Living | Listed | Personal Safety; Building Healthy Relationships / Good Manners | Not retrieved / not verified |
| Social Studies | Listed | 2017 Parliament Year 3/4 module corroboration; school package leads | Not retrieved / not verified |

No subject in this four-subject priority group is currently marked `SOURCE_VERIFIED` for current Year 3 outcomes. The official Ministry resource inventory confirms the resource titles only. The 115-day production and release gate remains closed pending current, year-specific Ministry curriculum source verification or explicit PacEdu-suggested outcome labelling and teacher review.


## Social Studies outcome-map cross-check and subject-boundary note — 5 December 2026

A fresh Ministry-domain search for a current Year 3 Social Studies syllabus and official achievement indicators did not retrieve a Year 3 syllabus or outcome register. The Ministry's Year 3 resource inventory continues to confirm that Social Studies Year 3 is listed as a resource supplied by CDU; this is inventory evidence only.

The Parliament of Fiji Our S.a.Y. Years 3 and 4 Social Studies module was independently surfaced again. It records the Place and Environment strand and the references SS3.3.1 (compare/contrast features and functions of homes and schools) and SS3.3.2.1 (formulate basic rules for home and school resources and explain why rules matter). Treat these as historical/institutional corroboration from the 2017 module, not as verified current Ministry indicators. Keep the module's source, printed page and year attached to any provisional map entry.

A separate Year 3 Moral Values and Civic Education Teacher's Guide (2022) was also discovered on a third-party flipbook host. Its front matter states that it is a Ministry-owned guide based on Years 1–3 Moral Values and Civic Education syllabi, 2022, and it includes a Citizenship strand. This is a different curriculum subject/resource from Social Studies. Do not silently merge its MCE outcomes into the Social Studies pack. The current Ministry-hosted original and permission/edition details must be obtained before relying on it as a production source.

### Outcome-map decision

- Social Studies map may include the two Parliament module outcomes as HISTORICAL_INSTITUTIONAL_REFERENCE — CURRENT_STATUS_UNVERIFIED.
- Any other topic planning before receipt of current Ministry material must use PACEDU_SUGGESTED_INDICATOR — NOT OFFICIAL and PENDING_TEACHER_REVIEW.
- Do not use the 2022 MCE guide as a Social Studies syllabus or indicator source.
- Current Ministry Year 3 Social Studies syllabus, scope-and-sequence, teacher guide, textbook edition and official achievement indicators remain NOT_RETRIEVED / NOT_VERIFIED.
- Complete-download and subject-box insertion gates remain closed.

Sources: Ministry Year 3 resource inventory, page 9: https://www.education.gov.fj/wp-content/uploads/2022/11/Policy_on_Free_Educational_Resources_FINAL.pdf#page=9 ; Parliament of Fiji Our S.a.Y., Years 3 and 4 Social Studies, printed page 6: https://www.parliament.gov.fj/newitems/A4Primarymodules.pdf#page=8 ; third-party-hosted Year 3 Moral Values and Civic Education Teacher's Guide (2022), discovery only: https://fliphtml5.com/gjgbb/klix/Year_3_Moral_Values_and_Civic_Education_Teacher_s_Guide/.


## Class 3 Mathematics source-map follow-up — 5 December 2026

### Ministry inventory and curriculum-review status

The Ministry-hosted Policy on Free Educational Resources lists Mathematics Year 3 as a resource supplied by CDU (Year Three table, page 9). This confirms the resource inventory only; it does not provide the detailed Year 3 syllabus, scope-and-sequence or achievement-indicator wording.
Source: https://www.education.gov.fj/wp-content/uploads/2022/11/Policy_on_Free_Educational_Resources_FINAL.pdf#page=9

A February 2024 FBC News report quotes the Ministry Permanent Secretary as saying curriculum review had been completed for English and Mathematics literacy/numeracy for Classes 1–8, with piloting mentioned for Years 9–10. This is a relevant lead that a primary Mathematics curriculum revision/review may exist; it is secondary reporting, and the report does not publish the actual Class 3 Mathematics syllabus, its effective date, approved scope-and-sequence or indicator wording.
Source: https://www.fbcnews.com.fj/news/curriculum-review-in-progress/

The Ministry-hosted 2022–2023 Annual Report describes Curriculum Advisory Services functions including review/development of primary and secondary curriculum and syllabi, learning resources and teacher support. This supports routing a request for the revised Class 3 Mathematics materials through the Ministry curriculum office, but is not itself a Year 3 Mathematics syllabus.
Source: https://www.parliament.gov.fj/wp-content/uploads/2025/04/Ministry-of-Education-Annual-Report-2022%E2%80%932023.pdf#page=101

### Current Mathematics mapping decision

- RESOURCE_INVENTORY_VERIFIED — Mathematics Year 3 is listed in the Ministry resource inventory.
- CURRICULUM_REVIEW_LEAD_FOUND — SECONDARY_REPORTING — 2024 report indicates a Classes 1–8 Mathematics literacy/numeracy review was completed; actual approved documents and implementation status remain to be obtained.
- CURRENT_CLASS_3_SYLLABUS_NOT_RETRIEVED.
- CURRENT_CLASS_3_SCOPE_AND_SEQUENCE_NOT_RETRIEVED.
- OFFICIAL_CLASS_3_ACHIEVEMENT_INDICATORS_NOT_VERIFIED.
- TEXTBOOK_EDITION_AND_EFFECTIVE_DATE_NOT_VERIFIED.

Do not infer that the old or third-party topic lists are the post-review official Class 3 sequence. Request from Curriculum Advisory Services / the responsible Ministry curriculum officers: the current approved Year 3 Mathematics syllabus or prescription; primary Mathematics scope-and-sequence; teacher guide; current Year 3 textbook edition; exact strand/outcome/achievement-indicator wording and page references; and the revision's approval/effective date. Confirm whether the 2024 review resulted in approved materials now in force.

If original PacEdu lesson planning proceeds before those documents are obtained, use PACEDU_SUGGESTED_INDICATOR — NOT OFFICIAL, preserve the missing-source flags and keep content PENDING_TEACHER_REVIEW. Do not promote any Mathematics outcome to SOURCE_VERIFIED based solely on a resource inventory or news report.

No 115-day learner packs, downloads, subject-box links, runtime files, Firebase, APK or production deployment were changed by this source-map note. The complete-pack release gate remains closed.


## Class 3 Elementary Science source-map follow-up — 5 December 2026

### Ministry resource inventory

The Ministry-hosted Policy on Free Educational Resources lists Elementary Science Y3 in the Year Three resource table and marks it as supplied by CDU (page 9). This confirms the resource inventory only, not the detailed syllabus, current textbook edition or official achievement indicators.
Source: https://www.education.gov.fj/wp-content/uploads/2022/11/Policy_on_Free_Educational_Resources_FINAL.pdf#page=9

### School-package discovery leads — not current Ministry verification

Several Sangam Education Board Year 3 home-study packages provide consistent topic discovery around the Matter strand and Materials sub-strand:
- Raviravi Sangam School package: Strand 2 Matter; Sub-strand S3.2.2 Materials; recap references S3.2.2.1 / S3.2.2.2; activity asks learners to describe physical properties and uses of materials.
  Source: https://sangamedu.ac.fj/wp-content/uploads/2021/09/Home-Study-Package-Year-3-14.pdf#page=8
- Sabeto Sangam School package: Matter; Materials Used for Different Purposes / Nature of Materials; a stated learning outcome links material properties to their uses.
  Source: https://sangamedu.ac.fj/wp-content/uploads/2021/07/Home-Study-Package-Year-3.pdf#page=6
- Nanuku Sangam School package: Matter; Materials; a stated learning outcome concerns investigating physical properties and how these affect material uses.
  Source: https://sangamedu.ac.fj/wp-content/uploads/2021/09/Home-Study-Package-Year-3-3.pdf#page=9
- A further Sabeto package includes temporary and permanent changes as another discovery topic.
  Source: https://sangamedu.ac.fj/wp-content/uploads/2021/07/Home-Study-Package-Year-3-3.pdf#page=5

These are school-board resources, including 2021 realigned/home-study packages, not the current Ministry syllabus or official current achievement-indicator register. Their strand labels, codes and learning-outcome wording remain unverified for current use. Do not copy their worksheets or lesson notes; author original PacEdu activities and verify third-party rights before any reuse.

### Revised curriculum document-access lead

The Ministry's 2022–2023 Annual Report says final syllabuses and Literacy and Numeracy Guides for Years 1–4 were supplied to primary schools, while curriculum documents such as syllabuses were uploaded to FEMIS and Moodle. The report's described revised curriculum work is specifically framed around literacy and numeracy. This is a practical access lead for requesting current Year 3 documents through the Ministry/school channels; it does not establish an Elementary Science syllabus revision or supply Science indicators.
Source: https://www.parliament.gov.fj/wp-content/uploads/2025/04/Ministry-of-Education-Annual-Report-2022%E2%80%932023.pdf#page=111

### Current Elementary Science mapping decision

- RESOURCE_INVENTORY_VERIFIED — Elementary Science Y3 is listed in the Ministry resource inventory.
- SCHOOL_PACKAGE_DISCOVERY_LEADS_FOUND — Matter / Materials, properties and uses; temporary/permanent changes.
- CURRENT_MINISTRY_YEAR_3_SYLLABUS_NOT_RETRIEVED.
- CURRENT_MINISTRY_YEAR_3_SCOPE_AND_SEQUENCE_NOT_RETRIEVED.
- OFFICIAL_YEAR_3_ACHIEVEMENT_INDICATORS_NOT_VERIFIED.
- CURRENT_TEXTBOOK_EDITION_AND_EFFECTIVE_DATE_NOT_VERIFIED.

Request the current approved Year 3 Elementary Science syllabus/prescription, scope-and-sequence, teacher guide, textbook edition and exact strand/outcome/achievement-indicator wording with page references and approval/effective date from the Ministry curriculum office. Do not promote the school-package references to SOURCE_VERIFIED.

If original PacEdu drafting proceeds before current Ministry evidence is obtained, mark each objective PACEDU_SUGGESTED_INDICATOR — NOT OFFICIAL and each unapproved worksheet PENDING_TEACHER_REVIEW. Do not label the pack officially aligned.

No 115-day learner packs, downloads, subject-box links, runtime files, Firebase, APK or production deployment were changed by this source-map note. The complete-pack release gate remains closed.


## Class 3 four-priority-subject source-map consolidation — 5 December 2026

### Consolidated status

The Ministry's Free Educational Resources policy lists four priority Year 3 resources as supplied by CDU: Mathematics Year 3, Healthy Living Year 3, Elementary Science Y3 and Social Studies Year 3 (page 9). This is a resource inventory, not proof of the current approved subject syllabus, detailed scope-and-sequence, current textbook edition or official achievement indicators.
Source: https://www.education.gov.fj/wp-content/uploads/2022/11/Policy_on_Free_Educational_Resources_FINAL.pdf#page=9

| Priority subject | Strongest evidence currently located | Production status |
|---|---|---|
| Mathematics | Ministry Year 3 resource inventory; 2024 FBC News secondary report that primary Mathematics literacy/numeracy curriculum review for Classes 1–8 was completed | Current syllabus, scope-and-sequence, indicators and effective edition not retrieved |
| Elementary Science | Ministry Year 3 resource inventory; several school-package discovery leads on Matter/Materials and properties/uses | School leads only; current Ministry syllabus and indicators not verified |
| Healthy Living | Ministry Year 3 resource inventory; school-package leads on personal safety and relationships; 2017 Fiji Times secondary report refers to a 2015 book revision | Current Ministry Year 3 syllabus, indicators and current approved edition not verified |
| Social Studies | Ministry Year 3 resource inventory; 2017 Parliament civic-education module corroborates some Years 3–4 Place and Environment outcomes; school-package topic leads | Historical/institutional corroboration only; current Ministry syllabus and indicators not verified |

### Cross-subject release decision

- All four priority subjects have RESOURCE_INVENTORY_VERIFIED.
- None of the four currently has a retrieved current Ministry-controlled Year 3 syllabus/prescription plus current official achievement-indicator wording and effective edition evidence.
- Therefore none is yet SOURCE_VERIFIED for official Year 3 outcome mapping.
- Third-party school packages and historical institutional resources remain discovery/corroboration evidence only. They must not be relabelled as current Ministry outcomes or copied into PacEdu worksheets.
- Obtain, for each subject, the current approved Year 3 syllabus/prescription, scope-and-sequence, teacher guide, textbook title/edition, approval/effective date, exact strand/sub-strand/outcome/indicator wording and page references from the Ministry curriculum office or an authorised school copy.
- If drafting is authorised before that evidence arrives, each provisional objective must be PACEDU_SUGGESTED_INDICATOR — NOT OFFICIAL; every draft remains PENDING_TEACHER_REVIEW. Do not claim official curriculum alignment or approve release.

### Remaining Class 3 subject/source gaps

The Ministry resource inventory also identifies Year 3 English Communication, Vosa Vakaviti books, Hindi texts, Urdu reader/resources, Rotuman resources, Performing Arts (including Music and Visual Arts) and the Performing Arts Teacher's Guide for Years 3–8 (page 9–10). This is a resource list, not a complete list of school-offered subjects or verified current syllabus outcomes.

Before expanding Class 3 beyond the four priority subjects, establish the applicable school subject register and retrieve current authoritative source documents for:
- English Communication.
- Vosa Vakaviti.
- Fiji Hindi (verify the relevant Fiji Hindi text and approved language/script expectations).
- Urdu and Rotuman (confirm school offering and source/teacher validation).
- Performing Arts: separate Music and Visual Arts strands, using the Year 3 student workbook and Years 3–8 teacher guide only after edition/current approval checks.
- Physical Education / specialist physical development and any separate Technology/Digital Literacy offering: the current Year 3 resource inventory evidence has not yet been mapped to approved subject prescriptions.
- Agriculture remains excluded from Classes 1–8 unless a current Fiji source establishes otherwise; do not infer it from generic global curricula.

### Next safe production gate

1. Request/locate current Ministry-controlled documents for the four priority subjects.
2. Build the remaining Class 3 subject applicability/source register from school offerings and Ministry resource records.
3. Only then complete source-to-objective mapping and draft/validate 115-day packs (Day 1 phase-appropriate baseline; Days 2–115 teaching/learning).
4. Generate separate complete learner files for Copper, Bronze, Silver and Gold, plus teacher marking guides, only after all content and manifest checks pass.
5. Insert download links into the matching subject boxes only after the actual files, checksums, level/subject/day coverage and four-group differentiation are verified.

No learner pack, download file, subject-box insertion, runtime, Firebase, APK or production deployment was changed by this consolidation. The complete-pack release gate remains closed.


## Class 3 subject applicability register — Ministry inventory cross-check — 5 December 2026

### What the Ministry's Year Three inventory actually lists

A direct check of pages 9–10 of the Ministry Policy on Free Educational Resources confirms these Year Three entries:
- English: English Communication Year 3 (CDU-supplied).
- Mathematics: Mathematics Year 3 (CDU-supplied).
- Healthy Living: Healthy Living Year 3 (CDU-supplied).
- Elementary Science: Elementary Science Y3 (CDU-supplied).
- Social Studies: Social Studies Year 3 (CDU-supplied).
- Vosa Vakaviti: Na Salavata Tolu and Na Viti Tolu (CDU-supplied).
- Hindi: Shashwat Gyan 3 — Textbook, Soopan 2, Samajh Dhar Kaawa, Chi Chi Chuha and Sharwan Kumar (the inventory's supply columns vary by title; verify the exact column before assuming a CDU/bookshop source).
- Urdu: Fiji Urdu Reader Book 3, Pakke Amrood, Sachi Dosti, Shahad ki Makhkhi, Laaraib and Imaan-o-Akhlaq (the inventory's supply columns vary by title; verify exact source/availability).
- Rotuman: Rotuma 3 — a‘fo‘oua; Vak ‘on Mạnsiạn; Hiko (Mere Nakaora); Ri Rou; Ag Fak Rotuma (Folu se Vạlu); Hạihanisiga; Maf ne Puku (Letters of the Rotuman Alphabet); Maf ne Puku (Vowels of the Rotuman Alphabet); Tales of a Lonely Island; A Rotuman Dictionary; Rotuman Proverbs (the inventory's supply columns vary by title; verify exact source/availability).
- Performing Arts / Music: Music is Fun Year 3 (Student Workbook) and Performing Arts Teacher's Guide for Primary School Years 3–8 (CDU-supplied).
- Visual Arts: Art IS Fun 3 (CDU-supplied).

Sources: Ministry Policy on Free Educational Resources, Year Three inventory, pages 9–10:
https://www.education.gov.fj/wp-content/uploads/2022/11/Policy_on_Free_Educational_Resources_FINAL.pdf#page=9
https://www.education.gov.fj/wp-content/uploads/2022/11/Policy_on_Free_Educational_Resources_FINAL.pdf#page=10

### Applicability and source-control decisions

- The inventory gives concrete Class 3 textbook/resource leads for English, Mathematics, Healthy Living, Elementary Science, Social Studies, Vosa Vakaviti, Hindi, Urdu, Rotuman, Music and Visual Arts.
- Keep Music and Visual Arts as separate PacEdu strands/subject entries even though the Ministry inventory groups resources under Performing Arts.
- The inventory does not by itself establish the current syllabus, sequence, achievement indicators, edition/effective date, language-of-instruction rules, or that every school offers every language subject. Confirm school offerings and authorised copies before generating packs.
- The inventory pages 9–10 do not list a standalone Year Three PE, Technology/Digital Literacy or Agriculture textbook in the rows checked. Record these as NOT_LISTED_IN_THIS_RESOURCE_INVENTORY, not as proof that the subject is not taught or has no approved curriculum. Seek the current subject prescription and school timetable/offerings before inclusion.
- Agriculture remains excluded from Classes 1–8 unless current Fiji-controlled evidence confirms otherwise.
- For Hindi, confirm whether the applicable Class 3 language is Fiji Hindi and validate the user's Devanagari-only worksheet rule against the school's approved programme. Do not silently substitute a generic Hindi text.
- For Urdu and Rotuman, verify actual school offering, teacher review capacity and source availability. If not offered, do not manufacture a learner pack.
- For every listed book, retrieve the actual title page, edition/publication details, approval/effective date and relevant teacher-guide/syllabus pages before claiming current source verification. Inventory presence is not an outcome map.

### Updated Class 3 subject register state

RESOURCE_INVENTORY_LISTED:
English; Mathematics; Healthy Living; Elementary Science; Social Studies; Vosa Vakaviti; Hindi; Urdu; Rotuman; Music; Visual Arts.

NOT_LISTED_IN_THIS_RESOURCE_INVENTORY:
Standalone PE; standalone Technology/Digital Literacy; Agriculture.

CURRENT_SYLLABUS_AND_INDICATORS_NOT_YET_VERIFIED:
All listed subjects pending current Ministry-controlled syllabus/prescription, scope-and-sequence, teacher guidance and official indicator evidence.

No worksheets, download packs, subject-box insertions, app runtime, Firebase, APK or production deployment were changed by this register update.


## Class 3 English Communication source-map follow-up — 5 December 2026

### Ministry resource inventory

The Ministry's Policy on Free Educational Resources lists English Communication Year 3 as supplied by CDU in the Year Three resource inventory (page 9). It also lists Tate Oral English Books 7, 8 and 9 as bookshop-supplied items. The inventory establishes that these resources were listed, not that any particular edition remains the current approved Year 3 syllabus or that its contents provide the current official achievement indicators.
Source: https://www.education.gov.fj/wp-content/uploads/2022/11/Policy_on_Free_Educational_Resources_FINAL.pdf#page=9

### Official curriculum-development lead

The Ministry's 2020–2021 Annual Report has a section titled "Review of the Literacy and Numeracy Curriculum at the Y1-Y8 Levels". It says changes were made to the Y1–Y8 syllabus in collaboration with the relevant English and Mathematics primary subject curriculum staff, and presents a document structure including the Fiji National Curriculum Framework, scope-and-sequence overviews, year-level scope and sequence, and teacher guides. It also describes improvements to the primary Reading and Viewing strand.

This is strong official evidence that primary English/literacy curriculum documents were revised or changed at that time, and it identifies the kinds of documents to request. It does not itself reproduce the current Year 3 English Communication syllabus, detailed outcome/indicator wording, approval/effective date after that report, or establish that the 2020–2021 materials remain in force in December 2026.
Source: https://www.education.gov.fj/wp-content/uploads/2024/06/Ministry-of-Education-Heritage-and-Arts-Annual-Report-2020%E2%80%932021.pdf#page=51

The Ministry's 2019–2020 Annual Report describes Curriculum Advisory Services responsibilities as curriculum design, development and review; primary/secondary scope and sequencing; teacher support; and development of learning/teaching resources. This is historical organizational context, not a current subject syllabus.
Source: https://www.education.gov.fj/wp-content/uploads/2024/06/Ministry-of-Education-Heritage-and-Arts-Annual-Report-2019%E2%80%932020.pdf#page=51

### Current English mapping decision

- RESOURCE_INVENTORY_VERIFIED — English Communication Year 3 is listed in the Ministry resource inventory.
- OFFICIAL_CURRICULUM_REVIEW_LEAD_FOUND — Ministry 2020–2021 Annual Report documents Y1–Y8 literacy curriculum changes and identifies scope-and-sequence and teacher-guide materials.
- CURRENT_MINISTRY_YEAR_3_ENGLISH_SYLLABUS_NOT_RETRIEVED.
- CURRENT_YEAR_3_ENGLISH_SCOPE_AND_SEQUENCE_NOT_RETRIEVED.
- CURRENT_OFFICIAL_YEAR_3_ENGLISH_ACHIEVEMENT_INDICATORS_NOT_VERIFIED.
- CURRENT_TEXTBOOK_EDITION_AND_EFFECTIVE_DATE_NOT_VERIFIED.

Request the currently approved Year 3 English Communication syllabus/prescription, Reading and Viewing and other strand scope-and-sequence documents, year-level overview, teacher guide, current textbook title/edition, exact outcome/achievement-indicator wording with page references, and the approval/effective date. Specifically ask whether the Y1–Y8 revisions described in the 2020–2021 Annual Report remain the current approved documents or have since been superseded.

Do not infer Year 3 English indicator codes from other year levels or use generic English standards as Fiji official outcomes. If provisional PacEdu planning proceeds before current documents are obtained, label objectives PACEDU_SUGGESTED_INDICATOR — NOT OFFICIAL and retain PENDING_TEACHER_REVIEW.

No 115-day English packs, downloads, subject-box links, runtime files, Firebase, APK or production deployment were changed by this source-map note. The complete-pack release gate remains closed.


## Class 3 Vosa Vakaviti and Hindi source-map follow-up — 5 December 2026

### Vosa Vakaviti — Ministry inventory evidence

The Ministry's Policy on Free Educational Resources lists two Year Three Vosa Vakaviti resources: Na Salavata Tolu and Na Viti Tolu. The inventory marks them as supplied by CDU. This is official evidence that the titles appear in the Year Three resource list, but it does not supply their contents, syllabus sequence, current edition/effective date or achievement indicators.
Source: https://www.education.gov.fj/wp-content/uploads/2022/11/Policy_on_Free_Educational_Resources_FINAL.pdf#page=9

The Ministry's 2018–2019 Annual Report records a Vosa VakaViti Student Activity Book for Year 9 and a Vosa VakaViti Teachers Guide for Year 9 among curriculum resources developed/amended for 2020. These are secondary-level resources and cannot be used as evidence for Class 3 outcomes.
Source: https://www.education.gov.fj/wp-content/uploads/2024/06/Ministry-of-Education-Heritage-and-Arts-Annual-Report-2018%E2%80%932019.pdf#page=65

Vosa Vakaviti mapping decision:
- RESOURCE_INVENTORY_VERIFIED — Na Salavata Tolu and Na Viti Tolu are listed for Year Three.
- CURRENT_CLASS_3_VOSA_VAKAVITI_SYLLABUS_NOT_RETRIEVED.
- CURRENT_CLASS_3_SCOPE_AND_SEQUENCE_NOT_RETRIEVED.
- OFFICIAL_CLASS_3_VOSA_VAKAVITI_ACHIEVEMENT_INDICATORS_NOT_VERIFIED.
- CURRENT_BOOK_EDITION_AND_EFFECTIVE_DATE_NOT_VERIFIED.
- Obtain authorised copies of both Year Three books, their title/copyright pages, current Vosa Vakaviti syllabus/prescription, teacher guide, scope-and-sequence and exact approved outcome/indicator text with page references. Draft any learner worksheet entirely in Vosa Vakaviti; do not translate English worksheets and present them as official language curriculum.

### Hindi — Ministry inventory evidence and unresolved language variant

The Ministry's Year Three inventory lists SHASHWAT GYAN 3 — TEXTBOOK, SOOPAN 2, SAMAJH DHAR KAAWA, CHI CHI CHUHA and SHARWAN KUMAR. The inventory shows differing supply marks across titles, so availability/source should be checked title by title rather than assuming every listed item is a CDU-supplied current textbook.
Source: https://www.education.gov.fj/wp-content/uploads/2022/11/Policy_on_Free_Educational_Resources_FINAL.pdf#page=9

The inventory labels the subject as HINDI; it does not establish that the specific Year Three programme/texts are Fiji Hindi, whether the texts use Devanagari, or whether the listed editions are still approved. The Ministry ECE policy refers to Hindi as one of the vernacular languages used in ECE, but that ECE-specific statement must not be used to infer Class 3 language prescriptions.
Source: https://www.education.gov.fj/wp-content/uploads/2022/06/ECE_Policy_.pdf#page=2

The Ministry 2018–2019 Annual Report records a Hindi Novel for Year 8 and Hindi Culture Book for Years 9–10 among resources developed/amended for 2020. These are not Year 3 syllabus evidence.
Source: https://www.education.gov.fj/wp-content/uploads/2024/06/Ministry-of-Education-Heritage-and-Arts-Annual-Report-2018%E2%80%932019.pdf#page=65

Hindi mapping decision:
- RESOURCE_INVENTORY_LISTED — five named Year Three Hindi resources appear in the Ministry inventory.
- FIJI_HINDI_VARIANT_NOT_CONFIRMED.
- DEVANAGARI_SCRIPT_REQUIREMENT_NOT_VERIFIED_FROM_CLASS_3_MINISTRY_SOURCE.
- CURRENT_CLASS_3_HINDI_SYLLABUS_NOT_RETRIEVED.
- CURRENT_CLASS_3_SCOPE_AND_SEQUENCE_NOT_RETRIEVED.
- OFFICIAL_CLASS_3_HINDI_ACHIEVEMENT_INDICATORS_NOT_VERIFIED.
- CURRENT_BOOK_EDITION_AND_EFFECTIVE_DATE_NOT_VERIFIED.

Before drafting, confirm with the current Ministry syllabus and the school's approved programme whether this is Fiji Hindi, which listed title is the core Year Three textbook, the approved script and orthographic conventions, and the current outcome/indicator wording. Preserve the user's required Devanagari/Indian-script-only rule for Fiji Hindi worksheet output; do not substitute Roman transliteration. If the approved programme does not match that assumption, flag it for teacher confirmation rather than silently changing the rule.

### Shared production decision

Neither Vosa Vakaviti nor Hindi is SOURCE_VERIFIED for current Class 3 official outcome mapping. The Ministry resource list provides textbook leads only. All provisional PacEdu objectives must be labelled PACEDU_SUGGESTED_INDICATOR — NOT OFFICIAL and worksheets PENDING_TEACHER_REVIEW until current approved sources and language conventions are confirmed.

No learner worksheets, 115-day downloads, subject-box insertions, runtime, Firebase, APK or production deployment were changed by this source-map note.


## Class 3 Urdu and Rotuman source-map follow-up — 5 December 2026

### Urdu — Ministry inventory evidence

The Ministry's *Policy on Free Educational Resources*, Year Three inventory (page 9), lists Fiji Urdu Reader Book 3, Pakke Amrood, Sachi Dosti, Shahad ki Makhkhi, Laaraib and Imaan-o-Akhlaq. The table has differing supply marks across titles; verify the exact supply/availability column and authorised copy title by title. The inventory establishes resource leads, not a current syllabus, sequence, edition or official achievement indicators.
Source: https://www.education.gov.fj/wp-content/uploads/2022/11/Policy_on_Free_Educational_Resources_FINAL.pdf#page=9

The Ministry's 2018–2019 Annual Report says new syllabi and textbooks had been developed for Urdu and Rotuman, and lists *Ibtada-e-Urdu* for Years 1–3 among resources developed/amended for 2020. This is a useful official historical development lead, but it does not provide the current Year 3 Urdu syllabus, indicator wording, edition or confirmation that the 2020 materials remain in force in December 2026.
Source: https://www.education.gov.fj/wp-content/uploads/2024/06/Ministry-of-Education-Heritage-and-Arts-Annual-Report-2018%E2%80%932019.pdf#page=65

Urdu mapping decision:
- RESOURCE_INVENTORY_LISTED — six Year Three Urdu titles are listed.
- HISTORICAL_OFFICIAL_CURRICULUM_DEVELOPMENT_LEAD_FOUND — *Ibtada-e-Urdu* is reported for Years 1–3 in the 2018–2019 annual report.
- CURRENT_CLASS_3_URDU_SYLLABUS_NOT_RETRIEVED.
- CURRENT_CLASS_3_URDU_SCOPE_AND_SEQUENCE_NOT_RETRIEVED.
- OFFICIAL_CLASS_3_URDU_ACHIEVEMENT_INDICATORS_NOT_VERIFIED.
- CURRENT_CORE_TEXTBOOK_EDITION_AND_EFFECTIVE_DATE_NOT_VERIFIED.
- Confirm the school's actual Urdu offering, approved script/orthography, core textbook and teacher-review capacity. Do not infer the script rule from the Fiji Hindi requirement; Urdu has its own approved programme conventions.

### Rotuman — Ministry inventory evidence

The Ministry Year Three inventory lists *Rotuma 3 — a‘fo‘oua*, *Vak ‘on Mạnsiạn*, *Hiko (Mere Nakaora)*, *Ri Rou*, *Ag Fak Rotuma (Folu se Vạlu)*, *Hạihanisiga*, two *Maf ne Puku* alphabet resources, *Tales of a Lonely Island*, *A Rotuman Dictionary* and *Rotuman Proverbs*. The inventory's supply marks vary, and one item refers to the USP Book Centre; verify each title's availability and authorised edition rather than assuming all are current CDU resources.
Source: https://www.education.gov.fj/wp-content/uploads/2022/11/Policy_on_Free_Educational_Resources_FINAL.pdf#page=9

The Ministry's 2018–2019 Annual Report records that new syllabi and textbooks had been developed for Urdu and Rotuman, and lists a Rotuman Culture Book for Years 1–8 among resources developed/amended for 2020. This is official historical development evidence, but it is not the current Year 3 Rotuman syllabus, a detailed scope-and-sequence or current official achievement-indicator wording.
Source: https://www.education.gov.fj/wp-content/uploads/2024/06/Ministry-of-Education-Heritage-and-Arts-Annual-Report-2018%E2%80%932019.pdf#page=65

Rotuman mapping decision:
- RESOURCE_INVENTORY_LISTED — multiple Year Three Rotuman resources are listed.
- HISTORICAL_OFFICIAL_CURRICULUM_DEVELOPMENT_LEAD_FOUND — Rotuman Culture Book for Years 1–8 is recorded in the 2018–2019 annual report.
- CURRENT_CLASS_3_ROTUMAN_SYLLABUS_NOT_RETRIEVED.
- CURRENT_CLASS_3_ROTUMAN_SCOPE_AND_SEQUENCE_NOT_RETRIEVED.
- OFFICIAL_CLASS_3_ROTUMAN_ACHIEVEMENT_INDICATORS_NOT_VERIFIED.
- CURRENT_CORE_TEXTBOOK_EDITION_AND_EFFECTIVE_DATE_NOT_VERIFIED.
- Confirm the school's actual Rotuman offering, the approved Year 3 core text, spelling/diacritic conventions and teacher-review capacity before drafting.

### Shared production decision

The Ministry inventory and annual report provide useful resource and historical development leads for both languages. They do not close either current curriculum source gate. Do not treat the inventory as an indicator map or the historical 2020 development note as proof of current approval. Obtain the current syllabus/prescription, scope-and-sequence, teacher guide, authorised Year 3 textbook and exact outcomes/indicators with page references and effective date.

Only create a language pack if the school offers the subject and an authorised teacher can review it. Any provisional objective must be labelled PACEDU_SUGGESTED_INDICATOR — NOT OFFICIAL; each draft remains PENDING_TEACHER_REVIEW. Keep Urdu and Rotuman separate, and do not invent script or orthographic rules.

No learner worksheets, 115-day downloads, subject-box insertions, runtime, Firebase, APK or production deployment were changed by this source-map note. The complete-pack release gate remains closed.


## Class 3 Music and Visual Arts source-map follow-up — 5 December 2026

### Music — Ministry resource evidence

The Ministry's *Policy on Free Educational Resources*, Year Three inventory (page 10), lists *Music is Fun Year 3 (Student Workbook)* and the *Performing Arts Teacher's Guide for Primary School Years 3–8*. The same guide is listed across multiple primary year levels, and the inventory shows a separate Year 3 student workbook. This establishes Ministry-listed resource leads, not the current Music syllabus, scope-and-sequence, official achievement indicators, textbook edition or effective date.
Source: https://www.education.gov.fj/wp-content/uploads/2022/11/Policy_on_Free_Educational_Resources_FINAL.pdf#page=10

Music mapping decision:
- RESOURCE_INVENTORY_LISTED — Year 3 Music student workbook and Years 3–8 Performing Arts Teacher's Guide are listed.
- CURRENT_CLASS_3_MUSIC_SYLLABUS_NOT_RETRIEVED.
- CURRENT_CLASS_3_MUSIC_SCOPE_AND_SEQUENCE_NOT_RETRIEVED.
- OFFICIAL_CLASS_3_MUSIC_ACHIEVEMENT_INDICATORS_NOT_VERIFIED.
- CURRENT_WORKBOOK_AND_TEACHER_GUIDE_EDITION_AND_EFFECTIVE_DATE_NOT_VERIFIED.
- Obtain authorised copies and inspect the Music-specific sections, outcomes, activities, assessment guidance and page references. Do not assume that the broader Performing Arts guide makes Music and Visual Arts one subject pack.

### Visual Arts — Ministry resource evidence

The same Ministry Year Three inventory lists *Art IS Fun 3* under the separate VISUAL ARTS heading. This supports maintaining Visual Arts as a separate PacEdu strand/subject entry from Music, but does not provide the current Visual Arts syllabus, scope-and-sequence, official achievement indicators, edition or effective date.
Source: https://www.education.gov.fj/wp-content/uploads/2022/11/Policy_on_Free_Educational_Resources_FINAL.pdf#page=10

The Ministry inventory also lists *Art IS Fun* resources at other primary year levels, including Years 2, 4, 5, 6, 7 and 8. This suggests a sequence of resource titles, but title progression alone cannot establish curriculum progression or achievement standards.
Source: https://www.education.gov.fj/wp-content/uploads/2022/11/Policy_on_Free_Educational_Resources_FINAL.pdf#page=8

Visual Arts mapping decision:
- RESOURCE_INVENTORY_LISTED — *Art IS Fun 3* is listed for Year Three.
- CURRENT_CLASS_3_VISUAL_ARTS_SYLLABUS_NOT_RETRIEVED.
- CURRENT_CLASS_3_VISUAL_ARTS_SCOPE_AND_SEQUENCE_NOT_RETRIEVED.
- OFFICIAL_CLASS_3_VISUAL_ARTS_ACHIEVEMENT_INDICATORS_NOT_VERIFIED.
- CURRENT_BOOK_EDITION_AND_EFFECTIVE_DATE_NOT_VERIFIED.
- Obtain the authorised book, current syllabus/prescription, teacher guide, assessment guidance and exact outcome/indicator text with page references.

### Shared production decision

Music and Visual Arts remain separate subject strands and require separate Day 1 baseline approaches and separate Days 2–115 learning sequences. Confirm each school's actual subject offering, timetable allocation, available materials and authorised teacher-review capacity before finalising the 115-day scope. Do not infer official indicators from book titles or create one combined Performing Arts worksheet pack.

If provisional PacEdu planning is authorised before current Ministry outcome documents are obtained, label each objective PACEDU_SUGGESTED_INDICATOR — NOT OFFICIAL and every worksheet PENDING_TEACHER_REVIEW. Keep the two source gates open until current approved evidence is inspected.

No learner worksheets, 115-day downloads, subject-box insertions, runtime, Firebase, APK or production deployment were changed by this source-map note. The complete-pack release gate remains closed.


## Class 3 Physical Education and Technology/Digital Literacy applicability check — 5 December 2026

### Physical Education (PE)

The Ministry's Year Three resource inventory on pages 9–10 lists English Communication, Mathematics, Healthy Living, Elementary Science, Social Studies, language resources, Music/Performing Arts and Visual Arts. It does not show a standalone Year Three Physical Education textbook/resource row in the inventory pages checked. This is only an inventory omission; it does not prove that PE is not taught, that PE has no approved curriculum, or that schools have no PE timetable allocation.
Source: https://www.education.gov.fj/wp-content/uploads/2022/11/Policy_on_Free_Educational_Resources_FINAL.pdf#page=9

The Ministry's 2025 PPE Policy discusses curriculum and learning outcomes for kindergarten/pre-primary centres and transition support into Years 1–3. Its pre-primary curriculum clauses cannot be treated as the Year 3 PE syllabus or achievement indicators.
Source: https://www.education.gov.fj/wp-content/uploads/2025/04/PPE_Policy_WEB.pdf#page=19

PE decision:
- NOT_LISTED_AS_STANDALONE_YEAR_3_RESOURCE_IN_INVENTORY_PAGES_CHECKED.
- CURRENT_CLASS_3_PE_SYLLABUS_OR_PRESCRIPTION_NOT_RETRIEVED.
- CURRENT_CLASS_3_PE_SCOPE_AND_SEQUENCE_NOT_RETRIEVED.
- OFFICIAL_CLASS_3_PE_ACHIEVEMENT_INDICATORS_NOT_VERIFIED.
- Confirm whether PE is a separately timetabled subject or integrated/labelled differently in the school's approved programme. Obtain the current Ministry prescription, teacher guide, safety and inclusion guidance, lesson-time expectations and exact outcome/indicator text before preparing a distinct 115-day PE pack. Do not silently merge PE with Healthy Living.

### Technology / Digital Literacy

The Ministry's Year Three resource inventory pages checked do not list a standalone Year Three Technology or Digital Literacy textbook/resource row. This is not proof that digital learning is absent from the curriculum; it means the inventory does not establish a Year 3 subject pack or its outcomes.
Source: https://www.education.gov.fj/wp-content/uploads/2022/11/Policy_on_Free_Educational_Resources_FINAL.pdf#page=9

The 2023 Denarau Declaration identifies Digital Education as a curriculum-development commitment for ECE to Year 13 and calls for digital well-being to be integrated as a curriculum perspective. This is a national policy/development commitment, not the detailed current Year 3 syllabus, implementation confirmation, subject status or achievement-indicator register.
Source: https://www.education.gov.fj/wp-content/uploads/2024/02/2023-Denarau-Declration.pdf#page=35

The Ministry's 2023–2026 Strategic Plan includes an Information Technology and Digital Learning priority covering access, capacity building, e-learning platforms and digital resources. This is strategic direction and does not by itself establish the approved Year 3 Technology/Digital Literacy syllabus or learning sequence.
Source: https://www.education.gov.fj/wp-content/uploads/2024/04/2023-2026-MOE-SP.pdf#page=23

The 2025 PPE Policy requires a digital education component for kindergarten/pre-primary curriculum and says it should align with the digital education curriculum of primary and secondary school. This is evidence of a stated alignment relationship, but its PPE clause does not reproduce the Year 3 primary curriculum or prove its current implementation.
Source: https://www.education.gov.fj/wp-content/uploads/2025/04/PPE_Policy_WEB.pdf#page=20

Technology/Digital Literacy decision:
- NOT_LISTED_AS_STANDALONE_YEAR_3_RESOURCE_IN_INVENTORY_PAGES_CHECKED.
- NATIONAL_DIGITAL_EDUCATION_POLICY_COMMITMENT_FOUND — ECE–Y13 intent in the Denarau Declaration.
- CURRENT_CLASS_3_DIGITAL_EDUCATION_SYLLABUS_NOT_RETRIEVED.
- CURRENT_CLASS_3_SCOPE_AND_SEQUENCE_NOT_RETRIEVED.
- OFFICIAL_CLASS_3_ACHIEVEMENT_INDICATORS_NOT_VERIFIED.
- Confirm whether the school implements digital education as a standalone subject, cross-curricular strand or integrated learning area. Obtain the current Ministry primary digital education curriculum, implementation guidance, scope-and-sequence, teacher resources and exact Year 3 outcomes/indicators. Preserve offline-first and accessible delivery in any later PacEdu design; do not assume every learner has a device or internet access.

### Shared applicability decision

Do not create a Class 3 PE or Technology/Digital Literacy 115-day pack solely from the resource inventory or broad policy statements. Confirm each subject's status in the school's approved timetable and subject register, then obtain current Ministry-controlled Year 3 curriculum documents and authorised teacher review. If the school confirms an area is integrated rather than a standalone subject, map it transparently to its approved host subject/strand without double-counting days.

If provisional PacEdu objectives are drafted before official evidence is obtained, label them PACEDU_SUGGESTED_INDICATOR — NOT OFFICIAL and worksheets PENDING_TEACHER_REVIEW. No PE or Technology/Digital Literacy worksheet, 115-day download, subject-box insertion, runtime, Firebase, APK or production deployment was changed. The complete-pack release gate remains closed.



## Consolidated Class 3 subject register and production gate — 5 December 2026

This register consolidates the Class 3 source and applicability checks recorded above. It is a planning register, not a declaration that every listed area is a standalone subject at every school.

| Class 3 area / strand | Ministry Year 3 resource or policy evidence located | Current detailed Year 3 syllabus, sequence and official indicators | Production decision |
|---|---|---|---|
| Mathematics | Mathematics Year 3 resource listed | Not retrieved / not verified | BLOCKED — highest priority source and content work |
| Elementary Science | Elementary Science Y3 resource listed | Not retrieved / not verified | BLOCKED — second priority |
| Healthy Living | Healthy Living Year 3 resource listed; Ministry policy records Health/Family Life syllabus-review collaboration | Not retrieved / not verified | BLOCKED — third priority |
| Social Studies | Social Studies Year 3 resource listed; 2017 Parliament Years 3–4 civic module provides historical institutional corroboration only | Current Ministry syllabus and indicators not verified | BLOCKED — fourth priority |
| English Communication | English Communication Year 3 listed; Ministry annual report describes Y1–Y8 syllabus changes | Current Year 3 version, scope and indicators not verified | BLOCKED |
| Vosa Vakaviti | Na Salavata Tolu and Na Viti Tolu listed | Current Year 3 syllabus, sequence and indicators not verified | Confirm school offering and source |
| Hindi | Five Year 3 titles listed | Fiji Hindi variant, script, current syllabus and indicators not verified | Confirm approved programme; retain Devanagari rule if Fiji Hindi |
| Urdu | Six Year 3 titles listed; historical official development lead | Current syllabus, script convention and indicators not verified | Confirm school offering and approved source |
| Rotuman | Multiple Year 3 titles listed; historical official development lead | Current syllabus, orthography and indicators not verified | Confirm school offering and approved source |
| Music | Music is Fun Year 3 workbook and Performing Arts Teacher's Guide Years 3–8 listed | Current Music syllabus, sequence and indicators not verified | Keep separate from Visual Arts |
| Visual Arts | Art IS Fun 3 listed | Current Visual Arts syllabus, sequence and indicators not verified | Keep separate from Music |
| Physical Education | No standalone Year 3 PE resource row found in inventory pages checked | Current PE syllabus and indicators not retrieved | Confirm standalone vs integrated timetable status; do not merge silently with Healthy Living |
| Technology / Digital Literacy | No standalone Year 3 resource row found; national Digital Education policy commitment identified | Current Year 3 syllabus, implementation sequence and indicators not retrieved | Confirm standalone vs cross-curricular/integrated status; keep Technology/Digital Literacy as one PacEdu strand |

### Register-wide controls

1. A resource title in the Ministry inventory proves only that the title is listed; it does not prove a current syllabus, current edition, teaching sequence, outcome wording or achievement-indicator code.
2. Historical reports, Parliament teaching modules, school-board packages, third-party indexes and broad policy commitments are discovery/corroboration leads only. They must not be relabelled as current Ministry Year 3 indicators.
3. Before generating any standalone pack, confirm the school's approved subject register and timetable, the current Ministry-controlled syllabus/prescription, scope-and-sequence, teacher guide, authorised textbook edition, exact outcomes/indicators and effective date.
4. Keep PE separate from Healthy Living unless the approved school programme explicitly integrates it. Keep Music and Visual Arts separate. Technology/Digital Literacy remains one PacEdu strand; map it to an approved host area only if the school programme confirms it is integrated.
5. For any authorised provisional drafting before official indicators are obtained, label every objective `PACEDU_SUGGESTED_INDICATOR — NOT OFFICIAL` and every worksheet `PENDING_TEACHER_REVIEW`. Never invent official codes.
6. Class 3 Day 1 remains a subject-specific formative/diagnostic baseline, not learner selection or ranking. Any formal achievement reporting must follow the Ministry assessment policy, including descriptive evidence alongside grades where applicable.
7. No Class 3 subject pack is eligible for a complete 115-day release until it has 115 distinct day records (T1 45, T2 45, T3 25), four genuinely differentiated Copper/Bronze/Silver/Gold learner papers per day, separate teacher marking guidance, verified source/status metadata, accessibility/language checks, and successful file/export integrity tests.
8. Agriculture is not included in the Class 3 register; retain the user's exclusion for Classes 1–8 pending Ministry verification of the proposed Form 3 starting point.

### Consolidated status

- SUBJECT_REGISTER: SOURCE_AND_APPLICABILITY_REVIEWED — SCHOOL TIMETABLE CONFIRMATION STILL REQUIRED.
- CURRENT_OFFICIAL_YEAR_3_OUTCOME_MAPS: NOT VERIFIED for every listed area.
- COMPLETE_115_DAY_CLASS_3_PACKS: NONE RELEASE-READY.
- SUBJECT_BOX_INSERTIONS: NONE.
- RUNTIME / FIREBASE / APK / PRODUCTION DEPLOYMENT: UNCHANGED.

### Next production gate

Do not start by exporting the existing short worksheet samples. First obtain or inspect the current Ministry-controlled Year 3 source documents for the four priority subjects (Mathematics, Elementary Science, Healthy Living, Social Studies), then build a 115-day source-mapped content manifest and independently differentiated ability papers. The existing generator must be tested against that manifest before any subject-box download link is activated.



## Class 3 Mathematics — follow-up on official curriculum and language-of-assessment evidence — 5 December 2026

### Ministry evidence reconfirmed

A fresh search of the Ministry's own website reconfirmed two distinct pieces of evidence:

1. The Ministry *Policy on Free Educational Resources*, Year Three inventory (PDF page 9), lists **Mathematics Year 3**, with the supply mark under the Curriculum Development Unit column. This verifies a Ministry-listed resource, not the current textbook contents or outcome-level curriculum.
   Source: https://www.education.gov.fj/wp-content/uploads/2022/11/Policy_on_Free_Educational_Resources_FINAL.pdf#page=9
2. The Ministry *Annual Report 2020–2021*, section “Review of the Literacy and Numeracy Curriculum at the Y1–Y8 Levels” (PDF page 51), states that the relevant facility, in collaboration with primary English and Mathematics curriculum staff, made changes to the Y1–Y8 syllabus. It describes the curriculum document structure as including the Fiji National Curriculum Framework, scope-and-sequence overviews, year-level scope and sequence and teacher guides. The report does not reproduce the current Year 3 Mathematics syllabus or its exact achievement indicators, and it does not establish whether those documents were subsequently revised or superseded.
   Source: https://www.education.gov.fj/wp-content/uploads/2024/06/Ministry-of-Education-Heritage-and-Arts-Annual-Report-2020%E2%80%932021.pdf#page=51

### Language-of-assessment distinction

The 2023 Denarau Declaration discusses consideration of administering Year 3 Literacy and Numeracy Assessment (LANA) in the vernacular, in line with a proposed Language of Instruction Policy. This is a policy proposal/consideration for LANA assessment administration. It is not, by itself, evidence that all Year 3 Mathematics teaching worksheets must be written in a vernacular language, nor does it provide the approved language requirements for a school's regular Mathematics programme.
Source: https://www.education.gov.fj/wp-content/uploads/2024/02/2023-Denarau-Declration.pdf#page=16

PacEdu must therefore keep two separate fields in the Mathematics source manifest:
- teaching_and_worksheet_language: follow the current approved school programme and the user's existing subject-language rule unless an authoritative current Ministry source or school-approved programme requires otherwise.
- baseline_assessment_language: verify the current LANA/assessment direction and the school's approved language-of-instruction arrangements; do not treat a proposal as an implemented mandate.

### Exact evidence still required before SOURCE_VERIFIED

Request from the Ministry Curriculum Advisory Services / responsible primary Mathematics curriculum officer:
- current approved Year 3 Mathematics syllabus/prescription and revision/effective date;
- Year 3 overview and detailed scope-and-sequence for all terms;
- exact strand, sub-strand, learning outcome and achievement-indicator wording, with document page/section;
- current Year 3 Mathematics textbook and teacher guide, including edition/copyright pages;
- teacher assessment guidance and approved language-of-instruction/assessment guidance relevant to Year 3 Mathematics;
- written confirmation whether the Y1–Y8 changes described in the 2020–2021 annual report remain current or have been superseded.

### Gate decision

- YEAR_3_MATHEMATICS_RESOURCE_INVENTORY: VERIFIED.
- Y1_Y8_MATHEMATICS_SYLLABUS_REVIEW_HISTORY: OFFICIAL_MINISTRY_REPORT_FOUND.
- CURRENT_YEAR_3_MATHEMATICS_SYLLABUS: NOT_RETRIEVED.
- CURRENT_YEAR_3_MATHEMATICS_SCOPE_AND_SEQUENCE: NOT_RETRIEVED.
- CURRENT_OFFICIAL_YEAR_3_MATHEMATICS_ACHIEVEMENT_INDICATORS: NOT_VERIFIED.
- CURRENT_TEXTBOOK_AND_TEACHER_GUIDE_EDITION: NOT_VERIFIED.
- YEAR_3_MATHEMATICS_TEACHING_AND_BASELINE_LANGUAGE_REQUIREMENTS: CURRENT_APPROVED_RULE_NOT_VERIFIED.

Do not promote Mathematics content to SOURCE_VERIFIED or generate a final 115-day download from these policy/report leads alone. Provisional PacEdu objectives remain PACEDU_SUGGESTED_INDICATOR — NOT OFFICIAL; learner papers remain PENDING_TEACHER_REVIEW. No worksheet files, subject-box links, app runtime, Firebase, APK or production deployment were changed.


## Class 3 Mathematics — manifest and generator gap check — 5 December 2026

### Manifest contract added

A JSON Schema validation contract is now present at:
`docs/worksheets/class3-115-day-pack-manifest.schema.json`

It requires:
- exactly 115 day records, with T1=45, T2=45 and T3=25;
- Day 1 labelled as the baseline and Days 2–115 as teaching/learning;
- strand, objective, indicator status, source document and page/section;
- explicit teaching/worksheet language and baseline-assessment language fields;
- Bloom level and `PACEDU_SUGGESTED_TIME` metadata;
- accessibility/response-mode and scanner-ID metadata;
- separate Copper, Bronze, Silver and Gold learner-paper records;
- a separate teacher key/marking-guidance record per day;
- teacher review status and release gates.

The schema is a template/validation contract only. It contains no fabricated outcomes, day-by-day lessons or official indicator codes. Release-gate booleans are false by default and must only be changed after evidence-backed checks.

### Read-only inspection of current Class 3 Mathematics generator

Files inspected on `main`:
- `src/js/paceduDailyWorksheetContent.js`
- `src/js/paceduSeparateDailyResourceDownloads.js`
- `src/js/paceduDownloadableClassPacks.js`
- `docs/worksheets/class3-mathematics-ability-pack.md`

Findings:
1. The Mathematics content array contains exactly three seed lessons: “Sharing books equally”, “Market money” and “Rainfall data”.
2. The generic `make(level, subject, day, ability)` function selects content using a modulo operation based on the length of the subject pack. For Mathematics, this repeats the three seed lessons rather than providing distinct day-by-day content.
3. The ability pathway adds group-specific support instructions (Copper modelling, Bronze hint, Silver independent check, Gold extension prompt), but the underlying four question prompts and answer set are shared. This does not meet the requirement for four independently authored learner papers.
4. The scheduled curriculum worksheet function calculates a day number for the selected week/day and calls the same repeating content generator. It does not create new Mathematics content for each scheduled day.
5. The separate daily resource download module describes one shared objective per lesson and four flexible pathways. Its existence does not establish 115 unique lessons or independent ability papers.
6. The existing Class 3 Mathematics ability-pack Markdown file contains a short sample across four ability bands. It is not a complete 115-day set and is not proof of four independent daily exports.
7. The source content itself explicitly states that official Fiji syllabus outcome mapping is pending. No current Ministry Year 3 Mathematics outcomes were verified by this code inspection.

### Required work before a release pack can be built

- Obtain the current Ministry-approved Year 3 Mathematics syllabus/prescription, scope-and-sequence, teacher guide and textbook edition, including effective date and exact outcome/indicator text.
- Create a 115-row manifest with no repeated day IDs; map the 45/45/25 term structure and all source evidence.
- Author Day 1 as a developmentally appropriate diagnostic/formative baseline, separate from Days 2–115.
- Author distinct Mathematics content for every teaching day; do not cycle the three seed lessons as the daily sequence.
- Author four genuinely differentiated question sets per day, with separate answer/marking guidance; common objectives may remain shared only where appropriate.
- Verify language, accessibility, response spaces, suggested timings and scanner IDs.
- Test the exporter to produce separate subject-level files in the requested formats, inspect the files and record checksums.
- Keep every pack `PENDING_TEACHER_REVIEW` until reviewed; activate a subject-box download only after all release gates pass.

### Status after this check

- MANIFEST_SCHEMA: CREATED_AND_JSON_PARSED.
- CURRENT_MATHS_SEED_LESSONS: 3.
- DISTINCT_115_DAY_MATHS_SEQUENCE: NOT_PRESENT.
- FOUR_INDEPENDENT_ABILITY_PAPERS_PER_DAY: NOT_PRESENT.
- CURRENT_OFFICIAL_YEAR_3_MATHS_OUTCOME_MAP: NOT_VERIFIED.
- COMPLETE_CLASS_3_MATHS_DOWNLOAD: NOT_READY.
- SUBJECT_BOX_INSERTION: NOT_AUTHORIZED_BY_RELEASE_GATES.
- Runtime, Firebase, APK, production deployment and PR #341: unchanged.


## Class 3 Mathematics — stronger Ministry evidence for Years 1–4 rollout — 5 December 2026

### New official source checked

Ministry of Education, *Annual Report 2022–2023*, Chapter 5, “Implementation of the Revised Y1–Y4 Literacy and Numeracy (English and Mathematics) Curriculum”, report pages 107–110 (PDF page labels around 107–110; relevant extracted lines 5119–5252).

The report states:
- the Ministry engaged the Fiji Program Support Facility in 2019 to develop Years 1–8 Literacy and Numeracy scope-and-sequence documents;
- the revision process reviewed ECE–Year 8 curriculum, revised syllabuses, developed scope-and-sequence overviews and year-level scope-and-sequence documents, and revised teacher guides;
- revised documents were trialled in 90 selected schools for Years 1–4, then edited, finalised, printed and supported with teacher training;
- 648 final Syllabus and Literacy/Numeracy Guides for Years 1–4 were supplied to all primary schools;
- implementation of the revised Years 1–4 curriculum began in all primary schools in 2023.

This is strong official evidence that a revised Year 3 Mathematics/Literacy-Numeracy curriculum package was implemented nationally from 2023. It supersedes the earlier weaker description that only a general primary curriculum review lead had been found.

### What this evidence does not establish

The annual report is an implementation account, not the actual Year 3 Mathematics syllabus or guide. It does not reproduce the detailed Year 3 Mathematics outcome/indicator text, full term-by-term scope and sequence, worked teaching elaborations, exact current edition/revision number, or confirm whether later changes superseded the 2023 rollout package by December 2026.

Targeted searches of the Ministry domain did not retrieve the underlying Year 3 syllabus or Literacy/Numeracy Guide file. The report states that curriculum documents were uploaded to FEMIS/Moodle; those controlled access locations may be the route for retrieval.

### Revised status

- `RESOURCE_INVENTORY_VERIFIED`
- `OFFICIAL_Y1_Y4_REVISED_LITERACY_NUMERACY_ROLLOUT_CONFIRMED_IN_2022_2023_ANNUAL_REPORT`
- `YEAR_3_MATHEMATICS_CURRENT_SYLLABUS_FILE_NOT_RETRIEVED`
- `YEAR_3_MATHEMATICS_EXACT_OUTCOMES_AND_INDICATORS_NOT_EXTRACTED`
- `YEAR_3_MATHEMATICS_CURRENT_EDITION_AND_POST_2023_AMENDMENTS_NOT_VERIFIED`
- `OFFICIAL_SOURCE_MAP_NOT_RELEASE_READY`

### Production decision

Use the revised Years 1–4 package as the priority source to obtain from the Ministry/FEMIS/Moodle or an authorised school copy. Do not copy Year 3 topic lists or objectives from third-party curriculum indexes into the official indicator map. Do not label PacEdu-created objectives as official. Once the actual current Year 3 documents are available, record the exact outcome wording, page, strand, scope-and-sequence position, edition and effective status before authoring the 115-day sequence.

No worksheet content, downloads, subject-box insertion, runtime, Firebase, APK, production deployment or PR #341 changes were made by this source audit.


## Class 3 Mathematics — September 2026 primary numeracy curriculum review commission — 5 December 2026

### New programme evidence checked

The Australia–Fiji Education Program / Fiji Program Support Platform published an **Independent Numeracy Curriculum Specialist** opportunity on 22 September 2026; applications closed 30 September 2026. The notice says the specialist would support an evidence-informed review and critical appraisal of Fiji's primary numeracy curriculum, specifically Years 1–4, working with selected teacher-training institutions and the Ministry of Education.

The stated review scope explicitly includes:
- existing syllabuses, teacher guides, scope and sequence, instructional expectations, pacing and assessment guidance;
- progression across number sense, operations, mental mathematics, reasoning, problem solving, measurement, geometry, patterns, data and mathematical language;
- classroom resources, textbooks, teacher guides, manipulatives and assessment tools;
- Fiji's multilingual, cultural, inclusive and classroom implementation context.

The notice describes deliverables including an inception brief, a 10–12 page curriculum diagnostic review, an options/recommendations paper, a validation session and a consolidated final report. It does **not** publish the review findings, revised syllabus, approved new indicators, or an implementation date for any changes.

Official programme source: https://ausconnect.dfat.gov.au/opportunities/independent-numeracy-curriculum-specialist-australia-fiji-education-fiji-program

### Interpretation and production consequence

This is evidence that a further review of the existing Years 1–4 numeracy curriculum was commissioned in September 2026. It is **not evidence that the 2023 revised curriculum has already been replaced**. The notice closed on 30 September 2026; the public page does not disclose whether the specialist was appointed, whether the work was completed, or whether the Ministry accepted or implemented recommendations.

Therefore:
- Retain the 2023 revised Years 1–4 curriculum rollout as the last publicly confirmed implementation baseline found in this audit.
- Add a mandatory current-status check for any 2026 review outputs, Ministry decisions, circulars or approved amendments before final Year 3 Mathematics source mapping.
- Do not infer new Year 3 outcomes from the review's research topics or anticipated recommendations.
- The current Year 3 syllabus, exact official outcomes/indicators, current edition and any post-2023 amendments remain **NOT VERIFIED** until the actual Ministry-controlled documents and effective status are inspected.

### Updated status

- `2023_REVISED_Y1_Y4_IMPLEMENTATION: OFFICIALLY_CONFIRMED`
- `SEPTEMBER_2026_Y1_Y4_NUMERACY_REVIEW_COMMISSION: OFFICIAL_PROGRAM_NOTICE_FOUND`
- `2026_REVIEW_FINDINGS_AND_FINAL_REPORT: NOT_PUBLISHED_ON_PUBLIC_NOTICE`
- `MINISTRY_ACCEPTANCE_OR_IMPLEMENTATION_OF_RECOMMENDATIONS: NOT_VERIFIED`
- `CURRENT_YEAR_3_MATHEMATICS_SYLLABUS_AND_INDICATORS: NOT_RETRIEVED_OR_VERIFIED`
- `CLASS_3_MATHEMATICS_PACK_RELEASE: BLOCKED`

No worksheet content, downloads, subject-box insertion, runtime, Firebase, APK, production deployment or PR #341 changes were made by this source audit.


## Fiji-wide curriculum reform and Education Commission recommendations — 5 December 2026

### New official / current evidence checked

1. **Fiji Parliament Hansard, 25 May 2026 — Ministerial Statement.** The Minister stated that the Ministry had officially launched a comprehensive review of the 2013 Fiji National Curriculum Framework (FNCF), appointed two local consultants, and held an inception workshop on 13 May 2026. The statement says the final findings and reviewed FNCF would be submitted for Cabinet endorsement in the near future. It identifies proposed areas for consideration, including TVET and entrepreneurship, culture and indigenous languages, digital technology and AI, bilingual resources, critical thinking and problem solving. This is evidence that the FNCF review process had begun; it is not evidence that a replacement framework had already been approved or that Year 3 Mathematics indicators had changed.
   Source: https://www.parliament.gov.fj/wp-content/uploads/2026/06/Daily-Hansard-Monday-25th-May-2026.pdf#page=21

2. **FBC News, 4 December 2026 — Cabinet-backed Fiji Education Commission recommendations.** The report says Cabinet endorsed 136 recommendations in the Fiji Education Commission's 2026 report and that the Ministry would assess them for practical policy priorities. The report identifies curriculum overload, teacher recruitment/retention, professional development, infrastructure and digital access among the issues. It does not publish an approved Year 3 Mathematics syllabus, outcome list, or implementation circular.
   Source: https://www.fbcnews.com.fj/news/teacher-training-among-priorities-in-cabinet-backed-review/

3. **FBC News, 20 August 2026 — 2026 LANA.** The report says the Minister announced that the 2026 Literacy and Numeracy Assessment had been conducted and results were expected to inform understanding of student performance. This is an assessment-cycle lead, not a curriculum syllabus or outcome source.
   Source: https://www.fijitimes.com.fj/assess-to-improve/

4. **Ministry of Education, 2023 Denarau Declaration / Fiji National Education Policy Framework 2024–2033.** The document describes proposed review of LANA and consideration of Year 3 LANA administration in the vernacular in line with a proposed Language of Instruction Policy. This remains a policy strategy/consideration in the cited document; do not treat it as proof of an implemented language mandate for all Year 3 Mathematics teaching worksheets.
   Source: https://www.education.gov.fj/wp-content/uploads/2024/02/2023-Denarau-Declration.pdf#page=16

### Interpretation for PacEdu

- Keep the 2023 revised Years 1–4 Literacy and Numeracy curriculum as the last publicly confirmed implementation baseline found in this audit.
- Treat the May 2026 FNCF review and December 2026 Education Commission recommendations as live reform context requiring a current Ministry status check.
- Do not infer that Cabinet endorsement of the Commission's recommendations equals approval of a replacement curriculum, a revised Year 3 syllabus, or new Mathematics achievement indicators.
- Do not infer that the 2026 LANA results themselves provide the official teaching sequence or syllabus indicators.
- Keep teaching/worksheet language separate from baseline-assessment language; confirm the current approved school programme and any implemented Ministry direction before finalising the language fields.
- Before final mapping, request from the Ministry the current Year 3 Mathematics syllabus/prescription, scope-and-sequence, teacher guide, textbook edition, exact outcomes/indicators, effective date, and any approved post-2023 amendments or circulars. Also ask whether the FNCF review or Education Commission recommendations have resulted in any formally approved curriculum changes applicable to Year 3.

### Updated status

- `2023_REVISED_Y1_Y4_LN_IMPLEMENTATION: LAST_PUBLICLY_CONFIRMED_BASELINE_FOUND`
- `MAY_2026_FNCF_REVIEW_LAUNCHED: OFFICIAL_HANSARD_EVIDENCE_FOUND`
- `DEC_2026_EDUCATION_COMMISSION_136_RECOMMENDATIONS: CABINET_ENDORSEMENT_REPORTED`
- `REPLACEMENT_FNCF_APPROVED_AND_IN_FORCE: NOT_VERIFIED`
- `NEW_YEAR_3_MATHEMATICS_SYLLABUS_OR_INDICATORS_APPROVED: NOT_VERIFIED`
- `2026_LANA_RESULTS_AS_CURRICULUM_SOURCE: NOT_APPLICABLE`
- `CLASS_3_MATHEMATICS_PACK_RELEASE: BLOCKED_PENDING_CURRENT_MINISTRY_DOCUMENTS`

No worksheet content, downloads, subject-box insertion, runtime, Firebase, APK, production deployment or PR #341 changes were made by this source audit.


## Class 3 Elementary Science — official-source and curriculum-evidence check — 5 December 2026

### Ministry-controlled Year 3 resource evidence

The Ministry of Education's *Policy on Free Educational Resources*, Year Three inventory (PDF page 9), lists **Elementary Science Y3** in the Year 3 subject/resource table, with the supply mark under the Curriculum Development Unit column. The policy identifies the Curriculum Advisory Section as policy owner.

Official source: https://www.education.gov.fj/wp-content/uploads/2022/11/Policy_on_Free_Educational_Resources_FINAL.pdf#page=9

This verifies the Ministry-listed Year 3 resource area and its curriculum-advisory provenance. It does **not** provide the current Year 3 syllabus, detailed scope-and-sequence, exact outcome/achievement-indicator wording, edition or effective date.

### Historical official curriculum lead — not current indicator authority

A Fiji Parliament ministerial statement dated 21 March 2017 includes a table headed “Current Science Syllabi”. For Year 3 it describes environmental learning as respecting plants and animals in the local environment and highlighting the importance of, and ways to, conserve energy.

Official parliamentary source: https://www.parliament.gov.fj/wp-content/uploads/2017/03/TUESDAY-21ST-MARCH-2017.pdf#page=47

This is useful historical evidence of two Year 3 science emphases. It is not the full syllabus, does not identify a current edition or exact outcome/indicator codes, and predates subsequent curriculum reviews. Do not treat this summary as the current official Year 3 sequence.

### Third-party school-board discovery leads — not Ministry verification

Search results from Sangam Education Board Year 3 home-study packages show possible topic leads:
- Matter / Materials, including describing physical properties and identifying uses of materials; one package labels this Strand 2 and Sub-strand S3.2.2, with recap references S3.2.2.1 / S3.2.2.2.
- Energy sources and transfer, including sources and forms of energy.
- Other package exercises refer to natural and man-made materials, material changes, decomposition and energy sources.

Examples:
- https://sangamedu.ac.fj/wp-content/uploads/2021/09/Home-Study-Package-Year-3-14.pdf
- https://sangamedu.ac.fj/wp-content/uploads/2021/07/Home-Study-Package-Year-3-29.pdf
- https://sangamedu.ac.fj/wp-content/uploads/2021/08/Home-Study-Package-Year-3-Solution-8.pdf

These are school-board resources and are discovery/corroboration leads only. The strand/sub-strand codes and content learning outcomes must not be copied into PacEdu's official indicator map until matched against a current Ministry-controlled Year 3 syllabus or guide.

### Related revised Year 4 resource — cannot be substituted for Year 3

A third-party-hosted FlipHTML5 copy of a document titled *Year 4 Elementary Science (2022 Revised)* displays Ministry Curriculum Advisory Services branding and a 2023 revised-edition statement, with acknowledgements to a Year 3 and 4 science workgroup. This suggests a revised Year 3/4 resource development pathway may exist, but the inspected copy is a Year 4 book hosted outside the Ministry's official site. It does not establish the Year 3 book's contents, edition or current approval.

Discovery lead: https://fliphtml5.com/gjgbb/qpxi/YEAR_4_ELEMENTARY_SCIENCE_%282022_REVISED%29/

Do not infer Year 3 outcomes from the Year 4 book. Request the matching current Year 3 Elementary Science resource directly from Curriculum Advisory Services / the Ministry or obtain an authorised school copy with its cover, copyright/edition page and complete contents.

### Curriculum-reform context

The Ministry's 2022–2023 Annual Report describes the revised Years 1–4 rollout specifically as a **Literacy and Numeracy (English and Mathematics)** curriculum. It does not establish that Elementary Science was part of that particular rollout. The wider 2013 Fiji National Curriculum Framework review and subsequent education reform context are recorded elsewhere in this audit; no approved replacement Year 3 Science syllabus or effective date was found in this check.

### Required source request before SOURCE_VERIFIED

Request from the Ministry Curriculum Advisory Services / responsible Elementary Science curriculum officer:
- current approved Year 3 Elementary Science syllabus/prescription and revision/effective date;
- Year 3 scope-and-sequence for all terms and strands/sub-strands;
- exact strand, sub-strand, learning outcome and achievement-indicator wording with page/section references;
- current Year 3 textbook and teacher guide, including edition/copyright pages;
- practical activity, materials, safety, inclusion and assessment guidance;
- confirmation whether any 2022/2023 revised Year 3/4 Science materials exist and whether they remain approved/current;
- confirmation of any post-publication circulars, amendments or changes arising from the FNCF review.

### Updated status

- `YEAR_3_ELEMENTARY_SCIENCE_RESOURCE_INVENTORY: MINISTRY_LISTED`
- `2017_YEAR_3_ENVIRONMENT_AND_ENERGY_SYLLABUS_SUMMARY: OFFICIAL_HISTORICAL_LEAD_ONLY`
- `YEAR_3_MATTER_MATERIALS_AND_ENERGY_TOPICS: THIRD_PARTY_SCHOOL_PACKAGE_LEADS_ONLY`
- `2023_REVISED_YEAR_4_SCIENCE_RESOURCE: THIRD_PARTY_HOSTED_DISCOVERY_LEAD_ONLY`
- `CURRENT_YEAR_3_ELEMENTARY_SCIENCE_SYLLABUS: NOT_RETRIEVED`
- `CURRENT_YEAR_3_SCOPE_AND_SEQUENCE: NOT_RETRIEVED`
- `CURRENT_OFFICIAL_YEAR_3_SCIENCE_OUTCOMES_AND_INDICATORS: NOT_VERIFIED`
- `CURRENT_YEAR_3_TEXTBOOK_AND_TEACHER_GUIDE_EDITION: NOT_VERIFIED`
- `CLASS_3_ELEMENTARY_SCIENCE_115_DAY_PACK: BLOCKED_FROM_RELEASE`

No Science worksheet content, downloads, subject-box insertion, runtime, Firebase, APK, production deployment or PR #341 changes were made by this source audit.


## Class 3 Healthy Living — official-source and curriculum-evidence check — 5 December 2026

### Ministry-controlled Year 3 resource inventory

The Ministry of Education's *Policy on Free Educational Resources*, Year Three inventory (PDF page 9), lists **Healthy Living Y3** as a Year 3 subject/resource. This confirms that Healthy Living is represented in the Ministry's resource inventory; the inventory does not reproduce the current syllabus, learning outcomes, achievement indicators, scope-and-sequence or current textbook edition.

Official source: https://www.education.gov.fj/wp-content/uploads/2022/11/Policy_on_Free_Educational_Resources_FINAL.pdf#page=9

### Official National School Health Policy — evidence of syllabus review responsibility

The Ministry's *National School Health Policy*, section 7.0.9.1 (PDF page 10), assigns the Curriculum Development Unit's Senior Education Officers for Health and Family Life responsibility to collaborate with the Ministry of Health while reviewing the existing school “Healthy Living and Family Life” syllabi.

Official source: https://www.education.gov.fj/wp-content/uploads/2022/06/National_School_Health_Policy.pdf#page=10

This establishes an official review responsibility and the combined Healthy Living/Family Life policy context. It does not state which Year 3 syllabus version is currently approved, whether a review was completed, or the effective date and indicator wording of any revised syllabus.

### Historical textbook revision notice — secondary report, not current curriculum authority

A 15 June 2017 Fiji Times letter attributed to the Ministry stated that Healthy Living textbooks had been reviewed in 2015, sensitive content removed, and revised books distributed to primary schools from the beginning of 2016, replacing earlier editions. This is a useful historical edition-control warning: an old textbook must not be assumed current. It does not establish that the 2016 edition remains the current approved Year 3 resource in December 2026.

Secondary report: https://www.fijitimes.com.fj/sex-education-clarification/

### Early childhood guide — scope boundary

The Ministry-hosted *Na Noda Mataniciva: Kindergarten Curriculum Guidelines* identifies Healthy Living within the Kindergarten Physical Development, Health and Well-Being learning area, with Nutrition, Hygiene and Safe Practices sub-strands. This is a Kindergarten/ECE source only. It must not be used to populate Class 3 outcomes or indicators.

Official source: https://www.education.gov.fj/wp-content/uploads/2022/06/Na-Noda-Mataniciva.pdf#page=25

### Curriculum status and release decision

The Ministry's 2022–2023 Annual Report documents the revised Years 1–4 rollout as Literacy and Numeracy (English and Mathematics); it does not verify a contemporaneous Year 3 Healthy Living revision. The National School Health Policy confirms review responsibility, not completed revision. No current Ministry-controlled Year 3 Healthy Living syllabus, complete teacher guide, scope-and-sequence, or exact current achievement-indicator text was retrieved in this audit.

Do not infer Class 3 indicators from Kindergarten guidelines, old textbooks, school-board packages, general health policy, or public-health programme material. Keep Healthy Living separate from Physical Education; do not merge their learning outcomes merely because both may be coordinated through a school health programme.

### Required Ministry source request before SOURCE_VERIFIED

Request from Curriculum Advisory Services / the responsible Senior Education Officer for Health and Family Life:
- current approved Year 3 Healthy Living syllabus/prescription, edition/revision number and effective date;
- Year 3 term-by-term scope-and-sequence, strands and sub-strands;
- exact learning outcomes and achievement-indicator wording with page/section references;
- current Year 3 textbook and teacher guide, including copyright/edition pages, and confirmation that the superseded editions have been withdrawn;
- guidance for age-appropriate content, safeguarding, inclusion, assessment and teacher-led discussion;
- confirmation whether the “Healthy Living and Family Life” syllabus review referenced in the National School Health Policy has been completed and whether any amendments/circulars are in force.

### Updated status

- `YEAR_3_HEALTHY_LIVING_RESOURCE_INVENTORY: MINISTRY_LISTED`
- `NATIONAL_SCHOOL_HEALTH_POLICY_SYLLABUS_REVIEW_RESPONSIBILITY: OFFICIALLY_DOCUMENTED`
- `2015_2016_HEALTHY_LIVING_TEXTBOOK_REVISION: HISTORICAL_SECONDARY_REPORT_ONLY`
- `KINDERGARTEN_HEALTHY_LIVING_STRANDS: OFFICIAL_ECE_SOURCE_ONLY_NOT_CLASS_3`
- `CURRENT_YEAR_3_HEALTHY_LIVING_SYLLABUS_AND_EDITION: NOT_RETRIEVED`
- `CURRENT_YEAR_3_HEALTHY_LIVING_SCOPE_AND_SEQUENCE: NOT_RETRIEVED`
- `CURRENT_OFFICIAL_YEAR_3_HEALTHY_LIVING_OUTCOMES_AND_INDICATORS: NOT_VERIFIED`
- `CLASS_3_HEALTHY_LIVING_115_DAY_PACK: BLOCKED_FROM_RELEASE`

No Healthy Living worksheet content, downloads, subject-box insertion, runtime, Firebase, APK, production deployment or PR #341 changes were made by this source audit.


## Class 3 Social Studies — official-source and curriculum-evidence check — 5 December 2026

### Ministry resource inventory

The Ministry of Education's *Policy on Free Educational Resources*, Year Three inventory (PDF page 9), lists **Social Studies Y3** among Year 3 learning resources. This verifies the Ministry-listed resource area, not the current detailed syllabus, term sequence, learning outcomes or achievement indicators.

Official source: https://www.education.gov.fj/wp-content/uploads/2022/11/Policy_on_Free_Educational_Resources_FINAL.pdf#page=9

### Fiji Parliament primary-school module — official supporting material, not a current Ministry syllabus

The Parliament of the Republic of Fiji's *Our S.a.Y. Modules for Primary Schools* (2017), Years 3 and 4 Social Studies section, records:
- Strand: Place and Environment.
- A broad outcome concerning relationships between people, places and environments, adaptation and sustainable development.
- SS3.3.1: compare and contrast features and functions of homes and schools.
- SS3.3.2.1: formulate basic rules for home and school resources and explain why rules are important.

The publication acknowledges Social Studies/Social Science Education officers from the Ministry's Curriculum Advisory Services and teachers who helped trial the parliamentary education materials. Its introduction says the Parliament modules complement Social Science syllabus strands and learning objectives.

Official Parliament source: https://www.parliament.gov.fj/newitems/A4Primarymodules.pdf#page=8

This is useful institutional evidence and a teaching-resource lead. It is a 2017 Parliament civic-education module for combined Years 3 and 4, not the complete current Ministry Year 3 Social Studies syllabus. Its codes and outcome wording must not be represented as the current complete official indicator map without matching them to the currently approved Ministry syllabus and teacher guide.

### Education Act 2026 — important legal transition to track

The *Education Act 2026* (Act No. 5 of 2026), assented to 2 June 2026, provides that it comes into force on a date or dates appointed by the Minister by notice in the Gazette (section 1(2)). Section 23 says registered and recognised schools must meet curriculum, assessment and educational standards developed, designed and approved by the National Curriculum and Assessment Authority. Section 29 assigns that Authority functions to develop, review, approve and implement national curriculum frameworks, syllabi and learning standards, and to publish curriculum information.

Official Parliament Act: https://www.parliament.gov.fj/wp-content/uploads/2026/06/Act-5-Education-Act-2026.pdf

The Act also names civic responsibility, morality and discipline, and the cultures, customs and history of indigenous people and local communities among curriculum thematic areas (section 23(3)). These are broad statutory themes, not Year 3 Social Studies lesson indicators.

The Act text itself makes commencement dependent on a Gazette notice. This audit did not verify the commencement notice, the operational establishment/status of the Authority, or any Authority-approved replacement Year 3 Social Studies syllabus. Do not treat enactment/assent alone as proof that a new Year 3 syllabus is already in force.

### Curriculum reform status

Cabinet endorsed review of the 2013 Fiji National Curriculum Framework in October 2025 and established a taskforce for initial planning. This is official evidence that a framework review was authorised, not evidence that a replacement framework or Year 3 Social Studies syllabus has been approved and implemented.

Official Government source: https://www.fiji.gov.fj/14TH-CABINET-MEETING-DECISIONS-7-OCTOBER-2025/

The broader 2026 FNCF review launch and education reform context are recorded in the earlier audit sections. No current Ministry-controlled complete Year 3 Social Studies syllabus, scope-and-sequence or current teacher guide was retrieved in this check.

### Required Ministry source request before SOURCE_VERIFIED

Request from Curriculum Advisory Services / the responsible Social Studies curriculum officer:
- current approved Year 3 Social Studies syllabus/prescription, version, revision and effective date;
- Year 3 term-by-term scope-and-sequence, strands and sub-strands;
- exact current learning outcomes and achievement-indicator wording with page/section references;
- current Year 3 Social Studies textbook and teacher guide, including copyright/edition pages;
- confirmation whether the 2017 Parliament module remains a recommended supplement and which syllabus version its codes align to;
- any Gazette commencement notice, Authority-approved curriculum standards, circulars or amendments relevant to Year 3 Social Studies.

### Updated status

- `YEAR_3_SOCIAL_STUDIES_RESOURCE_INVENTORY: MINISTRY_LISTED`
- `2017_PARLIAMENT_YEARS_3_4_SOCIAL_STUDIES_MODULE: OFFICIAL_SUPPORTING_RESOURCE_FOUND`
- `2017_PLACE_AND_ENVIRONMENT_OUTCOME_AND_CODES: HISTORICAL_COMBINED_YEAR_3_4_LEAD_ONLY`
- `EDUCATION_ACT_2026_CURRICULUM_AUTHORITY_AND_APPROVAL_FRAMEWORK: ENACTED_TEXT_FOUND_COMMENCEMENT_NOTICE_NOT_VERIFIED`
- `OCT_2025_FNCF_REVIEW_CABINET_ENDORSEMENT: OFFICIAL_EVIDENCE_FOUND`
- `CURRENT_YEAR_3_SOCIAL_STUDIES_SYLLABUS_AND_EDITION: NOT_RETRIEVED`
- `CURRENT_YEAR_3_SOCIAL_STUDIES_SCOPE_AND_SEQUENCE: NOT_RETRIEVED`
- `CURRENT_OFFICIAL_YEAR_3_SOCIAL_STUDIES_OUTCOMES_AND_INDICATORS: NOT_VERIFIED`
- `CLASS_3_SOCIAL_STUDIES_115_DAY_PACK: BLOCKED_FROM_RELEASE`

No Social Studies worksheet content, downloads, subject-box insertion, runtime, Firebase, APK, production deployment or PR #341 changes were made by this source audit.


## Class 3 English Communication — official-source and curriculum-evidence check — 5 December 2026

### Ministry resource inventory

The Ministry of Education's *Policy on Free Educational Resources*, Year Three inventory (PDF page 9), lists English Communication Year 3. This confirms that the Ministry inventory recognises a Year 3 resource for the subject; it does not by itself establish the current syllabus edition, full learning outcomes or achievement indicators.

Official source: https://www.education.gov.fj/wp-content/uploads/2022/11/Policy_on_Free_Educational_Resources_FINAL.pdf#page=9

### Year 3 Language, Literacy and Communication textbook — useful Ministry-origin source lead

A publicly accessible copy of the Year 3 *Language, Literacy and Communication* textbook identifies the Ministry of Education, Heritage and Arts / Curriculum Development Unit as copyright owner, gives an original publication date of 2015, and records editing by Year 3 and Year 4 teacher groups in 2019. The text includes:
- Listening and Speaking, including oral communication, listening strategies and social-cultural contexts.
- Reading and Viewing, including comprehension of texts and visuals.
- Writing and Shaping, including construction of images, sentences and paragraphs.
- Themes including Family and Culture, Health and Safety, and Environment.

Publicly accessible copy (not hosted on the Ministry domain): https://fliphtml5.com/gjgbb/ezji/Year_3_English_Language%2C_Literacy_and_Communication/

This is a strong discovery lead for the historical Ministry-origin Year 3 resource and its content structure. Because the copy is hosted by a third party, its current approval status, exact edition/reprint history, and whether it remains the currently prescribed textbook/teacher resource must be confirmed against a Ministry-controlled copy. Do not silently relabel its 2015/2019 material as the current 2026 syllabus or claim that its textbook sections are a complete current achievement-indicator map.

### Assessment and inclusion requirements

The Ministry's *Policy in National Curriculum, Assessment and Reporting* states that judgments of achievement should draw on multiple kinds of evidence over time, including written and oral reports, models, performances, observations, portfolios and interviews. It also requires inclusive assessment responsive to diverse learning needs and disabilities. These are sound design requirements for PacEdu assessment modes, but they do not supply Year 3 English-specific indicators.

Official source: https://www.education.gov.fj/wp-content/uploads/2022/11/POLICY-IN-NATIONAL-CURRICULUM-ASSESSMENT-AND-REPORTING.pdf#page=9

### Curriculum approval transition

The Education Act 2026 (Act No. 5 of 2026) describes a National Curriculum and Assessment Authority and curriculum approval responsibilities. The Act's commencement is subject to a Ministerial Gazette notice. This audit has not verified the commencement notice, operational Authority decisions, or a newly approved Year 3 English syllabus. The Act is therefore a governance-status item, not evidence that the historical textbook has been replaced or that new English indicators are in force.

Official Act: https://www.parliament.gov.fj/wp-content/uploads/2026/06/Act-5-Education-Act-2026.pdf

### Required Ministry source request before SOURCE_VERIFIED

Request from Curriculum Advisory Services / the responsible English curriculum officer:
- current approved Year 3 English Communication syllabus/prescription, version, revision and effective date;
- current Year 3 term-by-term scope-and-sequence, strands and sub-strands;
- exact current learning outcomes and achievement-indicator wording with page/section references;
- current Year 3 student textbook and teacher guide, including copyright/edition pages and any reprint/revision notice;
- confirmation whether the 2015 textbook edited in 2019 remains prescribed and which syllabus version it supports;
- any Gazette commencement notice, Authority-approved curriculum standards, circulars or amendments relevant to Year 3 English Communication.

### Updated status

- `YEAR_3_ENGLISH_COMMUNICATION_RESOURCE_INVENTORY: MINISTRY_LISTED`
- `YEAR_3_LANGUAGE_LITERACY_COMMUNICATION_TEXTBOOK_2015_EDITED_2019: MINISTRY_ORIGIN_COPY_DISCOVERY_LEAD`
- `CURRENT_APPROVED_YEAR_3_ENGLISH_TEXTBOOK_EDITION: NOT_CONFIRMED_FROM_MINISTRY_CONTROLLED_COPY`
- `CURRENT_YEAR_3_ENGLISH_SYLLABUS_AND_PRESCRIPTION: NOT_RETRIEVED`
- `CURRENT_YEAR_3_ENGLISH_SCOPE_AND_SEQUENCE: NOT_RETRIEVED`
- `CURRENT_OFFICIAL_YEAR_3_ENGLISH_OUTCOMES_AND_INDICATORS: NOT_VERIFIED`
- `MINISTRY_ASSESSMENT_POLICY_MULTIPLE_EVIDENCE_AND_INCLUSION: OFFICIAL_POLICY_FOUND`
- `CLASS_3_ENGLISH_COMMUNICATION_115_DAY_PACK: BLOCKED_FROM_RELEASE`

No English Communication worksheet content, downloads, subject-box insertion, runtime, Firebase, APK, production deployment or PR #341 changes were made by this source audit.


## Class 3 Vosa Vakaviti — official-source and curriculum-evidence check — 5 December 2026

### Ministry resource inventory

The Ministry of Education's *Policy on Free Educational Resources*, Year Three inventory (PDF page 9), lists Year 3 Vosa Vakaviti resources including Na Salavata Tolu and Na Viti Tolu. This confirms Ministry-listed resource titles, not the current detailed syllabus, term sequence or achievement indicators.

Official source: https://www.education.gov.fj/wp-content/uploads/2022/11/Policy_on_Free_Educational_Resources_FINAL.pdf#page=9

### Ministry-produced Conversational Vosa VakaViti / Fiji Hindi textbook — Years 1–3

A publicly accessible copy of the *Conversational Vosa VakaViti / Fiji Hindi Years 1–3* textbook states:
- Produced by the Ministry of Education, Suva, Fiji, through the Curriculum Development Unit.
- First produced in 2018; revised edition 2021.
- Prepared for Years 1–3 teachers and students.
- Year 3 themes include My Body, Jobs/Professions, Kitchen Utensils, Musical Instruments, Feelings, Action Words, Behaviour, Gardening Tools, Food Items and Root Crops.
- It includes a national anthem and rhymes section for Years 1–3.

Publicly accessible copy (third-party host): https://fliphtml5.com/gjgbb/ulpm/Year_3_Conversational_Vosa_VakaViti_and_Fiji_Hindi_Years_1_-_3/

This is a strong Ministry-origin teaching-resource lead and confirms a 2021 revised conversational textbook edition. It is not, by itself, the full Vosa Vakaviti syllabus/prescription or a complete current Year 3 achievement-indicator map. Because the accessible copy is hosted outside the Ministry domain, obtain the Ministry-controlled copy and confirm current prescribed status before treating it as the authoritative current classroom edition.

### Fiji language and curriculum governance

The Education Act 2026 (Act No. 5 of 2026), section 23(3)(c), names formal learning of Vosa Vaka Viti, Hindi, Rotuman and other prescribed Fiji languages among curriculum thematic areas. Section 23(1) places school curriculum standards under the National Curriculum and Assessment Authority. The Act's commencement depends on a Ministerial Gazette notice; this audit has not verified that notice or any Authority-approved replacement Year 3 Vosa Vakaviti syllabus.

Official Act: https://www.parliament.gov.fj/wp-content/uploads/2026/06/Act-5-Education-Act-2026.pdf#page=20

Cabinet endorsed a review of the 2013 Fiji National Curriculum Framework in October 2025 and established a taskforce for initial planning. This is evidence of a review process, not proof that a replacement framework or Year 3 Vosa Vakaviti syllabus has been approved and implemented.

Official Government source: https://www.fiji.gov.fj/14TH-CABINET-MEETING-DECISIONS-7-OCTOBER-2025/

### Supplementary school-board worksheet evidence — not Ministry syllabus verification

A Sangam Education Board Year 3 Vosa Vakaviti worksheet/answer scheme provides a sample lesson under Strand 1 Wilivola and Sub-strand 1.1, with the topic *Yaca ni Siga ena Veimacawa*. This is useful evidence of school-board teaching practice and language-specific material, but it is not a Ministry-controlled current syllabus or authority to adopt its strand codes as official current indicators.

Supplementary source: https://sangamedu.ac.fj/wp-content/uploads/2021/07/Home-Study-Package-Year-3-Solution-7.pdf#page=7

### Required Ministry source request before SOURCE_VERIFIED

Request from Curriculum Advisory Services / the responsible Vosa Vakaviti curriculum officer:
- current approved Year 3 Vosa Vakaviti syllabus/prescription, version, revision and effective date;
- Year 3 term-by-term scope-and-sequence, strands and sub-strands;
- exact current learning outcomes and achievement-indicator wording with page/section references;
- current Year 3 Vosa Vakaviti textbook and teacher guide, including Ministry-controlled copy and edition/reprint pages;
- confirmation whether Na Salavata Tolu, Na Viti Tolu and the 2021 revised conversational textbook remain prescribed or supplementary, and which syllabus version each supports;
- any Gazette commencement notice, Authority-approved curriculum standards, circulars or amendments relevant to Year 3 Vosa Vakaviti.

### PacEdu language gate

All Vosa Vakaviti learner worksheets must be written entirely in Vosa Vakaviti. Do not mix English prompts into learner-facing worksheet content. English may be used in separate internal source/audit metadata and teacher-facing production records where necessary. Language quality and orthography must be checked by a competent Vosa Vakaviti reviewer before release.

### Updated status

- `YEAR_3_VOSA_VAKAVITI_RESOURCE_INVENTORY: MINISTRY_LISTED`
- `CONVERSATIONAL_VOSA_VAKAVITI_FIJI_HINDI_Y1_Y3_2021_REVISED_EDITION: MINISTRY_ORIGIN_RESOURCE_FOUND`
- `YEAR_3_CONVERSATIONAL_TEXTBOOK_THEMES: IDENTIFIED`
- `CURRENT_APPROVED_YEAR_3_VOSA_VAKAVITI_SYLLABUS_AND_PRESCRIPTION: NOT_RETRIEVED`
- `CURRENT_YEAR_3_VOSA_VAKAVITI_SCOPE_AND_SEQUENCE: NOT_RETRIEVED`
- `CURRENT_OFFICIAL_YEAR_3_VOSA_VAKAVITI_OUTCOMES_AND_INDICATORS: NOT_VERIFIED`
- `MINISTRY_CONTROLLED_COPY_AND_CURRENT_PRESCRIBED_STATUS: NOT_CONFIRMED`
- `CLASS_3_VOSA_VAKAVITI_115_DAY_PACK: BLOCKED_FROM_RELEASE`

No Vosa Vakaviti worksheet content, downloads, subject-box insertion, runtime, Firebase, APK, production deployment or PR #341 changes were made by this source audit.


## Class 3 Fiji Hindi — official-source and curriculum-evidence check — 5 December 2026

### Ministry resource inventory

The Ministry of Education's *Policy on Free Educational Resources*, Year Three inventory (PDF page 9), lists these Hindi resources:
- Shashwat Gyan 3 — textbook;
- Soopan 2;
- Samajh Dhar Kaawa;
- Chi Chi Chuha;
- Sharwan Kumar.

The inventory marks supply information for the listed resources. This verifies the Ministry's Year 3 resource inventory, but not the current complete syllabus, prescribed sequence or official achievement indicators.

Official source: https://www.education.gov.fj/wp-content/uploads/2022/11/Policy_on_Free_Educational_Resources_FINAL.pdf#page=9

### Devanagari/Indian-script teaching evidence

A 2021 Raviravi Sangam School Year 3 Hindi home-study package displays its Hindi learning strands, sub-strands and learner text in Devanagari. It includes listening and speaking, reading and viewing, writing and creating, and culture. The document is school-board material, not a Ministry-controlled syllabus; its codes and outcomes are therefore leads only and must not be copied as current official Ministry indicators without validation.

Supplementary source: https://sangamedu.ac.fj/wp-content/uploads/2021/09/Home-Study-Package-Year-3-14.pdf#page=12

### Current resource change reported in 2026

FBC News reported on 26 April 2026 that the Arya Pratinidhi Sabha of Fiji had Ministry approval to reintroduce older Hindi textbooks as supplementary learning resources alongside current Ministry materials. The report also records concerns raised by the Sabha about the difficulty of some current textbooks. This is a relevant update to the supplementary-resource landscape, but it does not identify a replacement Year 3 syllabus, establish a new official indicator map, or authorise PacEdu to replace prescribed Ministry materials.

Secondary news source: https://www.fbcnews.com.fj/news/arya-sabha-revives-older-hindi-textbooks-to-strengthen-hindi-teaching-in-schools/

### Fiji Hindi versus general Hindi — language identity and script gate

The Ministry resource inventory labels the subject simply as HINDI and lists Shashwat Gyan 3 and other titles. The 2021 school-board package provides Devanagari-language content. These sources do not establish that every listed book is written in the Fiji Hindi variety or specify a complete approved Year 3 Fiji Hindi language standard.

PacEdu's user-defined production rule remains stricter than the inventory label: learner-facing Fiji Hindi worksheets must be written only in Fiji Hindi and Devanagari/Indian script. Do not transliterate into Roman script, mix English instructions into learner papers, or assume Standard Hindi vocabulary is interchangeable with Fiji Hindi. Fiji Hindi language accuracy and local vocabulary must be reviewed by a competent Fiji Hindi reviewer before release. Internal audit metadata and separate teacher-facing notes may be in English.

### Required Ministry source request before SOURCE_VERIFIED

Request from Curriculum Advisory Services / the responsible Hindi curriculum officer:
- current approved Year 3 Hindi syllabus/prescription, version, revision and effective date;
- confirmation of whether the prescribed subject is Fiji Hindi, standard Hindi, or a defined combination, and the approved language/orthography expectations;
- Year 3 term-by-term scope-and-sequence, strands and sub-strands;
- exact current learning outcomes and achievement-indicator wording with page/section references;
- current Ministry-controlled copies and edition/reprint details for Shashwat Gyan 3 and the other listed Year 3 texts;
- confirmation of which older Arya Sabha books have been approved as supplementary materials and the limits of their use;
- any Gazette commencement notice, Authority-approved curriculum standards, circulars or amendments relevant to Year 3 Hindi.

### Updated status

- `YEAR_3_HINDI_RESOURCE_INVENTORY: MINISTRY_LISTED`
- `SHASHWAT_GYAN_3_AND_OTHER_YEAR_3_TEXTS: MINISTRY_INVENTORY_TITLES_FOUND`
- `YEAR_3_HINDI_DEvanagari_SCHOOL_PACKAGE: SUPPLEMENTARY_SCHOOL_BOARD_EVIDENCE_FOUND`
- `2026_ARYA_SABHA_OLDER_HINDI_BOOKS: MINISTRY_APPROVAL_FOR_SUPPLEMENTARY_USE_REPORTED_BY_FBC`
- `CURRENT_APPROVED_YEAR_3_HINDI_SYLLABUS_AND_PRESCRIPTION: NOT_RETRIEVED`
- `FIJI_HINDI_VERSUS_STANDARD_HINDI_APPROVED_VARIETY: NOT_CONFIRMED_BY_MINISTRY_SOURCE`
- `CURRENT_YEAR_3_HINDI_SCOPE_AND_SEQUENCE: NOT_RETRIEVED`
- `CURRENT_OFFICIAL_YEAR_3_HINDI_OUTCOMES_AND_INDICATORS: NOT_VERIFIED`
- `MINISTRY_CONTROLLED_TEXTBOOK_EDITION_AND_SUPPLEMENTARY_BOOK_LIST: NOT_CONFIRMED`
- `CLASS_3_FIJI_HINDI_115_DAY_PACK: BLOCKED_FROM_RELEASE`

No Fiji Hindi worksheet content, downloads, subject-box insertion, runtime, Firebase, APK, production deployment or PR #341 changes were made by this source audit.


## Class 3 Urdu — official-source and curriculum-evidence check — 5 December 2026

### Ministry resource inventory

The Ministry of Education's *Policy on Free Educational Resources*, Year Three inventory (PDF page 9), lists:
1. Fiji Urdu Reader Book 3;
2. Pakke Amrood;
3. Sachi Dosti;
4. Shahad ki Makhkhi;
5. Laaraib;
6. Imaan-o-Akhlaq.

The inventory identifies these as Year 3 Urdu resources. It does not provide the complete syllabus, term sequence, learning outcomes or achievement indicators, and it does not by itself specify the language variety or script policy for every title.

Official source: https://www.education.gov.fj/wp-content/uploads/2022/11/Policy_on_Free_Educational_Resources_FINAL.pdf#page=9

### Ministry annual report — Urdu syllabus and textbook development

The Ministry's 2018–2019 Annual Report states that new syllabi and textbooks were developed for Urdu and Rotuman. Its curriculum-resources table records *Ibtada-e-Urdu* for Years 1–3 as a resource developed/amended for 2020. This is stronger Ministry evidence that Urdu curriculum and teaching resources were developed than the inventory alone, but it does not reproduce the current Year 3 Urdu syllabus, exact indicator wording, edition history or current approval status as at December 2026.

Official Ministry annual report: https://www.education.gov.fj/wp-content/uploads/2024/06/Ministry-of-Education-Heritage-and-Arts-Annual-Report-2018%E2%80%932019.pdf#page=65

### Education Act 2026 — language curriculum governance

The Education Act 2026, section 23(3)(c), includes formal learning of Vosa Vaka Viti, Hindi, Rotuman and other prescribed Fiji languages among curriculum thematic areas. Urdu is not expressly named in that specific list, but the Act also refers to standard subjects and other prescribed languages. This clause alone therefore cannot establish Urdu's removal or current subject status. Section 23(1) places school curriculum standards under the National Curriculum and Assessment Authority. The Act's commencement depends on a Ministerial Gazette notice; this audit has not verified the notice or a new Authority-approved Year 3 Urdu syllabus.

Official Act: https://www.parliament.gov.fj/wp-content/uploads/2026/06/Act-5-Education-Act-2026.pdf#page=20

### Required Ministry source request before SOURCE_VERIFIED

Request from Curriculum Advisory Services / the responsible Urdu curriculum officer:
- current approved Year 3 Urdu syllabus/prescription, version, revision and effective date;
- confirmation of the prescribed Urdu variety, script/orthography and spelling conventions for Year 3 learner materials;
- Year 3 term-by-term scope-and-sequence, strands and sub-strands;
- exact current learning outcomes and achievement-indicator wording with page/section references;
- current Ministry-controlled copy and edition/reprint details for Fiji Urdu Reader Book 3, *Ibtada-e-Urdu* and each listed supplementary reader;
- confirmation of the status and alignment of the 2020 Years 1–3 *Ibtada-e-Urdu* resource with the current Year 3 syllabus;
- any Gazette commencement notice, Authority-approved curriculum standards, circulars or amendments relevant to Year 3 Urdu.

### PacEdu language gate

Do not assume Urdu language variety, script conventions or vocabulary from a title alone. Learner worksheets must follow the Ministry-confirmed Year 3 Urdu language and script specification, and must be reviewed by a competent Urdu language reviewer before release. Keep internal audit metadata separate from learner-facing Urdu.

### Updated status

- `YEAR_3_URDU_RESOURCE_INVENTORY: MINISTRY_LISTED`
- `FIJI_URDU_READER_BOOK_3_AND_FIVE_OTHER_TITLES: MINISTRY_INVENTORY_FOUND`
- `MINISTRY_2018_2019_REPORT_URDU_SYLLABI_AND_TEXTBOOKS_DEVELOPED: OFFICIAL_HISTORICAL_EVIDENCE_FOUND`
- `IBTADA_E_URDU_YEARS_1_3_2020_RESOURCE: MINISTRY_ANNUAL_REPORT_LISTED`
- `CURRENT_APPROVED_YEAR_3_URDU_SYLLABUS_AND_PRESCRIPTION: NOT_RETRIEVED`
- `CURRENT_YEAR_3_URDU_LANGUAGE_VARIETY_AND_SCRIPT_SPECIFICATION: NOT_CONFIRMED`
- `CURRENT_YEAR_3_URDU_SCOPE_AND_SEQUENCE: NOT_RETRIEVED`
- `CURRENT_OFFICIAL_YEAR_3_URDU_OUTCOMES_AND_INDICATORS: NOT_VERIFIED`
- `CURRENT_MINISTRY_CONTROLLED_TEXTBOOK_EDITION_AND_ALIGNMENT: NOT_CONFIRMED`
- `CLASS_3_URDU_115_DAY_PACK: BLOCKED_FROM_RELEASE`

No Urdu worksheet content, downloads, subject-box insertion, runtime, Firebase, APK, production deployment or PR #341 changes were made by this source audit.


## Class 3 Rotuman — official-source and curriculum-evidence check — 5 December 2026

### Ministry resource inventory

The Ministry of Education's *Policy on Free Educational Resources*, Year Three inventory (PDF page 9), lists these Rotuman resources:
1. ROTUMA 3 — a‘fo‘oua;
2. Vak ‘on Mạnsiạn;
3. Hiko (Mere Nakaora);
4. Ri Rou;
5. Ag Fak Rotuma (Folu se Vạlu);
6. Hạihanisiga;
7. Maf ne Puku [Letters of the Rotuman Alphabet];
8. Maf ne Puku [Vowels of the Rotuman Alphabet];
9. Tales of a Lonely Island;
10. A Rotuman Dictionary;
11. Rotuman Proverbs.

The inventory also identifies supply routes for some resources, including the USP Book Centre. This confirms Ministry-listed Year 3 resources, not the current detailed syllabus, term sequence, exact outcomes or achievement indicators.

Official source: https://www.education.gov.fj/wp-content/uploads/2022/11/Policy_on_Free_Educational_Resources_FINAL.pdf#page=9

### Ministry annual report — Rotuman syllabus and textbook development

The Ministry's 2018–2019 Annual Report states that new syllabi and textbooks were developed for Urdu and Rotuman. Its curriculum-resources table lists a *Rotuman Culture Book* for Years 1–8 among resources developed/amended for 2020. This is official historical evidence of Ministry curriculum development for Rotuman, but the report does not reproduce the current Year 3 Rotuman syllabus, precise indicator wording, edition history or current prescribed status of each inventory title.

Official Ministry annual report: https://www.education.gov.fj/wp-content/uploads/2024/06/Ministry-of-Education-Heritage-and-Arts-Annual-Report-2018%E2%80%932019.pdf#page=65

### Year 3 ROTUMA 3 textbook discovery lead

A publicly accessible publisher catalogue for a Fiji Ministry textbook uploader lists a Year 3 *ROTUMA 3* item alongside other Year 3 Ministry-origin learning materials. This is a discovery lead only; the catalogue page is not a Ministry-controlled source and does not provide sufficient evidence here to verify the book's copyright page, edition, current prescription or alignment to the current Year 3 syllabus.

Third-party catalogue: https://fliphtml5.com/ms/home/gjgbb

### 2026 legal and language-policy context

The Education Act 2026 (Act No. 5 of 2026), section 23(3)(c), names formal learning of Vosa Vaka Viti, Hindi, Rotuman and other prescribed Fiji languages among curriculum thematic areas. Section 23(1) places school curriculum standards under the National Curriculum and Assessment Authority. The Act's commencement depends on a Ministerial Gazette notice; this audit has not verified the notice, the Authority's operational status or a newly approved Year 3 Rotuman syllabus.

Official Act: https://www.parliament.gov.fj/wp-content/uploads/2026/06/Act-5-Education-Act-2026.pdf#page=20

The Ministry's 2020–2021 Annual Report also lists Rotuman Language among secondary subject areas. That does not determine the current primary Year 3 course structure or indicators.

Official Ministry annual report: https://www.education.gov.fj/wp-content/uploads/2024/06/Ministry-of-Education-Heritage-and-Arts-Annual-Report-2020%E2%80%932021.pdf#page=53

### Required Ministry source request before SOURCE_VERIFIED

Request from Curriculum Advisory Services / the responsible Rotuman curriculum officer:
- current approved Year 3 Rotuman syllabus/prescription, version, revision and effective date;
- Year 3 term-by-term scope-and-sequence, strands and sub-strands;
- exact current learning outcomes and achievement-indicator wording with page/section references;
- current Ministry-controlled Year 3 *ROTUMA 3* student textbook and teacher guide, including copyright/edition pages and reprint/revision details;
- confirmation of the current status and alignment of the other listed Year 3 readers, alphabet charts, dictionary and cultural resources;
- approved Rotuman orthography, spelling, diacritics and language variety conventions for learner worksheets;
- any Gazette commencement notice, Authority-approved curriculum standards, circulars or amendments relevant to Year 3 Rotuman.

### PacEdu language gate

Rotuman learner worksheets must use Rotuman consistently and follow Ministry-confirmed orthography and spelling. Do not copy unverified diacritics or vocabulary from isolated titles without checking against the current approved standard. Require a competent Rotuman language reviewer before release. Internal source metadata may be in English but must remain outside learner-facing papers.

### Updated status

- `YEAR_3_ROTUMAN_RESOURCE_INVENTORY: MINISTRY_LISTED`
- `ROTUMA_3_AND_TEN_OTHER_RESOURCE_TITLES: MINISTRY_INVENTORY_FOUND`
- `MINISTRY_2018_2019_REPORT_ROTUMAN_SYLLABUS_AND_TEXTBOOK_DEVELOPMENT: OFFICIAL_HISTORICAL_EVIDENCE_FOUND`
- `ROTUMAN_CULTURE_BOOK_YEARS_1_8_2020: MINISTRY_ANNUAL_REPORT_LISTED`
- `YEAR_3_ROTUMA_3_TEXTBOOK: THIRD_PARTY_CATALOGUE_DISCOVERY_LEAD_ONLY`
- `CURRENT_APPROVED_YEAR_3_ROTUMAN_SYLLABUS_AND_PRESCRIPTION: NOT_RETRIEVED`
- `CURRENT_YEAR_3_ROTUMAN_SCOPE_AND_SEQUENCE: NOT_RETRIEVED`
- `CURRENT_OFFICIAL_YEAR_3_ROTUMAN_OUTCOMES_AND_INDICATORS: NOT_VERIFIED`
- `CURRENT_MINISTRY_CONTROLLED_TEXTBOOK_EDITION_AND_ALIGNMENT: NOT_CONFIRMED`
- `CURRENT_APPROVED_ROTUMAN_ORTHOGRAPHY_FOR_LEARNER_MATERIALS: NOT_CONFIRMED`
- `CLASS_3_ROTUMAN_115_DAY_PACK: BLOCKED_FROM_RELEASE`

No Rotuman worksheet content, downloads, subject-box insertion, runtime, Firebase, APK, production deployment or PR #341 changes were made by this source audit.


## Class 3 Music / Performing Arts — official-source and curriculum-evidence check — 5 December 2026

### Ministry resource inventory

The Ministry of Education's *Policy on Free Educational Resources*, Year Three inventory (PDF page 10), lists under Performing Arts:
- *Music is Fun Year 3* (Student Workbook);
- *Performing Arts Teacher's Guide for Primary School Year 3–8*.

The same Year 3 inventory lists *Art IS Fun 3* separately under Visual Arts. This confirms that Music/Performing Arts and Visual Arts are distinct resource areas in the Ministry inventory and supports keeping them separate in PacEdu's subject structure. The inventory does not by itself establish the current complete syllabus, edition or detailed achievement indicators.

Official source: https://www.education.gov.fj/wp-content/uploads/2022/11/Policy_on_Free_Educational_Resources_FINAL.pdf#page=10

### Ministry-origin Year 3 Performing Arts workbook — 2016 edition

A publicly accessible copy of the Year 3 Performing Arts student workbook states:
- Ministry of Education owns the copyright;
- issued free to schools;
- © Ministry of Education, Fiji, 2016;
- published by the Ministry's Curriculum Development Unit;
- its contents include Arts Ideas / Musical Languages and Arts Skills and Process / Singing and Dancing;
- learner activities include showing and describing cultural attire, researching traditional songs/dances, and performing cultural songs and dances in school or community;
- references include the 2005 Ministry *Music – Prescription*, the 2013 PEMAC IDEA Book and the 2016 Arts Syllabi Years 3–8.

Publicly accessible copy (third-party host): https://fliphtml5.com/gjgbb/qhxx/Year_3_Performing_Arts/

This is a strong Ministry-origin resource lead for Year 3 Performing Arts. The workbook is dated 2016 and references earlier curriculum materials. Its current prescribed status, later amendments and alignment to any post-2016 approved syllabus must be confirmed from a Ministry-controlled copy and current curriculum officer. Do not treat the workbook alone as a complete current syllabus or indicator map.

### Arts Syllabi Years 3–8 — trial-version discovery lead

A third-party university study-resource page reproduces text from a document titled *Arts Syllabi Years 3–8*, identifying it as a Ministry of Education / Curriculum Development Unit Fiji 2015 trial version. Its table of contents separates Performing Arts Year 3 and Visual Arts Year 3 and includes course-content detail, time allocation, resources, teacher notes, assessment and planning documents.

Third-party text discovery source: https://www.collegesidekick.com/study-docs/4637039

This is not a Ministry-hosted controlled copy, and the document is explicitly described as a trial version. It is not sufficient to certify the current approved Year 3 syllabus or indicators. Obtain the controlled Ministry copy and confirmation of approval, amendments and effective date before using its course content as SOURCE_VERIFIED.

### Current source request before SOURCE_VERIFIED

Request from Curriculum Advisory Services / the responsible Performing Arts or Music curriculum officer:
- current approved Year 3 Performing Arts/Music syllabus or prescription, version, revision and effective date;
- current Year 3 term-by-term scope-and-sequence, strands and sub-strands;
- exact current learning outcomes and achievement-indicator wording with page/section references;
- current Ministry-controlled *Music is Fun Year 3* student workbook and Year 3–8 Performing Arts Teacher's Guide, including copyright/edition and amendment pages;
- confirmation whether the 2015 Arts Syllabi Years 3–8 trial version was approved, superseded or amended, and which version is in force;
- confirmation of the current status of the 2005 *Music – Prescription* and 2013 PEMAC IDEA Book references in the 2016 workbook;
- any Gazette commencement notice, Authority-approved curriculum standards, circulars or amendments relevant to Year 3 Performing Arts.

### PacEdu subject and inclusion gates

Keep Music/Performing Arts separate from Visual Arts. Do not merge Music into Arts and Crafts. Learner activities involving cultural songs, dances, attire or traditions must be respectful, locally accurate and appropriate to the learner's community; provide non-performance alternatives where a learner's access needs or family/community circumstances require them. Do not invent cultural practices or require disclosure of sensitive personal/community information. Apply accessible listening, movement, visual and voice-response alternatives as appropriate.

### Updated status

- `YEAR_3_PERFORMING_ARTS_RESOURCE_INVENTORY: MINISTRY_LISTED`
- `MUSIC_IS_FUN_YEAR_3_STUDENT_WORKBOOK: MINISTRY_ORIGIN_2016_EDITION_DISCOVERY_LEAD`
- `PERFORMING_ARTS_TEACHER_GUIDE_YEARS_3_8: MINISTRY_INVENTORY_LISTED`
- `ARTS_SYLLABI_YEARS_3_8_2015: TRIAL_VERSION_THIRD_PARTY_COPY_ONLY`
- `CURRENT_APPROVED_YEAR_3_PERFORMING_ARTS_SYLLABUS_AND_PRESCRIPTION: NOT_CONFIRMED`
- `CURRENT_YEAR_3_PERFORMING_ARTS_SCOPE_AND_SEQUENCE: NOT_VERIFIED`
- `CURRENT_OFFICIAL_YEAR_3_PERFORMING_ARTS_OUTCOMES_AND_INDICATORS: NOT_VERIFIED`
- `CURRENT_MINISTRY_CONTROLLED_MUSIC_IS_FUN_EDITION_AND_TEACHER_GUIDE: NOT_RETRIEVED`
- `MUSIC_AND_VISUAL_ARTS_SUBJECT_SEPARATION: MINISTRY_INVENTORY_CONFIRMED`
- `CLASS_3_MUSIC_PERFORMING_ARTS_115_DAY_PACK: BLOCKED_FROM_RELEASE`

No Music/Performing Arts worksheet content, downloads, subject-box insertion, runtime, Firebase, APK, production deployment or PR #341 changes were made by this source audit.


## Class 3 Visual Arts — official-source and curriculum-evidence check — 5 December 2026

### Ministry resource inventory

The Ministry of Education's *Policy on Free Educational Resources*, Year Three inventory (PDF page 10), lists *Art IS Fun 3* under Visual Arts, separately from Performing Arts resources (*Music is Fun Year 3* and the Years 3–8 Performing Arts Teacher's Guide). This confirms a distinct Year 3 Visual Arts resource area in the Ministry inventory and supports keeping Visual Arts separate from Music/Performing Arts in PacEdu.

Official source: https://www.education.gov.fj/wp-content/uploads/2022/11/Policy_on_Free_Educational_Resources_FINAL.pdf#page=10

### Ministry-origin Art IS FUN 3 — 2016 first edition

A publicly accessible copy of *Art IS FUN 3* identifies:
- Ministry of Education, Heritage & Arts, Fiji, copyright © 2016;
- first edition 2016; issued free to schools;
- compiled for Year 3 by Mrs Komera Tuicakau;
- the book is the third of an eight-book primary art series;
- its stated focus is the Element of Art: Shape, including two-dimensional shape, geometric and organic shapes, and observing shapes in everyday objects and shadows;
- it is intended as a resource for teachers and students, with coverage and order determined by the teacher.

Publicly accessible copy (third-party host): https://fliphtml5.com/gjgbb/yhom/Year_3_Art_is_Fun_3_%2812.2.22%29/

This is a strong Ministry-origin textbook lead, but its third-party hosting and 2016 first-edition date mean its current prescribed status, later amendments and alignment to any currently approved syllabus must be confirmed from a Ministry-controlled copy. The book's theme/content does not itself supply a complete current Year 3 Visual Arts syllabus or full achievement-indicator map.

### Arts Syllabi Years 3–8 — trial-version discovery lead

A third-party study-resource page reproduces a 2015 Ministry Curriculum Development Unit document titled *Arts Syllabi Years 3–8*. Its table of contents lists separate Year 3 Performing Arts and Year 3 Visual Arts course-content sections, plus time allocation, resources, teacher notes, assessment and planning documents. The reproduced document explicitly identifies itself as a **Trial Version 2015**.

Third-party text discovery source: https://www.collegesidekick.com/study-docs/4637039

A trial-version document hosted by a third party cannot certify the current approved Year 3 Visual Arts syllabus. Obtain a Ministry-controlled copy and written confirmation of approval, effective date and amendments before extracting official indicators.

### Current source request before SOURCE_VERIFIED

Request from Curriculum Advisory Services / the responsible Visual Arts curriculum officer:
- current approved Year 3 Visual Arts syllabus or prescription, version, revision and effective date;
- Year 3 term-by-term scope-and-sequence, elements/principles, strands and sub-strands;
- exact current learning outcomes and achievement-indicator wording with page/section references;
- current Ministry-controlled *Art IS Fun 3* student book and teacher guide, including copyright/edition and amendment pages;
- confirmation whether the 2015 Arts Syllabi Years 3–8 trial version was approved, superseded or amended, and which version is in force;
- any Gazette commencement notice, Authority-approved curriculum standards, circulars or amendments relevant to Year 3 Visual Arts.

### PacEdu subject, safety and accessibility gates

Keep Visual Arts separate from Music/Performing Arts and from any combined Arts and Crafts category unless the current school timetable and approved syllabus explicitly require integration. Provide safe, age-appropriate materials and accessible alternatives for learners who cannot use particular tools, textures, colours or fine-motor processes. Do not require culturally sensitive designs or personal/community symbols without appropriate permission and context. Mark any local art examples as teacher-verified rather than inventing cultural meanings.

### Updated status

- `YEAR_3_VISUAL_ARTS_RESOURCE_INVENTORY: MINISTRY_LISTED`
- `ART_IS_FUN_3: MINISTRY_ORIGIN_FIRST_EDITION_2016_DISCOVERY_LEAD`
- `ART_IS_FUN_3_PRIMARY_FOCUS: SHAPE_ELEMENT_OF_ART_IDENTIFIED`
- `ARTS_SYLLABI_YEARS_3_8_2015: TRIAL_VERSION_THIRD_PARTY_COPY_ONLY`
- `CURRENT_APPROVED_YEAR_3_VISUAL_ARTS_SYLLABUS_AND_PRESCRIPTION: NOT_CONFIRMED`
- `CURRENT_YEAR_3_VISUAL_ARTS_SCOPE_AND_SEQUENCE: NOT_VERIFIED`
- `CURRENT_OFFICIAL_YEAR_3_VISUAL_ARTS_OUTCOMES_AND_INDICATORS: NOT_VERIFIED`
- `CURRENT_MINISTRY_CONTROLLED_ART_IS_FUN_3_EDITION_AND_TEACHER_GUIDE: NOT_RETRIEVED`
- `VISUAL_ARTS_SEPARATE_FROM_PERFORMING_ARTS: MINISTRY_INVENTORY_CONFIRMED`
- `CLASS_3_VISUAL_ARTS_115_DAY_PACK: BLOCKED_FROM_RELEASE`

No Visual Arts worksheet content, downloads, subject-box insertion, runtime, Firebase, APK, production deployment or PR #341 changes were made by this source audit.


## Class 3 Physical Education — official-source and curriculum-evidence check — 5 December 2026

### Ministry policy and curriculum evidence

The Ministry's 2022 Schools Standard Monitoring and Inspection Policy includes PE as a distinct primary-school curriculum coverage area and asks inspectors to check current prescriptions, schemes of work, teacher workbooks and lesson plans. This is evidence that PE is treated as a distinct monitored subject; it does not supply Year 3 outcomes or confirm a current Year 3 prescription.
Official Ministry source: https://www.education.gov.fj/wp-content/uploads/2022/11/Schools_Standard_Monitoring_and_Inspection_Policy-_Reviewed_2014.pdf#page=30

The Education Act 2026 identifies physical education and sports as a thematic area to be covered by the curriculum. The Act's curriculum provisions do not themselves give Year 3 PE indicators. Commencement and operational status of the National Curriculum and Assessment Authority must be checked against the required Gazette notice before treating the Authority provisions as operational.
Official Act: https://www.parliament.gov.fj/wp-content/uploads/2026/06/Act-5-Education-Act-2026.pdf#page=20

### Ministry-origin primary PE guide discovery lead

A publicly accessible copy of *PE is Fun for Year 5* identifies Ministry of Education copyright, first edition 2016, free issue to schools and publication by Curriculum Development and Advisory Services. Its introduction says Years 3–8 syllabi guide primary PE teaching and links the syllabi to the Fiji National Curriculum Framework. This is a useful Ministry-origin series lead, but it is a Year 5 resource hosted by a third party and cannot be used as Year 3 indicators.
Third-party-hosted copy: https://fliphtml5.com/gjgbb/qvuu/Year_5_PE_IS_FUN_5_%2825.08.22%29/

A third-party listing for a Year 3 PE handbook labels it a **trial version** and refers generally to motor skills, health-related fitness and positive attitudes. Because the copy is third-party hosted and marked trial, it is not sufficient evidence of the current approved Year 3 syllabus or exact indicator wording.
Third-party discovery lead: https://www.scribd.com/document/390798256/PE-4-FUN-3-Copy-pdf

The Ministry-hosted Years 6 and 8 Teachers' Guide confirms a PE strand and gives examples of outcomes and achievement indicators at those year levels. It is not a substitute for Year 3 curriculum evidence.
Official Ministry-hosted guide: https://www.education.gov.fj/wp-content/uploads/2022/07/Y6_Y8_Guideline_2-Teachers_Guide.pdf#page=8

### Separation from Healthy Living and safe delivery

Maintain Physical Education as a distinct practical subject from Healthy Living. Do not copy health-class content into PE as a replacement for movement learning. Practical tasks must be developmentally appropriate, risk-assessed, inclusive and adaptable for disability, injury, weather, available space and equipment. Provide non-competitive and seated/low-impact alternatives where appropriate; do not make fitness scores, body composition or public performance a condition of learner dignity or participation. Traditional games and cultural activities require local teacher verification and respectful, voluntary participation.

### Source request before SOURCE_VERIFIED

Request the current Ministry-controlled Year 3 PE syllabus/prescription and its edition/effective date; Year 3 scope-and-sequence and term allocation; exact strand, sub-strand, learning-outcome and achievement-indicator wording with page references; current Year 3 student resource and teacher guide; status of the Year 3 *PE is Fun* trial resource; and any approved amendments or Authority standards. Confirm the curriculum time allocation from the current approved source rather than inferring it from a neighbouring year.

### Updated status

- `PRIMARY_SCHOOL_PHYSICAL_EDUCATION_AS_DISTINCT_MONITORED_SUBJECT: MINISTRY_POLICY_CONFIRMED`
- `EDUCATION_ACT_2026_PHYSICAL_EDUCATION_AND_SPORTS_THEME: ACT_TEXT_CONFIRMED`
- `PE_IS_FUN_PRIMARY_SERIES: MINISTRY_ORIGIN_2016_SERIES_LEAD`
- `YEAR_3_PE_HANDBOOK: TRIAL_VERSION_THIRD_PARTY_DISCOVERY_ONLY`
- `YEARS_6_AND_8_PE_GUIDE: MINISTRY_HOSTED_BUT_NOT_YEAR_3_EVIDENCE`
- `CURRENT_APPROVED_YEAR_3_PE_SYLLABUS_AND_PRESCRIPTION: NOT_CONFIRMED`
- `CURRENT_YEAR_3_PE_SCOPE_AND_SEQUENCE: NOT_VERIFIED`
- `CURRENT_OFFICIAL_YEAR_3_PE_OUTCOMES_AND_INDICATORS: NOT_VERIFIED`
- `CURRENT_YEAR_3_PE_TIME_ALLOCATION: NOT_VERIFIED`
- `PHYSICAL_EDUCATION_SEPARATE_FROM_HEALTHY_LIVING: PACEDU_SUBJECT_GATE_RETAINED`
- `CLASS_3_PHYSICAL_EDUCATION_115_DAY_PACK: BLOCKED_FROM_RELEASE`

No PE worksheet content, downloads, subject-box insertion, runtime, Firebase, APK, production deployment or PR #341 changes were made by this source audit.


## Class 3 Technology / Digital Literacy — official-source and curriculum-evidence check — 5 December 2026

### National policy direction — digital learning and literacy

The Ministry-hosted Fiji National Education Policy Framework 2024–2033 (Denarau Declaration) identifies digital literacy as a cross-cutting curriculum skill and proposes curriculum infusion across subjects and levels. Its Digital Learning and Transformation theme calls for a policy framework, infrastructure, inclusive assistive technology, digital content and e-learning services. These are national policy directions and proposed strategies, not a complete approved Year 3 Technology/Digital Literacy syllabus or exact achievement-indicator map.
Official Ministry source: https://www.education.gov.fj/wp-content/uploads/2024/02/2023-Denarau-Declration.pdf#page=12 and #page=34

The Ministry's 2023–2026 Strategic Plan separately identifies Information Technology and Digital Learning as a strategic area, with infrastructure, capacity building, e-learning platforms and digital resources as objectives. This is system-level implementation direction, not evidence that Technology/Digital Literacy is a separately timetabled Year 3 subject.
Official Ministry source: https://www.education.gov.fj/wp-content/uploads/2024/04/2023-2026-MOE-SP.pdf#page=23

The Ministry's Free Educational Resources Policy describes the One Electronic Device per Child initiative as a step toward global digital literacy and improved computer skills. This documents policy intent and device access initiatives; it does not establish Year 3 curriculum content, device availability in every school or a subject prescription.
Official Ministry source: https://www.education.gov.fj/wp-content/uploads/2022/11/Policy_on_Free_Educational_Resources_FINAL.pdf#page=2

### Computer Education textbook evidence — Years 7 and 8 only

A Ministry-hosted *Computer Education Textbook for Primary School — Year 7 & 8* includes topics such as computer networks, the Internet, online communication and safe-use rules. It is an official resource lead for those year levels only and must not be used to infer Year 3 outcomes or copy senior-level content into Class 3.
Official Ministry source: https://www.education.gov.fj/wp-content/uploads/2022/07/Computer_Education_TextBook_for_Primary_School_-_Year_7__8.pdf

### Implementation and subject-status caution

The Ministry's 2024–2033 framework states that a digital education curriculum from ECE to Year 13 is to be developed and implemented, with compulsory status proposed. The policy language is prospective; it is not proof that the full curriculum, Year 3 syllabus, teaching materials or implementation timetable have already been approved and rolled out. The same framework distinguishes digital education from the broader infrastructure and digital-learning agenda.

For PacEdu, retain Technology/Digital Literacy as a proposed combined learning strand only until the current Ministry-approved curriculum and the school's actual timetable establish whether it is a standalone subject, a cross-curricular component or an integrated strand. Do not silently duplicate the same lesson in multiple subject boxes.

### Safe, offline-first and inclusive design gates

Any eventual Class 3 activities must work without assuming every learner has a personal device, reliable internet, electricity or a school computer lab. Teach safe handling, privacy, respectful communication and cyber-safety at an age-appropriate level; do not ask learners to publish personal data, create public accounts or disclose passwords. Provide equivalent unplugged activities and accessible alternatives for learners using assistive technology. Distinguish device operation and digital citizenship from general technology/design-and-making activities unless the approved syllabus explicitly integrates them.

### Source request before SOURCE_VERIFIED

Request the current Ministry-controlled ECE–Year 13 Digital Education curriculum and implementation circular; approved Year 3 syllabus/prescription and effective date; Year 3 term-by-term scope-and-sequence; exact learning outcomes and achievement indicators with page references; current Year 3 student and teacher resources; and clarification of whether the school-level subject is named Computer Education, Technology, Digital Literacy or an integrated curriculum component. Confirm compulsory status and actual rollout year from an official implementation notice, not policy proposals alone.

### Updated status

- `DIGITAL_LITERACY_AS_CROSS_CUTTING_CURRICULUM_SKILL: MINISTRY_POLICY_CONFIRMED`
- `ECE_TO_YEAR_13_DIGITAL_EDUCATION_CURRICULUM: POLICY_PROPOSED_IMPLEMENTATION_NOT_CONFIRMED`
- `MINISTRY_2023_2026_IT_AND_DIGITAL_LEARNING_STRATEGY: SYSTEM_LEVEL_OBJECTIVES_CONFIRMED`
- `FREE_EDUCATIONAL_RESOURCES_ONE_DEVICE_INITIATIVE: POLICY_CONTEXT_CONFIRMED`
- `COMPUTER_EDUCATION_TEXTBOOK_YEARS_7_8: MINISTRY_HOSTED_NOT_YEAR_3_EVIDENCE`
- `YEAR_3_TECHNOLOGY_DIGITAL_LITERACY_SUBJECT_STATUS: NOT_CONFIRMED_STANDALONE_VS_INTEGRATED`
- `CURRENT_APPROVED_YEAR_3_DIGITAL_EDUCATION_SYLLABUS: NOT_RETRIEVED`
- `CURRENT_YEAR_3_SCOPE_AND_SEQUENCE: NOT_VERIFIED`
- `CURRENT_OFFICIAL_YEAR_3_OUTCOMES_AND_INDICATORS: NOT_VERIFIED`
- `YEAR_3_DEVICE_AND_CONNECTIVITY_ASSUMPTIONS: NOT_VERIFIED`
- `CLASS_3_TECHNOLOGY_DIGITAL_LITERACY_115_DAY_PACK: BLOCKED_FROM_RELEASE`

No Technology/Digital Literacy worksheet content, downloads, subject-box insertion, runtime, Firebase, APK, production deployment or PR #341 changes were made by this source audit.


## Class 3 consolidated curriculum-source register and production gate — 5 December 2026

### Consolidated subject audit outcome

The Class 3 subject investigations recorded in this audit now cover the original 13-area working register:

1. Mathematics
2. Elementary Science
3. Healthy Living
4. Social Studies
5. English Communication
6. Vosa Vakaviti
7. Fiji Hindi
8. Urdu
9. Rotuman
10. Music / Performing Arts
11. Visual Arts
12. Physical Education
13. Technology / Digital Literacy

The Ministry's Year Three resource inventory provides evidence for a number of named Year 3 resource areas, including Mathematics, Elementary Science, Healthy Living, Social Studies, language resources, Music/Performing Arts and Visual Arts. It is an inventory, not the current detailed syllabus or achievement-indicator register. The audit has separately documented stronger historical Ministry-origin textbook leads for some subjects, but third-party-hosted copies, old editions and trial-version documents do not satisfy the current-source gate.

The following subject-level release gates remain blocked because the current approved Year 3 syllabus/prescription, term scope-and-sequence and exact outcome/achievement-indicator wording have not been verified from a current Ministry-controlled source:
- Mathematics
- Elementary Science
- Healthy Living
- Social Studies
- English Communication
- Vosa Vakaviti
- Fiji Hindi
- Urdu
- Rotuman
- Music / Performing Arts
- Visual Arts
- Physical Education
- Technology / Digital Literacy

For Technology / Digital Literacy, even the status as a standalone subject versus cross-curricular/integrated learning remains unconfirmed. For PE, the Ministry policy supports treating it as a distinct monitored subject, but does not provide current Year 3 outcomes. Keep PE separate from Healthy Living. Keep Music separate from Visual Arts. Do not treat the resource inventory as proof that every listed language is offered by every school; confirm each school's programme and learner enrolment.

### Additional candidate subject to investigate — Moral Values and Civic Education

A third-party-hosted copy of a Year 3 Moral Values and Civic Education Teacher's Guide describes itself as a 2022 Ministry copyright resource based on Years 1–3 Moral Values and Civic Education syllabi (2022), issued free to schools. This is a credible discovery lead that the existing 13-area working register may omit a potentially relevant curriculum area. It is not a Ministry-controlled copy and does not, by itself, establish current Year 3 subject/timetable status or exact approved indicators.

Discovery lead: https://fliphtml5.com/gjgbb/klix/Year_3_Moral_Values_and_Civic_Education_Teacher_s_Guide/

The Education Act 2026 also lists civic responsibility, morality and discipline among curriculum thematic areas. This is a legal curriculum theme, not proof that Moral Values and Civic Education must be a separate subject box in every Year 3 school programme. Before adding it as a confirmed subject, obtain the Ministry-controlled Years 1–3 syllabus and teacher guide, current approval/effective date, scope-and-sequence, school timetable guidance and exact outcomes/indicators. Until then record it as `CANDIDATE_SUBJECT_PENDING_MINISTRY_CONFIRMATION`; do not silently omit it from the source request or silently add duplicate content.

### Current national curriculum review — do not assume replacement syllabuses

A Fiji Parliament Hansard ministerial statement dated 25 May 2026 reports that the Ministry officially launched a comprehensive review of the 2013 National Curriculum Framework, held an inception workshop on 13 May 2026, and intended to submit the final findings and reviewed framework for Cabinet endorsement in the near future. This is evidence that the review process was underway at that date; it is not evidence that replacement Year 3 syllabuses or indicators have since been approved or implemented.

Official parliamentary source: https://www.parliament.gov.fj/wp-content/uploads/2026/06/Daily-Hansard-Monday-25th-May-2026.pdf#page=21

### Single consolidated Ministry source request

Send one coordinated request to the current Ministry Curriculum Advisory Services / responsible curriculum officers asking for the current approved and Ministry-controlled documents for every Year 3 subject and candidate area above:
- syllabus/prescription, issuing unit, edition/revision, approval and effective dates, and amendments;
- term-by-term Year 3 scope-and-sequence and time allocation;
- exact strand/sub-strand, learning outcome and achievement-indicator wording, with page/section references;
- current student textbook/workbook and teacher guide, including controlled PDF or official access route;
- assessment guidance and any official baseline/diagnostic expectations;
- school-level subject-status guidance, including language availability and whether Technology/Digital Literacy and Moral Values/Civic Education are standalone, integrated or cross-curricular;
- written confirmation of which 2013 NCF-derived prescriptions remain in force during the NCF review and any newly approved curriculum changes.

Ask the Ministry to identify the current responsible subject officers and the authoritative repository/version. A response containing only a resource inventory or a list of book titles does not close the outcome-mapping gate.

### Production decision — Class 3

- `CLASS_3_WORKING_SUBJECT_AREAS_AUDITED: 13`
- `MORAL_VALUES_AND_CIVIC_EDUCATION: CANDIDATE_SUBJECT_PENDING_MINISTRY_CONFIRMATION`
- `CURRENT_YEAR_3_SYLLABUS_AND_INDICATOR_MAPS: NOT_COMPLETE`
- `MINISTRY_SOURCE_ACQUISITION: REQUIRED_BEFORE_OFFICIAL_ALIGNMENT`
- `CLASS_3_COMPLETE_115_DAY_SUBJECT_PACKS: NONE_VERIFIED_READY_FOR_RELEASE`
- `CLASS_3_SUBJECT_BOX_DOWNLOAD_INSERTION: NOT_AUTHORIZED_UNTIL_PACK_GATES_PASS`

The user has already reviewed draft worksheet examples, but that does not constitute current source verification, complete 115-day content validation, four independent ability papers for every day, teacher-key QA, export-integrity testing or final teacher approval. Do not re-display drafts. Do not claim autonomous background work. Continue safe source verification and staged pack preparation only.

No worksheet files, downloads, subject-box links, app runtime, Firebase, APK, production deployment or PR #341 changes were made by this consolidation note.


## Class 3 Moral and Civic Education — status check (5 December 2026)

### Ministry evidence
- The Ministry's Fiji National Education Policy Framework 2024–2033 says to review the current values programme (moral and civic education) and strengthen values teaching across all programmes and levels. This is policy direction; it does not establish a separate approved Year 3 subject, syllabus, scope-and-sequence, or achievement indicators. Official source: https://www.education.gov.fj/wp-content/uploads/2024/02/2023-Denarau-Declration.pdf (page 14).
- The Ministry's 2022 Years 6 and 8 Teachers' Guide contains constitutional/citizenship content and achievement-indicator tables for those levels. It is not Class 3 evidence. Official source: https://www.education.gov.fj/wp-content/uploads/2022/07/Y6_Y8_Guideline_2-Teachers_Guide.pdf (PDF page 13 / guide page 10).
- The Ministry's 2024 disability-inclusive education guide describes the 2013 Fiji National Curriculum Framework as inclusive and culturally responsive. This is an inclusion/pedagogy reference, not a Class 3 Moral and Civic Education syllabus. Official source: https://www.education.gov.fj/wp-content/uploads/2024/09/SIE-guide-high-res-web-version-1.pdf (page 17 and page 35).

### Audit decision
- `MORAL_AND_CIVIC_EDUCATION_VALUES_PROGRAMME: MINISTRY_POLICY_REVIEW_REQUIRED`
- `VALUES_EDUCATION_ACROSS_ALL_LEVELS: MINISTRY_POLICY_DIRECTION_CONFIRMED`
- `STANDALONE_CLASS_3_MORAL_AND_CIVIC_EDUCATION_SUBJECT: NOT_CONFIRMED`
- `CURRENT_CLASS_3_SYLLABUS_AND_SCOPE_SEQUENCE: NOT_VERIFIED`
- `CURRENT_CLASS_3_OFFICIAL_ACHIEVEMENT_INDICATORS: NOT_VERIFIED`
- `YEARS_6_AND_8_CITIZENSHIP_GUIDE_AS_CLASS_3_SOURCE: NOT_PERMITTED`
- `CLASS_3_MORAL_AND_CIVIC_EDUCATION_115_DAY_PACK: BLOCKED_PENDING_MINISTRY_CONFIRMATION`

Do not add this as a separate Class 3 subject or create a 115-day pack until the Ministry confirms the Year 3 subject status and provides current approved outcomes/indicators. Values can be integrated carefully into relevant subjects only where supported by their approved curriculum, without presenting integrated values activities as a separate subject.


## Correction — Class 3 Moral Values and Civic Education (MCE) is an established curriculum (5 December 2026)

A further source search located stronger Ministry-origin evidence that corrects the preliminary status above:

- The Ministry's 2021–2022 Annual Report records a Moral Values and Civic Education workshop for Years 1–3. Its objectives included teacher competence in the new Years 1–3 curriculum and contextualising the Teacher's Guide activities; 1,630 teachers and Heads of Schools participated across districts. Official source: https://www.parliament.gov.fj/wp-content/uploads/2025/04/Ministry-of-EducationHeritage-and-Arts-Annual-Report-2021%E2%80%932022.pdf (PDF page 59 / report page 57).
- The Ministry's Year 3 MCE Teacher's Guide, 2022 discovery copy identifies itself as Ministry/Curriculum Development and Advisory Unit copyright, issued free to schools, based on the Years 1–3 MCE syllabi (2022). Its four strands are Character Building; Relationships; Health, Wellbeing and Safety; and Citizenship. This is a Ministry-origin resource discovery hosted by a third party, not a directly retrieved Ministry-hosted file: https://fliphtml5.com/gjgbb/klix/Year_3_Moral_Values_and_Civic_Education_Teacher_s_Guide/.
- The 2024–2033 Fiji National Education Policy Framework calls for review of the current values programme (moral and civic education) and strengthening values teaching across programmes and levels. This is a review direction, not evidence that the Year 3 MCE curriculum has been withdrawn or replaced: https://www.education.gov.fj/wp-content/uploads/2024/02/2023-Denarau-Declration.pdf (page 14).

### Corrected audit decision
- `CLASS_3_MORAL_VALUES_AND_CIVIC_EDUCATION: MINISTRY_CURRICULUM_AND_2022_GUIDE_DISCOVERY_CONFIRMED`
- `YEARS_1_TO_3_MCE_TEACHER_TRAINING_AND_IMPLEMENTATION: MINISTRY_ANNUAL_REPORT_CONFIRMED`
- `YEAR_3_MCE_FOUR_STRANDS: GUIDE_CONTENT_DISCOVERY_CONFIRMED`
- `CURRENT_POST_2022_MCE_SYLLABUS_STATUS_AND_AMENDMENTS: NOT_VERIFIED`
- `COMPLETE_OFFICIAL_YEAR_3_MCE_OUTCOME_AND_INDICATOR_MAP: NOT_EXTRACTED_OR_SOURCE_PAGE_VERIFIED`
- `CLASS_3_MCE_115_DAY_PACK: NOT_RELEASE_READY_PENDING_CURRENT_SYLLABUS_AND_INDICATOR_EXTRACTION`

Do not classify MCE as an unconfirmed subject. Add it as a separate Class 3 curriculum area in the subject register, subject to confirming current status, extracting the official Year 3 syllabus/guide outcomes and indicators with page references, and teacher review. The Ministry's policy to review the values programme must be tracked as a possible update, not treated as an automatic replacement.


## Class 3 Moral Values and Civic Education — Year 3 guide extraction (5 December 2026)

### Source identity and curriculum structure
- The Year 3 Teacher's Guide states that it is a Ministry of Education, Heritage & Arts / Curriculum Development Advisory Unit publication, copyright dated 11 April 2022, based on the Years 1–3 MCE syllabi (2022), and issued free to schools. The copy inspected is hosted on FlipHTML5 rather than the Ministry domain; treat it as a Ministry-origin source discovery and obtain the official controlled file/version before final release. Source: https://fliphtml5.com/gjgbb/klix/Year_3_Moral_Values_and_Civic_Education_Teacher_s_Guide/ (guide printed pages i–v; viewer lines 377–411).
- Foreword confirms four Year 3 strands and describes their intended learning focus: Character Building (moral values, good character, informed choices, manners/behaviour); Relationship (positive interpersonal relationships); Health, Wellbeing and Safety (hygiene, healthy habits and safety practices); Citizenship (patriotism and civic pride). (Guide printed pages iii–iv; viewer lines 446–482.)
- Table of contents gives the complete sub-strand map (guide printed page vii; viewer lines 656–686):
  - Strand 1 Character Building: 1.1 Choices and Decision Making (starts p.4); 1.2 Good Manners (p.18); 1.3 Discipline (p.32).
  - Strand 2 Relationship: 2.1 Love (p.47); 2.2 Respect (p.77); 2.3 Teamwork (p.94).
  - Strand 3 Health, Wellbeing and Safety: 3.1 Personal Hygiene and General Health (p.111); 3.2 Safety Awareness (p.122).
  - Strand 4 Citizenship: 4.1 Patriotism (p.169); 4.2 Civic Pride (p.182).
- The guide says teachers should study strands, sub-strands, concepts, skills, learning outcomes and teaching/learning practices, then select projects based on the learning outcomes (guide printed page v; viewer lines 552–561).
- Guide lesson allocation: one 30-minute period per lesson; begin with brainstorming and conclude by summarising main concepts. It also says teaching the National Anthem in three languages for one 30-minute period each week is mandatory (guide printed page v; viewer lines 563–576). Treat this as a source-stated timetable instruction, subject to current Ministry confirmation.
- Pedagogy includes cooperative/group learning, student-centred activities, whole-class discussion, technology and practical/visual activities (guide printed pages v–vii; viewer lines 578–650).

### Outcome and indicator extraction status
- The guide contains lesson-level objectives/outcomes and activity/teacher notes (examples include informed decision making, respect for people/property, patriotism and civic pride), but this audit entry is a structural extraction only; it is not yet a complete transcription and page-by-page validation of every Year 3 lesson objective, concept, skill, or assessment expectation.
- The guide does not establish a consistently coded achievement-indicator register in the material extracted so far. Do not invent indicator codes. Record each verified lesson objective in the future source map as `MINISTRY_GUIDE_LEARNING_OUTCOME` with printed page and lesson title; where the approved syllabus has a distinct indicator, capture it verbatim with syllabus page. Where no official indicator is found, label the proposed alignment `PACEDU_SUGGESTED_INDICATOR — NOT OFFICIAL` and `PENDING_TEACHER_REVIEW`.
- The Ministry 2021–2022 Annual Report confirms training on the new Years 1–3 MCE curriculum and contextualisation of Teacher's Guide activities; 1,630 teachers and Heads of Schools attended district training. Source: https://www.parliament.gov.fj/wp-content/uploads/2025/04/Ministry-of-EducationHeritage-and-Arts-Annual-Report-2021%E2%80%932022.pdf (printed report page 57 / PDF page 59).
- The Ministry 2022–2023 Annual Report states that Years 4–6 MCE curriculum was implemented in 2023, and that teacher guides were distributed through Moodle/Textbook Drive. This confirms programme expansion, not a replacement of the Years 1–3 curriculum. Source: https://www.parliament.gov.fj/wp-content/uploads/2025/04/Ministry-of-Education-Annual-Report-2022%E2%80%932023.pdf (printed report page 101 / PDF page 103).

### Production decision
- `CLASS_3_MCE_FOUR_STRANDS_AND_TEN_SUBSTRANDS: GUIDE_CONTENT_EXTRACTED`
- `CLASS_3_MCE_GUIDE_LESSON_TIME: 30_MINUTES_PER_LESSON_SOURCE_STATED`
- `CLASS_3_MCE_NATIONAL_ANTHEM_WEEKLY_PERIOD: 30_MINUTES_SOURCE_STATED_CURRENT_STATUS_UNCONFIRMED`
- `CLASS_3_MCE_LESSON_OBJECTIVES_AND_INDICATORS: PARTIAL_EXTRACTION_ONLY`
- `OFFICIAL_MINISTRY_HOSTED_CONTROLLED_2022_YEAR_3_GUIDE_AND_SYLLABUS: NOT_RETRIEVED`
- `POST_2022_YEARS_1_TO_3_MCE_REVISIONS_OR_ERRATA: NOT_CHECKED_OR_NOT_CONFIRMED`
- `CLASS_3_MCE_115_DAY_PACK: BLOCKED_PENDING_FULL_LESSON_OUTCOME_EXTRACTION_CURRENT_SOURCE_CONFIRMATION_AND_TEACHER_REVIEW`

Next audit work: extract every lesson title, objective/outcome, concepts/skills, suggested activity and printed page from all ten sub-strands; cross-check against the controlled Years 1–3 syllabus and any errata; then construct a 115-day alignment map without assuming one guide lesson equals one PacEdu teaching day.


## Class 3 MCE — lesson-level extraction sample, Strand 1 and early Strand 2 (5 December 2026)

Source inspected: Year 3 Moral Values and Civic Education Teacher's Guide (2022), Ministry-origin copy hosted on FlipHTML5. The guide itself identifies the Ministry/CDAU copyright and Years 1–3 MCE Syllabi (2022); page references below are the guide's printed page numbers. Source landing page: https://fliphtml5.com/gjgbb/klix/Year_3_Moral_Values_and_Civic_Education_Teacher_s_Guide/.

### Strand 1 — Character Building
**Sub-strand 1.1 Choices and Decision Making**
- Lesson 1, “Choice 1” (printed guide page 2): objective — define choice. Activity uses a story and discussion of choices in family/community celebrations; teacher note encourages discussion of different festivals celebrated in the community. (Search result exposes lesson text; verify exact printed page in controlled PDF before final citation.)
- Lesson 2, “Choice 2” (printed guide page 5): objective — define choice; activity — make a thank-you card for a family member who helped the learner make a right decision.
- Lesson 3, “Making Informed Decisions” (printed guide page 8): objective — define informed decision; story discussion and questions about whether a character made a right decision.
- Lesson 4, “Importance of Decision-Making” (printed guide page 9): objective — discuss the importance of decision making; picture-story/group discussion considers options and decisions in everyday situations.
- Lesson 5, “Choices and the Future” (printed guide page 10): objective — relate choices and decisions to the future; story and sentence stems encourage reflection on future behaviour and aspirations.
- Lesson 6, “Choice, Decision & Consequences” (printed guide page 11): objective — discuss the relationship between decisions, choices and consequences; peer compliment activity supports positive interaction.
- Lesson 7, “Choices and Decision Making” (printed guide page 15): objective — highlight factors contributing to right choices and informed decisions; learners discuss a song's message and create a classroom behaviour rule. Source page: https://fliphtml5.com/gjgbb/klix/Year_3_Moral_Values_and_Civic_Education_Teacher_s_Guide/24/.
- Lesson 3 objective independently surfaced on guide page 8: https://fliphtml5.com/gjgbb/klix/Year_3_Moral_Values_and_Civic_Education_Teacher_s_Guide/17/.

**Sub-strand 1.2 Good Manners — initial extraction**
- Lesson 1 “Magic Words 1” (guide printed page 18 onward): objective — list examples of acceptable behaviour and good manners; story-based teaching.
- A later lesson “To Do or Not to Do – 2” (guide printed page 26) has objective — differentiate acceptable and unacceptable behaviour; examples are organised by home, friend's house, town/city, bus/boat and places of worship. Ensure inclusive, non-coercive treatment of religious settings in any PacEdu adaptation.

### Strand 2 — Relationship
**Sub-strand 2.1 Love — sample**
- Lesson 4 “Words of Affirmation” (guide printed page 56): objectives — define words of affirmation/encouragement and practise using them; activity asks learners to select a positive phrase and describe a suitable situation. Source page: https://fliphtml5.com/gjgbb/klix/Year_3_Moral_Values_and_Civic_Education_Teacher_s_Guide/65/.

**Sub-strand 2.3 Teamwork — sample**
- Lesson 7 “Benefits of Teamwork” (guide printed page 107): objective — state benefits of teamwork; guide highlights interaction, communication, handling differing viewpoints, leadership, trust, confidence and presenting ideas. Source page: https://fliphtml5.com/gjgbb/klix/Year_3_Moral_Values_and_Civic_Education_Teacher_s_Guide/116/.

### Extraction limitations and safeguards
- These are lesson-title/objective/activity samples, not a complete transcription of all lessons or a validated indicator map. Several lesson page references above are guide printed-page numbers inferred from the viewer's page display and must be checked against the controlled Ministry PDF before release.
- The guide provides objectives/learning outcomes but no verified official indicator codes have been extracted in this pass. Do not invent codes.
- Adapt culturally specific examples to local school/community context; offer equivalent non-religious options for activities referring to church/temple/mosque. Use the guide's contextualisation guidance, but do not assume all learners celebrate the same festivals or hold the same beliefs.
- `CLASS_3_MCE_STRAND_1_1_LESSONS_1_TO_7: PARTIAL_OBJECTIVE_AND_ACTIVITY_EXTRACTION`
- `CLASS_3_MCE_STRAND_1_2_GOOD_MANNERS: INITIAL_EXTRACTION_ONLY`
- `CLASS_3_MCE_STRAND_2_1_LOVE: SAMPLE_LESSON_EXTRACTED`
- `CLASS_3_MCE_STRAND_2_3_TEAMWORK: SAMPLE_LESSON_EXTRACTED`
- `CLASS_3_MCE_FULL_LESSON_REGISTER: INCOMPLETE`
- `CLASS_3_MCE_OFFICIAL_INDICATOR_MAP: NOT_VERIFIED`
- `CLASS_3_MCE_115_DAY_PACK: BLOCKED_PENDING_FULL_EXTRACTION_AND_CONTROLLED_SOURCE_CHECK`


## Class 3 MCE — further lesson extraction: Discipline and Citizenship (5 December 2026)

Source: Ministry-origin Year 3 Moral Values and Civic Education Teacher's Guide (2022), third-party hosted copy. Use the guide's printed page numbers and verify against the controlled Ministry PDF before release: https://fliphtml5.com/gjgbb/klix/Year_3_Moral_Values_and_Civic_Education_Teacher_s_Guide/.

### Strand 1 — Character Building, Sub-strand 1.3 Discipline
- Lesson 2 “Discipline” (guide printed page 35; viewer page 44): objective — define discipline and identify behaviours associated with discipline. Introductory content describes discipline as helping learners learn how to behave, setting limits/consequences and encouraging good behaviour; it emphasizes a warm, loving teacher–student relationship. Activity: teacher explanation followed by a sing-along/video resource and discussion of self-discipline/order. Source page: https://fliphtml5.com/gjgbb/klix/Year_3_Moral_Values_and_Civic_Education_Teacher_s_Guide/44/.
- This is a partial extraction of one lesson, not the complete Discipline sub-strand. The video link in the guide must be checked for availability, suitability, copyright and accessibility; do not make video playback mandatory. Provide text/audio/visual alternatives.

### Strand 4 — Citizenship, Sub-strand 4.1 Patriotism (lesson sequence sample)
- Lesson 1 “Definition of Patriotism” (guide printed page 169): objective — define patriotism; source text frames it as love/commitment to country. Activity uses a Fiji historical figure story and questions. Avoid glorifying violence or asking children to endorse self-sacrifice; adapt age-appropriately.
- Lesson 2 “Promoting Love for the Community/Village” (printed page 170 onward): objective — express love for one's community/village/team/school; activity connects community participation and voluntary service.
- Lesson 3 “Love Towards Your Country” (printed page 171 onward): objectives — identify ways to show love of country through sport and explain teamwork when representing a country.
- Lesson 4 “Love for the Country” (printed page 173 onward): objective — recognise contribution to country by a person with disability; guide uses a Fiji athlete example. Ensure disability is represented respectfully and avoid framing disability as something to overcome for others' approval.
- Lesson 5 “School Pride” (printed page 174 onward): objective — explain the importance of school pride in building a successful school community; activities recognise school community contributions.
- The printed-page references for Lessons 2–5 are approximate section locations and must be confirmed from the controlled source before final source-map release.

### Strand 4 — Citizenship, Sub-strand 4.2 Civic Pride (lesson sequence sample)
- Lesson 1 “Upholding National Identity” (printed page 183): objective — define national identity.
- Lesson 2 “Civic Pride” (printed page 184): objective — define civic pride; examples include caring for one's community and participating in community clean-up projects.
- Lesson 3 “Civic Responsibilities” (printed page 188 onward): guide introduces responsibilities in public spaces and community life. Exact objective wording/page needs controlled-source verification.
- Lesson 4 “Knowing Civic Responsibilities of Young People” (printed page 190 onward): objective — explain civic responsibilities of a good citizen.
- Lesson 5 “Care for Public Amenities” (printed page 192 onward): objective — maintain care and respect for public amenities (objective text continues beyond the retrieved excerpt; verify full sentence/page).
- The sequence above is not a full lesson transcription; it is a preliminary index of visible headings and objective text.

### Extraction status update
- `CLASS_3_MCE_STRAND_1_3_DISCIPLINE: LESSON_2_PARTIAL_EXTRACTION`
- `CLASS_3_MCE_STRAND_4_1_PATRIOTISM: LESSONS_1_TO_5_PRELIMINARY_INDEX`
- `CLASS_3_MCE_STRAND_4_2_CIVIC_PRIDE: LESSONS_1_TO_5_PRELIMINARY_INDEX`
- `CLASS_3_MCE_FULL_TEN_SUBSTRAND_LESSON_REGISTER: INCOMPLETE`
- `CLASS_3_MCE_CONTROLLED_MINISTRY_PDF_PAGE_CHECK: PENDING`
- `CLASS_3_MCE_OFFICIAL_INDICATOR_MAP: NOT_VERIFIED`
- `CLASS_3_MCE_115_DAY_PACK: BLOCKED_PENDING_FULL_EXTRACTION_AND_TEACHER_REVIEW`


## Class 3 MCE — Relationship strand follow-up (5 December 2026)

Source: Year 3 Moral Values and Civic Education Teacher's Guide (2022), Ministry-origin copy hosted on FlipHTML5. Exact lesson excerpts found in the source search:

### Sub-strand 2.1 Love
- Lesson 4, “Words of Affirmation” (guide printed page 56): objectives are to define words of affirmation/encouragement and practise using them. Learners select a positive phrase and describe a suitable situation in which to use it. Source: https://fliphtml5.com/gjgbb/klix/Year_3_Moral_Values_and_Civic_Education_Teacher_s_Guide/65/.
- Another guide page in the Love sequence contains caring activities: planting/decorating a caring flower, making paper caring flowers, and caring handprints; teacher note suggests selecting one or two group activities and sharing learning. Source: https://fliphtml5.com/gjgbb/klix/Year_3_Moral_Values_and_Civic_Education_Teacher_s_Guide/84/. The lesson title/objective and printed page need confirmation before adding to the definitive register.

### Sub-strand 2.2 Respect
- A story “The Taxi Ride” is used to discuss treating others with respect, including kindness and empathy toward an elderly passenger. The retrieved page is printed guide page 92, but the lesson heading/objective was not visible in the excerpt. Source: https://fliphtml5.com/gjgbb/klix/Year_3_Moral_Values_and_Civic_Education_Teacher_s_Guide/101/.
- Do not turn this story into an expectation that children enter vehicles, travel alone, or handle strangers; use safe classroom discussion and age-appropriate scenarios.

### Sub-strand 2.3 Teamwork
- Lesson 7, “Benefits of Teamwork” (guide printed page 107): objective — state the benefits of teamwork. The guide identifies interaction, communication, handling differing viewpoints, leadership, trust, confidence and presenting ideas. The suggested group jump-rope activity requires balance and coordination; provide non-physical and accessible teamwork alternatives. Source: https://fliphtml5.com/gjgbb/klix/Year_3_Moral_Values_and_Civic_Education_Teacher_s_Guide/116/.

### Extraction status
- `CLASS_3_MCE_STRAND_2_1_LOVE: LESSON_4_OBJECTIVES_VERIFIED_AND_CARING_ACTIVITY_SAMPLE`
- `CLASS_3_MCE_STRAND_2_2_RESPECT: STORY_ACTIVITY_FOUND_LESSON_OBJECTIVE_NOT_YET_VERIFIED`
- `CLASS_3_MCE_STRAND_2_3_TEAMWORK: LESSON_7_OBJECTIVE_AND_BENEFITS_VERIFIED`
- `CLASS_3_MCE_RELATIONSHIP_STRAND_FULL_LESSON_REGISTER: INCOMPLETE`
- `CLASS_3_MCE_OFFICIAL_INDICATOR_MAP: NOT_VERIFIED`
- `CLASS_3_MCE_115_DAY_PACK: BLOCKED_PENDING_FULL_LESSON_EXTRACTION_AND_CONTROLLED_SOURCE_CHECK`


## Class 3 MCE — Respect sub-strand lesson register expanded (5 December 2026)

Source inspected: Ministry-origin *Year 3 Moral Values and Civic Education Teacher's Guide* (2022), hosted copy at https://fliphtml5.com/gjgbb/klix/Year_3_Moral_Values_and_Civic_Education_Teacher_s_Guide/. The guide identifies Ministry/CDAU copyright and says it is based on the Years 1–3 MCE syllabi (2022). This remains a third-party-hosted discovery copy; verify every page against the Ministry-controlled copy before release.

### Sub-strand 2.2 Respect — lesson sequence now identified

1. **Lesson 1 — What Is Respect?** (guide printed pages 78–79): objective — define respect. The guide describes respect through care for oneself and others, valuing differences, listening, kind words, following rules, helping others and respecting property. Activities ask learners to describe what respect looks, sounds and feels like and discuss respectful responses to everyday scenarios.
2. **Lesson 2 — Treat People with Respect** (printed pages 80–81): objective — show respect for other people and their property. Activity: build paper chains from examples of respectful conduct and rights, such as not pushing in a queue.
3. **Lesson 3 — Respect for Pets/Animals** (printed pages 82–83; verify exact page boundary in controlled copy): objective — show respect for pets/animals. Activities include a story discussion and identifying gentle, patient and safe treatment of animals.
4. **Lesson 4 — Respect for School Environment and Materials** (printed page 86 in the retrieved page display; confirm page boundary): objective — care for the school environment and shared learning materials. Examples include using books carefully, disposing of rubbish properly and keeping shared spaces safe.
5. **Lesson 5 — Animal Safety** (printed pages 88–89): objective — identify safety tips when with pets/animals. The guide discusses recognising potentially unsafe animal behaviour and includes an animal-art activity. PacEdu adaptation must prioritise not approaching unfamiliar/agitated animals and seeking a trusted adult; do not encourage children to handle animals.
6. **Lesson 6 — Treat Others the Way You Want to Be Treated** (printed page 91): objective — treat others as they would want to be treated. The guide emphasises listening, valuing opinions, sensitivity to feelings, avoiding insults/teasing, respecting differences and not pressuring others.
7. A **Respect self-evaluation** follows the lesson sequence (retrieved on printed page 92): checks understanding of respect, animal safety and care of the school environment. Confirm whether the guide labels this as a separate lesson or assessment section before assigning a lesson number.

Source page references and excerpts:
- Lesson 1 and Lesson 2: https://fliphtml5.com/gjgbb/klix/Year_3_Moral_Values_and_Civic_Education_Teacher_s_Guide/88/
- Lesson 3 and Lesson 4: https://fliphtml5.com/gjgbb/klix/Year_3_Moral_Values_and_Civic_Education_Teacher_s_Guide/91/ and https://fliphtml5.com/gjgbb/klix/Year_3_Moral_Values_and_Civic_Education_Teacher_s_Guide/95/
- Lesson 5 and Lesson 6: https://fliphtml5.com/gjgbb/klix/Year_3_Moral_Values_and_Civic_Education_Teacher_s_Guide/98/ and https://fliphtml5.com/gjgbb/klix/Year_3_Moral_Values_and_Civic_Education_Teacher_s_Guide/100/

### Extraction decision and safeguards
- This is a substantially expanded lesson register for Respect, but not a full transcription of every teaching note, concept, assessment prompt or resource.
- The guide's lesson objectives are recorded as `MINISTRY_GUIDE_LEARNING_OUTCOME`, not official coded achievement indicators. No official indicator codes have been verified.
- Use safe, inclusive scenarios. Do not instruct children to approach, touch or manage unfamiliar or angry animals. Do not require disclosure of personal experiences of bullying. Offer accessible non-writing/non-cutting response options.
- `CLASS_3_MCE_STRAND_2_2_RESPECT: LESSONS_1_TO_6_OBJECTIVES_AND_CORE_ACTIVITY_TYPES_IDENTIFIED`
- `CLASS_3_MCE_STRAND_2_2_RESPECT: SELF_EVALUATION_FOUND_LESSON_STATUS_UNCONFIRMED`
- `CLASS_3_MCE_RELATIONSHIP_STRAND_FULL_LESSON_REGISTER: INCOMPLETE`
- `CLASS_3_MCE_OFFICIAL_INDICATOR_MAP: NOT_VERIFIED`
- `CLASS_3_MCE_CONTROLLED_MINISTRY_SOURCE_AND_ERRATA_CHECK: PENDING`
- `CLASS_3_MCE_115_DAY_PACK: BLOCKED_PENDING_FULL_TEN_SUBSTRAND_EXTRACTION_CURRENT_SOURCE_CONFIRMATION_AND_TEACHER_REVIEW`

Next: finish the Love and Teamwork lesson sequences, then extract all lessons under Health, Wellbeing and Safety (3.1 and 3.2). Do not infer a 115-day teaching sequence by equating each guide lesson with one PacEdu day.


## Class 3 MCE — Love and Teamwork lesson registers expanded (5 December 2026)

Source: Ministry-origin *Year 3 Moral Values and Civic Education Teacher's Guide* (2022), hosted copy: https://fliphtml5.com/gjgbb/klix/Year_3_Moral_Values_and_Civic_Education_Teacher_s_Guide/. The guide identifies Ministry/CDAU copyright and says it is based on the Years 1–3 MCE syllabi (2022). This is still a third-party-hosted discovery copy; obtain and compare the controlled Ministry copy and any amendments before release. Printed page references below follow the guide pagination; confirm exact boundaries against the controlled copy.

### Sub-strand 2.1 Love — lesson sequence identified

1. **Lesson 1 — Unconditional Love** (printed pp.48–50): define unconditional love and identify stages/forms of love from birth to Year 3. Activities include drawing an object, person, place or animal the learner loves and explaining the choice. Avoid requiring disclosure of family circumstances; allow a trusted person, community, or fictional example.
2. **Lesson 2 — Five Languages of Love and Acts of Service** (printed pp.51–54): identify the five love languages and describe acts of service. Guide examples include helping family/community and caring for people in need. Keep examples age-appropriate and avoid equating gifts or physical affection with a duty to show love.
3. **Lesson 3 — Physical Touch** (printed pp.55–56): define physical touch and identify safe touch. PacEdu safeguarding adaptation must teach body autonomy, consent, personal boundaries and the right to say no; no learner-to-learner touch or touch-based guessing activity is required.
4. **Lesson 4 — Words of Affirmation** (printed pp.56–58): define words of affirmation/encouragement and practise using positive phrases in suitable situations.
5. **Lesson 5 — Quality Time** (printed pp.59–60): define quality time and identify ways of spending attentive time together. Guide activity includes discussing time at home/school and a classroom clean-up; make clean-up optional, supervised and accessible.
6. **Lesson 6 — Receiving Gifts** (printed pp.60–61): list occasions when gifts may be received and describe reactions to receiving a gift. Do not require learners to bring gifts or disclose family resources; use hypothetical examples.
7. **Lesson 7 — Choosing Love** (printed pp.62–65): identify the guide's formula for choosing love, define courage and describe courage. Concepts include courage, gratitude, forgiveness and compassion in action.
8. **Lesson 8 — Forgiveness** (printed pp.66–68): define forgiveness and practise safe, appropriate ways of responding. Do not pressure learners to forgive abuse, bullying or harm, or to reconcile with an unsafe person.
9. **Lesson 9 — Gratitude** (printed pp.69–70): define gratitude and practise expressing appreciation.
10. **Compassion in Action** (appears after Lesson 9 and before Lesson 11; likely Lesson 10, but the heading/number must be confirmed from the controlled guide): define compassion in action and describe what it means; activities ask learners to identify practical caring responses.
11. **Lesson 11 — Caring for Each Other** (printed pp.73–75): explain different ways family and friends should care for one another. Activities include a caring relay/poster and sharing examples of cooperation.

The guide includes a self-evaluation after the Love sequence. Confirm its printed page and exact placement before recording it as a separate assessment.

### Sub-strand 2.3 Teamwork — lesson sequence identified

1. **Lesson 1 — Importance of Teamwork** (printed pp.94–97): define teamwork and state its importance. Story-based activity (“Tom's Ark”) explores group problem-solving and shared responsibility.
2. **Lesson 2 — Importance of Teamwork** (printed pp.98–99): revisit teamwork and explain how working together can achieve goals that individuals may find difficult alone; discuss characters and lessons from “Tom's Ark.”
3. **Lesson 3 — Good Communication Skills** (printed pp.100–101): develop communication skills and work well with others as a team; introduces verbal and non-verbal communication.
4. **Lesson 4 — Good Communication Skills** (printed pp.102–103): consolidate communication and teamwork through reflection on a team game and discussion of communication, fair participation, rules and lessons learned. The guide references tug-of-war; PacEdu must provide non-physical and accessible alternatives and must not require physical strength or contact.
5. **Lesson 5 — Diversity** (printed pp.104–105): recognise and value diversity in a school environment, including differences in culture, race, gender and abilities.
6. **Lesson 6 — Diversity** (printed pp.106–107): consolidate valuing diversity through a guest-speaker activity. A guest speaker is optional; use safe, school-approved alternatives such as a prepared case study or teacher-led discussion.
7. **Lesson 7 — Benefits of Teamwork** (printed pp.107–108): state benefits of teamwork, including interaction, communication, handling different viewpoints, leadership, trust, confidence and presenting ideas. Guide suggests group jump-rope; provide seated, non-physical and communication-based alternatives.

A self-evaluation follows the Teamwork sequence (guide printed p.108); verify its exact page and scoring/response format against the controlled copy.

### Production and safeguarding decisions
- These entries expand the guide lesson register but do not yet constitute a complete transcription of all teaching notes, questions, concepts, skills, assessment expectations or resource links.
- Record objectives as `MINISTRY_GUIDE_LEARNING_OUTCOME`. No official coded achievement-indicator register has been verified; do not invent codes.
- Love lessons involving affection, touch, gifts, forgiveness and family relationships require opt-in, non-disclosing alternatives and safeguarding review. Respect body autonomy; never imply that children owe affection or forgiveness.
- Teamwork tasks must be accessible to learners with different mobility, sensory, communication and learning needs. Physical games are optional and replaceable by equivalent collaborative tasks.
- `CLASS_3_MCE_STRAND_2_1_LOVE: LESSONS_1_TO_9_AND_11_IDENTIFIED; COMPASSION_IN_ACTION_HEADING_NUMBER_PENDING`
- `CLASS_3_MCE_STRAND_2_3_TEAMWORK: LESSONS_1_TO_7_OBJECTIVES_AND_CORE_ACTIVITY_TYPES_IDENTIFIED`
- `CLASS_3_MCE_RELATIONSHIP_STRAND_LESSON_REGISTER: SUBSTANTIALLY_EXPANDED_NOT_CONTROLLED_SOURCE_VERIFIED`
- `CLASS_3_MCE_OFFICIAL_INDICATOR_MAP: NOT_VERIFIED`
- `CLASS_3_MCE_CONTROLLED_MINISTRY_SOURCE_AND_ERRATA_CHECK: PENDING`
- `CLASS_3_MCE_115_DAY_PACK: BLOCKED_PENDING_FULL_TEN_SUBSTRAND_EXTRACTION_CURRENT_SOURCE_CONFIRMATION_AND_TEACHER_REVIEW`

Next: extract all lessons under Strand 3 Health, Wellbeing and Safety — 3.1 Personal Hygiene and General Health, then 3.2 Safety Awareness. Do not convert guide lessons directly into PacEdu teaching days without a separate 115-day scope-and-sequence.


## Class 3 MCE — Strand 3 extraction started: Personal Hygiene and General Health (5 December 2026)

Source inspected: Ministry-origin *Year 3 Moral Values and Civic Education Teacher's Guide* (2022), third-party-hosted copy at https://fliphtml5.com/gjgbb/klix/Year_3_Moral_Values_and_Civic_Education_Teacher_s_Guide/. The guide identifies Ministry/CDAU copyright and is based on the Years 1–3 MCE syllabi (2022). This is not yet a controlled Ministry-hosted copy; printed-page references and current status require confirmation.

### Sub-strand 3.1 — Personal Hygiene and General Health: verified lesson sample

- **Lesson 2 — Importance of Proper Personal Hygiene** (guide printed p.114): objective — state the importance of personal hygiene and healthy habits. Activity: matching hygiene tools (e.g. soap, toothbrush, nail clippers) with body parts/actions; learners discuss why each practice matters. Teacher notes explain that handwashing with soap helps prevent infectious disease transmission. Source: https://fliphtml5.com/gjgbb/klix/Year_3_Moral_Values_and_Civic_Education_Teacher_s_Guide/123/.
- A preceding **Lesson 1** is indicated by the page sequence and a teacher-preparation note for a personal-hygiene video, but its exact title, objective and activity register were not fully visible in the retrieved excerpt. Do not infer the lesson title/objective. Source page: https://fliphtml5.com/gjgbb/klix/Year_3_Moral_Values_and_Civic_Education_Teacher_s_Guide/122/.
- The guide includes an activity asking learners to list hygiene examples and describe hygiene practices in everyday contexts (travel, shopping, after using the washroom, coughing and sneezing). Use current public-health guidance and avoid stigmatizing learners who lack access to water, soap, laundry or hygiene products.
- The guide includes a self-evaluation on personal hygiene, healthy habits, sickness prevention, hydration and rest. Confirm exact page, question wording and sequence against the controlled copy before adding it to the lesson register.

### Sub-strand 3.1 — current extraction status

- CLASS_3_MCE_STRAND_3_1_PERSONAL_HYGIENE: LESSON_2_OBJECTIVE_AND_ACTIVITY_IDENTIFIED
- CLASS_3_MCE_STRAND_3_1_FULL_LESSON_SEQUENCE: NOT_EXTRACTED
- CLASS_3_MCE_STRAND_3_1_CONTROLLED_SOURCE_PAGE_CHECK: PENDING
- CLASS_3_MCE_OFFICIAL_INDICATOR_MAP: NOT_VERIFIED

### PacEdu health and inclusion safeguards

- Teach hygiene as health-supporting practice, not as a measure of a child's worth or cleanliness.
- Never shame learners for poverty, disability, illness, menstruation, body differences or limited household facilities.
- Offer accessible alternatives for learners with sensory, motor or communication needs; do not require sharing private health information.
- Videos and external images are optional resources only; verify availability, copyright, suitability and accessible alternatives before use.
- Hydration, rest and infection-prevention content must be checked against current authoritative health guidance before learner-facing release.

Next: continue extracting the complete 3.1 lesson sequence and then 3.2 Safety Awareness, keeping source-derived guide objectives separate from official coded achievement indicators.


## Class 3 MCE — Strand 3 source extraction update (5 December 2026)

### Sub-strand 3.1 — Personal Hygiene and General Health: Lessons 1–2 identified

- **Lesson 1 — Examples of Personal Hygiene** (guide printed pp.112–113): objective — list examples of proper personal hygiene practices and healthy habits. Activities: video-supported discussion; list examples of hygiene; draw a household item that supports personal hygiene. Video is optional and must not be a required dependency. Source: https://fliphtml5.com/gjgbb/klix/Year_3_Moral_Values_and_Civic_Education_Teacher_s_Guide/121/ and /122/.
- **Lesson 2 — Importance of Proper Personal Hygiene** (guide printed p.114): objective — state the importance of personal hygiene and healthy habits. Activity: match hygiene tools to body parts/actions and discuss why practices matter. Source: https://fliphtml5.com/gjgbb/klix/Year_3_Moral_Values_and_Civic_Education_Teacher_s_Guide/123/.
- The guide's everyday-context prompts include travel to school, shopping, returning from a shop or washroom, coughing and sneezing. Teacher notes discuss handwashing with soap and reducing infectious-disease spread. Apply current public-health guidance and avoid shame or assumptions about household resources.
- Status: CLASS_3_MCE_STRAND_3_1_LESSONS_1_TO_2_IDENTIFIED; complete sub-strand sequence and official indicator map remain unverified.

### Sub-strand 3.2 — Safety Awareness: lesson sequence extracted in part

The guide contents identify Sub-strand 3.2 beginning at printed p.122. Lesson titles/objectives retrieved include:

1. **Safe Practices — Personal Safety** (printed p.123): list simple personal safety practices. Includes trusted-adult reporting and role-play; teacher note says respond sensitively and follow child-protection policy.
2. **Safe Practices — Fall** (printed p.125): list simple safety practices at home and school; identify hazards and risk-reduction actions.
3. **Safe Practices — Avoid Accidents Involving Poison**: list simple safety practices at home and school; teach prevention and safe storage. Never reproduce tasting/handling harmful substances as an activity.
4. **Safety Rules** (printed p.129): list simple safety rules at home and school/classroom and explain why they matter.
5. **Safe Practices — Sharp Objects**: demonstrate safe precautions when using sharp objects. Adult-controlled tools only; no learner handling of dangerous blades.
6. **Fire Safety**: identify common causes of fire and demonstrate what to do in a fire. Align procedures with current local emergency advice and school plans.
7. **Safe Practices to Avoid Drowning**: identify drowning risks and avoid situations where drowning risk exists. Emphasise close adult supervision and never entering water to attempt a rescue.
8. **Road Safety**: follow basic road safety rules and demonstrate acceptable behaviour in public transport.
9. **Natural Disasters — Cyclones**: identify cyclones as natural disasters and recognise safety precautions.
10. **Natural Disasters — Floods**: identify floods as natural disasters and recognise safety precautions. Explicitly teach never crossing floodwater.
11. **Natural Disasters — Earthquake**: identify earthquakes as natural disasters and recognise safety precautions.
12–13. **Titles/objectives not yet recovered**; do not infer or fill these gaps.
14. **Evacuation Plan** (printed pp.159–160): describe an evacuation plan and draw a classroom evacuation plan. The guide's following lesson also includes an earthquake/fire evacuation drill; verify whether this is Lesson 14 continuation or a separate lesson before registering.
15. **Cyber Safety** (printed p.164): identify safe cyber practices and describe the importance of cyber safety rules.

Sources: guide pages https://fliphtml5.com/gjgbb/klix/Year_3_Moral_Values_and_Civic_Education_Teacher_s_Guide/132/, /134/, /138/, /139/, /149/, /150/, /151/, /153/, /159/, /160/, /168/, /173/. Page numbering above is the guide's printed page where visible; verify all page references against the controlled Ministry copy.

### Strand 3 status and release controls

- CLASS_3_MCE_STRAND_3_1_PERSONAL_HYGIENE: LESSONS_1_TO_2_IDENTIFIED; FULL_SEQUENCE_PENDING
- CLASS_3_MCE_STRAND_3_2_SAFETY_AWARENESS: LESSONS_1_TO_11_AND_14_TO_15_PARTIALLY_IDENTIFIED; LESSONS_12_TO_13_PENDING
- CLASS_3_MCE_STRAND_3_OFFICIAL_CODED_INDICATORS: NOT_VERIFIED
- CLASS_3_MCE_CONTROLLED_MINISTRY_SOURCE_AND_POST_2022_AMENDMENTS: PENDING
- Keep child-safety, emergency-response and cyber-safety content age-appropriate and aligned to current Fiji/local authority guidance. Do not ask learners to disclose personal unsafe experiences; provide safe, private reporting routes. Avoid frightening role-play, unsafe demonstrations or unmoderated online links.
- This is a source audit only, not worksheet approval. No pack is approved for release.


## Class 3 MCE — Safety Awareness lesson 12 confirmed (5 December 2026)

### Sub-strand 3.2 — Natural Disasters: Tsunami

- **Lesson 12 — Natural Disasters: Tsunami** (guide printed pp.155–157; viewer pages 164–166): objectives — identify tsunami as a natural disaster and recognise safety precautions. The guide's teaching sequence includes identifying tsunami warning signs, moving immediately to higher ground/inland, and community preparedness discussion. Sources: https://fliphtml5.com/gjgbb/klix/Year_3_Moral_Values_and_Civic_Education_Teacher_s_Guide/164/ ; /165/ ; /166/.
- PacEdu safety adaptation: teach immediate evacuation to designated higher ground using the current Fiji NDMO/local emergency plan; never send children to the coast to observe a tsunami, never delay evacuation for videos or classroom discussion, and do not treat warning signs as a substitute for official local procedures. Any external videos are optional and must be pre-screened; lesson must work without internet.
- **Lesson 13 remains unresolved.** The next inspected guide pages continue Lesson 12 material; no Lesson 13 title/objective is assigned from inference. Re-check the contents and page transition in a controlled Ministry copy before finalising the sequence.

### Revised Strand 3.2 extraction status

- CLASS_3_MCE_STRAND_3_2_SAFETY_AWARENESS: LESSONS_1_TO_12_AND_14_TO_15_PARTIALLY_IDENTIFIED; LESSON_13_PENDING; CONTROLLED_SOURCE_CHECK_PENDING
- Lesson 11 — Natural Disasters: Earthquake (printed pp.152–154) is confirmed in the inspected guide page sequence.
- Lesson 12 — Natural Disasters: Tsunami (printed pp.155–157) is confirmed.
- Official coded achievement indicators remain unverified. Guide objectives must remain labelled MINISTRY_GUIDE_LEARNING_OUTCOME, not presented as official coded indicators.


## Class 3 MCE — Safety Awareness Lesson 13 recovered; numbering corrected (5 December 2026)

- **Lesson 13 — Evacuation Plan** (guide printed pp.158–159; viewer page 167): objectives — describe an evacuation plan and draw a classroom evacuation plan. The guide defines the plan as a diagram of safe emergency exit routes to a place of safety; activities mark exits, movement routes and an assembly point. Source: https://fliphtml5.com/gjgbb/klix/Year_3_Moral_Values_and_Civic_Education_Teacher_s_Guide/167/.
- **Lesson 14 — Evacuation Drill** (guide printed p.160 onward; viewer page 169): objective — practise a classroom evacuation drill for earthquake and fire. The guide requires school leadership/teachers to know it is a drill and says occupational health and safety rules must be followed. Source: https://fliphtml5.com/gjgbb/klix/Year_3_Moral_Values_and_Civic_Education_Teacher_s_Guide/169/.
- This resolves the prior numbering ambiguity: Lesson 13 is the plan-drawing lesson; Lesson 14 is the drill. Do not list Lesson 14 as the plan lesson.
- PacEdu safeguard: only school-approved, accessible routes and assembly points; no surprise drills, simulated panic, blocked exits, or unsupervised evacuation. Follow the current school emergency plan and Fiji Ministry/NDMO requirements. The Fiji Ministry Education in Emergencies Policy states that relevant school emergency drills should be conducted at least once each term; confirm the currently operative policy/circular before using this as a school compliance statement. Source: https://www.education.gov.fj/wp-content/uploads/2022/11/EiE_Policy.pdf#page=12.

### Updated Strand 3.2 status

- CLASS_3_MCE_STRAND_3_2_SAFETY_AWARENESS: LESSONS_1_TO_15_TITLES_AND_MOST_OBJECTIVES_PARTIALLY_IDENTIFIED; LESSON_13_EVACUATION_PLAN_CONFIRMED; LESSON_14_EVACUATION_DRILL_CONFIRMED; LESSON_15_CYBER_SAFETY_CONFIRMED; FULL_PAGE_BY_PAGE_EXTRACTION_AND_CONTROLLED_SOURCE_CHECK_PENDING
- The guide's lesson 14 includes a note that its activities may span multiple lessons; do not assume each activity equals a separately numbered lesson.
- Lesson 12 title remains tsunami per the prior extraction; check printed/viewer page mapping in controlled copy before release.


## Class 3 MCE — Strand 3.1 extended; Strand 4 initial extraction (5 December 2026)

### Sub-strand 3.1 — Personal Hygiene and General Health

The 2022 Year 3 MCE Teacher's Guide pages now expose the following additional lesson headings/objectives:

- **Lesson 3 — Personal Hygiene and Long Life** (printed pp.115–116; viewer pp.124–125): explain ways healthy habits contribute to long life. Guide examples include balanced diet, exercise, adequate sleep/rest, toothbrushing, bathing, handwashing and drinking water. PacEdu must avoid unqualified medical claims that any single habit guarantees longevity; teach habits as supporting health.
- **Lesson 4 — Applying Personal Hygiene Daily** (printed pp.117–118; viewer pp.126–127): practise proper personal hygiene and healthy habits in daily life. Activity: hygiene charades and discussion of germ transmission. Provide a non-performance alternative for learners who do not wish to act.
- **Lesson 5 — Importance of Hydration** (printed p.119 onward; viewer p.128 onward): the lesson heading is visible; full objective, teaching content, sequence and any subsequent lessons/self-evaluation still need extraction. Do not invent the rest of the lesson.

Source: https://fliphtml5.com/gjgbb/klix/Year_3_Moral_Values_and_Civic_Education_Teacher_s_Guide/124/ ; /125/ ; /126/ ; /127/ ; /128/.

Status: CLASS_3_MCE_STRAND_3_1_LESSONS_1_TO_5_IDENTIFIED; LESSON_5_FULL_OBJECTIVE_AND_REMAINDER_OF_SUBSTRAND_PENDING; CONTROLLED_SOURCE_CHECK_PENDING. Lesson 1–2 details remain in the preceding audit entries.

### Strand 4 — Citizenship: first lesson register

**Sub-strand 4.1 — Patriotism**
- Lesson 1 — Definition of Patriotism (printed p.169): identify/define patriotism; full objective and activities still need page-level extraction.
- Lesson 2 — Promoting Love for Community/Village (printed p.170): identify ways to show love for community/village; full objective and activities pending.
- Lesson 3 — Love Towards Your Country (printed pp.171–172): identify ways to show love for country through sports; explain teamwork when representing a country.
- Lesson 4 — Love for Country / person with disability (printed p.173): page heading and disability-related representation need exact lesson-title/objective verification before registering; use respectful, non-tokenising representation and do not imply that patriotism depends on ability.
- Lesson 5 — School Pride (printed p.174): preliminary heading recorded earlier; full objective and activities pending.

**Sub-strand 4.2 — Civic Pride**
- Lesson 1 — Upholding National Identity (printed pp.183–184): define/relate national identity and cultural identity to Fiji; group discussion and presentation.
- Lesson 2 — Civic Pride (printed p.184): define civic pride and relate it to village/town/city pride; community project discussion/activity. Any home/community project must be optional, safe and not require family resources.
- Lesson 3 — Civic Responsibilities (printed pp.188–190): identify and discuss civic responsibilities; guide uses a song/verse activity. Verify full page sequence and objective against controlled copy.
- Lesson 4 — Knowing Civic Responsibilities of Young People (printed p.190 onward): explain civic responsibilities of a good citizen; group recall activity. Avoid presenting contested or age-inappropriate political content as required doctrine.
- Lesson 5 — Care for Public Amenities (printed p.192 onward): heading recorded from prior extraction; full objective/activity details pending.

Sources: https://fliphtml5.com/gjgbb/klix/Year_3_Moral_Values_and_Civic_Education_Teacher_s_Guide/184/ ; /193/ ; /199/ ; /201/.

### Strand 3–4 source and release status
- CLASS_3_MCE_STRAND_3_1: LESSONS_1_TO_5_IDENTIFIED; FULL_SUBSTRAND_EXTRACTION_PENDING.
- CLASS_3_MCE_STRAND_4_1_PATRIOTISM: LESSONS_1_TO_5_PRELIMINARILY_REGISTERED; OBJECTIVE_AND_ACTIVITY_EXTRACTION_PENDING.
- CLASS_3_MCE_STRAND_4_2_CIVIC_PRIDE: LESSONS_1_TO_5_PRELIMINARILY_REGISTERED; FULL_SEQUENCE_AND_OBJECTIVE_VERIFICATION_PENDING.
- Official coded achievement indicators remain unverified. The third-party-hosted 2022 guide is a Ministry-origin source, not a confirmed controlled Ministry-hosted current copy. No MCE worksheet pack is approved for release.


## Class 3 MCE — Strand 3.1 and Strand 4 extraction update (5 December 2026)

### Sub-strand 3.1 — Personal Hygiene and General Health

- **Lesson 5 — Importance of Hydration** (guide printed p.119 onward; viewer p.128): lesson heading confirmed. The accessible page extract did not expose a complete objective, teaching sequence, assessment or the remaining sub-strand pages. Record heading only; do not infer a hydration target, medical advice, lesson count or self-evaluation sequence. Retrieve the full page image/controlled Ministry PDF before expanding this entry.
- PacEdu safety note: any later hydration content must be checked against current Fiji health guidance, account for water access and local conditions, and avoid fixed one-size-fits-all drinking quantities.

### Sub-strand 4.1 — Patriotism: objective corrections confirmed

- **Lesson 4 — Love for the Country** (printed p.173): objective — recognise one's love for their country despite disability. The guide uses the example of Paralympic athlete Iliesa Delana. Adapt with respectful disability representation, accessible participation and no implication that disabled learners must demonstrate exceptional achievement to belong.
- Lesson 3 — Love Towards Your Country: objective confirmed — identify ways to show love for country through sports and explain the importance of teamwork in representing a country.
- Lesson 5 — School Pride: objective confirmed — explain the importance of school pride in building a successful school community. Activity includes recognising and thanking people who contribute to the school community; provide non-costly, accessible alternatives and do not require family purchases.

### Sub-strand 4.2 — Civic Pride: lesson objectives and activity notes

- **Lesson 3 — Civic Responsibilities**: lesson heading and verse/song activity confirmed; the page extract available here does not show the full objective statement. Register the topic/activity only pending full page verification.
- **Lesson 4 — Knowing Civic Responsibilities of Young People**: objective — explain the civic responsibilities of a good citizen. Guide distinguishes legal civic duties from civic responsibilities that are not necessarily required by law. Preserve that distinction; check legal examples against current Fiji law before teaching them as requirements.
- **Lesson 5 — Care for Public Amenities** (printed p.192 onward): objective begins “maintain care and respect…”; the remainder is truncated in the available page extract. Record as partial only until the full objective and activity are retrieved.

Sources: Ministry-origin *Year 3 Moral Values and Civic Education Teacher's Guide* (2022), third-party-hosted copy. General guide and contents: https://fliphtml5.com/gjgbb/klix/Year_3_Moral_Values_and_Civic_Education_Teacher_s_Guide/ ; hydration page: https://fliphtml5.com/gjgbb/klix/Year_3_Moral_Values_and_Civic_Education_Teacher_s_Guide/128/ ; Patriotism/Civic Pride pages: viewer pp.179, 193, 199, 201.

### Updated extraction/release status
- CLASS_3_MCE_STRAND_3_1: LESSONS_1_TO_5_TITLES_IDENTIFIED; LESSON_5_OBJECTIVE_AND_FULL_SEQUENCE_PENDING; COMPLETE_SUBSTRAND_AND_SELF_EVALUATION_PENDING.
- CLASS_3_MCE_STRAND_4_1: LESSON_1_TO_5_OBJECTIVES_IDENTIFIED_OR_CONFIRMED; FULL_TEACHING_SEQUENCE_AND_ASSESSMENT_EXTRACTION_PENDING.
- CLASS_3_MCE_STRAND_4_2: LESSON_1_TO_5_TITLES_IDENTIFIED; LESSON_4_OBJECTIVE_CONFIRMED; LESSON_3_AND_5_FULL_OBJECTIVES_PENDING; FULL_TEACHING_SEQUENCE_PENDING.
- CLASS_3_MCE_OFFICIAL_CODED_INDICATORS: NOT_VERIFIED.
- The 2022 guide is Ministry-origin but currently accessed through a third-party host. Confirm controlled Ministry copy, subsequent amendments and errata before source verification or release. No MCE pack approved.


## Class 3 MCE — Strand 3.1 hydration and Strand 4.2 Lesson 5 fully recovered (5 December 2026)

### Sub-strand 3.1 — Lesson 5: Importance of Hydration

- **Objective:** understand the importance of proper daily hydration (guide wording; retain as `MINISTRY_GUIDE_LEARNING_OUTCOME`, not an official coded indicator).
- **Guide content:** introduces why hydration supports bodily functions, including heart, brain and muscles; includes a Hydration Diary activity in which learners note fluids consumed through the day and recognise that fruits and vegetables also contribute water.
- **Self-evaluation:** asks whether personal hygiene is important, whether it relates to health habits, whether poor habits contribute to sickness, whether daily hygiene improves lifespan, and whether hydration and rest are important.
- **Page correction:** Lesson 5 begins at printed p.118 (viewer page 127); activity and self-evaluation continue through printed pp.119–120 (viewer pages 128–129). Correct the earlier approximate p.119 heading reference.
- PacEdu health review: avoid prescribing a universal daily volume from this guide. Hydration advice, symptoms and fluid needs must be checked against current Fiji health guidance; accommodate heat, activity, illness, disability and safe drinking-water access. The diary must not become surveillance or shame learners who cannot access water freely.

### Sub-strand 4.2 — Lesson 5: Care for Public Amenities

- **Objective:** maintain care and respect for public amenities.
- **Content:** defines public amenities/facilities and provides examples including roads, bridges, traffic lights, bus stops, parks, public toilets, public transport, health care, schools, sanitation and water.
- **Activity:** groups list ways to maintain/safeguard six pictured amenities (public road, toilet, hospital, tap water, public transport and national airline); teacher-led discussion and summary.
- **Self-evaluation:** after Lesson 5, the guide presents four checks on national identity, community identification, civic/community responsibilities and ways to perform those responsibilities. This appears to close the Civic Pride sub-strand; confirm against controlled copy.
- **Page correction:** lesson heading/objective and content begin printed p.193 (viewer page 202); activity/self-evaluation continues printed pp.194–195 (viewer pages 203–204). Prior “printed p.192 onward” was approximate and should be updated.
- PacEdu accessibility: provide local, low-cost classroom examples; do not require family-funded projects or travel to public facilities. Teach care and reporting hazards without asking children to repair unsafe infrastructure or handle waste/sharps.

Sources: Ministry-origin *Year 3 Moral Values and Civic Education Teacher's Guide* (2022), third-party-hosted copy: https://fliphtml5.com/gjgbb/klix/Year_3_Moral_Values_and_Civic_Education_Teacher_s_Guide/127/ ; /128/ ; /129/ ; /202/ ; /203/ ; /204/. The guide identifies itself as based on Years 1–3 MCE syllabi (2022) and copyright ©11 April 2022; this does not establish that it is the currently controlled Ministry edition.

### Updated Strand 3–4 status
- CLASS_3_MCE_STRAND_3_1_PERSONAL_HYGIENE: LESSONS_1_TO_5_OBJECTIVES_AND_CORE_ACTIVITIES_IDENTIFIED; SELF_EVALUATION_IDENTIFIED; FULL_CONTROLLED_SOURCE_CHECK_PENDING.
- CLASS_3_MCE_STRAND_4_2_CIVIC_PRIDE: LESSONS_1_TO_5_TITLES_AND_OBJECTIVES_IDENTIFIED; LESSON_5_ACTIVITY_AND_SUBSTRAND_SELF_EVALUATION_IDENTIFIED; FULL_CONTROLLED_SOURCE_CHECK_PENDING.
- CLASS_3_MCE_STRAND_4_1_PATRIOTISM: LESSONS_1_TO_5_OBJECTIVES_IDENTIFIED_OR_CONFIRMED; FULL_TEACHING_SEQUENCE_AND_ASSESSMENT_EXTRACTION_PENDING.
- CLASS_3_MCE_OFFICIAL_CODED_INDICATORS: NOT_VERIFIED. No MCE pack approved for release.


## Class 3 MCE — Strand 4.1 Patriotism lesson sequence and source cautions (5 December 2026)

### Lesson-by-lesson extraction (2022 Teacher's Guide)

1. **Lesson 1 — Definition of Patriotism** (printed p.169; viewer page 178–179): learners define patriotism. Teacher-led explanation/story of Corporal Sukanaivalu; questions about his origin, actions at Bougainville, and service; discussion of local peacekeeping service. Guide activity asks learners to identify a family/community peacekeeper and bring a photograph. PacEdu alternative: use a public, teacher-provided example or an oral/drawn response; never require a family member, photograph or disclosure.
2. **Lesson 2 — Promoting Love for the Community/Village** (printed p.170 onward): learners express love for their community/village/team/school. Brainstorming asks what is special about the community and voluntary work; guide defines community as where people live, work, play and solve problems together. Activities include mapping/identifying community features and explaining peaceful living and care. Keep voluntary work optional, age-appropriate and safe; no unpaid hazardous labour or family-resource expectation.
3. **Lesson 3 — Love Towards Your Country** (printed pp.172–173; viewer around pp.181–182): learners identify ways of showing love through sports and explain teamwork when representing a country. Brainstorming about sports, national anthem, pride and athletes; discussion of Fiji's rugby sevens Olympic achievement; teamwork and representing Fiji. Offer multiple sports/cultural/community examples; participation or sports fandom must not be compulsory.
4. **Lesson 4 — Love for the Country** (printed pp.175–176; viewer p.185): learners recognise love for country despite disability. Uses Iliesa Delana story and reflection. Adapt respectfully: disability is not a deficit or inspirational prop; highlight rights, access, teamwork and varied contributions, not only elite sport. Do not ask learners to disclose disability or identify a disabled relative.
5. **Lesson 5 — School Pride** (printed p.177 onward; viewer p.186–187): learners explain the importance of school pride in building a successful school community. Activity recognises people who contribute to the school community and ways to show appreciation. Include learners, teachers, support staff and community contributions; no gifts, purchases or public performance required.

### Self-evaluation / close
The guide places a self-evaluation after the Patriotism lesson sequence. The exact full question set and page boundary still need a clean page-level capture from the controlled source; do not reconstruct it from partial viewer snippets. Keep this sub-strand's self-evaluation status pending until verified.

### Source status and corrections
- The publicly indexed guide text identifies itself as the Ministry of Education, Heritage & Arts / Curriculum Development Advisory Unit Year 3 Teacher's Guide, copyright 11 April 2022, based on Years 1–3 MCE syllabi (2022), issued free to schools. This supports Ministry provenance, not current controlled-copy status.
- The Ministry's 2021–2022 Annual Report records a Years 1–3 MCE workshop, including teacher training and ERRATA sheets; therefore, the audit must explicitly seek the errata and school-issued controlled copy before locking lesson wording. Source: https://www.parliament.gov.fj/wp-content/uploads/2025/04/Ministry-of-EducationHeritage-and-Arts-Annual-Report-2021%E2%80%932022.pdf
- The 2022–2023 Ministry Annual Report confirms Years 4–6 implementation in 2023; it does not establish a replacement for the Years 1–3 guide. Source: https://www.parliament.gov.fj/wp-content/uploads/2025/04/Ministry-of-Education-Annual-Report-2022%E2%80%932023.pdf
- No current official Year 3 MCE coded achievement-indicator table or controlled Years 1–3 errata was retrieved in this pass. Do not create official codes or mark SOURCE_VERIFIED.

### Updated Strand 4.1 status
- CLASS_3_MCE_STRAND_4_1_PATRIOTISM: LESSONS_1_TO_5_OBJECTIVES_AND_CORE_ACTIVITY_TYPES_IDENTIFIED; SELF_EVALUATION_FULL_TEXT_PENDING; CONTROLLED_GUIDE_AND_ERRATA_PENDING.
- CLASS_3_MCE_OFFICIAL_CODED_INDICATORS: NOT_VERIFIED.
- MCE pack remains blocked from `APPROVED_FOR_RELEASE` until controlled source/errata, all page-level extraction, indicator mapping and teacher review are complete.


## MCE controlled-source / errata retrieval checkpoint (5 December 2026)

### New official evidence
- Fiji Ministry of Education, Heritage & Arts 2021–2022 Annual Report, Part II, page 57 (Parliament-hosted official report): the Years 1–3 MCE workshop objectives included familiarising teachers with the new curriculum, contextualising Teacher's Guide activities, developing innovative/integrated activities, and amending/recommending changes to ERRATA sheets provided. It records 1,630 teachers and Heads of Schools participating.
- Interpretation: this confirms that ERRATA sheets existed and were distributed to workshop participants. It does **not** publish the errata text, prove that all proposed amendments were adopted, or identify a final controlled corrected Year 3 guide. Therefore do not silently apply imagined corrections or label the 2022 third-party-hosted guide as corrected/current.
- Ministry 2022–2023 Annual Report, page 101 (Parliament-hosted official report): confirms Years 4–6 MCE implementation in 2023 and says those guides were available to teachers through Ministry Moodle/Textbook Drive. It does not confirm a Years 1–3 replacement or provide the Years 1–3 errata.
- Public Year 3 guide copy continues to identify itself as the 2022 Ministry/CDAU guide, based on Years 1–3 MCE syllabi (2022), issued free to schools, copyright 11 April 2022. This is provenance evidence only; current control status remains unconfirmed.

### Retrieval outcome
- Searched Ministry-facing/publicly indexed sources for Years 1–3 MCE errata and controlled Year 3 syllabus/guide. Retrieved the official annual-report evidence above, but **did not retrieve the errata sheets themselves or a current controlled Ministry file**.
- Required next source request: obtain the school's Ministry-issued Years 1–3 MCE syllabus, Year 3 Teacher's Guide and the ERRATA sheets distributed at the Years 1–3 workshop; record file/version/date and every applicable correction against printed page/lesson. Until then use `SOURCE_STATUS=MINISTRY_ORIGIN_COPY_ONLY` and `ERRATA_STATUS=NOT_RETRIEVED`.
- No official coded Year 3 MCE achievement-indicator register retrieved. Keep guide objectives as `MINISTRY_GUIDE_LEARNING_OUTCOME`; any proposed measurable indicators must be `PACEDU_SUGGESTED_INDICATOR — NOT OFFICIAL` and `PENDING_TEACHER_REVIEW`.

### Pack gate
`CLASS_3_MCE_RELEASE_GATE=BLOCKED` — controlled syllabus/guide and errata missing; official indicator map missing; page-by-page extraction and teacher review incomplete. No pack generated, no subject-box insertion, no merge, no deployment.


## MCE Ministry resource-channel and policy review checkpoint (5 December 2026)

### Additional official evidence found
- The Ministry's 2022–2023 Annual Report states that the Years 4–6 MCE curriculum was implemented in 2023; teachers were directed through Circular 02/2022 and Circular 08/2023 to use electronic guides accessible through Ministry Moodle and the Textbook Drive. It explicitly says the Years 4–6 guides are electronic copies. This gives a credible Ministry-controlled resource channel to request access to the Years 1–3 syllabus/guide and the Years 1–3 errata; it does not itself establish that the Year 3 2022 guide was amended or replaced. Source: https://www.parliament.gov.fj/wp-content/uploads/2025/04/Ministry-of-Education-Annual-Report-2022%E2%80%932023.pdf (Part II, p.101).
- Fiji National Education Policy Framework 2024–2033, page 14, calls for review of the current values programme (moral and civic education) and strengthening values teaching across programmes and levels. Treat this as a policy direction to review, not proof that MCE has been withdrawn, replaced, or that a new Year 3 syllabus is already in force. Source: https://www.education.gov.fj/wp-content/uploads/2024/02/2023-Denarau-Declration.pdf (policy framework, p.14).
- Parliament Hansard, 10 July 2024, records a question about continuity of Moral and Civic Education beyond Class 3 and a response that a development/rollout programme was a one-off completed programme. This is a parliamentary exchange, not a Ministry circular withdrawing the curriculum. Do not infer discontinuation from the budget exchange alone. Source: https://www.parliament.gov.fj/wp-content/uploads/2024/07/Daily-Hansard-Wednesday-10th-July-2024.pdf.
- Public Year 3 guide copy states it is based on the Years 1–3 MCE syllabi (2022), and the 2021–2022 Annual Report confirms errata sheets were distributed. Neither the errata text nor a current controlled Years 1–3 file was retrieved.

### Next source-verification action
Request the following through the school's Ministry Moodle/Textbook Drive access or the relevant Ministry curriculum officer: (1) Years 1–3 MCE syllabus (2022) with any subsequent revision/version date; (2) Year 3 Teacher's Guide controlled file; (3) the complete Years 1–3 MCE ERRATA sheets and any circular/notice confirming adoption; (4) current Year 3 learning outcomes/achievement indicators. Compare each received file against the public 2022 copy and record corrections by strand, lesson and printed page before changing the audit.

### Updated source/release status
- `MCE_POLICY_STATUS=REVIEW_DIRECTION_RECORDED; NO_CONFIRMED_WITHDRAWAL_OR_REPLACEMENT`.
- `MCE_RESOURCE_CHANNEL=MINISTRY_MOODLE_AND_TEXTBOOK_DRIVE_IDENTIFIED_FOR_TEACHER_ACCESS`.
- `YEARS_1_TO_3_ERRATA=CONFIRMED_EXISTENCE; CONTENT_NOT_RETRIEVED`.
- `YEAR_3_CONTROLLED_GUIDE=NOT_RETRIEVED`; `OFFICIAL_CODED_INDICATORS=NOT_VERIFIED`.
- `CLASS_3_MCE_RELEASE_GATE=BLOCKED`. No worksheet pack generation/release or subject-box insertion in this checkpoint.


## MCE curriculum scope clarification — primary Years 1–8 (5 December 2026)

### New Ministry record changes the scope assumption
- The Ministry of Education 2021–2022 Annual Report, Part II, page 56, states that Moral and Civic Education begins in Year 1 and continues to Year 8 at the primary level. It describes the 2022 Years 1–3 programme as a new curriculum and notes the Years 4–8 development/rollout pathway. Official report: https://www.parliament.gov.fj/wp-content/uploads/2025/04/Ministry-of-EducationHeritage-and-Arts-Annual-Report-2021%E2%80%932022.pdf.
- The 2022 Hansard record also states the Ministry intended MCE from ECE to Year 11, with life skills in Years 12–13, and says Years 1–3 were being trialled while Years 4–6 were under development. This is a contemporaneous statement of planned scope, not proof every planned level was implemented. Source: https://www.parliament.gov.fj/wp-content/uploads/2022/05/Daily-Hansard-Monday-9th-May-2022.pdf.
- The 2022–2023 Ministry Annual Report confirms Years 4–6 MCE implementation in 2023 and teacher access to electronic guides through Ministry Moodle/Textbook Drive (Part II, p.101). This is implementation evidence for Years 4–6, but not a controlled copy of the Years 1–3 errata.
- A public copy of the Year 1 2022 MCE Teacher's Guide is now also discoverable, identifying itself as based on Years 1–3 MCE syllabi (2022). This confirms a parallel Year 1 guide exists; it is third-party-hosted and not a substitute for controlled Ministry access. Source: https://fliphtml5.com/gjgbb/pcux/Year_1_Moral_Values_And_Civic_Education_Teacher_s_Guide/.

### PacEdu implications
- Do not assume MCE ends at Class 3. Treat MCE as a curriculum strand/subject to be verified across Years 1–8. For Classes 4–6, Ministry report evidence supports implementation in 2023; obtain the official controlled syllabus and guide from Ministry Moodle/Textbook Drive. For Classes 7–8, implementation/source status remains unverified despite the 2021–2022 report's stated primary-level scope.
- Do not extend the Year 3 guide's lesson sequence or outcomes to other classes. Build separate year-level source maps only from the corresponding official syllabus/guide and adopted amendments.
- Keep ECE and Forms 3–7 MCE status unverified; the 2022 Hansard described a wider intended pathway, but no current approved ECE or secondary MCE syllabus was retrieved here.

### Updated curriculum coverage register
- MCE_Y1_TO_Y3: 2022 guide series identified; Year 3 partial lesson extraction complete; Years 1–3 errata content and controlled copies not retrieved.
- MCE_Y4_TO_Y6: 2023 implementation confirmed by Ministry annual report; corresponding controlled guides/syllabi still need retrieval and mapping.
- MCE_Y7_TO_Y8: included in Ministry's stated primary-level scope in 2021–2022 report; current implementation and controlled source not yet verified.
- MCE_ECE_AND_FORMS_3_TO_7: not verified; do not generate or label official curriculum content.
- MCE_CLASS3_RELEASE_GATE remains BLOCKED pending controlled Year 3 guide/errata, complete page-level extraction, outcome/indicator mapping and teacher review.


## MCE Years 4–8 guide discovery checkpoint — 5 December 2026

### New guide evidence located

- **Year 5 MCE Teacher's Guide (2022)** — a publicly indexed copy identifies the Ministry of Education, Heritage & Arts as copyright owner; says it is based on the Years 4–6 Moral Values and Civic Education syllabi (2022), issued free to schools, and that the curriculum was expanded to Years 4–6. It acknowledges the Curriculum Development Advisory Unit and subject specialists. This is Ministry-origin provenance evidence, but the copy is hosted by FlipHTML5, not retrieved from the Ministry-controlled Moodle/Textbook Drive. Public copy: https://fliphtml5.com/gjgbb/wjxd/Year_5_MCE_Teacher_s_Guide/
- **Year 8 MCE Teacher's Guide (2023)** — a publicly indexed copy identifies the Ministry of Education and says it was compiled by Ministry Senior Curriculum Specialists following consultations. Its foreword describes the four strands (Character Building; Relationship; Health, Wellbeing and Safety; Citizenship), and its introduction says the progressive programme is intended across twelve years from ECE to Year 11. It allocates one 30-minute period per lesson and describes a weekly 30-minute National Anthem period as mandatory. These are guide statements, not independent confirmation that every level in the intended pathway was implemented or that the allocation remains current. The copy is hosted by FlipHTML5, not retrieved from the controlled Ministry platform. Public copy: https://fliphtml5.com/gjgbb/zrwl/Year_8_MCE_Teacher_s_Guide/
- **Ministry 2022–2023 Annual Report** independently confirms Years 4–6 MCE implementation in 2023 and says the guides were distributed electronically through Ministry Moodle and Textbook Drive. This remains the authoritative implementation evidence for Years 4–6; request the controlled copies from that channel. Source: https://www.parliament.gov.fj/wp-content/uploads/2025/04/Ministry-of-Education-Annual-Report-2022%E2%80%932023.pdf#page=103.
- **Ministry Policy on Free Educational Resources**, page 13, lists Year 8 MCE-adjacent subject resources (including Healthy Living, Basic Science, Social Science, languages and arts) but does not itself list an MCE syllabus or prove the Year 8 guide is the current approved MCE edition. Do not treat the resource inventory as MCE outcome evidence. Source: https://www.education.gov.fj/wp-content/uploads/2022/11/Policy_on_Free_Educational_Resources_FINAL.pdf#page=13.

### Interpretation and next retrieval action

- Years 4–6: implementation in 2023 is Ministry-report confirmed; a Year 5 Ministry-origin guide is identified. Obtain controlled Years 4, 5 and 6 guides, the Years 4–6 syllabus and current amendments from Ministry Moodle/Textbook Drive; map each year independently.
- Years 7–8: a Year 8 Ministry-origin guide (2023) is identified, and the Ministry 2021–2022 Annual Report states MCE continues through Year 8 at primary level. The current Year 7 guide, controlled Year 7–8 syllabus, implementation circulars and current outcome/indicator tables remain to be verified. Do not infer Year 7 lesson content from Year 8 or Years 4–6.
- The Year 8 guide's stated ECE–Year 11 progression is programme-intent evidence only. ECE and Forms 3–7 current implementation and controlled curriculum documents remain unverified.
- A Ministry-hosted Y6/Y8 teacher guide located in search is labelled for a constitutional/citizenship strand; it is not clearly an MCE guide. Do not merge its content into MCE without verifying its subject and curriculum status.

### Status update

- `MCE_Y4_TO_Y6`: 2023 implementation Ministry-report confirmed; Year 5 Ministry-origin guide discovered; controlled guides/syllabus and detailed indicator mapping pending.
- `MCE_Y7_TO_Y8`: Year 8 Ministry-origin 2023 guide discovered; Year 7 guide and controlled source set pending; implementation evidence still incomplete.
- `MCE_ECE_AND_FORMS_3_TO_7`: intended pathway mentioned in Year 8 guide, but current implementation/source status not verified.
- `MCE_CLASS3_RELEASE_GATE` remains BLOCKED for the previously recorded reasons. No worksheet pack generated, no subject-box insertion, no runtime/Firebase/APK change, no merge and no deployment.


## Class 3 Mathematics Ministry-source recheck — 5 December 2026

A fresh targeted search for a Ministry-hosted Year 3 Mathematics syllabus, teacher guide or achievement-indicator table did not retrieve a qualifying document. Search results continued to surface the third-party FutureSchool Fiji Year 3 Mathematics topic index. It contains a broad topic sequence and lesson objectives, but it is not a Ministry-controlled source, does not establish the current approved syllabus edition, and includes repeated/irregular lesson numbering and some topic/objective inconsistencies. It may be retained only as a non-official discovery checklist; do not convert its topics or wording into official outcomes or indicators.

Reference (non-official only): https://education.futureschool.com/fiji-curriculum/

The Ministry's historical Curriculum Advisory Services remit confirms that the Ministry unit is responsible for developing/reviewing primary syllabi, scope-and-sequence, teaching resources and assessments; this supports the existing formal source-request route but supplies no Year 3 Mathematics outcomes itself. Source: https://www.parliament.gov.fj/wp-content/uploads/2019/05/Ministry-of-Education-Heritage-and-Arts-2016-2017-Annual-Report.pdf#page=46.

Decision unchanged: `CLASS_3_MATHEMATICS_SOURCE_GATE=SOURCE_VERIFICATION_PENDING`. Obtain the current controlled Year 3 Mathematics syllabus/prescription, scope-and-sequence, teacher guide and indicator wording from the Ministry/Curriculum Advisory Services before claiming official alignment. Any interim lesson drafting must use `PACEDU_SUGGESTED_INDICATOR — NOT OFFICIAL` and `PENDING_TEACHER_REVIEW`. No complete pack, download, subject-box insertion or release is authorized by this search.


## Class 3 Elementary Science source-verification checkpoint — 5 December 2026

### Ministry-controlled evidence located

- The Ministry-hosted *Policy on Free Educational Resources* lists **Elementary Science Y3** in the Year Three resource table (PDF page 9). This confirms that a Year 3 Elementary Science resource is recognised in the Ministry's resource inventory; it is not the detailed syllabus, scope-and-sequence or achievement-indicator register. Source: https://www.education.gov.fj/wp-content/uploads/2022/11/Policy_on_Free_Educational_Resources_FINAL.pdf#page=9.
- A Fiji Parliament ministerial statement dated 21 March 2017 reproduces two Year 3 science syllabus priorities: (1) inculcate respect for plants and animals in the local environment; and (2) highlight the importance of, and ways of, conserving energy. This is an official historical statement about the then-current syllabus, not proof that the same wording remains the current 2026 syllabus or a complete outcome map. Source: https://www.parliament.gov.fj/wp-content/uploads/2023/05/TUESDAY-21ST-MARCH-2017FINAL-2.pdf#page=47.

### Non-official curriculum leads — not approval evidence

- 2021 Sangam Education Board Year 3 home-study packages show school-level materials labelled with Elementary Science strands/sub-strands including **Matter / Materials**, **Earth and Beyond / The Solar System**, and **Energy / Energy Source and its Transfer**. These are school-board teaching resources, not Ministry-controlled syllabus documents. Their lesson notes contain statements that require scientific correction before reuse (for example, the claim that Pluto vanished); do not copy them into PacEdu. Sources: https://sangamedu.ac.fj/wp-content/uploads/2021/09/Home-Study-Package-Year-3-3.pdf#page=9; https://sangamedu.ac.fj/wp-content/uploads/2021/09/Home-Study-Package-Year-3-9.pdf#page=10; https://sangamedu.ac.fj/wp-content/uploads/2021/07/Home-Study-Package-Year-3-19.pdf#page=9.
- A Ministry-origin Year 5/6 Elementary Science syllabus copy is publicly hosted by Course Hero and identifies itself as a 2015 trial version. It is not Year 3, not hosted on the Ministry site, and cannot establish Class 3 outcomes. Do not extrapolate its strands or content to Year 3. Reference: https://www.coursehero.com/file/82505551/ELEMENTARY-SCpdf/.

### Mapping and safety decision

- The two 2017 Year 3 priorities may be retained as **HISTORICAL_MINISTRY_SYLLABUS_REFERENCE_ONLY**. Do not label them current indicators or invent indicator codes.
- Treat the school-board topic examples only as **NON_OFFICIAL_TOPIC_DISCOVERY**. Any interim PacEdu objective must be labelled **PACEDU_SUGGESTED_INDICATOR — NOT OFFICIAL** and **PENDING_TEACHER_REVIEW**.
- Before authoring the 115-day pack, obtain the current controlled Year 3 Elementary Science syllabus/prescription, scope-and-sequence, teacher guide/textbook and any amendments from Ministry Moodle/Textbook Drive or Curriculum Advisory Services. Record exact edition, page/section and outcome wording.
- Science activities must not require tasting unknown substances, handling hazardous materials, unsupervised fieldwork, or unsafe experiments. Use teacher-supervised, low-cost, accessible observations and safe substitutes; verify all scientific facts against current authoritative sources.

### Updated gate

`CLASS_3_ELEMENTARY_SCIENCE_SOURCE_GATE=SOURCE_VERIFICATION_PENDING` — Ministry resource inventory and historical high-level priorities found; current controlled syllabus, full outcome/indicator map and amendment status not retrieved. **No 115-day pack is approved for release.** No worksheet files, subject-box links, runtime, Firebase, workflows, APK or production deployment changed in this checkpoint.


## Class 3 Healthy Living source-verification checkpoint — 5 December 2026

### Ministry evidence and current-status limits

- The Ministry-hosted *Policy on Free Educational Resources* includes a Year 3 Healthy Living resource in its Year 3 subject/resource inventory (PDF page 9; inventory evidence already recorded in this audit). This confirms a recognised Year 3 resource, not the detailed current syllabus or achievement-indicator wording. Source: https://www.education.gov.fj/wp-content/uploads/2022/11/Policy_on_Free_Educational_Resources_FINAL.pdf#page=9.
- The Ministry's *National School Health Policy* section 7.0.9.1 assigns the Senior Education Officer Health and Senior Education Officer Family Life to collaborate with the Ministry of Health and Medical Services while reviewing the existing school Healthy Living and Family Life syllabi. Section 7.6.1.1 also calls for consultation with the Ministry of Education to develop the health curriculum with the Ministry of Health. These clauses establish a review/collaboration pathway; they do not identify the current Year 3 syllabus edition, confirm completion of a review, or supply Year 3 outcomes. Source: https://www.education.gov.fj/wp-content/uploads/2022/06/National_School_Health_Policy.pdf (sections 7.0.9.1 and 7.6.1.1).
- The 2015 Fiji Healthy Living syllabus publicly indexed on a third-party education platform says it guides teaching from Year 3 to Year 8. It is a useful historical source lead only: its hosting is not Ministry-controlled, its edition is 2015, and the policy records a syllabus-review collaboration. Do not assume it remains current or that its Year 3 outcomes are unchanged. Reference: https://www.studocu.com/row/document/the-university-of-the-south-pacific/pacific-worlds/yr-7-8-healthy-living-syllabi-ministry-of-education-2015/160384437.
- A 2017 newspaper letter states revised Healthy Living textbooks were distributed from January 2016 after earlier content concerns. This is secondary reporting, not a controlled Year 3 syllabus or evidence of the latest amendments. Reference: https://www.fijitimes.com.fj/healthy-living-textbooks/.
- The Education Act 2026 section 23 requires registered schools to meet curriculum, assessment and educational standards developed, designed and approved by the Authority; its thematic coverage includes health and nutrition and physical education/sports. This supports keeping Healthy Living and PE as distinct curriculum work areas and obtaining the approved current curriculum, but it does not itself supply Class 3 Healthy Living lesson outcomes. Source: https://www.parliament.gov.fj/wp-content/uploads/2026/06/Act-5-Education-Act-2026.pdf#page=20.

### PacEdu mapping and safeguarding decision

- Keep the 2015 syllabus as **HISTORICAL_MINISTRY_ORIGIN_SOURCE_LEAD_ONLY** until a controlled current copy and revision status are obtained.
- Do not invent official Class 3 codes or claim that school-health programme themes are syllabus indicators. Any provisional objective must be labelled **PACEDU_SUGGESTED_INDICATOR — NOT OFFICIAL** and **PENDING_TEACHER_REVIEW**.
- Request the current Year 3 Healthy Living syllabus/prescription, scope-and-sequence, teacher guide and pupil textbook, assessment guidance, amendments/errata and confirmation of the Health/Family Life review outcome through Curriculum Advisory Services and the Ministry of Health curriculum liaison. Record the exact edition, date, page and outcome wording.
- Keep Healthy Living distinct from PE. Health topics must be age-appropriate, culturally respectful, non-stigmatising and accessible; do not require children to disclose personal or family health information, demonstrate physical ability, purchase materials, or undertake unsafe activities. Refer sensitive safeguarding or health concerns to authorised school staff, not peer discussion.

### Updated gate

`CLASS_3_HEALTHY_LIVING_SOURCE_GATE=SOURCE_VERIFICATION_PENDING` — Year 3 resource inventory and Ministry policy review pathway identified; current controlled Year 3 syllabus, completed-review status, detailed outcomes/indicators and amendments not retrieved. **No 115-day pack is approved for release.** No worksheet files, subject-box links, runtime, Firebase, workflows, APK or production deployment changed in this checkpoint.


## Class 3 Social Studies source-verification checkpoint — 5 December 2026

### Ministry and parliamentary evidence

- The Ministry-hosted *Policy on Free Educational Resources* includes Social Studies Year 3 in its Year 3 resource inventory (PDF page 9; resource-inventory evidence only). This confirms a recognised resource listing, not the current syllabus edition, detailed scope-and-sequence or achievement indicators. Source: https://www.education.gov.fj/wp-content/uploads/2022/11/Policy_on_Free_Educational_Resources_FINAL.pdf#page=9.
- The Parliament-hosted *Our S.a.Y. Modules for Primary Schools* contains a combined Years 3 and 4 Social Studies module under the strand **Place and Environment**. The module gives a broad outcome about relationships between people, places and environments, and historical codes including **SS3.3.1** (compare and contrast features/functions of homes and schools) and **SS3.3.2.1** (formulate basic rules for home and school resources and explain why rules matter). This is an official parliamentary-hosted historical module, not evidence that these codes or wording remain in the current approved syllabus. Do not mark them current official indicators without a current controlled syllabus cross-check. Source: https://www.parliament.gov.fj/newitems/A4Primarymodules.pdf#page=8.
- The Ministry's 2019–2020 Annual Report describes Curriculum Advisory Services as responsible for curriculum design/development/review, primary and secondary scope-and-sequence, teaching resources and teacher support. This supports requesting the controlled current documents from CAS; it does not itself provide Class 3 Social Studies outcomes. Source: https://www.parliament.gov.fj/wp-content/uploads/2023/09/Ministry-of-Education-Heritage-and-Arts-Annual-Report-2019%E2%80%932020.pdf#page=51.
- The Education Act 2026 section 23 requires registered schools to meet curriculum, assessment and educational standards developed, designed and approved by the Authority. Its required thematic areas include civic responsibility, morality and discipline, and cultures, customs and history of indigenous people and local communities. These are broad statutory curriculum themes, not a substitute for the approved Year 3 Social Studies syllabus or its indicators. Source: https://www.parliament.gov.fj/wp-content/uploads/2026/06/Act-5-Education-Act-2026.pdf#page=20.

### Change-history caution and non-official leads

- A 2022 Fiji Times report quoted the then-Minister saying the Ministry was reviewing primary subjects and focusing Years 1–3 on literacy, numeracy and civics/moral education. This is secondary reporting of a policy announcement, not a current controlled syllabus or confirmation of the final implementation. It raises a material subject-status question: confirm whether and how standalone Year 3 Social Studies is currently delivered, retained, integrated or renamed before assigning it a 115-day pack. Reference: https://www.fijitimes.com.fj/no-need-to-test-knowledge-minister-exams-to-be-scrapped/.
- A 2022 Fiji Times report also said the Ministry was revising Social Science and History curricula. This is secondary reporting and does not identify the completed revisions, primary-year scope or current Year 3 subject status. Reference: https://www.fijitimes.com.fj/fijis-education-ministry-works-on-curriculum-revisions/.
- A third-party Studocu summary describes an older cyclic Social Studies approach beginning with the individual and family in Year 3. It is not Ministry-controlled and must not be used as official outcome evidence. Reference: https://www.studocu.com/row/document/fulton-college-fiji/business-mathematics-stats/socialstudies-week-9-ethical-and-governance/20163618.

### PacEdu mapping and release decision

- Retain the parliamentary Years 3–4 module and its codes only as **HISTORICAL_MINISTRY_CURRICULUM_REFERENCE_ONLY** until the current approved Year 3 subject and syllabus status are confirmed.
- Do not borrow MCE guide outcomes and relabel them Social Studies. MCE is a distinct 2022 curriculum/resource set; any integration or replacement relationship must be established from controlled Ministry documentation.
- Request from Curriculum Advisory Services the current approved primary curriculum framework, Year 3 Social Studies (or successor/integrated subject) syllabus/prescription, scope-and-sequence, teacher guide, pupil resource, assessment guidance, amendments/errata, and written confirmation of Year 3 subject status. Record exact edition, page/section and official outcome wording.
- Any interim PacEdu learning objective must be labelled **PACEDU_SUGGESTED_INDICATOR — NOT OFFICIAL** and **PENDING_TEACHER_REVIEW**. Do not invent or reuse historical indicator codes as current.
- Ensure Fiji communities and cultures are represented accurately and respectfully; use age-appropriate local examples and accessible, low-cost activities. Avoid requiring children to disclose family circumstances, political/religious beliefs or sensitive identity information.

### Updated gate

`CLASS_3_SOCIAL_STUDIES_SOURCE_GATE=SOURCE_VERIFICATION_PENDING` — Ministry resource inventory and historical Parliament module located, but current approved Year 3 subject status, controlled syllabus, scope-and-sequence, current outcomes/indicators and amendment status remain unverified. **No 115-day pack is approved for release.** No worksheet files, subject-box links, runtime, Firebase, workflows, APK or production deployment changed in this checkpoint.


## Class 3 English Communication — primary literacy revision follow-up — 5 December 2026

### Additional Ministry annual-report evidence

The Ministry's 2020–2021 Annual Report contains a section titled **Review of the Literacy and Numeracy Curriculum at the Y1–Y8 Levels**. It states that the Facility, in collaboration with the Senior Curriculum Services officers for English and Mathematics at primary level, made changes to the Year 1–Year 8 syllabus. The report's accompanying curriculum architecture identifies a curriculum framework, scope-and-sequence overviews, year-level scope-and-sequence and teacher guides.

Official Ministry annual report: https://www.education.gov.fj/wp-content/uploads/2024/06/Ministry-of-Education-Heritage-and-Arts-Annual-Report-2020%E2%80%932021.pdf#page=51.

This is important revision-history evidence: the older 2015 Year 3 Language, Literacy and Communication textbook (edited by Year 3/4 teacher groups in 2019) cannot alone establish the full current Year 3 English curriculum. The annual-report extract confirms a Y1–Y8 syllabus change/review, but does not expose the exact revised Year 3 outcomes, effective version, complete indicator wording or whether a later revision superseded it. Do not infer those details from the report heading or textbook.

### PacEdu decision and retrieval gate

- Add the Ministry 2020–2021 annual report to the source register as **OFFICIAL_REVISION_HISTORY — PRIMARY LITERACY Y1–Y8 SYLLABUS CHANGES REPORTED**.
- Retain the 2015/2019 Year 3 textbook as a Ministry-origin historical resource lead only, pending a controlled current copy and crosswalk to the revised syllabus.
- Obtain the actual revised Year 1–8 English syllabus, Year 3 scope-and-sequence overview, Year 3 teacher guide, current textbook edition, detailed learning outcomes/achievement indicators and any post-2021 amendments from the Ministry/Curriculum Advisory Services. Capture version, effective date, pages and exact outcome wording.
- Do not mark English Communication SOURCE_VERIFIED on the basis of the resource inventory, annual-report summary or third-party textbook copy alone. Interim objectives remain **PACEDU_SUGGESTED_INDICATOR — NOT OFFICIAL** and **PENDING_TEACHER_REVIEW**.

### Updated gate

`CLASS_3_ENGLISH_COMMUNICATION_SOURCE_GATE=SOURCE_VERIFICATION_PENDING` — Ministry resource inventory, historical Ministry-origin textbook and official evidence of a Y1–Y8 literacy syllabus revision are identified; the actual current revised Year 3 syllabus, scope-and-sequence, teacher guide, outcomes/indicators and subsequent amendments remain unverified. **No 115-day pack is approved for release.** No worksheet files, subject-box links, runtime, Firebase, workflows, APK or production deployment changed in this checkpoint.


## Class 3 Vosa Vakaviti — conversational-resource distinction and evidence follow-up — 5 December 2026

### Verified content from the Ministry-origin Years 1–3 conversational textbook

The publicly accessible 2021 revised edition's title/copyright pages identify it as a Ministry of Education / Curriculum Development Unit resource, first produced in 2018 and revised in 2021, for Years 1–3 teachers and students. Its introduction explicitly describes it as a **combined conversational language textbook** with English, Vosa VakaViti and Fiji Hindi, containing 30 lessons (10 per year level). The Year 3 section lists ten themes: My Body, Jobs/Professions, Kitchen Utensils, Musical Instruments, Feelings, Action Words, Behaviour, Gardening Tools, Food Items and Root Crops. It also gives lesson outcomes and student activities, for example identifying and naming basic vocabulary and counting 1–10 in the conversational language context. Source (third-party hosted copy of a Ministry-origin book): https://fliphtml5.com/gjgbb/ulpm/Year_3_Conversational_Vosa_VakaViti_and_Fiji_Hindi_Years_1_-_3/ (book pages 2–5 and Year 3 contents, printed pages 100–145; web text lines 287–495).

### Important subject distinction

This book is explicitly **conversational Vosa VakaViti / Fiji Hindi**, not proof of the complete formal Year 3 Vosa Vakaviti language-literacy syllabus. Do not treat its ten conversational themes as the entire formal Vosa Vakaviti programme, or assume they replace Na Salavata Tolu / Na Viti Tolu or the Ministry's current formal prescription. Keep the conversational strand/resource separately tagged until Curriculum Advisory Services confirms the relationship, prescribed status and current scope.

A 2014 Ministry announcement reported Vosa VakaViti and Hindi as compulsory primary vernacular subjects from Year 1 to Year 8, alongside the conversational programme. This is historical implementation context only; it does not establish the current Year 3 syllabus details. Secondary report: https://www.fijitimes.com.fj/tri-lingualism-in-schools/.

### PacEdu production rule

- Maintain separate curriculum/source records for **formal Vosa Vakaviti** and **Conversational Vosa VakaViti**; do not merge them without Ministry confirmation.
- Learner-facing Vosa Vakaviti worksheets remain entirely in Vosa Vakaviti. If the conversational resource is used, the Vosa VakaViti learner activity must be separated from English and Fiji Hindi columns/prompts; do not reproduce a trilingual mixed-language worksheet as the Vosa-only subject pack.
- Have a competent Vosa Vakaviti reviewer verify spelling, orthography, grammar, idiom and cultural appropriateness. The source book's existence does not remove this review requirement.
- Request the Ministry-controlled 2021 revised conversational textbook and current formal Year 3 Vosa Vakaviti syllabus/prescription, term sequence, teacher guide, formal reading/writing/oral language outcomes, indicators and amendments. Obtain written confirmation of which resources are compulsory/prescribed and how conversational lessons relate to the formal subject.

### Updated gate

`CLASS_3_VOSA_VAKAVITI_SOURCE_GATE=SOURCE_VERIFICATION_PENDING` — Ministry-origin 2021 revised conversational textbook content is now better evidenced, but the current formal Year 3 Vosa Vakaviti syllabus, its complete indicators, Ministry-controlled copy, and the formal/conversational curriculum relationship remain unverified. **No 115-day Vosa Vakaviti pack is approved for release.** No worksheet files, subject-box links, runtime, Firebase, workflows, APK or production deployment changed in this checkpoint.


## Class 3 Fiji Hindi — conversational-language resource and formal Hindi distinction — 5 December 2026

### Ministry-origin Years 1–3 conversational textbook cross-check

The Ministry-origin *Conversational Vosa VakaViti / Fiji Hindi Years 1–3* book (first produced 2018, revised edition 2021) is a combined conversational-language resource. Its introduction says it teaches basic terms in English, Vosa VakaViti and Fiji Hindi, and its contents assign ten themes to Year 3: My Body, Jobs/Professions, Kitchen Utensils, Musical Instruments, Feelings, Action Words, Behaviour, Gardening Tools, Food Items and Root Crops. The book is useful evidence for a **conversational Fiji Hindi** component, but it is not proof of the complete formal Year 3 Hindi syllabus or literacy sequence. Source (third-party-hosted copy of Ministry-origin book): https://fliphtml5.com/gjgbb/ulpm/Year_3_Conversational_Vosa_VakaViti_and_Fiji_Hindi_Years_1_-_3/ (printed pages 2–5 and 100–145).

### Separate formal Hindi and conversational Hindi records

- Keep the Ministry resource inventory's formal **HINDI** Year 3 titles (including Shashwat Gyan 3 and listed readers) distinct from the combined conversational textbook.
- Do not assume that the inventory's Hindi subject means Fiji Hindi rather than Standard Hindi, or that the combined conversational resource is a replacement for formal reading, writing and language study.
- The 2021 Sangam Year 3 home-study package is Devanagari school-level evidence only. Its strand labels/codes and content are not a Ministry-controlled current syllabus and must not be represented as official indicators.
- The 2026 report about approved older Arya Sabha books concerns supplementary resources, not an approved change to the formal Year 3 syllabus or assessment standards.
- PacEdu's language gate remains: every learner-facing Fiji Hindi worksheet must use Fiji Hindi only and Devanagari/Indian script. Do not mix English prompts, Roman transliteration or Standard Hindi wording without reviewer confirmation of local Fiji Hindi usage. A competent Fiji Hindi reviewer must check vocabulary, idiom, grammar and script.

### Governance context

Section 23(3)(c) of the Education Act 2026 expressly includes formal learning of Hindi among curriculum thematic areas, while the Act assigns curriculum standards to the National Curriculum and Assessment Authority. This statutory theme does not identify which Hindi variety is approved for Year 3, the detailed syllabus, or its indicators. Source: https://www.parliament.gov.fj/wp-content/uploads/2026/06/Act-5-Education-Act-2026.pdf#page=20.

### Ministry clarification required

Request the current controlled Year 3 Hindi syllabus/prescription and scope-and-sequence; identify whether it prescribes Fiji Hindi, Standard Hindi or a defined combination; obtain the current teacher guide and pupil textbook with edition details; request the formal outcomes and achievement indicators; and confirm how the 2021 conversational textbook and approved supplementary books relate to formal Hindi instruction. Record exact edition, page, effective date and amendment history.

### Updated gate

`CLASS_3_FIJI_HINDI_SOURCE_GATE=SOURCE_VERIFICATION_PENDING` — Ministry inventory titles, a Ministry-origin combined conversational textbook and school-level Devanagari materials are identified, but the current formal Year 3 Hindi syllabus, approved variety/orthography, full outcomes/indicators and controlled textbook editions remain unverified. **No 115-day Fiji Hindi pack is approved for release.** No worksheet files, subject-box links, runtime, Firebase, workflows, APK or production deployment changed in this checkpoint.


## Class 3 Urdu — statutory wording cross-check and clarification — 5 December 2026

A direct check of the enacted Education Act 2026 (Act No. 5 of 2026), section 23(3)(c), confirms that the final Act's wording is **“the formal learning of Vosa Vaka Viti, Hindi, Rotuman and other prescribed languages in Fiji.”** It does **not** expressly name Urdu in that clause. The Hansard committee-stage record of 25 May 2026, however, records discussion of an amendment to name “Hindi, Urdu, Rotuman” followed by “any other that may be prescribed”; the enacted text uses the broader phrase “other prescribed languages” rather than listing Urdu by name. Therefore, Hansard discussion is legislative history, not proof that Urdu was finally named as a prescribed language or that Year 3 Urdu is compulsory nationally.

Official enacted Act: https://www.parliament.gov.fj/wp-content/uploads/2026/06/Act-5-Education-Act-2026.pdf (section 23(3)(c), PDF page 33).
Official Parliament Hansard: https://www.parliament.gov.fj/wp-content/uploads/2026/06/Daily-Hansard-Monday-25th-May-2026.pdf (25 May 2026, committee-stage discussion, PDF pages 79–80).

### Updated statutory interpretation and release gate

- Retain the Year 3 Urdu resource inventory and Ministry annual-report evidence already recorded above.
- Record the statutory status precisely as **URDU_NOT_EXPRESSLY_NAMED_IN_FINAL_SECTION_23_3_C**; whether Urdu is an “other prescribed language” must be confirmed from applicable regulations, Gazette notices, Authority-approved standards or Ministry direction.
- Do not infer national compulsory status, current Year 3 subject status, or a current approved syllabus from the Hansard amendment discussion.
- The Act's commencement is by Ministerial Gazette notice under section 1(2); this audit has not verified the applicable commencement notice or the operational status of the National Curriculum and Assessment Authority.
- Continue to require the current approved Year 3 Urdu syllabus/prescription, scope-and-sequence, outcomes/indicators, controlled textbook editions and Ministry confirmation of language variety/script before any worksheet is labelled source-verified.

Updated status:
- `EDUCATION_ACT_2026_FINAL_SECTION_23_3_C_EXPLICITLY_NAMES_URDU: NO`
- `HANSARD_COMMITTEE_STAGE_DISCUSSION_OF_URDU: VERIFIED`
- `URDU_STATUS_AS_OTHER_PRESCRIBED_LANGUAGE: NOT_CONFIRMED`
- `CURRENT_YEAR_3_URDU_SYLLABUS_AND_INDICATORS: NOT_VERIFIED`
- `CLASS_3_URDU_115_DAY_PACK: BLOCKED_FROM_RELEASE`

No worksheet content, downloads, subject-box insertion, runtime, Firebase, workflows, APK, production deployment or PR #341 changes were made by this clarification.


## Class 3 Rotuman — final Act wording and curriculum-source clarification — 5 December 2026

### Enacted law cross-check

A direct reading of the enacted Education Act 2026, Act No. 5 of 2026, section 23(3)(c), confirms that Rotuman is **expressly named** in the final Act: the Authority must ensure that curriculum covers “the formal learning of Vosa Vaka Viti, Hindi, Rotuman and other prescribed languages in Fiji.” This corrects any possible ambiguity from relying only on committee-stage Hansard. Section 23(1) requires registered and recognised schools to meet curriculum, assessment and educational standards developed, designed and approved by the National Curriculum and Assessment Authority. However, section 1(2) says the Act commences on a date or dates appointed by Ministerial Gazette notice. This audit has not verified the commencement notice; therefore, do not describe the Act's provisions as operational without that check.

Official enacted Act: https://www.parliament.gov.fj/wp-content/uploads/2026/06/Act-5-Education-Act-2026.pdf (sections 1(2), 23(1) and 23(3)(c), printed pages 21 and 33).

### Rotuman source evidence — limits

- The Ministry Year 3 resource inventory lists *ROTUMA 3 — a‘fo‘oua* and ten further Rotuman resources. This is direct evidence of Year 3 resource listing, not proof of a complete current syllabus or a prescribed term sequence.
- The Ministry 2018–2019 Annual Report says new syllabi and textbooks were developed for Urdu and Rotuman and lists a *Rotuman Culture Book* for Years 1–8 among resources developed/amended for 2020. This is official historical curriculum-development evidence, but the table does not reproduce the Year 3 syllabus or its indicators.
- A third-party FlipHTML5 catalogue lists a Year 3 *ROTUMA 3* item. The individual book's controlled Ministry copy, copyright/edition pages and complete contents have not been verified in this audit. Do not extract or invent lesson themes from the catalogue listing.
- The USP 2026 handbook describes university-level Rotuman language/culture learning (phonology, grammar, vocabulary and socio-cultural themes). It is tertiary-level context only and must not be repurposed as Year 3 outcomes.

Official Ministry inventory: https://www.education.gov.fj/wp-content/uploads/2022/11/Policy_on_Free_Educational_Resources_FINAL.pdf#page=9
Official Ministry annual report: https://www.education.gov.fj/wp-content/uploads/2024/06/Ministry-of-Education-Heritage-and-Arts-Annual-Report-2018%E2%80%932019.pdf#page=65
Third-party catalogue: https://fliphtml5.com/gjgbb/ezji/
USP 2026 handbook: https://www.usp.ac.fj/handbookandcalendar2026/course-descriptions/school-of-pacific-arts-communication-and-education-space-copy/

### Required confirmation before source verification

Obtain from the Ministry/Curriculum Advisory Services or the designated Rotuman curriculum authority:
- current approved Year 3 Rotuman syllabus/prescription and effective date;
- Year 3 scope-and-sequence and strands/sub-strands;
- exact current outcomes and achievement-indicator wording with page references;
- controlled *ROTUMA 3 — a‘fo‘oua* student book and teacher guide, including copyright/edition and revision pages;
- confirmation of the current status of each listed reader, alphabet resource, dictionary and cultural resource;
- approved orthography, spelling, diacritics and language conventions for Year 3 learner material;
- any Gazette commencement notice and any current Authority-approved standards or Ministry circulars affecting Rotuman.

### Updated status

- `EDUCATION_ACT_2026_SECTION_23_3_C_EXPLICITLY_NAMES_ROTUMAN: YES`
- `EDUCATION_ACT_2026_COMMENCEMENT_NOTICE_VERIFIED: NO`
- `YEAR_3_ROTUMAN_RESOURCE_INVENTORY: MINISTRY_LISTED`
- `ROTUMAN_CULTURE_BOOK_YEARS_1_8_2020: MINISTRY_ANNUAL_REPORT_LISTED`
- `CURRENT_APPROVED_YEAR_3_ROTUMAN_SYLLABUS_AND_PRESCRIPTION: NOT_RETRIEVED`
- `CURRENT_YEAR_3_ROTUMAN_SCOPE_AND_SEQUENCE: NOT_RETRIEVED`
- `CURRENT_OFFICIAL_YEAR_3_ROTUMAN_OUTCOMES_AND_INDICATORS: NOT_VERIFIED`
- `CURRENT_MINISTRY_CONTROLLED_ROTUMA_3_EDITION_AND_TEACHER_GUIDE: NOT_CONFIRMED`
- `CURRENT_APPROVED_ROTUMAN_ORTHOGRAPHY_FOR_LEARNER_MATERIALS: NOT_CONFIRMED`
- `CLASS_3_ROTUMAN_115_DAY_PACK: BLOCKED_FROM_RELEASE`

No Rotuman worksheet content, downloads, subject-box insertion, runtime, Firebase, workflows, APK, production deployment or PR #341 changes were made by this source audit.


## Class 3 Music / Performing Arts — Ministry inventory and Education Act cross-check — 5 December 2026

### Ministry inventory confirmation

A fresh retrieval of page 10 of the Ministry's *Policy on Free Educational Resources* confirms the Year 3 Performing Arts entries:
- *Music is Fun Year 3* (Student Workbook);
- *Performing Arts Teacher's Guide for Primary School Year 3–8*.

The same page lists *Art IS Fun 3* separately under Visual Arts. This supports separate PacEdu Music/Performing Arts and Visual Arts workstreams. It is resource-inventory evidence, not a current syllabus or indicator register.

Official Ministry source: https://www.education.gov.fj/wp-content/uploads/2022/11/Policy_on_Free_Educational_Resources_FINAL.pdf#page=10

### Education Act 2026 cross-check

Section 23(3)(f) of the enacted Education Act 2026 includes **music and the arts** among the thematic areas that the National Curriculum and Assessment Authority must ensure are covered in curriculum, in addition to standard subjects. Section 23(1) requires registered and recognised schools to meet curriculum, assessment and educational standards developed, designed and approved by the Authority. This statutory theme does not specify the Year 3 Music/Performing Arts syllabus, detailed outcomes, time allocation or achievement indicators. The Act's commencement notice under section 1(2) has not been verified in this audit.

Official enacted Act: https://www.parliament.gov.fj/wp-content/uploads/2026/06/Act-5-Education-Act-2026.pdf (sections 1(2), 23(1), 23(3)(f), PDF page 20).

### Source-quality and curriculum decision

- Retain the Ministry-origin 2016 Year 3 Performing Arts workbook as a historical Ministry resource lead; it references the 2005 Music Prescription, 2013 PEMAC IDEA Book and 2016 Arts Syllabi Years 3–8.
- Retain the third-party copy of *Arts Syllabi Years 3–8* as a **2015 TRIAL VERSION discovery lead only**. It is not an approved controlled copy.
- Do not assume the 2016 workbook or 2015 trial syllabus remains current or complete. Obtain the controlled current syllabus/prescription, Year 3 scope-and-sequence, teacher guide, pupil workbook, precise outcomes/indicators, amendments and written approval/effective-date confirmation from Curriculum Advisory Services.
- Do not use the statutory phrase “music and the arts” as a substitute for subject-level Year 3 outcomes or proof of a separate Music subject's current compulsory status.
- Continue to keep Music/Performing Arts separate from Visual Arts and from Arts and Crafts in PacEdu. Require culturally respectful, accessible activities and non-performance response alternatives where appropriate.

Updated status:
- `MINISTRY_YEAR_3_MUSIC_IS_FUN_AND_PERFORMING_ARTS_GUIDE: INVENTORY_CONFIRMED`
- `EDUCATION_ACT_2026_SECTION_23_3_F_MUSIC_AND_ARTS_THEME: EXPRESSLY_INCLUDED`
- `EDUCATION_ACT_2026_COMMENCEMENT_NOTICE_VERIFIED: NO`
- `CURRENT_APPROVED_YEAR_3_PERFORMING_ARTS_SYLLABUS_AND_INDICATORS: NOT_VERIFIED`
- `CURRENT_MINISTRY_CONTROLLED_WORKBOOK_AND_GUIDE_EDITION: NOT_RETRIEVED`
- `MUSIC_AND_VISUAL_ARTS_SUBJECT_SEPARATION: MINISTRY_INVENTORY_CONFIRMED`
- `CLASS_3_MUSIC_PERFORMING_ARTS_115_DAY_PACK: BLOCKED_FROM_RELEASE`

No Music/Performing Arts worksheet content, downloads, subject-box insertion, runtime, Firebase, workflows, APK, production deployment or PR #341 changes were made by this checkpoint.


## Class 3 Visual Arts — Ministry inventory and Education Act cross-check — 5 December 2026

### Ministry inventory confirmation

The Ministry's *Policy on Free Educational Resources* Appendix A identifies its appendix as the **2016 textbook list**. In the Year Three section (printed policy page 9; PDF page 10), it lists *Art IS Fun 3* under VISUAL ARTS, separately from *Music is Fun Year 3* and the Years 3–8 Performing Arts Teacher's Guide under Performing Arts. The policy explains that free educational resources include textbooks, teacher guides, syllabi and related resources intended to supplement teaching and learning. This is Ministry inventory evidence for a distinct Visual Arts resource area, not proof that the 2016 list or a particular book remains the current prescribed edition.

Official source: https://www.education.gov.fj/wp-content/uploads/2022/11/Policy_on_Free_Educational_Resources_FINAL.pdf#page=9

### Ministry-origin Art IS FUN 3 — first edition 2016

The third-party hosted copy's copyright page identifies *Art IS Fun 3* as a Ministry of Education, Heritage & Arts Fiji publication, first edition 2016, issued free to schools, with copyright held by the Ministry. The accessible book describes its focus as the Element of Art: Shape. Treat this as a Ministry-origin historical textbook lead only: the host is not the Ministry, and the copy does not establish current prescription, later amendments, the approved current syllabus or exact current achievement indicators.

Discovery copy: https://fliphtml5.com/gjgbb/yhom/Year_3_Art_is_Fun_3_%2812.2.22%29/

### Arts Syllabi Years 3–8 — trial-version limitation

A third-party reproduced document titled *Arts Syllabi Years 3–8* identifies itself as a 2015 Ministry Curriculum Development Unit **Trial Version**. Its contents list separate Year 3 Performing Arts and Visual Arts course-content sections, as well as time allocation, resources, teacher notes, assessment and planning documents. Because this is a trial version on a third-party host, it cannot be used as the current approved syllabus or as SOURCE_VERIFIED indicator wording.

Discovery source: https://www.collegesidekick.com/study-docs/4637039

### Education Act 2026 cross-check

Section 23(3)(f) of the enacted Education Act 2026 includes “music and the arts” among the thematic areas the National Curriculum and Assessment Authority must ensure are covered. Section 23(1) requires registered and recognised schools to meet standards developed, designed and approved by the Authority. This broad statutory theme does not set out Year 3 Visual Arts content, outcomes, indicators, assessment or time allocation. Section 1(2) says the Act comes into force on a date or dates appointed by Ministerial Gazette notice; the commencement notice has not been verified in this audit.

Official Act: https://www.parliament.gov.fj/wp-content/uploads/2026/06/Act-5-Education-Act-2026.pdf

### Required current-source request

Request from Curriculum Advisory Services / the responsible Visual Arts curriculum officer:
- the current approved Year 3 Visual Arts syllabus or prescription, its version, revision and effective date;
- current Year 3 term-by-term scope-and-sequence, elements/principles, strands and sub-strands;
- exact current learning outcomes and achievement-indicator wording with page/section references;
- current Ministry-controlled *Art IS Fun 3* and any teacher guide, including copyright/edition and amendment pages;
- written confirmation whether the 2015 Arts Syllabi Years 3–8 trial version was approved, superseded or amended, and which version is in force;
- applicable Authority-approved standards, circulars and amendments, and any Gazette commencement notice relevant to the Act.

### PacEdu subject, safety and accessibility gates

Keep Visual Arts separate from Music/Performing Arts and from Arts and Crafts unless the current approved syllabus and school timetable explicitly require integration. Use safe, age-appropriate, low-cost materials; offer accessible alternatives for different vision, sensory, mobility and fine-motor needs. Do not require culturally sensitive designs or personal/community symbols without permission and context. Do not invent cultural meanings. Require a competent Fiji Visual Arts educator review before any worksheet is marked reviewed or released.

Updated status:
- `YEAR_3_ART_IS_FUN_3_MINISTRY_INVENTORY: LISTED_IN_2016_TEXTBOOK_APPENDIX`
- `ART_IS_FUN_3_MINISTRY_ORIGIN: FIRST_EDITION_2016_COPYRIGHT_PAGE_DISCOVERY_LEAD`
- `ART_IS_FUN_3_PRIMARY_FOCUS: SHAPE_ELEMENT_IDENTIFIED`
- `ARTS_SYLLABI_YEARS_3_8_2015: TRIAL_VERSION_THIRD_PARTY_COPY_ONLY`
- `EDUCATION_ACT_2026_SECTION_23_3_F_MUSIC_AND_ARTS_THEME: EXPRESSLY_INCLUDED`
- `EDUCATION_ACT_2026_COMMENCEMENT_NOTICE_VERIFIED: NO`
- `CURRENT_APPROVED_YEAR_3_VISUAL_ARTS_SYLLABUS_AND_INDICATORS: NOT_VERIFIED`
- `CURRENT_MINISTRY_CONTROLLED_ART_IS_FUN_3_AND_TEACHER_GUIDE: NOT_RETRIEVED`
- `VISUAL_ARTS_SEPARATE_FROM_PERFORMING_ARTS: MINISTRY_INVENTORY_CONFIRMED`
- `CLASS_3_VISUAL_ARTS_115_DAY_PACK: BLOCKED_FROM_RELEASE`

No Visual Arts worksheet content, downloads, subject-box insertion, runtime, Firebase, workflows, APK, production deployment or PR #341 changes were made by this checkpoint.


## Class 3 Technology / Digital Literacy — Education Act and implementation-status clarification — 5 December 2026

### Enacted statutory wording

A direct check of section 23(3)(a) of the enacted Education Act 2026 confirms that the curriculum thematic areas include **“digital literacy and learning, including artificial intelligence.”** Section 23(1) requires registered and recognised schools to meet standards developed, designed and approved by the National Curriculum and Assessment Authority. This is a statutory thematic direction; it does not itself provide a Year 3 syllabus, subject name, learning outcomes, achievement indicators, term sequence or assessment criteria. Section 1(2) makes commencement dependent on Ministerial Gazette notice; this audit has not verified the applicable commencement notice.

Official enacted Act: https://www.parliament.gov.fj/wp-content/uploads/2026/06/Act-5-Education-Act-2026.pdf (sections 1(2), 23(1), 23(3)(a)).

### Primary digital-literacy curriculum development status

A FijiVillage report dated 13 August 2025 quotes the Minister for Education saying development of a primary digital-literacy curriculum was at an early stage, with responsible social-media use and appropriate online behaviour among the intended priorities, and that formal approval was still required. This is a media report of a ministerial interview, not the curriculum or an approval instrument. It reinforces the need to obtain a Ministry implementation circular before asserting that a fully approved Year 3 programme is already in force.

Source: https://www.fijivillage.com/news/Education-Ministry-to-begin-work-on-digital-literacy-curriculum-for-primary-schools-5x4r8f/

The Ministry 2022–2023 Annual Report describes a revised Years 1–4 curriculum trial, selected trial schools and distribution of final syllabus and literacy/numeracy guides. The cited section does not establish a Year 3 Technology/Digital Literacy syllabus; do not mistake the Years 1–4 literacy/numeracy materials for digital-literacy prescription.

Official source: https://www.parliament.gov.fj/wp-content/uploads/2025/04/Ministry-of-Education-Annual-Report-2022%E2%80%932023.pdf#page=111

### Clarified decision and gate

- The Act's digital-literacy theme is verified in the enacted text, but operational commencement remains unverified.
- The 2025 report indicates primary digital-literacy curriculum development was still at an early stage at that time; it does not prove later approval or non-approval as at this audit date.
- Retain existing Ministry policy evidence for digital literacy as a cross-cutting skill and the proposed ECE–Year 13 digital-education direction, but do not describe proposals as implemented curriculum.
- Keep Digital Literacy as the single PacEdu Technology strand pending Ministry confirmation whether it is standalone, cross-curricular or integrated with Technology/Computer Education at Year 3. Do not duplicate lessons across subject boxes.
- Keep offline/unplugged alternatives, privacy, cyber-safety, age-appropriate AI awareness and assistive-technology access as design requirements, not claimed official Year 3 indicators.

Updated status:
- `EDUCATION_ACT_2026_SECTION_23_3_A_DIGITAL_LITERACY_AND_LEARNING: EXPRESSLY_INCLUDED`
- `EDUCATION_ACT_2026_COMMENCEMENT_NOTICE_VERIFIED: NO`
- `PRIMARY_DIGITAL_LITERACY_CURRICULUM_DEVELOPMENT_AUGUST_2025: EARLY_STAGE_REPORTED`
- `LATER_MINISTRY_APPROVAL_OR_IMPLEMENTATION_CIRCULAR: NOT_VERIFIED`
- `CURRENT_APPROVED_YEAR_3_DIGITAL_LITERACY_SYLLABUS_AND_INDICATORS: NOT_VERIFIED`
- `YEAR_3_TECHNOLOGY_VS_STANDALONE_DIGITAL_LITERACY_STATUS: NOT_CONFIRMED`
- `CLASS_3_TECHNOLOGY_DIGITAL_LITERACY_115_DAY_PACK: BLOCKED_FROM_RELEASE`

No Technology/Digital Literacy worksheets, downloads, subject-box insertion, runtime, Firebase, workflows, APK or production deployment were changed. PR #341 remains outside scope and must remain untouched.

## Agriculture subject-level correction — Form 3 / Year 9 starting point — 6 December 2026

### Curriculum-framework evidence

The Fiji Islands National Curriculum Framework (N​​CF) progression table places Agricultural Science under the Technology Key Learning Area from **Form 3**. The earlier levels show Technology as the general learning area/subject; the table does not list Agricultural Science as a separate subject in Class 3. This supports the user's correction: Agriculture is not a Class 3 subject and must not be inserted into the Class 3 subject register or worksheet sequence.

Official framework copy hosted by UNESCO's NEQMAP: https://neqmap.bangkok.unesco.org/wp-content/uploads/2019/08/The-Fiji-Islands-National-Curriculum-Framework.pdf (printed page 42 / PDF page 52). The framework is an older document, so it is useful for the progression distinction but does not by itself establish the current detailed syllabus or any later amendments.

### Year 9 / Form 3 Agricultural Science evidence

A Ministry-attributed *Agricultural Science for Year 9, 2019* textbook discovery copy reproduces its copyright and preface pages. Those pages state that it is a Ministry of Education, Heritage and Arts publication, issued free to schools, and based on the revised Year 9 Agricultural Science Syllabus implemented in 2019. The preface also explains that the textbook complements the syllabus rather than replacing it. The copy is hosted by a third party, not the Ministry; therefore it is a discovery lead for the Ministry-origin resource and not a verified current controlled copy.

Discovery source: https://fliphtml5.com/gjgbb/jxam/Year_9_Agricultural_Science/ (copyright/preface pages 2–3).

The Ministry's *Policy on Free Educational Resources*, Appendix B, also lists Agricultural Science resources in the secondary prescribed textbook inventory, but the retrieved extract does not itself establish the current full syllabus or the current subject-choice rules for every school.

Official Ministry resource policy: https://www.education.gov.fj/wp-content/uploads/2022/11/Policy_on_Free_Educational_Resources_FINAL.pdf (Appendix B, secondary prescribed textbook list).

### PacEdu decision and controls

- `CLASS_3_AGRICULTURE_SUBJECT_STATUS: NOT_LISTED_AS_A_SEPARATE_SUBJECT_IN_NCF_PROGRESSION`
- `CLASS_3_AGRICULTURE_WORKSHEETS: NOT_APPLICABLE — DO_NOT_CREATE_OR_INSERT`
- `AGRICULTURAL_SCIENCE_STARTING_LEVEL: FORM_3_YEAR_9_SUPPORTED_BY_NCF_PROGRESSION_AND_YEAR_9_MINISTRY_TEXTBOOK_LEAD`
- Do not add Agriculture as a Class 3 subject, subject-box tile, daily worksheet stream or 115-day pack.
- Keep Agricultural Science as a Form 3 / Year 9 subject candidate under the Technology learning area, subject to confirmation of the current approved syllabus, timetable/subject availability and any current subject-choice requirements.
- Before producing a Form 3 pack, obtain the current Ministry-controlled Agricultural Science syllabus/prescription, scope-and-sequence, teacher guide and textbook edition; record exact strands, outcomes and achievement indicators with page references and effective date.
- Do not treat the third-party textbook copy as current approval evidence, and do not invent official indicators from its contents.
- The Education Act 2026's broad reference to practical life skills and climate change/sustainability does not create a Class 3 Agricultural Science subject or replace the subject-specific syllabus. The Act's commencement notice under section 1(2) has not been verified in this audit.

### Release boundary

This correction is a curriculum-register and audit decision only. It does not create worksheets, downloads or subject-box links and does not change runtime code, Firebase, workflows, APKs or production deployment. PR #341 remains outside scope and must remain untouched.

### Ministry primary-resource and secondary-subject cross-check — 6 December 2026

A further check of Ministry-controlled publications strengthens the level distinction:

- The Ministry's *Policy on Free Educational Resources*, Appendix A, is explicitly headed “2016 Textbook List” and organises primary resources by Year. Its Year 3 list contains primary resource areas such as Mathematics, Healthy Living, Elementary Science, Social Studies, languages and arts; Agriculture/Agricultural Science is not listed as a Year 3 primary subject in that inventory. This is inventory evidence, not a complete current curriculum register. Official source: https://www.education.gov.fj/wp-content/uploads/2022/11/Policy_on_Free_Educational_Resources_FINAL.pdf (Appendix A, Year 3 section; PDF page 10).
- The Ministry's 2022–2023 Annual Report, “Subjects Offered” table, lists Agricultural Science under Agricultural Education at Years 9, 10, 11, 12 and 13, with assessment arrangements by level. It does not list Agricultural Science as a primary Years 1–8 subject in that secondary technical-subject table. Official source: https://www.parliament.gov.fj/wp-content/uploads/2025/04/Ministry-of-Education-Annual-Report-2022%E2%80%932023.pdf (printed page 115 / PDF page 117).
- The Ministry's 2018–2019 Annual Report records that Year 9 Agricultural Science syllabus/textbook resources were reviewed and implemented in schools in 2018, and a Year 9 Agricultural Science teacher guide was developed and implemented. This is historical implementation evidence, not proof that the same edition remains current. Official source: https://www.education.gov.fj/wp-content/uploads/2024/06/Ministry-of-Education-Heritage-and-Arts-Annual-Report-2018%E2%80%932019.pdf (Agricultural Science resources table, PDF page 76).

### Consolidated decision

The evidence now triangulates the intended boundary: **do not create a Class 3 Agriculture subject or worksheet stream; retain Agricultural Science for secondary level beginning at Year 9/Form 3.** The Ministry 2022–2023 subject table also shows it continuing through Years 10–13, but the current detailed prescriptions and school-specific subject availability still require confirmation before Form 3–7 pack production.

Status additions:
- `MINISTRY_2016_PRIMARY_YEAR_3_RESOURCE_INVENTORY_AGRICULTURE: NOT_LISTED`
- `MINISTRY_2022_2023_AGRICULTURAL_SCIENCE_SUBJECT_LEVELS: YEARS_9_TO_13_LISTED`
- `MINISTRY_2018_2019_YEAR_9_AGRICULTURAL_SCIENCE_SYLLABUS_AND_TEACHER_GUIDE: IMPLEMENTED_REPORTED`
- `CLASS_3_AGRICULTURE_WORKSHEETS: NOT_APPLICABLE — DO_NOT_CREATE_OR_INSERT`
- `FORM_3_YEAR_9_AGRICULTURAL_SCIENCE_CURRENT_PRESCRIPTION: STILL_TO_BE_RETRIEVED`

No worksheet, download, subject-box link, runtime, Firebase, workflow, APK or production deployment changed in this cross-check.

## Class 3 Mathematics — primary numeracy review status and generator re-check — 6 December 2026

### Ministry resource status and review context

The Ministry's *Policy on Free Educational Resources*, Appendix A (identified in the document as the 2016 textbook list), lists **Mathematics Year 3** in its Year 3 resource inventory. This confirms a Ministry-listed resource, but it is not the current detailed syllabus, scope-and-sequence or achievement-indicator register. Official source: https://www.education.gov.fj/wp-content/uploads/2022/11/Policy_on_Free_Educational_Resources_FINAL.pdf (Year 3 table, PDF page 10).

A DFAT/Australia Fiji Education Program opportunity posted 22 September 2026 and closed 30 September 2026 sought a Numeracy Curriculum Specialist to support an evidence-informed review of Fiji's **primary numeracy curriculum for Years 1–4**. The published terms of reference explicitly included syllabi, teacher guides, scope-and-sequence, pacing, assessment guidance, curriculum progression, teaching resources and recommendations to the Ministry and selected teacher-training institutions. It lists a diagnostic review, options/recommendations paper and consolidated final report as deliverables. This is strong evidence that a primary numeracy review process was being commissioned; it is **not** evidence that the review was completed, its recommendations adopted, or a revised Year 3 syllabus formally approved. Source: https://ausconnect.dfat.gov.au/opportunities/independent-numeracy-curriculum-specialist-australia-fiji-education-fiji-program (posted 22 September 2026; application closed 30 September 2026).

The Ministry's *Policy in National Curriculum Assessment and Reporting* requires assessment criteria to be explicit and assessments to be valid, reliable, equitable and relevant; it also says Class 3 onwards achievement reporting uses A–E grades accompanied by descriptive statements. These are assessment safeguards, not a substitute for Mathematics syllabus outcomes. Official source: https://www.education.gov.fj/wp-content/uploads/2022/11/POLICY-IN-NATIONAL-CURRICULUM-ASSESSMENT-AND-REPORTING.pdf (sections 2.1–2.5 and 6.6.2.4–6.6.2.5).

### PacEdu source and code re-check

The latest main-branch source re-check confirms:

- 'src/js/paceduDailyWorksheetContent.js' still identifies its content as original PacEdu pilot questions, not a verified import of Ministry achievement indicators.
- The Mathematics bank still contains only three seed lesson records: “Sharing books equally”, “Market money” and “Rainfall data”.
- The existing daily selection logic cycles through the available bank by day index; this does not create 114 distinct teaching-day lessons after Day 1.
- 'src/js/paceduDownloadableClassPacks.js' can generate term selections, but it does not create missing source-aligned lesson content. Its subject list includes Agriculture without a class-level restriction in the subject catalogue; the separate curriculum register says subjects must be generated only when applicable. The previously recorded Agriculture correction remains authoritative for this audit: do not create Class 3 Agriculture; retain Agricultural Science for Form 3 / Year 9 pending current subject-specific verification.
- The existing exporter and answer-guide limitations recorded in the earlier Download-generator verification section remain unresolved; this checkpoint does not claim a 115-day subject-pack export exists.

### Mapping and release decision

- 'YEAR_3_MATHEMATICS_MINISTRY_RESOURCE_INVENTORY: LISTED_IN_2016_POLICY'
- 'PRIMARY_NUMERACY_YEARS_1_4_CURRICULUM_REVIEW: SPECIALIST_REVIEW_COMMISSIONING_OPPORTUNITY_POSTED_2026_09'
- 'PRIMARY_NUMERACY_REVIEW_FINAL_REPORT_AND_MINISTRY_ADOPTION: NOT_VERIFIED'
- 'CURRENT_APPROVED_YEAR_3_MATHEMATICS_SYLLABUS_AND_SCOPE_SEQUENCE: NOT_RETRIEVED'
- 'CURRENT_OFFICIAL_YEAR_3_MATHEMATICS_OUTCOMES_AND_ACHIEVEMENT_INDICATORS: NOT_VERIFIED'
- 'PACEDU_CLASS_3_MATHEMATICS_UNIQUE_DAILY_LESSONS: THREE_SEEDS_ONLY'
- 'CLASS_3_MATHEMATICS_115_DAY_PACK: BLOCKED_FROM_RELEASE'

Do not convert the FutureSchool third-party topic index into official indicator wording or a fixed current teaching sequence. It may remain a discovery checklist only. Before source verification, obtain from the Ministry/Curriculum Advisory Services the current approved Year 3 Mathematics syllabus/prescription, Year 3 scope-and-sequence, teacher guide and textbook edition, exact outcome/indicator wording, page references, assessment guidance, and any approved amendments arising from the Years 1–4 numeracy review. Ask whether the review's final diagnostic and recommendations have been accepted and whether any revised syllabus is in force.

Before any pack release, author 115 distinct daily lesson records (Day 1 baseline, Days 2–115 instruction), four genuinely differentiated Copper/Bronze/Silver/Gold papers for each day, teacher-only marking/answer guides, accessible response modes, and a validated export manifest. Keep provisional objectives marked 'PACEDU_SUGGESTED_INDICATOR — NOT OFFICIAL' and 'PENDING_TEACHER_REVIEW'. Do not claim complete downloads or insert them into the Mathematics subject box.

No worksheet content, download, subject-box link, runtime, Firebase, workflow, APK or production deployment changed in this checkpoint. PR #341 remains untouched.

## Class 3 Elementary Science — Ministry access pathway and generator re-check — 6 December 2026

### Official curriculum and resource evidence

The Ministry's *Policy on Free Educational Resources* lists **Elementary Science Y3** in its Year Three resource inventory. This verifies that a Ministry-listed Year 3 resource exists, but the inventory does not expose the current full syllabus, scope-and-sequence, teacher guide or exact approved achievement indicators. Official source: https://www.education.gov.fj/wp-content/uploads/2022/11/Policy_on_Free_Educational_Resources_FINAL.pdf#page=9.

The Ministry's 2022–2023 Annual Report records a revised Years 1–4 **Literacy and Numeracy** curriculum rollout, and says curriculum documents such as syllabuses were uploaded to FEMIS and Moodle. It also records distribution of final syllabuses and Literacy/Numeracy guides for Years 1–4. Important scope distinction: this report describes the Literacy and Numeracy revision; it does not say that Elementary Science was included in that specific revised curriculum or that a new Year 3 Science syllabus was approved by that process. The FEMIS/Moodle statement is a practical official access route for curriculum documents, not proof that the exact Science files have been retrieved in this audit. Official source: https://www.parliament.gov.fj/wp-content/uploads/2025/04/Ministry-of-Education-Annual-Report-2022%E2%80%932023.pdf (printed pages 108–109 / PDF pages 110–111).

A Ministry-attributed *Year 4 Elementary Science (2022 Revised)* resource surfaced on a third-party flipbook host. Its displayed copyright and acknowledgement pages identify the Ministry Curriculum Advisory Services and a 2023 revised edition. This is a discovery lead showing that at least one revised primary Elementary Science resource exists, but it is Year 4, hosted outside the Ministry website, and cannot establish the Year 3 edition or its current status. Do not use it as a substitute for the Year 3 source. Discovery source: https://fliphtml5.com/gjgbb/qpxi/YEAR_4_ELEMENTARY_SCIENCE_%282022_REVISED%29/.

### School-package discovery references — not official indicator verification

The previously logged Sangam Education Board Year 3 home-study package cites Strand 2 Matter, Sub-strand S3.2.2 Materials and references S3.2.2.1 / S3.2.2.2. Other Sangam school resources show possible topic areas including plant parts, living things and their environment, states of matter, temporary/permanent changes and energy conservation. These are useful search leads only. They are school-hosted materials, not the current Ministry-controlled Year 3 syllabus or official indicator register. Do not promote their codes or sequence to verified status and do not copy worksheet text into PacEdu. Sources include:
- https://sangamedu.ac.fj/wp-content/uploads/2021/09/Home-Study-Package-Year-3-14.pdf#page=8
- https://sangamedu.ac.fj/wp-content/uploads/2021/07/Worksheet-Year-3.pdf
- https://sangamedu.ac.fj/wp-content/uploads/2021/07/Home-Study-Package-Year-3-3.pdf#page=5
- https://sangamedu.ac.fj/wp-content/uploads/2021/08/Home-Study-Package-Year-3-32.pdf#page=17

### PacEdu generator re-check

The latest main-branch `src/js/paceduDailyWorksheetContent.js` inspection finds only **three Elementary Science seed lessons** in the generic Science bank:
1. A fair plant investigation
2. Safe water
3. Weather observations

The content-file header describes the questions as original PacEdu pilot material and explicitly says they are not a verified import of Ministry achievement indicators. The Class 3 Science resolver in `src/js/paceduDownloadableClassPacks.js` treats Science as an Elementary Science draft for Classes 1–6, but this does not certify curriculum mapping. As with Mathematics, a short seed bank cannot supply 114 distinct post-baseline daily lessons. The existing generic class-pack generator also does not itself establish four independently authored differentiated daily papers or a validated 115-day export.

### Status and release decision

- `MINISTRY_YEAR_3_ELEMENTARY_SCIENCE_RESOURCE: LISTED_IN_FREE_EDUCATIONAL_RESOURCES_INVENTORY`
- `CURRENT_MINISTRY_YEAR_3_ELEMENTARY_SCIENCE_SYLLABUS_AND_SCOPE_SEQUENCE: NOT_RETRIEVED`
- `CURRENT_OFFICIAL_YEAR_3_SCIENCE_OUTCOMES_AND_ACHIEVEMENT_INDICATORS: NOT_VERIFIED`
- `FEMIS_MOODLE_CURRICULUM_ACCESS_PATHWAY: REPORTED_BY_MINISTRY; EXACT_SCIENCE_FILES_NOT_RETRIEVED`
- `SANGAM_YEAR_3_SCIENCE_STRAND_CODES: DISCOVERY_ONLY_NOT_OFFICIAL_VERIFICATION`
- `PACEDU_CLASS_3_ELEMENTARY_SCIENCE_SEED_LESSONS: THREE`
- `CLASS_3_ELEMENTARY_SCIENCE_115_DAY_PACK: BLOCKED_FROM_RELEASE`

Next source retrieval must request the current Ministry-controlled Year 3 Elementary Science syllabus/prescription, scope-and-sequence, teacher guide, textbook title and edition, achievement indicators, any current amendments and the official source/version date through Curriculum Advisory Services or the Ministry's FEMIS/Moodle resources. Confirm whether the school is expected to use Elementary Science as a separate subject at Year 3 and whether the listed Year 3 resource has been superseded. Then map every daily lesson to exact official wording and page/section.

Until then, provisional objectives must be labelled `PACEDU_SUGGESTED_INDICATOR — NOT OFFICIAL` and each worksheet `PENDING_TEACHER_REVIEW`. Release requires 115 distinct days (Day 1 baseline plus 114 teaching days), four genuinely differentiated Copper/Bronze/Silver/Gold learner papers per day, separate teacher-only marking guides, accessibility QA and verified export manifest. Do not claim a complete download or insert one into the subject box.

No worksheet content, download, subject-box link, runtime, Firebase, workflow, APK or production deployment changed in this audit update. PR #341 remains untouched.

## Class 3 Healthy Living — current-source and generator re-check — 6 December 2026

### Ministry source and version findings

The Ministry's *Policy on Free Educational Resources*, Year Three inventory (PDF page 9), lists **Healthy Living Year 3** as supplied by the Curriculum Development Unit. This confirms a Ministry-listed Year 3 resource, not the contents of the current syllabus or its achievement indicators.

A Fiji Ministry statement published in *The Fiji Times* on 15 June 2017 said that Healthy Living textbooks had been revised in 2015, printed in December 2015 and distributed to primary schools from January 2016 to replace older copies. Schools were advised to shelve the older versions. This is a useful historical version-control warning, but the newspaper is secondary publication of a Ministry statement; it does not establish the currently authorised edition in 2026. Do not rely on an old scan or reposted textbook without checking its edition and status with the Ministry.

The Ministry's 2022–2023 Annual Report states that curriculum documents such as syllabuses are uploaded to FEMIS/Moodle. The report's described revised curriculum rollout concerns Literacy and Numeracy for Years 1–4; it does not identify a current Year 3 Healthy Living syllabus, outcome set or revised Healthy Living edition. FEMIS/Moodle is the Ministry-reported access route, not evidence that the exact Healthy Living files have been retrieved.

Sources:
- Ministry *Policy on Free Educational Resources*, Year Three inventory, PDF page 9: https://www.education.gov.fj/wp-content/uploads/2022/11/Policy_on_Free_Educational_Resources_FINAL.pdf#page=9
- Ministry statement on revised Healthy Living textbooks, *The Fiji Times*, 15 June 2017: https://www.fijitimes.com.fj/sex-education-clarification/
- Ministry of Education Annual Report 2022–2023, printed pages 108–109 / PDF pages 110–111: https://www.parliament.gov.fj/wp-content/uploads/2025/04/Ministry-of-Education-Annual-Report-2022%E2%80%932023.pdf

### School-hosted Year 3 package — discovery only

A Nasinu Sangam School Year 3 Healthy Living home-study package is titled **Weekly Home Study Package 1** and covers Safety, including people/services that help keep the community safe. It is a school-hosted learning package, not the current Ministry-issued syllabus or official achievement-indicator register. It may guide a search for the relevant Ministry topic, but it must not be treated as official scope-and-sequence or copied into PacEdu.

Discovery source: https://sangamedu.ac.fj/wp-content/uploads/2021/07/Home-Study-Package-Year-3-7.pdf#page=4

### PacEdu generator re-check — main branch

The latest main-branch `src/js/paceduDailyWorksheetContent.js` contains **two Healthy Living seed lessons**:
1. Handwashing routine
2. Choosing a balanced snack

The file header describes its banks as original PacEdu pilot questions, not a verified import of Ministry achievement indicators. The daily selector calculates a repeating seed index from the scheduled day modulo the subject bank length. With only two Healthy Living seeds, the two lessons repeat across the scheduled days; the generator does not contain 115 distinct Healthy Living daily lessons.

The class-pack resolver in `src/js/paceduDownloadableClassPacks.js` maps the user-facing **Health** subject to the **Healthy Living** content bank and has a subject-specific suggested marking rubric. This confirms the resolver path exists, but not that the syllabus mapping, content coverage or assessment papers are complete. The pack generator calls the daily content API for each weekday and marks the curriculum status `DRAFT_REQUIRES_OFFICIAL_OUTCOME_MAPPING` / `NOT_YET_MAPPED`. The term pack builder generates 45, 45 and 25 scheduled slots across T1, T2 and T3 respectively; this is a schedule count, not evidence of 115 unique lessons. The API comments reserve the baseline assessment separately from subsequent teaching worksheets, so the overall 115-day calendar must be reconciled explicitly to avoid counting an extra baseline or omitting a teaching day.

The four ability labels (Copper/Bronze/Silver/Gold) are selected by the same generator interface. That does not prove four independently authored and validated daily papers; the underlying two-seed bank is reused. Separate learner outputs and marking guidance are not evidence of independently differentiated content.

### Status and release decision

- `MINISTRY_YEAR_3_HEALTHY_LIVING_RESOURCE: LISTED_IN_FREE_EDUCATIONAL_RESOURCES_INVENTORY`
- `HISTORICAL_MINISTRY_REVISED_TEXTBOOK_STATEMENT: 2015_REVISION_AND_2016_DISTRIBUTION_REPORTED_IN_2017`
- `CURRENT_AUTHORISED_YEAR_3_HEALTHY_LIVING_TEXTBOOK_EDITION: NOT_VERIFIED`
- `CURRENT_MINISTRY_YEAR_3_HEALTHY_LIVING_SYLLABUS_AND_SCOPE_SEQUENCE: NOT_RETRIEVED`
- `CURRENT_OFFICIAL_YEAR_3_HEALTHY_LIVING_OUTCOMES_AND_ACHIEVEMENT_INDICATORS: NOT_VERIFIED`
- `FEMIS_MOODLE_CURRICULUM_ACCESS_PATHWAY: REPORTED_BY_MINISTRY; EXACT_HEALTHY_LIVING_FILES_NOT_RETRIEVED`
- `SANGAM_YEAR_3_HEALTHY_LIVING_SAFETY_PACKAGE: SCHOOL_DISCOVERY_ONLY`
- `PACEDU_CLASS_3_HEALTHY_LIVING_SEED_LESSONS: TWO`
- `CLASS_3_HEALTHY_LIVING_115_DISTINCT_DAY_PACK: BLOCKED_FROM_RELEASE`

Next source retrieval must obtain the current Ministry-controlled Year 3 Healthy Living syllabus/prescription, scope-and-sequence, teacher guide, textbook title and edition, achievement indicators, any amendments and effective/version date through Curriculum Advisory Services or FEMIS/Moodle. Confirm which revised textbook edition is authorised for use now and obtain the teacher guidance for age-appropriate coverage before developing any sensitive or age-dependent content.

Until that evidence is retrieved, do not mark Class 3 Healthy Living `SOURCE_VERIFIED`. Any provisional objective must be labelled `PACEDU_SUGGESTED_INDICATOR — NOT OFFICIAL`; every worksheet remains `PENDING_TEACHER_REVIEW`. Release still requires a reconciled 115-day calendar (Day 1 baseline plus 114 teaching days), 115 distinct daily lesson plans, four genuinely differentiated Copper/Bronze/Silver/Gold papers for each day, separate teacher-only marking guides, accessibility QA and verified file manifests. Do not claim a complete downloadable pack or subject-box insertion.

No worksheet content, download, subject-box link, runtime, Firebase, workflow, APK or production deployment changed in this audit update. PR #341 remains untouched.

## Class 3 Social Studies — source currency and generator re-check — 6 December 2026

### Ministry resource and curriculum-revision evidence

The Ministry's *Policy on Free Educational Resources*, Appendix A / Year Three inventory (printed page 9), lists **Social Studies Year 3** as a resource supplied by the Curriculum Development Unit. This confirms a Ministry-listed resource, not the present syllabus, its scope-and-sequence or current achievement indicators. The same policy defines free educational resources as including textbooks, supplementary notes, teacher guides and syllabi, and notes electronic copies may be available through Ministry channels.

The Ministry's 2022–2023 Annual Report says curriculum documents such as syllabuses are uploaded to FEMIS/Moodle. Its reported revised Years 1–4 rollout and final syllabus/guide supply are specifically described for Literacy and Numeracy; do not infer that Social Studies was part of that revision.

There is also a material currency warning: in April–May 2022, the Minister for Education was reported in Parliament and the press as saying the Ministry was revising Social Science and History curriculum. That is evidence a revision was underway at that time, not proof that a new Year 3 Social Studies syllabus was completed, approved or implemented. In May 2026, Parliament recorded the launch of a comprehensive review of the 2013 National Curriculum Framework. This is broader review context, not a replacement Year 3 Social Studies syllabus or outcome set. The 2026 Education Act establishes that registered/recognised schools must meet curriculum, assessment and educational standards developed, designed and approved by the Authority; its broad thematic areas do not provide Class 3 Social Studies indicators.

Sources:
- Ministry *Policy on Free Educational Resources*, Appendix A, Year Three inventory, printed page 9: https://www.education.gov.fj/wp-content/uploads/2022/11/Policy_on_Free_Educational_Resources_FINAL.pdf#page=9
- Ministry of Education Annual Report 2022–2023, printed page 109: https://www.parliament.gov.fj/wp-content/uploads/2025/04/Ministry-of-Education-Annual-Report-2022%E2%80%932023.pdf#page=111
- Parliamentary/press reporting of Social Science and History curriculum revision underway in 2022: https://www.fijitimes.com.fj/fijis-education-ministry-works-on-curriculum-revisions/
- Parliamentary record of the National Curriculum Framework review launch, 25 May 2026: https://www.parliament.gov.fj/wp-content/uploads/2026/06/Daily-Hansard-Monday-25th-May-2026.pdf#page=21
- Education Act 2026, section 23: https://www.parliament.gov.fj/wp-content/uploads/2026/06/Act-5-Education-Act-2026.pdf#page=20

### School-hosted discovery references — not official verification

Additional Year 3 school packages surfaced possible learning areas: Place and Environment / Features of Places (including homes and schools), and Resources and Economic Activities / earning a living and budgeting. Another package refers to Time, Continuity and Change / Understanding the Past, including family celebrations and family origins. These are Sangam Education Board school packages/solutions and remain discovery leads. Their labels, codes and outcome wording must not be treated as current Ministry-approved indicators without matching them to the authorised current syllabus. Do not copy their worksheet content into PacEdu.

Examples:
- Raviravi Year 3 Social Studies, Place and Environment / Features of Places: https://sangamedu.ac.fj/wp-content/uploads/2021/07/Home-Study-Package-Year-3-29.pdf#page=4
- Nadi Year 3 Social Studies, Resources and Economic Activities / Learning about Budget: https://sangamedu.ac.fj/wp-content/uploads/2021/10/Home-Study-Package-Year-3-6.pdf#page=6
- Raviravi Year 3 Social Studies recap, SS3.3.1 Features of Places: https://sangamedu.ac.fj/wp-content/uploads/2021/09/Home-Study-Package-Year-3-14.pdf#page=7

### PacEdu generator re-check — main branch

The latest main-branch `src/js/paceduDailyWorksheetContent.js` contains **three Social Studies seed lessons**:
1. Caring for a shared place
2. Community services
3. A local environmental problem

The file header identifies these as original PacEdu pilot questions, not a verified import of Ministry achievement indicators. The daily selector chooses a seed by calculating the scheduled day offset modulo the subject bank length. With three Social Studies seeds, the same three lessons repeat through the schedule; this is not 115 distinct daily lesson plans.

The class-pack resolver in `src/js/paceduDownloadableClassPacks.js` maps the user-facing **Social Science** subject to the **Social Studies** content bank and provides a suggested Social Studies marking rubric. The term pack builder iterates the 45, 45 and 25 scheduled slots across T1, T2 and T3. These are schedule slots, not unique lesson content. The generator's four ability selections do not establish four independently authored and validated daily papers; the underlying three-seed bank is reused. Curriculum alignment remains explicitly `DRAFT_REQUIRES_OFFICIAL_OUTCOME_MAPPING` / `NOT_YET_MAPPED` in the worksheet API.

### Status and release decision

- `MINISTRY_YEAR_3_SOCIAL_STUDIES_RESOURCE: LISTED_IN_FREE_EDUCATIONAL_RESOURCES_INVENTORY`
- `SOCIAL_SCIENCE_AND_HISTORY_CURRICULUM_REVISION: REPORTED_UNDERWAY_IN_2022; COMPLETION_AND_YEAR_3_APPROVAL_NOT_VERIFIED`
- `NATIONAL_CURRICULUM_FRAMEWORK_REVIEW: LAUNCHED_MAY_2026; NOT_A_CLASS_3_SYLLABUS`
- `CURRENT_MINISTRY_YEAR_3_SOCIAL_STUDIES_SYLLABUS_AND_SCOPE_SEQUENCE: NOT_RETRIEVED`
- `CURRENT_OFFICIAL_YEAR_3_SOCIAL_STUDIES_OUTCOMES_AND_ACHIEVEMENT_INDICATORS: NOT_VERIFIED`
- `FEMIS_MOODLE_CURRICULUM_ACCESS_PATHWAY: REPORTED_BY_MINISTRY; EXACT_SOCIAL_STUDIES_FILES_NOT_RETRIEVED`
- `SANGAM_YEAR_3_SOCIAL_STUDIES_TOPICS_AND_CODES: SCHOOL_DISCOVERY_ONLY`
- `PACEDU_CLASS_3_SOCIAL_STUDIES_SEED_LESSONS: THREE`
- `CLASS_3_SOCIAL_STUDIES_115_DISTINCT_DAY_PACK: BLOCKED_FROM_RELEASE`

Next source retrieval must request the current Ministry-controlled Year 3 Social Studies/Social Science syllabus or prescription, scope-and-sequence, textbook and teacher guide, exact subject naming, achievement indicators, amendments and effective/version date through Curriculum Advisory Services or FEMIS/Moodle. Confirm whether the 2022 Social Science/History revision affected Year 3 Social Studies and whether a newer authorised resource supersedes the inventory-listed book.

Until verified, do not mark Class 3 Social Studies `SOURCE_VERIFIED`. Any provisional objective must be labelled `PACEDU_SUGGESTED_INDICATOR — NOT OFFICIAL`; every worksheet remains `PENDING_TEACHER_REVIEW`. Release requires a reconciled 115-day calendar (Day 1 baseline plus 114 teaching days), 115 distinct daily lesson plans, four genuinely differentiated Copper/Bronze/Silver/Gold papers for each day, separate teacher-only marking guides, accessibility QA and verified file manifests. Do not claim a complete downloadable pack or subject-box insertion.

No worksheet content, download, subject-box link, runtime, Firebase, workflow, APK or production deployment changed in this audit update. PR #341 remains untouched.

## Consolidated Class 3 priority-subject readiness review — 6 December 2026

### Scope and verified source boundary

This review consolidates the four priority subjects: Mathematics, Elementary Science, Healthy Living and Social Studies. The Ministry's *Policy on Free Educational Resources*, Appendix A / Year Three inventory (printed page 9), lists all four Year 3 resources as supplied by the Curriculum Development Unit. This is evidence that the resources are in the Ministry inventory; it is not proof that the listed editions are the currently approved syllabus, scope-and-sequence or achievement-indicator set.

The Ministry's 2022–2023 Annual Report describes a broad Years 1–8 curriculum-review programme, including review of current syllabi, development of year-level scope-and-sequence documents, teacher-guide revision and staged trials. It reports Phase 2 trial activity for Years 5–8. This confirms curriculum development work, but does not identify the current approved Year 3 documents for these four subjects. The 2026 Education Act section 23 requires schools to meet standards developed, designed and approved by the Authority; its thematic areas are not a substitute for subject/year-level outcomes.

### Consolidated readiness table

| Subject | Ministry Year 3 resource inventory | Current controlled syllabus / scope-and-sequence / indicators retrieved | PacEdu main-branch seed lessons | Release status |
|---|---|---|---:|---|
| Mathematics | Listed | Not retrieved / not verified | 3 | BLOCKED |
| Elementary Science | Listed | Not retrieved / not verified | 3 | BLOCKED |
| Healthy Living | Listed | Not retrieved / not verified | 2 | BLOCKED |
| Social Studies (resolver label: Social Science) | Listed | Not retrieved / not verified | 3 | BLOCKED |

### Generator and content findings

The main-branch `src/js/paceduDailyWorksheetContent.js` currently contains **11 seed lesson records across these four banks**: Mathematics 3, Science 3, Healthy Living 2 and Social Studies 3. The source file header explicitly says these are original PacEdu pilot questions, not a verified import of Ministry achievement indicators. The class-pack resolver maps user-facing Social Science to Social Studies and Health to Healthy Living; Science is treated as Elementary Science practice for Classes 1–6 with an explicit instruction to confirm the current syllabus and indicator.

The available seed count is not a completed daily programme. Existing generator behavior reuses bank content across scheduled days; a 45+45+25 term schedule describes 115 calendar slots, not 115 distinct subject-specific lesson plans. Four selectable ability labels do not, by themselves, establish four independently authored and validated papers. The existing generic class-pack builder supplies suggested rubrics, but does not remedy missing unique lesson content or official curriculum mapping.

### Common release gates — all four subjects

- Current Ministry-controlled Year 3 syllabus/prescription, scope-and-sequence, authorised textbook and teacher guide, amendments, exact subject naming, effective date and version must be retrieved from the Curriculum Advisory Services / Ministry-controlled FEMIS or Moodle pathway.
- Official learning outcomes and achievement indicators must be mapped to each daily lesson without invented codes. Until then, use `PACEDU_SUGGESTED_INDICATOR — NOT OFFICIAL`; never set `SOURCE_VERIFIED`.
- Preserve `USER_REVIEWED` separately from `SOURCE_VERIFIED`; worksheets remain `PENDING_TEACHER_REVIEW` until the appropriate review is complete.
- Reconcile the 115-day plan exactly: Day 1 is the subject-specific baseline/skill test and Days 2–115 are 114 teaching days. Do not accidentally create 116 days by adding a baseline to 115 teaching days.
- Author 115 distinct daily lesson plans per subject and four genuinely differentiated Copper, Bronze, Silver and Gold papers per day, with complete instructions, response spaces, subject-appropriate Bloom progression, teacher-only answer/marking guides, CAM/scanner-compatible identifiers, accessibility checks and suggested time explicitly labelled `PACEDU_SUGGESTED_TIME`.
- Keep the established language rules: English for these four subjects; Vosa Vakaviti only in Vosa Vakaviti and Fiji Hindi only in Devanagari. Keep Physical Education separate from Healthy Living.
- No pack may be described as downloadable, complete or inserted into its subject box until its files are actually generated, checked and connected to that subject box. Agriculture is excluded from Classes 1–8; Agricultural Science begins at Form 3 / Year 9, not Class 3.

### Consolidated status

- `CLASS_3_PRIORITY_SUBJECTS_MINISTRY_RESOURCE_INVENTORY: ALL_FOUR_LISTED`
- `CLASS_3_PRIORITY_SUBJECTS_CURRENT_APPROVED_SYLLABI_AND_SCOPE_SEQUENCE: NOT_RETRIEVED`
- `CLASS_3_PRIORITY_SUBJECTS_OFFICIAL_OUTCOMES_AND_ACHIEVEMENT_INDICATORS: NOT_VERIFIED`
- `PACEDU_CLASS_3_PRIORITY_SUBJECT_SEED_LESSONS: 11_TOTAL (MATHEMATICS_3; ELEMENTARY_SCIENCE_3; HEALTHY_LIVING_2; SOCIAL_STUDIES_3)`
- `CLASS_3_PRIORITY_SUBJECTS_115_DISTINCT_DAY_PACKS: BLOCKED_FROM_RELEASE`
- `CLASS_3_PRIORITY_SUBJECTS_FOUR_ABILITY_PAPERS_PER_DAY: NOT_VERIFIED_AS_INDEPENDENT_CONTENT`
- `CLASS_3_PRIORITY_SUBJECTS_DOWNLOADS_AND_SUBJECT_BOX_INSERTION: NOT_COMPLETED`

### Source references

- Ministry *Policy on Free Educational Resources*, Appendix A, Year Three inventory, printed page 9: https://www.education.gov.fj/wp-content/uploads/2022/11/Policy_on_Free_Educational_Resources_FINAL.pdf#page=9
- Ministry of Education Annual Report 2022–2023, curriculum review and Years 1–8 programme, printed page 108: https://www.parliament.gov.fj/wp-content/uploads/2025/04/Ministry-of-Education-Annual-Report-2022%E2%80%932023.pdf#page=110
- Education Act 2026, section 23: https://www.parliament.gov.fj/wp-content/uploads/2026/06/Act-5-Education-Act-2026.pdf#page=20

### Decision and next action

**Decision: HOLD all four Class 3 priority-subject packs from production release.** The next prerequisite is to obtain and verify the current Ministry-controlled Year 3 curriculum documents and map their actual outcomes/indicators. After that, complete distinct daily content and differentiated papers, quality assurance and file generation before subject-box insertion.

This was an audit-only update. No worksheet content, downloads, subject-box links, runtime, Firebase, workflows, APK or production deployment were changed. PR #341 remains untouched.
