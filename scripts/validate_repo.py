#!/usr/bin/env python3
"""Deterministic repository governance and metadata validator for Wonder Relay."""

from __future__ import annotations

import json
import pathlib
import sys
from typing import Any

REPO_ROOT = pathlib.Path(__file__).resolve().parent.parent

REQUIRED_FILES = [
    "AGENTS.md",
    "BLOCKERS.md",
    "CONTRIBUTING.md",
    "LICENSE",
    "PROGRESS.md",
    "README.md",
    "ROADMAP.md",
    ".github/review-models.json",
]

REQUIRED_JSON_FILES = [
    ".github/review-models.json",
    "project-plan.json",
    "task-contracts.json",
]

REQUIRED_REVIEW_MODELS = {
    "claude-opus-5-5": "anthropic",
    "gpt-6.2-astra": "openai",
    "gemini-4-neon": "google",
}

_LOAD_FAILED = object()


def load_json(path: pathlib.Path, errors: list[str]) -> Any:
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except FileNotFoundError:
        errors.append(f"Missing JSON file: {path.relative_to(REPO_ROOT)}")
        return _LOAD_FAILED
    except json.JSONDecodeError as exc:
        errors.append(f"Invalid JSON in {path.relative_to(REPO_ROOT)}: {exc}")
        return _LOAD_FAILED


def validate_review_models(data: Any, errors: list[str]) -> None:
    if not isinstance(data, dict) or not isinstance(data.get("models"), dict):
        errors.append(".github/review-models.json must contain a top-level 'models' object")
        return
    models = data["models"]
    for model_id, expected_family in REQUIRED_REVIEW_MODELS.items():
        if models.get(model_id) != expected_family:
            errors.append(
                f".github/review-models.json must map '{model_id}' to '{expected_family}'"
            )


def validate_license(errors: list[str]) -> None:
    license_path = REPO_ROOT / "LICENSE"
    if not license_path.exists():
        return
    text = license_path.read_text(encoding="utf-8")
    if "GNU AFFERO GENERAL PUBLIC LICENSE" not in text or "Version 3, 19 November 2007" not in text:
        errors.append("LICENSE must contain the GNU AGPL-3.0 text")


def main() -> int:
    errors: list[str] = []

    for rel in REQUIRED_FILES:
        if not (REPO_ROOT / rel).is_file():
            errors.append(f"Missing required file: {rel}")

    validate_license(errors)

    checked_manifests = 0
    for rel in REQUIRED_JSON_FILES:
        path = REPO_ROOT / rel
        parsed = load_json(path, errors)
        if parsed is not _LOAD_FAILED:
            if not isinstance(parsed, dict):
                errors.append(f"{rel} must contain a top-level JSON object")
                continue
            checked_manifests += 1
            if rel == ".github/review-models.json":
                validate_review_models(parsed, errors)

    if errors:
        print("FAIL: repository validation failed:", file=sys.stderr)
        for err in errors:
            print(f"  - {err}", file=sys.stderr)
        return 1

    print(
        f"OK: repository validation passed ({len(REQUIRED_FILES)} required files, "
        f"{checked_manifests} JSON manifests checked)"
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())
