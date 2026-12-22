# PacEdu Permanent Global Identity and Secure ID Delivery Policy

**Status:** Proposed owner policy and implementation specification. Documentation only; not a production identity service. No live user IDs are issued by this document.

## 1. Policy decision

Every PacEdu account holder must have one permanent, unique PacEdu identity for their lifetime of use of the service. This includes learners, parents/guardians, teachers, school staff, administrators and other authorised user roles.

A person's PacEdu ID remains the same when they change country, school, class, education level, role or subscription. Changes in enrolment, role or payment entitlement must be represented by separate dated records linked to the permanent identity; they must not create a replacement identity.

The PacEdu ID is an internal platform identifier. It is not a national identity number, school registration number, password, authentication factor, payment reference or proof of identity.

## 2. Secure issuance and delivery

1. Registration creates a pending identity request, not an automatically verified identity.
2. The authoritative identity service must generate the ID on a trusted server using a cryptographically secure random identifier or equivalent collision-resistant mechanism. Do not generate production IDs from timestamps, browser storage, names, email addresses, phone numbers or predictable sequences.
3. Enforce uniqueness with a database constraint and an atomic create-or-return-existing operation. Concurrent submissions and retries must not issue duplicate IDs.
4. Perform identity and role verification appropriate to the user's role and the country's applicable requirements. Minimise identity evidence and avoid collecting national identity documents unless demonstrably necessary and lawfully authorised.
5. For a child, allow age-appropriate self-registration where permitted, with required parent/guardian supervision, approval or consent. Provide an assisted-registration route. The child must not be required to provide payment credentials.
6. Deliver the ID only inside the user's authenticated PacEdu account after the appropriate issuance state is reached. Where a user cannot sign in, use a separately verified recovery/support process. Do not put full IDs, identity documents, recovery secrets or sensitive learner information in public URLs, public class lists, ordinary email/SMS notifications or downloadable filenames.
7. Users may view their own ID in account settings. Parents/guardians may view a child's ID only after the adult-child relationship is verified and authorised. School staff may view masked identifiers by default and full IDs only where necessary for their authorised duties.
8. The ID is not a login credential. Authentication must use separate secure credentials or approved authentication methods, with multifactor protection for privileged roles where appropriate.

## 3. Parent, guardian and payment separation

- Each adult has their own permanent PacEdu ID and authenticated adult account.
- A child has their own permanent learner ID and learner account.
- A verified guardian relationship links the accounts through a separately authorised relationship record; sharing an address, surname, email or payment card is not sufficient proof by itself.
- An adult may pay for one or more linked learners. Each verified payment must identify the exact learner entitlement(s) covered.
- Payment provider confirmation and entitlement activation must occur server-side. The learner ID, adult payer ID, provider transaction ID, plan, currency, amount, billing period, status and timestamps must be linked in an auditable payment record.
- Payment details and adult financial credentials must not be exposed in the learner workspace. Payment status must not be treated as identity verification.
- Unpaid status must not erase a learner's identity or learning history. Free, sponsored and paid entitlements must all attach to the same learner identity.

## 4. International transfer and continuity

- Keep the same learner ID when a learner transfers between countries or schools.
- Store country, school, class, academic year, curriculum jurisdiction, calendar and enrolment as separate, dated and versioned relationships.
- Verify the learner and receiving school; require approval by an authorised receiving-school representative and, where required, the verified guardian.
- Keep the existing enrolment active until the approved transfer effective date. At that date, update school access and roster relationships without deleting historical enrolments or learning evidence.
- Preserve the original source school, class, date, author, curriculum version and assessment context of historical records. Never rewrite prior work as if it occurred in the receiving country.
- Apply country-specific privacy, consent, data-location and cross-border transfer controls. A permanent ID does not grant automatic access to records across countries.
- If an identity conflict or possible duplicate is detected, place it in a restricted human review queue. Never automatically merge two children's records.

## 5. Identity registry data model

The production design should maintain separate logical records:

