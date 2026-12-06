# PacEdu bounded-store retention classification — 6 December 2026

## Scope and safety

Read-only source audit of the current `main` snapshot (`2a00028d03ec6d6815e8453f18d2f993f480c5b4`). This document classifies bounded local stores; it does not change application behavior, storage, learner records, Firebase, deployment, or APKs. No browser profile or real learner data was accessed.

A bounded array is not automatically a defect. The relevant questions are whether the store is disposable, whether the entries are authoritative evidence, whether the UI cap is being confused with a storage cap, and whether an archival/recovery path exists. No cap should be removed without a device-quota and retention design.

## Classification

| Store / module | Current bound | Observed data and behavior | Risk classification | Safe next step |
|---|---:|---|---|---|
| `pacificEducationActivityResponses` shared response/photo store | 500 | Four writers truncate the shared store: learner activity runtime, role activity packs, teacher manual answer entry, and teacher review updates. Camera evidence appends without its own cap but shares this store. Teacher review's shared write helper can therefore discard older camera/photo rows during a later review. | **Critical learner-evidence retention hazard** | Preserve the complete logical record set; separate display pagination from storage; design quota-aware archival and recovery before runtime change. |
| `pacificEducationTermBaselineAssessments` | 500 | Baseline save replaces an existing row for the same student/level/term, then applies a last-500 cap across the remaining rows. | **High assessment-evidence risk** | Confirm whether baseline is intentionally a latest snapshot or a retained assessment history; do not treat the 500 cap as harmless across many learners. |
| `pacificEducationBlindAttemptProtocol` audit | 500 | Appends blind/voice attempt audit records and drops oldest rows. | **High accessibility/audit risk** | Determine whether records are required for accommodations, troubleshooting or safeguarding; define export/archive and retention. |
| Formal assessment audio in `assessments.js` | 100 | Appends formal assessment audio submissions and keeps last 100 in `pacificEducationHomeSubmissions`. | **Critical pending-submission risk** | Confirm teacher review/sync completion semantics; never evict pending submissions silently; use explicit status-aware queue policy and recovery. |
| Production release review decisions | 500 | Appends formal governance decisions; list/latest/validate APIs read the retained history; reset API removes store. | **High governance evidence risk** | Retain auditable decision history or archive with integrity metadata; reset must remain unavailable to routine workflows. |
| Independent production review requests | 500 | Stores formal review requests; pending/summary APIs derive status from retained rows; reset API exists. | **High governance workflow risk** | Preserve pending requests and completed request lineage; archive only with verified lookup and integrity. |
| External specialist review completions | 500 | Stores specialist outcome and completion-evidence references; summary and per-request queries depend on retained rows; reset API exists. | **High external assurance risk** | Preserve complete request-to-completion history; require explicit owner retention approval before pruning. |
| Final release control integrity audit | 200 | Stores release-control snapshots; UI/export/handoff read the list; write helper keeps last 200. | **High assurance evidence risk** | Retain immutable snapshots or verified archive; ensure handoff/export can see historical context. |
| Production gate audit | 200 | Stores fail-closed release gate snapshots; list/latest/validate consume rows. | **High assurance evidence risk** | Treat as audit history, not cache; archive with verifiable chronology before any cap adjustment. |
| Pilot stakeholder evidence | 100 | Appends stakeholder pilot evidence and forwards to an optional integration. | **Medium/high pilot evidence risk** | Confirm whether remote receipt is durable before local eviction; retain exportable evidence until owner-defined closeout. |
| Guardian review queue | 100 | Queues guardian review evidence locally. | **High pending-review risk** | Do not evict pending guardian evidence; add explicit delivered/reviewed states and recovery. |
| Learner runtime home/audio queue | 100 | Learner activity runtime appends audio/special-education submissions and truncates local home queue. | **High pending-submission risk** | Determine whether this queue is independent or mirrored elsewhere; never drop pending audio without durable acknowledgement. |
| Secure communication audit log | 500 | Appends communication audit events and drops oldest entries. | **High privacy/security audit risk** | Define privacy-aware retention and secure export; avoid silent loss or indefinite retention without policy. |
| External reviewer cloud-sync queue | 200 | Queues external reviewer items for cloud synchronization. | **High pending-sync risk** | Retain until explicit server acknowledgement; cap must not discard unsynced items. |
| Full system test evidence / reconciliation | 200 each | Stores test evidence and reconciliation records. | **Medium/high release verification risk** | Retain through the release decision and provide export/archive before cleanup. |
| Pacific Guardian in-memory/persisted events | 200 | Keeps recent events in controller state. | **Needs context** | Determine whether this is operational telemetry or formal audit before changing. |
| Teacher daily activity coordinator requests | 200 | Keeps recent teacher activity requests. | **Needs context** | Check completion/approval state and whether older requests remain actionable. |

## Cross-cutting hazards

