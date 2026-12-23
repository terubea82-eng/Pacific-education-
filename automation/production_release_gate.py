#!/usr/bin/env python3
"""Pacific Education production release gate.

CI control only. A passing build/preflight never authorizes production.
The gate is fail-closed and requires explicit, externally verified evidence
and explicit protected authorization before publication.
"""
from pathlib import Path
import json
import sys

ROOT = Path(__file__).resolve().parents[1]
AUTH = ROOT / "release" / "production-authorization.json"

REQUIRED = [
    "release_packet_generated",
    "curriculum_verified",
    "owner_approval_recorded",
    "database_verified",
    "authentication_verified",
    "hosting_verified",
    "security_reviewed",
    "privacy_reviewed",
    "safeguarding_reviewed",
    "accessibility_reviewed",
    "pilot_user_testing_completed",
    "payments_verified",
    "independent_release_authorization",
]


def blocked(reasons):
    print("Pacific Education production release gate")
    print("STATUS: BLOCKED / FAIL-CLOSED")
    for reason in reasons:
        print(f" - {reason}")


if not AUTH.is_file():
    blocked(["release/production-authorization.json is missing."])
    sys.exit(1)

try:
    data = json.loads(AUTH.read_text(encoding="utf-8"))
except (OSError, json.JSONDecodeError) as exc:
    blocked([f"authorization record is invalid: {exc}"])
    sys.exit(1)

if not isinstance(data, dict):
    blocked(["authorization record must be a JSON object."])
    sys.exit(1)

evidence = data.get("evidence")
if not isinstance(evidence, dict):
    evidence = {}

missing = [key for key in REQUIRED if evidence.get(key) is not True]
reasons = [f"missing verified evidence: {key}" for key in missing]

if data.get("productionApproved") is not True:
    reasons.append("explicit protected production authorization has not been recorded.")
if data.get("productionEligible") is not True:
    reasons.append("productionEligible is not true in the protected authorization record.")
if data.get("authorization_source") != "protected-authorized-release-process":
    reasons.append("authorization_source is not the protected authorized release process.")
if data.get("release_status") != "APPROVED_FOR_RELEASE":
    reasons.append("release_status is not APPROVED_FOR_RELEASE.")

if reasons:
    blocked(reasons)
    sys.exit(1)

print("STATUS: APPROVED_FOR_RELEASE evidence record present.")
print("NOTE: deployment must still use the protected production deployment workflow.")
