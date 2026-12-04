# Curriculum mapping-input population audit — 2026-12-04

**Repository:** terubea82-eng/Pacific-education-  
**Branch:** pacedu/class3-daily-worksheet-completion-ledger-20261202  
**PR:** #406 — draft, open, unmerged  
**Decision:** INPUT POPULATION HOLD

## Outcome

No production mapping JSON files were added. The request requires the intersection of current, controlled Fiji curriculum evidence and the actual school's approved subject offering. The available records do not identify the pilot school or include its approved subject allocation/timetable/FEMIS export. The current master workbook and subject applicability register explicitly retain SCHOOL_OFFERING_CONFIRMED = PENDING.

It would be unsafe to turn old textbook lists, framework-level KLA examples, candidate worksheet files or a prototype subject-box inventory into an assumed school-approved subject list.

## Official sources inspected

| Source | Verified use | Not sufficient for |
|---|---|---|
| Ministry National Pre-Primary Education Policy (2025), clauses 2.0 and 4.1.6–4.1.8, pp. 2 and 5 | One pre-primary year for five-year-olds; Na Noda Mataniciva for ages 3–6; NCF stage scope to Year 13; primary Year 1–8 | ECE centre's actual offering or detailed subject indicators |
| Ministry Na Noda Mataniciva (2009), Foreword p. iii | Outcomes-based ECE guidelines; FALD inform Classes 1–2 and connect to KLAs from Class 3 | Detailed subject syllabus or approved school timetable |
| Ministry Policy on Free Educational Resources (2022 publication), Appendix A/B | 2016 historical textbook/resource inventory; candidate archive leads | Current prescriptions, indicator outcomes/codes, school offering |
| Ministry Annual Report 2022–2023, p.109 (report pagination) | Revised Years 1–4 syllabus/guides supplied; curriculum documents said to be available through FEMIS and Moodle | Exact current controlled subject syllabus content until those files are retrieved and inspected |
| Fiji Higher Education Commission, School Education page | Years 9–10 broad choice; Years 11–12 guided subject choice; Year 13 chosen fields | This school's Forms 3–7 actual offerings or individual approved options |

Official source URLs:
- https://www.education.gov.fj/wp-content/uploads/2025/04/PPE_Policy_WEB.pdf
- https://www.education.gov.fj/wp-content/uploads/2022/06/Na-Noda-Mataniciva.pdf
- https://www.education.gov.fj/wp-content/uploads/2022/11/Policy_on_Free_Educational_Resources_FINAL.pdf
- https://www.parliament.gov.fj/wp-content/uploads/2025/04/Ministry-of-Education-Annual-Report-2022%E2%80%932023.pdf
- https://nic.hec.org.fj/school-education

## Exact gate state

- PacEdu level labels in scope: 14 (ECE, Classes 1–8, Forms 3–7).
- School name / identifier: not supplied in available records.
- Approved level-by-level school subject offering: not found.
- Current controlled subject-specific syllabi for every candidate mapping: not yet retrieved/verified.
- Production JSON mappings admitted: 0.
- Worksheet files generated from new mappings: 0.
- Existing candidate registers/files: remain candidate/staged; not activated.
- Language worksheets: remain paused.
- Agriculture: not assumed for Class 1; no new applicability assertion made.
- Subject-box insertion: not attempted.
- Release: NOT_FOR_RELEASE.

## Why no partial mapping JSON was added

The compiler intentionally requires a complete 115-day mapping, verified source metadata, a supported indicator mode, confirmed school offering, unique daily content, and the required separate learner/teacher outputs. Adding JSON with guessed subject applicability, guessed school evidence or incomplete day records would either falsely appear authoritative or be rejected by the compiler. This audit therefore records the source evidence in the applicability register and documents the empty input folder instead.

## Required next input from the pilot school

Please provide the current Head of School/Principal-approved subject-offering schedule (or official FEMIS subject allocation export) for the pilot school, with:
- school name and identifier;
- levels taught;
- subject list per level;
- Forms 5–7 selected subject options/streams;
- approval date and approving authority.

No learner names, IDs, marks or other student personal data are required.

After receipt, retrieve each matching current Ministry syllabus from FEMIS/Moodle or an official Ministry source, verify the edition and exact outcome/page, then build only the valid level-subject mapping inputs. Do not start Batch A certification until the actual complete files are compiled and independently audited.

**Final status: HOLD — awaiting actual school offering and remaining controlled subject-specific syllabus sources.**
