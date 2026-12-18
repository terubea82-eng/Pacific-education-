"""Regression matrix for the fail-closed PacEdu production release gate.

These tests use temporary copies of the gate and synthetic authorization records.
They never modify the repository's real release authorization record.
"""
import json
import shutil
import subprocess
import sys
import tempfile
import unittest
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


def approved_record():
    return {
        "schema": "pacific-education-production-authorization/v1",
        "productionApproved": True,
        "productionEligible": True,
        "release_status": "APPROVED_FOR_RELEASE",
        "authorization_source": "protected-authorized-release-process",
        "evidence": {key: True for key in REQUIRED},
    }


def run_gate(record=None, raw=None, omit_record=False):
    """Run an isolated copy so tests cannot touch the real authorization file."""
    with tempfile.TemporaryDirectory() as directory:
        root = Path(directory)
        automation = root / "automation"
        release = root / "release"
        automation.mkdir()
        release.mkdir()
        isolated_script = automation / "production_release_gate.py"
        shutil.copy2(SCRIPT, isolated_script)

        auth = release / "production-authorization.json"
        if not omit_record:
            if raw is not None:
                auth.write_text(raw, encoding="utf-8")
            else:
                auth.write_text(json.dumps(record), encoding="utf-8")

        return subprocess.run(
            [sys.executable, str(isolated_script)],
            cwd=root,
            capture_output=True,
            text=True,
            check=False,
        )


class ProductionReleaseGateTests(unittest.TestCase):
    def test_current_repository_record_is_blocked(self):
        result = subprocess.run(
            [sys.executable, str(SCRIPT)],
            cwd=ROOT,
            capture_output=True,
            text=True,
            check=False,
        )
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("BLOCKED", result.stdout + result.stderr)

    def test_missing_authorization_file_is_blocked(self):
        result = run_gate(omit_record=True)
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("missing", result.stdout.lower())

    def test_malformed_json_is_blocked(self):
        result = run_gate(raw='{"productionApproved": ')
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("invalid", result.stdout.lower())

    def test_non_object_top_level_record_is_rejected(self):
        result = run_gate(raw="[]")
        self.assertNotEqual(result.returncode, 0)

    def test_approval_flag_must_be_boolean_true(self):
        for value in (False, None, 1, "true"):
            with self.subTest(value=value):
                record = approved_record()
                record["productionApproved"] = value
                result = run_gate(record=record)
                self.assertNotEqual(result.returncode, 0)
                self.assertIn("BLOCKED", result.stdout)

    def test_eligibility_flag_must_be_boolean_true(self):
        for value in (False, None, 1, "true"):
            with self.subTest(value=value):
                record = approved_record()
                record["productionEligible"] = value
                result = run_gate(record=record)
                self.assertNotEqual(result.returncode, 0)
                self.assertIn("BLOCKED", result.stdout)

    def test_every_required_evidence_item_is_mandatory(self):
        for key in REQUIRED:
            with self.subTest(evidence=key):
                record = approved_record()
                record["evidence"][key] = False
                result = run_gate(record=record)
                self.assertNotEqual(result.returncode, 0)
                self.assertIn(key, result.stdout)

    def test_evidence_values_must_be_boolean_true(self):
        for value in (False, None, 1, "true"):
            with self.subTest(value=value):
                record = approved_record()
                record["evidence"][REQUIRED[0]] = value
                result = run_gate(record=record)
                self.assertNotEqual(result.returncode, 0)
                self.assertIn(REQUIRED[0], result.stdout)

    def test_missing_evidence_object_is_blocked(self):
        record = approved_record()
        del record["evidence"]
        result = run_gate(record=record)
        self.assertNotEqual(result.returncode, 0)

    def test_malformed_evidence_shapes_do_not_pass(self):
        for evidence in (None, [], "verified"):
            with self.subTest(evidence=evidence):
                record = approved_record()
                record["evidence"] = evidence
                result = run_gate(record=record)
                self.assertNotEqual(result.returncode, 0)

    def test_authorization_source_must_match(self):
        record = approved_record()
        record["authorization_source"] = "manual-edit"
        result = run_gate(record=record)
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("authorization_source", result.stdout)

    def test_release_status_must_match(self):
        record = approved_record()
        record["release_status"] = "BLOCKED"
        result = run_gate(record=record)
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("release_status", result.stdout)

    def test_complete_synthetic_record_passes_gate(self):
        result = run_gate(record=approved_record())
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
        self.assertIn("APPROVED_FOR_RELEASE", result.stdout)


if __name__ == "__main__":
    unittest.main(verbosity=2)
