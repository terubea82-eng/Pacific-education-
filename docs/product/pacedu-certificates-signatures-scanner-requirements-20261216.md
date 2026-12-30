# PacEdu certificate, signature and scanner requirements

**Status:** Staged product requirements — not implemented, not release-approved  
**Date:** 16 December 2026  
**Scope:** Certificate generation, signing and supporting-document capture across the PacEdu pilot/production readiness work.

These requirements are additive. They do not authorize changes to production, learner records, Firebase data, Pages publication or APK distribution.

## 1. Certificates identify the school and country

Every generated certificate must visibly include:
- The issuing school or institution's official name.
- The country in which the school is located (for example, Fiji), written as a country name rather than only a code or flag.
- Learner/recipient name, certificate or achievement title, award/achievement description, issue date, and issuing authority/role where applicable.
- A clear distinction between a school-issued certificate and a PacEdu-generated participation/completion record. PacEdu must not imply government or Ministry accreditation unless independently verified and authorized.

Implementation and data rules:
- Source the school name and country from the authorized school/institution profile, not a guessed location or device location.
- Require the school name and country before issuing a certificate; show a clear missing-information state instead of silently omitting either field.
- Preserve the exact approved spelling and allow authorized correction with an audit trail.
- Include a preview and print/download layout check so names, country and signatures are not clipped on mobile or paper.
- Do not add a Ministry seal, government crest or other official mark without documented authorization.

## 2. Signature boxes

Provide clear signature areas on certificate and relevant approval/record forms:
- A touch-friendly signature box for signing with a finger or stylus.
- Identify the signer by printed name and role (for example, teacher, principal, parent/guardian, or learner where appropriate).
- Capture the signing date/time and the document/certificate reference.
- Provide a clear, accessible clear-and-redraw action and a non-drawn alternative where appropriate (typed name plus explicit confirmation).
- Show who is expected to sign; do not treat an empty box as signed.
- Keep signatures linked to the exact version of the document that was signed; later edits must invalidate or visibly require a new signature.
- Record consent/authority for collecting a signature and restrict access to authorized roles.

Security and privacy:
- Treat signature images and identifying details as sensitive personal information.
- Do not expose signatures in public certificate verification pages or unrelated learner views.
- Define retention, export and deletion rules before production use.
- A captured signature is evidence of a recorded action, not by itself proof of identity, legal validity or informed consent.

## 3. Scanner and camera capture

Add an accessible scanner/capture workflow to attach supporting items such as:
- School stamps and authorized seals.
- Photos of learner work, projects, activities or approved evidence.
- Paper forms, letters, certificates and other supporting documents.

Minimum workflow:
1. Ask for camera permission only when the user starts capture; explain why it is needed.
2. Offer camera capture and, where supported, image/file selection as alternatives.
3. Preview the capture before saving; allow retake, crop, rotate and remove.
4. Preserve the original capture; any crop/adjustment must create a derivative rather than silently overwrite the original.
5. Attach a record type, date, school/class/subject context where applicable, uploader identity and review status.
6. Support offline capture with a visible pending-sync state and safe retry; never report upload/sync success until confirmed.
7. Provide keyboard/screen-reader labels and large touch targets; avoid relying on colour alone.
8. Clearly distinguish a submitted image from a verified stamp, approved document or authenticated original. Teacher/authorized reviewer confirmation is required.

Safety and privacy:
- Do not automatically treat a photographed stamp or seal as authentic or reproduce it on certificates.
- Restrict capture, viewing and export by role; obtain required learner/guardian consent before collecting identifiable photos.
- Avoid capturing unrelated people or background personal information; provide delete/reject controls under the approved retention policy.
- Validate file type and size, protect uploads in transit and at rest, and test camera denial, offline operation, quota limits and interrupted uploads.
- No image or signature should be uploaded to Firebase or another service in tests using real learner data; use synthetic fixtures.

## 4. Acceptance gates

Before pilot acceptance:
- Certificate preview tests confirm school name and country appear on every certificate and remain readable on phone and print layouts.
- Required fields block issue when the school name or country is missing.
- Signature tests cover draw, clear, redraw, typed alternative, signer role, timestamp and document-version binding.
- Scanner tests cover camera permission granted/denied, retake, crop/rotate, file selection, offline queue, retry, interrupted upload and removal.
- Accessibility review covers screen reader labels, keyboard/touch operation and large targets.
- Privacy/security review approves permissions, consent, role access, retention, export and deletion.
- Android WebView testing confirms capture and signature flows on the supported device, including force-stop/restart and offline recovery.

**Release status:** These are requirements only. No feature implementation, certificate issuance, signature collection, scanner upload, production data change or release approval is implied by this document.
