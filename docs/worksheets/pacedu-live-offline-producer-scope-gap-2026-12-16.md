# PacEdu live offline producer scope gap — 16 December 2026

**Status:** Source-level staging audit. No live learner data, browser storage, Firebase, Pages deployment or APK was changed.

## Exact source reviewed

Branch: `repair/pacedu-unified-evidence-storage-20261216`

File: `js/dashboards.js`, lesson-completion handoff around lines 1360–1395.

The producer calls `createOfflineProgressEventId()` and passes a queue object containing only:

- `type`
- `lessonId`
- `dayNumber`
- `completed`
- `eventId`

It does **not** pass `learnerId`, `classId`, `subjectId`, `term`, `academicYear`, `calendarVersion` or `activityId`.

The nearby source comment explicitly says that authentication, authorization and child-identifying records are never written to this queue. That privacy boundary must not be bypassed by adding raw names, email addresses, school records or authentication data.

## Consequence

The PR #456 runtime can validate and preserve a caller-supplied event ID, and its record model can represent wider scope fields. That does not mean the existing live producer supplies a complete scope envelope. With the current producer, the queue record remains incomplete for reliable per-learner, class, subject, term and academic-year reconciliation.

Do not fill missing scope by guessing from the currently selected UI, by deriving identity from a lesson label, or by adding direct identifiers to the queue.

## Required design before producer integration

1. Define a privacy-reviewed, opaque learner reference and scope-token contract; document whether each token is stable, pseudonymous, authenticated and permitted for offline storage.
2. Define how class, subject, term, academic year, calendar version and activity are captured atomically with the event at its origin.
3. Ensure event IDs are generated once at capture and remain unchanged across retry, export, restore and reconnect.
4. Keep records with missing or unverified scope visible as pending review; do not silently attach a later-selected learner or class.
5. Add producer-to-store integration tests for correct scope, missing scope, changed active learner, retry idempotency, multi-tab capture, malformed storage and privacy boundaries.
6. Only after independent review should a startup barrier or runtime storage switch be considered. Until then, the IndexedDB store, adapter and migration coordinator remain explicit-call staging foundations.

## Release gate

This gap blocks approval of the live offline evidence path. It does not invalidate the passing isolated regression suite; it means that suite does not yet prove the actual live learner-completion producer is integrated with a complete, privacy-safe evidence envelope.
