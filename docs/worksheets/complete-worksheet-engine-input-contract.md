# Complete worksheet engine — input contract

**Staging implementation.** This compiler produces actual standalone files from fully authored daily source data. It does not invent official curriculum outcomes, applicability evidence, school offerings or lesson content.

## One-run batches

- Batch A compiles Days 1–50.
- Batch B compiles Days 51–100.
- Batch C compiles Days 101–115.

Each accepted level/subject mapping produces four separate learner worksheets per school-age day, a separate teacher-only answer/marking guide, a level-subject indicator register and a subject-box insertion manifest. ECE instead produces a play-based observation record and educator guide, including the six Foundation Areas of Learning and Development (FALD), without tests or ranked pathways.

## Input directory and contract

Put one UTF-8 JSON file per confirmed level/subject mapping in automation/curriculum-outcomes/. Each mapping must contain:
- schemaVersion 1 and countryCode FJ;
- one of ECE, Class 1–8 or Form 3–7;
- verified current curriculum applicability evidence and separately confirmed actual school offering;
- official source title, edition, authority, HTTPS URL and verification date;
- indicator tracking ID, strand, source page/section and either (a) exact official outcome with verificationStatus verified, or (b) suggestedText with verificationStatus suggested. Suggested indicators must render as PACEDU_SUGGESTED — NOT OFFICIAL and PENDING_OFFICIAL_INDICATOR_VERIFICATION; they never become official by repeated use;
- exactly 115 unique, complete daily records.

Every daily record requires a dayPurpose, term, week, topic, objective, materials, preparation, ordered teacher steps, learner instructions, evidence of learning, assessment method, accessibility, safety and follow-up. Day 1 must use dayPurpose baseline-assessment for school-age subjects or baseline-observation for ECE; Days 2–115 must use daily-learning. The term/week mapping is fixed to 9 + 9 + 5 weeks, five teaching days per week. Dates are optional; missing dates are rendered PENDING_SCHOOL_CALENDAR. Timing is PACEDU_SUGGESTED_TIME unless a verified official timing source is independently supplied.

Classes 1–8 and Forms 3–7 require four separate copper/bronze/silver/gold records per day. Each includes learner title, complete instructions, a task list and response space. A separate teacher-only answer guide must include pathway-specific expected responses and criteria for all four versions, plus common misconceptions. The ECE educator guide must include the play invitation, observation prompts and work-sample evidence. These variants are private, flexible task supports, never grades, ranks, selection, streaming or permanent learner labels.

ECE requires playInvitation, valid faldAreas, observationPrompts and workSampleEvidence. ECE pathways are rejected. ECE output is play-based and observational, not a formal assessment.

## Example structure (not production data)

An example file must not be put into the input directory unless all 115 days and every required field are fully populated and source evidence is real and verified. Do not copy fabricated/example URLs or outcome wording.

\`\`\`json
{
  "schemaVersion": 1,
  "countryCode": "FJ",
  "level": "Class 3",
  "subject": "Mathematics",
  "applicability": {
    "status": "verified",
    "evidenceTitle": "Current authorised subject prescription",
    "evidenceUrl": "https://replace-with-real-source",
    "schoolOfferingStatus": "confirmed",
    "schoolOfferingEvidence": "Approved school subject-offering record"
  },
  "curriculum": {
    "frameworkName": "Fiji National Curriculum Framework",
    "frameworkVersion": "edition/version checked",
    "officialSourceTitle": "Exact authorised syllabus title",
    "officialSourceEdition": "edition/year",
    "issuingAuthority": "Fiji Ministry of Education",
    "officialSourceUrl": "https://replace-with-real-source",
    "sourceVerifiedAt": "YYYY-MM-DD"
  },
  "indicator": {
    "trackingId": "PACEDU-INTERNAL-ID",
    "officialCode": null,
    "strand": "Exact official strand",
    "outcomeText": "Exact official outcome wording",
    "sourcePage": "Page/section",
    "verificationStatus": "verified"
  },
  "days": ["115 fully authored records required"]
}
\`\`\`

## Run command

\`\`\`bash
python -m py_compile automation/pacedu_worksheet_production_engine.py
python automation/pacedu_worksheet_production_engine.py --batch A --input-dir automation/curriculum-outcomes --output-dir pacedu-worksheet-output
\`\`\`

The GitHub workflow uploads the generated files and audit report as an Actions artifact. Batch reporting lists which of the 14 level labels are represented and which remain missing; a partial set never counts as an all-level batch. It does not commit generated outputs, insert subject-box content, deploy, merge, alter Firebase/learner data, replace the APK or change protected voice/navigation.

## Fail-closed rules

- Language worksheet mappings stay excluded while the user hold is active.
- Agriculture is not assumed applicable to Class 1.
- The 14 levels are in scope; no universal subject list is assumed.
- Missing, duplicated, incomplete or unverified mappings are blocked, never replaced with templates.
- ECE is play-based and cannot contain ranked pathways.
- All outputs remain STAGED_NOT_INSERTED and NOT_FOR_RELEASE.
- A batch report is not a completion certificate; independent inventory, source/content/answer audit, teacher/specialist review, accessibility/safety checks and user review remain required.