- **User identity:** permanent internal PacEdu ID, account status, role references, issuance and verification metadata.
- **Authentication account:** login identifiers, credential-provider references, recovery state and security events; never store raw passwords.
- **Guardian relationship:** adult ID, learner ID, relationship type, verification source/status, consent scope, effective dates and revocation history.
- **School enrolment:** learner ID, country, school ID, class/level, academic year, effective dates, verification and approval history.
- **Transfer:** source and receiving school, requestor, approvals, effective date, status and audit references.
- **Payment entitlement:** payer ID, learner ID(s), provider transaction reference, plan, currency, amount, period, status and receipt reference.
- **Audit event:** actor, action, timestamp, prior/new state, reason and correlation/idempotency key.

These are logical entities, not a claim that matching production database collections already exist. Audit and reuse the canonical records before implementing a schema; do not create a parallel learner database or bulk-migrate historical data without a separately reviewed migration plan.

## 6. Security, privacy and recovery requirements

- Enforce access on the trusted server and database rules, not only in browser visibility or local storage.
- Apply least privilege, school and country scoping, rate limits, secure sessions, encryption in transit and at rest, audit logging and incident response.
- Do not expose whether another person has a PacEdu account through unauthenticated ID lookup.
- Mask IDs in reports and exports by default. Never use an ID as a bearer token or public lookup key.
- Provide secure recovery that verifies the account holder or authorised guardian without issuing a second identity.
- Support correction of identity attributes without changing the permanent ID.
- Retain and delete identity data according to approved privacy, safeguarding, retention and legal requirements. Preserve required audit history without keeping unnecessary identity evidence.
- Test access revocation, guardian-link revocation, school transfer, duplicate registration, concurrent registration, account recovery and cross-country isolation.

## 7. Required acceptance tests

1. Each verified person receives exactly one unique permanent ID.
2. Repeated and concurrent registration attempts return the same canonical identity rather than creating duplicates.
3. Timestamp changes, browser resets, local-storage clearing and device changes cannot change or recreate a user's ID.
4. A child can register only through an age-appropriate, legally permitted flow, with required adult supervision/approval.
5. An adult can be linked to multiple verified children without merging their accounts or records.
6. An adult payment activates only the explicitly selected learner entitlement after verified provider confirmation.
7. A learner's ID and permitted learning history remain stable through school and international transfers.
8. Neither source nor receiving school can access records outside its authorised scope.
9. Revoked guardian and school relationships stop access without deleting the learner identity or historical record.
10. Duplicate/conflicting identities require authorised review; no automatic child-record merge occurs.
11. Full IDs and sensitive identity data are absent from public URLs, ordinary notifications, logs and default exports.
12. Recovery restores access to the existing identity without creating a replacement account.
13. Existing registration, voice navigation, accessibility, offline learning and learner progress are preserved.
14. Tests use synthetic data only; no real child identity or payment information is used in CI.

## 8. Current implementation boundary and release gate

The current `src/js/pacificEducationIdentityRegistry.js` is explicitly a prototype, marked `productionEligible:false`. It uses browser local storage and a timestamp-derived identifier and must not be treated as a secure production identity registry or used to issue real permanent IDs.

The current registration and transfer documents are specifications, not proof that their workflows are live. Before production issuance, PacEdu must implement and independently verify the server-side identity registry, database uniqueness, authentication, guardian relationship verification, school authorisation, secure ID delivery and recovery, payment-entitlement linkage, privacy controls and transfer tests.

**No production IDs, identity migrations, Firebase writes, payment activation, deployment or APK replacement are authorised by this policy document.** Implement in small reviewed stages on a separate branch, run required checks, and obtain owner approval before merging or releasing.

## 9. Governance

The PacEdu owner controls the platform's identity policy. Country-specific legal and privacy requirements must be assessed for each operating jurisdiction; this does not make a Ministry the issuer or owner of PacEdu IDs. Education authorities may verify school enrolment or curriculum matters within their lawful authority, but they do not control the platform's permanent internal identifier.
