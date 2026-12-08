#!/usr/bin/env python3
"""Unit tests for scripts/validate_repo.py."""

from __future__ import annotations

import contextlib
import io
import pathlib
import sys
import tempfile
import unittest
from unittest import mock

import validate_repo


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
                    '{"models":{"claude-opus-5-5":"anthropic","gpt-6.2-astra":"openai","gemini-4-neon":"google"}}\n',
                    encoding="utf-8",
                )
            else:
                p.write_text("# placeholder\n", encoding="utf-8")
        for rel in validate_repo.REQUIRED_JSON_FILES:
            p = root / rel
            if not p.exists():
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


if __name__ == "__main__":
    unittest.main()
