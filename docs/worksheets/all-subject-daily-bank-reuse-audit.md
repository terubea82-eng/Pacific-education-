# All-Subject Daily Bank Reuse Audit

**Date:** 2 December 2026  
**Branch:** `pacedu/class3-daily-worksheet-completion-ledger-20261202`  
**Status:** BLOCKING CONTENT-COMPLETENESS FINDING — NO LIVE-RELEASE APPROVAL

## Finding

The current non-Mathematics daily content path is not a complete 114-day unique worksheet sequence. In `src/js/paceduDailyWorksheetContent.js`, the generic `make(level, subject, day, ability)` path selects an existing subject example using a modulo index:

```js
var pack=(packs[subject]||packs.English);
    var index=Math.max(0,(Math.floor((Number(day)||2)-2))%pack.length);
    var chosen=pack[index];
    var st=stage(level), questions=chosen.questions.map(function(q,i){
      var opts=[q[1]].concat(q[2]).slice(0,4), answer=q[1];
      if(st==="early" && i>1) return {number:i+1,type:"Oral / picture response",prompt:q[0],options:[],answer:answer,why:q[4]};
      return {number:i+1,type:"Multiple choice",prompt:q[0],options:opts,answer:answer,correctOptio
```

This means the content bank rotates through the small set of authored examples for that subject and repeats them across later scheduled days. The daily lesson wrapper changes its day focus and lesson narration, but that does not make a repeated passage and question set a new subject-specific worksheet. The existing all-level tests establish that a worksheet object, four questions and answer explanations are returned; they do not establish 114 unique teaching-day contents.

Mathematics has a separate bulk generator for later days, plus curated Class 3 Days 2–14, but its source mapping, review and release checks remain pending. The other banks must not be described as complete merely because the scheduler returns a worksheet-shaped object.

## Required correction before live daily activation

1. Replace modulo reuse with an explicit day-to-content map or a validated subject-specific generator whose learning target, learner passage/resource, tasks, answers and marking guidance change meaningfully by day.
2. Keep the 14 level labels and four ability pathways, but author content appropriate to each level stage and each subject. Do not copy one generic lesson across all subjects.
3. Build Day 1 baseline assessments separately for every confirmed applicable subject-level pair and connect them to the existing diagnostic flow without overwriting existing assessment behaviour.
4. Verify current Fiji Ministry syllabus, edition, strand and exact outcome/achievement indicator; where not found, label the focus `PACEDU_SUGGESTED` and `PENDING_SOURCE_VERIFICATION`.
5. Add regression tests that compare all 114 teaching days for each supported subject-level pathway and fail if content merely cycles or duplicates; also validate answer keys, language, accessibility, safety and route identity.
6. Confirm school subject applicability and subject-box routes independently. Missing/unsupported subjects must remain unavailable, not receive substitute content.
7. Only after the content, diagnostic, source, teacher-review and route gates pass may the relevant worksheet routes be activated and a pilot deployment considered.

## Release decision

- **Daily scheduler exists:** yes.
- **All-subject unique 115-day library exists:** no.
- **All four pathways complete and reviewed for every applicable subject-level pair:** no.
- **All Day 1 diagnostics connected:** no.
- **All subject-box routes validated:** no.
- **Live learner release approved:** no.

This audit intentionally blocks a false completion claim. Continue coordinated all-subject production in batches; do not merge or deploy this partial state as a complete daily worksheet programme.


## Staging regression and safety check record

**Checked commit:** `23605bf792bc7f4b21364dd0b0c38eef2b4fe595` (2 December 2026).

The following pull-request workflow runs completed successfully on this exact commit:

- PacEdu Voice Feature Regression Tests — run `46780773610`.
- Pacific Guardian PR Traceability — run `46780773809`.
- Pacific Education Feature Preservation Gate — run `46780773639`.
- Pacedu Protected Voice Lock — run `46780773683`.
- Offline Sync Regression — run `46780773614`.
- Pacific Education Prototype Validation — run `46780773654`.
- Pacific Guardian Main Control / Security Preflight — run `46780773645`.
- PacEdu Cross-Device Browser Tests — run `46780773678`.
- PacEdu Dependency Audit — run `46780773612`.
- Pacific Education CodeQL Security Scan — run `46780773705`.

These successful engineering checks establish that the current staged code passed those workflows. They do **not** resolve the content-completeness finding above, verify official curriculum alignment, establish school subject applicability, or approve learner-facing release. Keep the release decision blocked until those separate gates are satisfied.


## Additional no-substitution safeguard — 2026-12-02

A separate code-path review found that the generic daily generator used `packs[subject] || packs.English`. This could silently return English content for an unsupported subject identifier. The staging implementation now fails closed for subject IDs that have no content bank: it returns `status: NOT_FOUND`, empty question/answer arrays, `contentCompleteness: NOT_IMPLEMENTED`, and `releaseEligible: false`. It explicitly instructs the caller not to substitute another subject.

Regression coverage checks unsupported subjects including Phonics, Agriculture, Home Economics, Computer Studies, Urdu, Rotuman and an unknown identifier. This is a routing/content-integrity safeguard only; it does not create the missing subject banks or complete the daily worksheet programme. Latest CI must validate the change before merge or release.

