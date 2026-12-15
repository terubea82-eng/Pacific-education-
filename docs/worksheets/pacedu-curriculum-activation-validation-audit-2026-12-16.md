# PacEdu curriculum activation validation audit — 2026-12-16

## Scope
Read-only review of `automation/curriculum_release_activation.py`, `tests/test_education_change_registry.py`, `src/data/curriculum/active-frameworks.json`, and `automation/examples/curriculum-framework-release.example.json` on `main` at `f05916234d931dec96046e26f4d3f0070a2a2938`. No activation script, release record, manifest, workflow, or learner data was changed.

## Safeguards confirmed
- Fiji manifest remains on the 2013 working framework baseline, with `mappingStatus: outcome-mapping-pending`, `releaseStatus: baseline`, and no approved content pack URL.
- Example release record is explicitly `pending` / `draft` and says it must not be placed in the release directory until official evidence and a fully reviewed pack exist.
- Activation requires verified/approved status, distinct reviewer and approver strings, a non-future effective date, an HTTPS notice host allowlisted from the country's registry, an existing content pack, matching country/version, approved/studentReady booleans, lessons with approvedForStudents and worksheet objects, and subject outcomes with non-empty outcomeId/outcomeText/sourcePage.
- The activation tests cover a positive synthetic release, future effective date, no release records, and generator draft/unverified outcome behavior.

## Gaps requiring closure before scheduled auto-activation is trusted
1. **Identity of reviewer/approver is not authenticated.** The script only compares two non-empty text values. It does not prove that either person is authorized or that the approval was recorded by a trusted system.
2. **Outcome source evidence is too weak.** It checks that `sourcePage` is non-empty, but does not require an official source document identifier/URL, edition, page locator format, exact source quotation/transcription evidence, or per-outcome source verification status.
3. **Teacher review is not enforced at item level.** The pack's top-level `releaseStatus` and `studentReady` and lesson-level `approvedForStudents` booleans do not demonstrate a teacher's review of every worksheet and outcome or preserve the distinction between `SOURCE_VERIFIED` and `USER_REVIEWED`.
4. **Release record provenance is incomplete.** `releaseId` is present in the example but not validated for uniqueness or used as an immutable release identity. `officialPublisher` is required as a non-empty string but is not matched to an authoritative publisher identity.
5. **Pack completeness is not sufficient for PacEdu's requested scope.** The script accepts any non-empty lesson list and subject list. It does not enforce ECE, Classes 1–8, Forms 3–7, applicable subject coverage, the 115-day sequence, the four separate Gold/Silver/Bronze/Copper learner versions, marking guides, or the user's Fiji-specific subject rules.
6. **Manifest write is not transactional.** The script writes the JSON manifest directly with `write_text`; interruption or disk failure can leave a partial file. There is no temp-file + fsync + atomic replace, backup, or post-write read-back verification.
7. **Rejected records can fail the scheduled job after valid records have already been written.** `activate()` may write manifest changes and then return rejected records; `main()` subsequently returns exit code 2. A failed job therefore does not guarantee that no activation mutation occurred.
8. **No release-hold gate is checked by the activation script.** Workflow permissions and schedule allow autonomous changes when a record passes current checks. The user's outstanding production/release hold is not represented as a mandatory approval flag in this script.

## Test gaps
Existing tests use synthetic data and demonstrate basic behavior, but do not test unauthorized reviewer identity, incomplete official source provenance, missing item-level teacher review, duplicate release IDs, incomplete class/subject/day/pathway coverage, interrupted/failed manifest writes, atomic recovery, or a release freeze. No test execution was performed during this audit.

## Required safe remediation sequence
1. Keep scheduled curriculum activation and Pages publication under Owner review; do not place a release record into the live release directory.
2. Add an explicit, default-deny release hold enforced inside the activation script as well as the workflow.
3. Require authenticated reviewer/approver identities and immutable approval evidence.
4. Require per-outcome official source references and separate source verification and teacher review statuses.
5. Validate complete approved scope and content pack requirements before any manifest mutation.
6. Validate all candidate records first; if any release record is invalid, make no writes.
7. Write manifest atomically with backup, read-back validation, and recovery behavior.
8. Add synthetic tests for every gap, then run the full CI suite and Android acceptance checks before enabling activation.

## Status
This is a source-level audit and proposed remediation plan, not an implementation or passing test report. No source files were changed, no workflow was disabled, no curriculum activation was run, no Pages deployment was initiated, and no merge occurred. Fiji curriculum production activation remains blocked.
