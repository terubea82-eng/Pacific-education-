# PacEdu Stage 1168 — parser-backed storage and event inventory

**Status: implementation and automated reconciliation passed; semantic sign-off remains pending.**

## Scope and safety

- Repository: `terubea82-eng/Pacific-education-`
- Repair branch: `pacedu-calendar-storage-repair-1162`
- Baseline: `73eb6ca93f742e6782016c3a2bbcd677893454ee`
- Latest verified main baseline at this checkpoint: `73eb6ca93f742e6782016c3a2bbcd677893454ee`
- Workflow run: `50858988797` — successful.
- Scanner mode: static source analysis only. It does not open or modify browser storage, IndexedDB, Firebase, learner evidence, production databases, or APK artifacts.

## Implementation

- `tools/pacedu-storage-source-parser.cjs`: token-based source parser; multiline call handling; comments, strings and regex-literal handling; static template and constant resolution; simple source-defined key patterns; direct and transitive wrapper caller resolution; array-backed reset-key resolution; guarded key alternatives; event constructor and dynamic event-name caller resolution.
- `tools/pacedu-static-caller-inventory.cjs`: repository-wide inventory and JSON, storage CSV and event-relationship CSV generation.
- `tools/pacedu-storage-matrix-independent-check.cjs`: independent artifact/source consistency checker.
- `tests/storage/parser-backed-caller-inventory.test.cjs`: regression fixtures for multiline calls, templates, aliases, helper functions, transitive callers, reset arrays, event dispatch/listener pairing and test-fixture classification.
- `.github/workflows/calendar-synthetic-tests.yml`: executes the fixtures, inventory build, independent checker and artifact upload.

## Inventory results

| Measure | Result |
|---|---:|
| Tracked source files scanned | 597 |
| Storage call-site records | 826 |
| Production unresolved storage keys | 0 |
| Parameterized key patterns | 23 |
| Keys resolved through caller sites | 25 |
| Test-fixture-only unresolved key parameters | 7 |
| `clear()` calls correctly treated as keyless | 9 |
| Per-file/per-key lifecycle matrix rows | 530 |
| Production unresolved dynamic event names | 0 |
| Test-fixture-only dynamic event listener parameters | 8 |
| Production event source candidates | 1,075 |
| Test-fixture event candidates | 20 |
| Global-owner candidates requiring review | 583 |
| Lifecycle candidates requiring reconciliation | 82 |

The seven unresolved storage parameters and eight dynamic listener parameters are classified as test/owner fixtures, not production storage owners or runtime event names.

## Event relationship results

The event matrix contains 167 named production event relationships with source-file and line references:

| Classification | Count |
|---|---:|
| Application custom events with an in-repository listener and dispatcher | 44 |
| Application custom events with dispatchers but no in-repository listener | 81 |
| Application custom events with listeners but no in-repository dispatcher | 8 |
| Browser-native events with native-origin listeners | 32 |
| Browser-native events paired within the repository | 2 |

The 89 one-sided application events are enumerated in the event CSV. Their producer/consumer boundary and intended external handling still require independent review. They are not assumed to be errors or accepted as intentional without evidence.

## Automated independent reconciliation

The successful workflow independently checked:

- JSON and CSV matrix row/count agreement.
- Unique storage token records and valid operation types.
- Source files and line references for storage calls, caller evidence and event listeners/dispatchers.
- Event CSV agreement with JSON event-pair counts and classifications.
- Zero unresolved production storage-key expressions.
- Zero unresolved production dynamic event listener/dispatcher names.

The automated checker passing establishes inventory consistency, not approval of every lifecycle owner or proof that every one-sided event is intentionally external.

## Remaining gate

**Transactional adapter: PAUSED.**

Before reconsidering it, independently review:
1. All 530 per-file/per-key lifecycle rows against reset, export, backup, restore and migration implementations.
2. All 89 one-sided application event relationships and any indirect/external consumers or producers.
3. The 583 global-owner candidates and 82 lifecycle candidates, resolving ownership and indirect references.
4. Any remaining compatibility and rollback implications.

No adapter implementation, migration, live-data operation, production activation or release was performed in this stage. Existing learner evidence remains untouched. Production release remains blocked.
