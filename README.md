# Pacific Education — Extended Controlled Pilot

## PacEdu master project blueprint

The consolidated product requirements, decisions, safeguards, current implementation status and development order are maintained in [docs/PACEDU-MASTER-PROJECT-BLUEPRINT.md](docs/PACEDU-MASTER-PROJECT-BLUEPRINT.md). This is the shared reference for the business advertising portal and the education platform. It distinguishes implemented prototype features from work still requiring implementation and verification.

**Pilot period:** November 1, 2026 – January 31, 2027 (no-fee controlled school pilot; payments remain disabled)

Pacific Education is being prepared as a **controlled prototype pilot, extended through January 31, 2027** covering learning, assessment, dashboards, curriculum-alignment workflows, accessibility, offline/low-bandwidth prototype behavior, and education relationship services.

**Owner-approved extension (December 24, 2026):** the no-fee controlled pilot is extended through January 31, 2027, within the three-month maximum total duration from November 1, 2026. This extension does not authorize production release or payment collection.

**Post-pilot plan:** December 2026 and January 2027 are reserved for controlled pilot testing, feedback review and prototype improvement. This date change does not enable payment collection or authorize production. All production, privacy, safeguarding, security, curriculum and independent-review gates remain fail-closed until their evidence is verified and the required approvals are recorded.


## Pilot access

- **Web pilot:** https://terubea82-eng.github.io/Pacific-education-/src/index.html
- **Android pilot build workflow:** https://github.com/terubea82-eng/Pacific-education-/actions/workflows/android-pilot-build.yml
- **Repository:** https://github.com/terubea82-eng/Pacific-education-/
- **Pilot scope:** controlled pilot through January 31, 2027; production approval remains blocked until required independent verification and production gates are completed.

## Pilot status

- **Pilot type:** Controlled prototype pilot
- **Public demonstration:** GitHub Pages
- **Production status:** Not approved
- **Production authentication/database:** Required before production
- **Real child sensitive data:** Do not enter during this prototype pilot
- **Official curriculum authority:** Fiji Ministry of Education prescriptions and achievement indicators
- **Owner control:** Pacific Education remains owner-controlled

## Current legal, policy and curriculum status

Pacific Education is **not represented as legally compliant, Ministry-approved, or production-ready** by this repository. Before production, the owner must obtain appropriate Fiji legal/privacy, child-safeguarding, cybersecurity, accessibility and education-sector advice and verify the laws, regulations, policies and contracts applicable at the time of launch.

Fiji's current policy environment is changing: Government endorsed a National Privacy and Personal Data Protection Policy in 2025 as a foundation for proposed privacy legislation, and the Education Act and education system are under review. The Fiji National Curriculum Framework is also under review. Pacific Education therefore uses versioned source verification rather than treating any single curriculum or legal document as permanently current.

The prototype also remains subject to Fiji's Online Safety Act 2018 and applicable child-safety requirements. This README does not provide legal advice or certify compliance.

## Pilot safeguards

The pilot must not be represented as a production-ready education platform. Production release remains fail-closed until required external work is completed, including secure authentication, server-side database and hosting controls, payment verification, cybersecurity review, privacy compliance, child safeguarding, accessibility/device testing, official curriculum source validation, controlled user testing, and authorized independent review.

## Pilot website

The published prototype is available through the repository's GitHub Pages deployment.

## Ownership

Pilot participation, technical support, funding, infrastructure or distribution arrangements do not automatically transfer ownership, equity, shares or control of Pacific Education.

## Development rule

Prototype code may demonstrate workflows, but browser/localStorage controls are not treated as production security boundaries.

## Network-agnostic access

The prototype is designed to be resilient across different network environments, including slow or intermittent connectivity and VPN/proxy paths. Network resilience does not guarantee availability on every network; production access still depends on hosting, backend, device, browser, and local network policy.

Current prototype capabilities include offline shell support, reconnect guidance, queued learning-progress metadata, retry/idempotency planning, conflict detection, connectivity diagnostics, and local performance diagnostics. These capabilities require real-device and controlled network testing before production use.

## Testing priority

Before any production decision, prioritize representative Android and web devices, slow/high-latency networks, temporary disconnection and reconnection, VPN/proxy paths, duplicate/retry scenarios, accessibility modes, and controlled capacity testing. Record observed results in `docs/PERFORMANCE-CAPACITY-EVIDENCE.md` and `docs/LOW-CONNECTIVITY-TESTING.md`. Prototype diagnostics are not a substitute for independent verification or production approval.
