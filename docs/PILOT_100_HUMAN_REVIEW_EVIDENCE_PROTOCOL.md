# PacEdu Controlled Pilot — 100 Human Review Evidence Protocol

**Status:** PROPOSED PILOT CONTROL — not evidence that reviews have occurred  
**Scope:** controlled pilot preparation and human feedback collection only  
**Production:** remains blocked; this protocol does not authorize production use.

## 1. Purpose and review target

Collect 100 genuine, human-completed review records from controlled pilot sessions. A review record must describe an actual person's interaction with a specified PacEdu build or workflow. Automated tests, AI-generated assessments, synthetic submissions, copied records, and duplicate submissions must never be counted as human reviews.

A review record is not necessarily a unique person. Assign each participant a pseudonymous reviewer ID and report both:
- total valid review records; and
- total distinct reviewer IDs.

Do not claim 100 distinct people unless 100 distinct, eligible people actually participated. Record incomplete, withdrawn, duplicate, and invalid submissions separately; do not count them toward the target.

## 2. Entry conditions

Before inviting participants:
- Confirm the exact candidate web build and Android APK version/commit under test.
- Confirm the pilot environment, test accounts, reset procedure, support contact, and incident/stop procedure.
- Use synthetic/demo accounts and data only. Do not enter real student records, identity documents, payment details, or sensitive family information.
- Obtain the required owner authorization for the controlled pilot scope.
- For any participant under 18, obtain documented parent/guardian consent and age-appropriate assent, apply child-safeguarding procedures, and ensure an adult facilitator is available. Do not recruit children until privacy and safeguarding arrangements are approved.
- Provide an accessible explanation that participation is voluntary and that participants may stop without penalty.
- Do not expand the pilot merely because automated checks pass.

If these entry conditions are not met, keep recruitment and testing paused.

## 3. Suggested coverage

Use the following as a planning guide, not as completed or mandatory quotas. Adapt the mix to the approved pilot scope and participant safety:
- Learner/student workflow reviews.
- Parent/caregiver workflow reviews.
- Teacher/curriculum workflow reviews.
- Accessibility and assistive-technology reviews.
- Technical, security, and operational workflow reviews.

Ensure the actual review set covers Student, Teacher, Parent/Caregiver, and Owner/Administrator demonstration paths, web and Android where available, low-connectivity conditions, voice/navigation, worksheet use, and error/recovery paths. Do not expose production administration or real payment functions to participants.

## 4. Review procedure

For each session:
1. Record the candidate build identifier, platform/device category, test scenario, and session date.
2. Explain the task and consent/assent boundaries before testing.
3. Observe the participant completing the assigned workflow; do not coach away a defect.
4. Ask the participant to describe what worked, what failed, what was confusing, and what they would change.
5. Record objective observations separately from participant opinions.
6. Capture only redacted screenshots/log excerpts when necessary. Never capture passwords, tokens, personal student information, or private family details.
7. Give the review a unique record ID and pseudonymous reviewer ID.
8. Let the participant confirm or withdraw their feedback before it is included in the review set.

## 5. Minimum review record

Each review record should contain:

| Field | Requirement |
|---|---|
| review_id | Unique, non-identifying record reference |
| reviewer_id | Pseudonymous participant reference; no name/email |
| reviewer_category | Learner, parent/caregiver, teacher, accessibility, technical, or other approved category |
| consent_status | Confirmed / not applicable under approved adult-only protocol / withdrawn |
| session_date | Date of actual session |
| build_commit | Exact tested web commit or APK build/version |
| platform_device | Web/Android and non-identifying device category |
| scenario | Assigned workflow and task |
| observed_result | Pass, partial, fail, or not tested |
| participant_feedback | Concise, redacted feedback in the participant's own words where possible |
| accessibility_voice | Relevant speech, navigation, text size, screen-reader, switch/Braille observations or not tested |
| curriculum_worksheet | Subject/level/worksheet reference and whether content needs teacher/source verification |
| connectivity_recovery | Network/offline/resume behavior or not tested |
| severity | Critical, high, medium, low, or observation |
| evidence_reference | Redacted evidence location or none |
| reviewer_confirmation | Confirmed by facilitator/participant; never AI-generated |
| disposition | New, triaged, accepted, fixed, retest required, deferred with reason |

Do not store direct identifiers or sensitive child information in the review record. Keep any consent documentation separately under the approved safeguarding and retention procedure.

## 6. Defect triage and Pacific Guardian boundary

Pacific Guardian may:
- validate record completeness and flag duplicates or missing fields;
- group similar feedback and classify likely severity for human confirmation;
- map feedback to affected components and protected-feature checks;
- draft proposed fixes on isolated branches, tests, and pull requests;
- run approved automated regression checks and attach traceable results.

Pacific Guardian must not:
- create, simulate, or count human reviews;
- infer consent or safeguarding approval;
- silently rewrite or delete participant evidence;
- decide that a child-safety, privacy, security, curriculum, or accessibility concern is acceptable;
- self-approve, self-merge, bypass branch protections, deploy production, or change production authorization flags.

A qualified human must confirm severity and disposition. Security, privacy, safeguarding, curriculum, and accessibility findings must go to the appropriate authorized reviewer. Changes require independent review and passing checks before merge.

## 7. Stop and escalation conditions

Immediately pause the affected test and notify the designated pilot lead if a session exposes:
- real personal/student data, credentials, or payment information;
- unauthorized access or disclosure;
- a safeguarding concern or participant distress;
- a critical/high security or privacy defect;
- data loss, corruption, or an unsafe recovery outcome;
- a voice/navigation failure that prevents a participant from safely controlling the app.

Preserve only redacted evidence. Do not investigate using real learner accounts or expand access to reproduce a problem.

## 8. Completion and reporting

The target is reached only when 100 valid, human-completed review records have been collected and checked for authenticity, completeness, and duplicates. Report:
- valid review records;
- distinct pseudonymous reviewer IDs;
- invalid/duplicate/withdrawn records separately;
- coverage by workflow, platform, and reviewer category;
- unresolved critical/high findings;
- accepted fixes and linked pull requests;
- retest results against the exact updated build.

A total of 100 reviews does not prove that all defects were found, that the app is accessible to everyone, or that PacEdu is production-ready. Critical/high defects must be resolved or formally dispositioned by authorized humans before the controlled pilot can be considered complete.

## 9. Release boundary

This protocol contributes only to the pilot user-testing evidence item after genuine reviews are completed and independently checked. It does not complete the other production evidence requirements. Keep:
- `productionApproved=false`
- `productionEligible=false`
- `release_status=BLOCKED`

Do not activate production Firebase client integration, real payments, production learner data, or production deployment through this protocol. Preserve the existing native Android voice bridge and protected voice-navigation controller; no APK replacement is authorized here.
