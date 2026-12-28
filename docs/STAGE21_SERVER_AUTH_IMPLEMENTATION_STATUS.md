# Stage 21 — Server Authentication Implementation Status

**Status: PARTIAL IMPLEMENTATION — NOT PRODUCTION READY**

## Implemented in this change

- A Firebase callable Function in `asia-southeast1` checks authenticated identity, App Check enforcement, active server-managed account status, active class membership and the server-held class role.
- The callable writes a minimal authorization decision event to `securityAuditEvents` using the Admin SDK.
- Firestore client rules explicitly deny client reads and writes to `accounts` and `securityAuditEvents`.
- Synthetic unit tests cover active learner/teacher access, missing and suspended accounts, missing/inactive membership, unsupported roles, role mismatch and malformed identifiers.
- Firestore emulator regression tests cover client denial for the two server-managed collections.

## Required deployment/provisioning work still open

- Install and lock the Functions dependency tree; review dependency advisories.
- Provision test-only account and class-membership documents through a trusted Admin SDK process in an emulator.
- Add emulator integration tests for callable authentication, App Check, Firestore reads, audit writes and denial behavior.
- Define and test authorized account provisioning, suspension, recovery and revocation workflows.
- An administrator-invoked, per-account legacy reconciliation callable is implemented. It creates an ACTIVE account only when the target Firebase Authentication identity exists and the target has an active student/teacher class membership. It is audited and idempotent; it does not bulk-migrate accounts or alter memberships. Emulator tests cover eligible, missing, inactive, existing-account, unknown-auth and request-replay cases. **Independent security review is still outstanding; implementation and automated tests do not constitute that review.**
- Define MFA policy and verify identity-provider claims/session controls.
- Establish audit retention, integrity, monitoring, alerting and restricted reviewer access. A Firestore collection with client writes denied is not by itself tamper-proof against privileged project administrators.
- Configure and verify Firebase App Check providers for every supported client platform.
- Obtain independent security review and owner approval before any deployment decision.

## Safety boundary

This change does not enable the browser Firebase client, deploy Functions/rules, access production learner records, create production credentials, or change production authorization flags. It is an implementation slice for review and automated testing only.

**Evidence classification:** repository implementation + synthetic unit tests. It is not production database verification, live authentication verification, independent security review, or release authorization.
