import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SCRIPT = ROOT / "automation" / "production_release_gate.py"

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


def test_current_release_record_is_fail_closed_and_reports_all_missing_evidence():
    result = subprocess.run(
        [sys.executable, str(SCRIPT)],
        cwd=ROOT,
        capture_output=True,
        text=True,
    )
    output = result.stdout + result.stderr
    assert result.returncode != 0, (
        "Gate unexpectedly passed while production authorization is incomplete"
    )
    assert "STATUS: BLOCKED / FAIL-CLOSED" in output
    for key in REQUIRED:
        assert f"missing verified evidence: {key}" in output
    assert "explicit protected production authorization has not been recorded." in output
    assert "productionEligible is not true" in output


if __name__ == "__main__":
    test_current_release_record_is_fail_closed_and_reports_all_missing_evidence()
    print("production release gate fail-closed test: PASS")