1. Several stores catch malformed JSON and return an empty array. A later append can overwrite the unreadable raw value. This requires raw-value quarantine/recovery, not a silent empty default.
2. Pending queues and evidence histories need different policies. A pending item must not be evicted merely because a newer item arrived.
3. Display limits (for example, showing the latest 25 pending responses) must be applied to rendered rows only, never by rewriting the retained evidence array.
4. Separate evidence stores must not be merged into one generic cleanup policy. Learner responses, formal assessments, accessibility audit, security audit and release governance have different legal, operational and privacy needs.
5. Browser localStorage quotas vary by device and browser. Removing caps without bounded per-record size, export/backup, and recoverable quota failure could make all subsequent saves fail.
6. Existing reset APIs and prototype reset helpers are destructive. They must not be called by normal startup, resume, migration, or tests that claim to preserve records.

## Required owner decisions before implementation

- Retention duration and export/archival authority for each evidence class.
- Whether pending learner/guardian/audio submissions remain local until a confirmed server acknowledgement.
- Whether baseline assessments represent one current snapshot or a longitudinal record.
- Whether governance, specialist and release audit records must be immutable and how they are exported.
- Maximum per-record size, photo/audio handling, device quota behavior, and user-visible recovery on storage-full errors.
- Who may authorize deletion, and whether any data must be retained for safeguarding, appeals, or audit.

## Recommended implementation sequence

1. Build synthetic tests for each store using more than its current cap, including a photo/audio record at the oldest index and pending submissions at the oldest index.
2. Test malformed JSON preservation and interrupted writes with synthetic storage only.
3. Separate render pagination from storage persistence.
4. Design a versioned archive/export and restore path, with explicit acknowledgements for sync queues.
5. Only then propose targeted runtime repairs with owner-approved retention settings and tests proving no record loss.

**Status:** source audit and classification only. No retention policy approved; no runtime fix authorized by this document; no data was altered.

## Concrete malformed-storage recovery findings — second pass

Inspected these source files on main at 2a00028d03ec6d6815e8453f18d2f993f480c5b4. Several read helpers convert malformed JSON into an empty array, and normal write paths can then replace the original raw value.

| Module / store | Malformed read behavior | Subsequent write path and consequence |
|---|---|---|
| src/js/pacificEducationTeacherReviewQueue.js / pacificEducationActivityResponses | read(k) catches parse errors and returns []. | review(index,status) reads the empty list and cannot find the requested row; other writes through the helper serialize v.slice(-500). The UI can appear empty while raw evidence remains unreadable. |
| src/js/pacificEducationTermBaselineAssessment.js / pacificEducationTermBaselineAssessments | records() catches parse errors and returns []. | save(x) filters that empty array, adds the new record and writes it, replacing the malformed original value. |
| src/js/pacificEducationBlindAttemptProtocol.js / pacificEducationBlindAttemptAuditV1 | readAudit() catches parse errors and returns []. | writeAudit(item) appends to that empty array and stores it, replacing the malformed original value. |
| src/js/pacificEducationOfflineRuntime.js / pacificEducationOfflineProgressQueue | q() catches parse errors and returns []; it also returns [] for a non-array parsed value. | queueProgress(item) reads q() and then save(list); a new valid queue item can replace the malformed or wrong-shaped original queue. clearQueue() is explicitly destructive and must not be used as recovery. |
| src/js/assessments.js / pacificEducationHomeSubmissions | saveFormalAssessmentEvidence catches parse errors and initializes items=[]. | It appends a new audio submission and writes items.slice(-100), replacing malformed raw content. |
| js/pacificEducationAIWorkflow.js / pacificEducationAIWorkflowAudit | readAudit() returns [] on parse error or non-array content. | A later audit() appends to that empty array and calls writeAudit(), which serializes the replacement array. This is an operational audit trail, separate from learner evidence. |

### Recovery requirements (design only)

1. Before parsing, retain the exact raw string and distinguish missing key, valid empty array, valid non-array JSON, malformed JSON, and storage read exception.
2. On malformed or wrong-shaped data, fail closed for writes to that key. Do not append, review, clear, or replace it as if it were empty.
3. Provide an explicit, access-controlled recovery/export path that preserves the raw value exactly, records a recovery event separately, and lets a human decide whether a validated copy can be restored. Do not silently rewrite the original key.
4. Do not put raw evidence, photos, audio, or potentially sensitive payloads into logs or telemetry. Any quarantine design needs a quota-aware location and documented privacy/retention policy; copying the same large payload into another localStorage key may worsen quota exhaustion.
5. Test with synthetic in-memory storage only: malformed JSON, valid non-array JSON, missing key, empty array, quota failure, and an interrupted/failed write. Assert the original raw value remains unchanged after attempted append/review.
6. Do not invoke any reset, clear-queue, or delete API during recovery tests.

**Scope limitation:** this is a source-level audit, not a behavioral test of actual browser storage. It does not establish how often malformed values occur, whether a remote copy exists, or whether every store has a safe recovery location. No runtime code or real browser profile was changed or inspected.