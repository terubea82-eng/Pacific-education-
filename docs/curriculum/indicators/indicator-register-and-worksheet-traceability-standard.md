# PacEdu Curriculum Indicator Register and Worksheet Traceability Standard

**Status:** STAGING AUDIT STANDARD — NOT AN OFFICIAL CURRICULUM APPROVAL

## Required structure

Maintain separate indicator registers for every applicable **class/level × subject** pairing. Do not combine different classes or subjects into one undifferentiated indicator list.

Recommended repository structure:

docs/curriculum/indicators/<level>/<subject-id>-indicator-register.md

Examples:
- class3/english-indicator-register.md
- class3/mathematics-indicator-register.md
- form3/biology-indicator-register.md

Create a register only when the subject's applicability at that level is supported by current official curriculum and the school's approved offering. If uncertain, label it a candidate register and keep applicability pending.

## Required register fields

Each indicator row must record:
1. PacEdu internal tracking ID (never represented as an official Ministry code).
2. Official indicator code exactly as published, or NOT_PUBLISHED / NOT_FOUND.
3. Exact official learning outcome / achievement indicator wording (quote accurately).
4. Subject, class/level, strand/domain and sub-strand.
5. Official syllabus/prescription title, edition/year, issuing authority, page/section and stable source URL/file.
6. Source verification status and date checked.
7. PacEdu suggested indicator wording only when no official indicator is located; label PACEDU_SUGGESTED — NOT OFFICIAL.
8. Worksheet days and pathway files aligned to the indicator.
9. Evidence/task type, assessment criterion and expected learner evidence.
10. Reviewer, review date, review decision and outstanding actions.

## Required visible block on EVERY learner worksheet

Place this near the top, directly after learner and lesson details:

    CURRICULUM ALIGNMENT
    Class/Level:
    Subject:
    Strand / Domain:
    Official outcome / achievement indicator:
    Official code: [exact code or NOT_PUBLISHED / NOT_FOUND]
    Source title and edition:
    Page / section:
    Source URL / file:
    Source status: SOURCE_VERIFIED | PENDING_SOURCE_VERIFICATION
    PacEdu suggested indicator: [only if used; label PACEDU_SUGGESTED — NOT OFFICIAL]
    PacEdu indicator tracking ID: [internal ID]
    Aligned worksheet day(s):
    Ability pathway:
    Evidence of learning:

Never fill an official code or official outcome by inference. When official evidence is missing, display PENDING OFFICIAL INDICATOR VERIFICATION and a clearly labelled PacEdu suggested indicator. The visible block is an audit disclosure, not a claim that the draft is approved.

## Worksheet-to-indicator traceability

- Each worksheet must map to at least one indicator in its exact class/subject register.
- Every register indicator must link to the worksheet day(s), and each worksheet must link back to its register row.
- Copper/Bronze/Silver/Gold change scaffolding, complexity and independence; they do not change the underlying curriculum indicator unless the official curriculum differentiates outcomes.
- The teacher-only guide must state what evidence demonstrates the indicator and how responses are judged.
- A worksheet is not complete merely because a file exists. It must pass source, content, answer-key, accessibility, language, date and teacher-review checks.

## Status vocabulary

- SOURCE_VERIFIED: official source and exact wording checked.
- PACEDU_SUGGESTED: PacEdu-authored indicator, not an official Ministry indicator.
- PENDING_SOURCE_VERIFICATION: source or exact wording not checked.
- USER_REVIEWED: reviewed by the user; not equivalent to official source verification.
- PENDING_TEACHER_REVIEW: teacher review outstanding.
- PENDING_LANGUAGE_REVIEW: fluent language review outstanding.
- NOT_APPLICABLE: subject not offered/required at this level, with evidence recorded.
- NOT_FOR_RELEASE: not approved for learner use.

## Audit rules

1. Keep each class and subject register separate.
2. Keep the official source wording unchanged; put PacEdu explanations in a separate field.
3. Preserve edition/version history. If the Ministry updates a syllabus, do not silently overwrite the prior mapping.
4. Record gaps and conflicting sources openly.
5. Never infer that all project subject boxes are official subjects at every level.
6. Do not release worksheets with unresolved safety, language, source or teacher-review gates.
