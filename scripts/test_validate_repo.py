#!/usr/bin/env python3
"""Unit tests for scripts/validate_repo.py."""

from __future__ import annotations

import contextlib
import io
import json
import pathlib
import sys
import tempfile
import unittest
from unittest import mock

import validate_repo


def _make_sample_quests(count: int = 6) -> dict:
    return {
        "schemaVersion": "1.0",
        "project": {
            "slug": "wonder-relay",
            "name": "Wonder Relay",
            "repository": "https://github.com/thepianistdirector/wonder-relay",
            "license": "AGPL-3.0",
        },
        "quests": [
            {
                "id": f"WR-Q{i:02d}",
                "title": f"Sample quest {i}",
                "milestone": "M1",
                "difficulty": "easy",
                "good_first_issue": True,
                "objective": f"Deliver sample quest {i}.",
                "acceptance_criteria": ["Passes automated check."],
                "scope_paths": ["docs/**"],
                "test_command": "python3 scripts/validate_repo.py",
                "expected_deliverable": "Verified sample deliverable.",
                "depends_on": [],
            }
            for i in range(1, count + 1)
        ],
    }


class ValidateRepoTest(unittest.TestCase):
    def _make_valid_repo(self, root: pathlib.Path) -> None:
        (root / ".github").mkdir(parents=True, exist_ok=True)
        for rel in validate_repo.REQUIRED_FILES:
            p = root / rel
            p.parent.mkdir(parents=True, exist_ok=True)
            if rel == "LICENSE":
                p.write_text(
                    "GNU AFFERO GENERAL PUBLIC LICENSE\nVersion 3, 19 November 2007\n",
                    encoding="utf-8",
                )
            elif rel == ".github/review-models.json":
                p.write_text(
                    '{"models":{"claude-opus-5-5":"anthropic","gpt-6.3-astra":"openai","gemini-4-neon":"google"}}\n',
                    encoding="utf-8",
                )
            elif rel == "tanduna/quests.json":
                p.write_text(json.dumps(_make_sample_quests()), encoding="utf-8")
            else:
                p.write_text("# placeholder\n", encoding="utf-8")
        for rel in validate_repo.REQUIRED_JSON_FILES:
            p = root / rel
            if not p.exists():
                p.parent.mkdir(parents=True, exist_ok=True)
                p.write_text("{}\n", encoding="utf-8")

    def _run_validator(self, root: pathlib.Path) -> tuple[int, str, str]:
        out, err = io.StringIO(), io.StringIO()
        with (
            mock.patch.object(validate_repo, "REPO_ROOT", root),
            mock.patch.object(sys, "argv", ["validate_repo.py"]),
            contextlib.redirect_stdout(out),
            contextlib.redirect_stderr(err),
        ):
            code = validate_repo.main()
        return code, out.getvalue(), err.getvalue()

    def test_valid_repo_passes(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            root = pathlib.Path(tmp)
            self._make_valid_repo(root)
            code, out, err = self._run_validator(root)
            self.assertEqual(code, 0, f"Unexpected stderr: {err}")
            self.assertIn("OK: repository validation passed", out)

    def test_missing_required_json_manifest_fails(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            root = pathlib.Path(tmp)
            self._make_valid_repo(root)
            (root / "project-plan.json").unlink()
            code, _, err = self._run_validator(root)
            self.assertNotEqual(code, 0, "Missing required JSON manifest must fail validation")
            self.assertIn("project-plan.json", err)

    def test_astra_replacement_is_exact(self) -> None:
        for change in ({"gpt-6.3-astra": "google"}, {"gpt-6.2-astra": "openai"}):
            with self.subTest(change=change):
                errors = []
                models = {**validate_repo.REQUIRED_REVIEW_MODELS, **change}
                validate_repo.validate_review_models({"models": models}, errors)
                self.assertTrue(errors)

    def test_null_review_models_json_fails(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            root = pathlib.Path(tmp)
            self._make_valid_repo(root)
            (root / ".github/review-models.json").write_text("null\n", encoding="utf-8")
            code, _, err = self._run_validator(root)
            self.assertNotEqual(code, 0, "JSON null in review-models.json must fail validation")
            self.assertIn("review-models.json", err)

    def test_null_project_plan_json_fails(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            root = pathlib.Path(tmp)
            self._make_valid_repo(root)
            (root / "project-plan.json").write_text("null\n", encoding="utf-8")
            code, _, err = self._run_validator(root)
            self.assertNotEqual(code, 0, "JSON null in project-plan.json must fail validation")
            self.assertIn("project-plan.json", err)

    def test_missing_quests_manifest_fails(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            root = pathlib.Path(tmp)
            self._make_valid_repo(root)
            (root / "tanduna/quests.json").unlink()
            code, _, err = self._run_validator(root)
            self.assertNotEqual(code, 0, "Missing tanduna/quests.json must fail validation")
            self.assertIn("tanduna/quests.json", err)

    def test_duplicate_quest_id_and_bad_difficulty_fail(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            root = pathlib.Path(tmp)
            self._make_valid_repo(root)
            broken = _make_sample_quests(6)
            broken["quests"][1]["id"] = broken["quests"][0]["id"]
            broken["quests"][2]["difficulty"] = ["easy"]
            broken["quests"][3]["milestone"] = "W9"
            (root / "tanduna/quests.json").write_text(json.dumps(broken), encoding="utf-8")
            code, _, err = self._run_validator(root)
            self.assertNotEqual(code, 0, "Duplicate quest ID and invalid fields must fail")
            self.assertIn("duplicate quest id", err)
            self.assertIn("difficulty", err)
            self.assertIn("milestone", err)


if __name__ == "__main__":
    unittest.main()
