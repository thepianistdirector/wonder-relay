#!/usr/bin/env python3
"""Deterministic repository governance and metadata validator for Wonder Relay."""

from __future__ import annotations

import argparse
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

ALLOWED_DIFFICULTIES = {"easy", "medium", "hard"}


def load_json(path: pathlib.Path, errors: list[str]) -> Any:
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except FileNotFoundError:
        errors.append(f"Missing JSON file: {path.relative_to(REPO_ROOT)}")
        return None
    except json.JSONDecodeError as exc:
        errors.append(f"Invalid JSON in {path.relative_to(REPO_ROOT)}: {exc}")
        return None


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


def validate_quests(path: pathlib.Path, errors: list[str]) -> int:
    data = load_json(path, errors)
    if data is None:
        return 0
    if not isinstance(data, dict):
        errors.append("tanduna/quests.json must be a JSON object")
        return 0
    quests = data.get("quests")
    if not isinstance(quests, list) or len(quests) < 6:
        errors.append("tanduna/quests.json must contain a 'quests' array with at least 6 quests")
        return 0

    seen_ids: set[str] = set()
    for idx, quest in enumerate(quests):
        prefix = f"tanduna/quests.json quests[{idx}]"
        if not isinstance(quest, dict):
            errors.append(f"{prefix} must be an object")
            continue
        qid = quest.get("id")
        if not isinstance(qid, str) or not qid.strip():
            errors.append(f"{prefix} missing non-empty string 'id'")
        elif qid in seen_ids:
            errors.append(f"{prefix} duplicate quest id '{qid}'")
        else:
            seen_ids.add(qid)

        for field in ("title", "milestone", "objective", "test_command", "expected_deliverable"):
            val = quest.get(field)
            if not isinstance(val, str) or not val.strip():
                errors.append(f"{prefix} ({qid}) missing non-empty string '{field}'")

        diff = quest.get("difficulty")
        if diff not in ALLOWED_DIFFICULTIES:
            errors.append(
                f"{prefix} ({qid}) difficulty must be one of {sorted(ALLOWED_DIFFICULTIES)}, got {diff!r}"
            )

        for list_field in ("acceptance_criteria", "scope_paths"):
            val = quest.get(list_field)
            if not isinstance(val, list) or not val or not all(isinstance(x, str) and x.strip() for x in val):
                errors.append(f"{prefix} ({qid}) '{list_field}' must be a non-empty list of strings")

    return len(quests)


def main() -> int:
    parser = argparse.ArgumentParser(description="Validate Wonder Relay repo governance and metadata.")
    parser.add_argument(
        "--require-quests",
        action="store_true",
        help="Fail if tanduna/quests.json is missing.",
    )
    args = parser.parse_args()

    errors: list[str] = []

    for rel in REQUIRED_FILES:
        if not (REPO_ROOT / rel).is_file():
            errors.append(f"Missing required file: {rel}")

    validate_license(errors)

    for rel in REQUIRED_JSON_FILES:
        path = REPO_ROOT / rel
        if path.is_file():
            parsed = load_json(path, errors)
            if rel == ".github/review-models.json" and parsed is not None:
                validate_review_models(parsed, errors)

    quests_path = REPO_ROOT / "tanduna" / "quests.json"
    quest_count = 0
    if quests_path.is_file() or args.require_quests:
        quest_count = validate_quests(quests_path, errors)

    if errors:
        print("FAIL: repository validation failed:", file=sys.stderr)
        for err in errors:
            print(f"  - {err}", file=sys.stderr)
        return 1

    print(
        f"OK: repository validation passed ({len(REQUIRED_FILES)} required files, "
        f"{len(REQUIRED_JSON_FILES)} JSON manifests, {quest_count} quests checked)"
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())
