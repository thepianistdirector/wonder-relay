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
    "tanduna/quests.json",
]

REQUIRED_JSON_FILES = [
    ".github/review-models.json",
    "project-plan.json",
    "task-contracts.json",
    "tanduna/quests.json",
]

REQUIRED_REVIEW_MODELS = {
    "claude-opus-5-5": "anthropic",
    "gpt-6.2-astra": "openai",
    "gemini-4-neon": "google",
}

ALLOWED_DIFFICULTIES = {"easy", "medium", "hard"}
ALLOWED_MILESTONES = {f"M{i}" for i in range(1, 9)}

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


def validate_review_models(data: dict[str, Any], errors: list[str]) -> None:
    models = data.get("models")
    if not isinstance(models, dict):
        errors.append(".github/review-models.json must contain a top-level 'models' object")
        return
    for model_id, expected_family in REQUIRED_REVIEW_MODELS.items():
        if models.get(model_id) != expected_family:
            errors.append(
                f".github/review-models.json must map '{model_id}' to '{expected_family}'"
            )


def validate_quests(data: dict[str, Any], errors: list[str]) -> int:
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

        for field in ("title", "objective", "test_command", "expected_deliverable"):
            val = quest.get(field)
            if not isinstance(val, str) or not val.strip():
                errors.append(f"{prefix} ({qid}) missing non-empty string '{field}'")

        milestone = quest.get("milestone")
        if not isinstance(milestone, str) or milestone not in ALLOWED_MILESTONES:
            errors.append(
                f"{prefix} ({qid}) milestone must be one of {sorted(ALLOWED_MILESTONES)}, got {milestone!r}"
            )

        diff = quest.get("difficulty")
        if not isinstance(diff, str) or diff not in ALLOWED_DIFFICULTIES:
            errors.append(
                f"{prefix} ({qid}) difficulty must be one of {sorted(ALLOWED_DIFFICULTIES)}, got {diff!r}"
            )

        gfi = quest.get("good_first_issue")
        if not isinstance(gfi, bool):
            errors.append(f"{prefix} ({qid}) 'good_first_issue' must be a boolean")

        deps = quest.get("depends_on")
        if not isinstance(deps, list) or not all(isinstance(x, str) and x.strip() for x in deps):
            errors.append(f"{prefix} ({qid}) 'depends_on' must be a list of non-empty strings")

        for list_field in ("acceptance_criteria", "scope_paths"):
            val = quest.get(list_field)
            if not isinstance(val, list) or not val or not all(isinstance(x, str) and x.strip() for x in val):
                errors.append(f"{prefix} ({qid}) '{list_field}' must be a non-empty list of strings")

    if data.get("schemaVersion") == 3 and not errors:
        validate_plan(data, errors)
    return len(quests)


def validate_plan(data: dict[str, Any], errors: list[str]) -> None:
    """Each active quest belongs to one demo and depends on earlier work."""
    quests = {q["id"]: q for q in data["quests"]}
    seen: set[str] = set()
    task_ids: set[str] = set()
    wave_keys: set[str] = set()
    for wave in data.get("waves", []):
        wave_key = wave.get("key")
        if not isinstance(wave_key, str) or not wave_key.strip() or wave_key in wave_keys:
            errors.append(f"Missing or duplicate demo key: {wave_key}")
        else:
            wave_keys.add(wave_key)
        if not wave.get("quests"):
            errors.append("Empty demo wave")
        for key in wave.get("quests", []):
            q = quests.get(key)
            if not q or key in seen or q.get("wave") != wave.get("key"):
                errors.append(f"{key}: invalid or duplicate demo assignment")
                continue
            if not set(q["depends_on"]) <= seen:
                errors.append(f"{key}: unknown, retired or out-of-order prerequisite")
            for field in ("first_step", "excludes", "revision_hash", "manual_checks"):
                if not q.get(field):
                    errors.append(f"{key}: missing {field}")
            seen.add(key)
    if seen != set(quests):
        errors.append("Every active quest must appear in a demo")
    for q in data["quests"] + data.get("replaced", []):
        task = q.get("tanduna_task_id")
        if not task or task in task_ids:
            errors.append(f"Missing or duplicate Tanduna ID: {task}")
        task_ids.add(task)
    replaced_ids: set[str] = set()
    for q in data.get("replaced", []):
        qid = q.get("id")
        if not isinstance(qid, str) or not qid.strip() or qid in replaced_ids:
            errors.append("Missing or duplicate replacement quest ID")
            continue
        replaced_ids.add(qid)
        if qid in quests or q.get("replaced_by") not in quests:
            errors.append(f"Invalid replacement for {qid}")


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
    quest_count = 0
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
            elif rel == "tanduna/quests.json":
                quest_count = validate_quests(parsed, errors)

    if errors:
        print("FAIL: repository validation failed:", file=sys.stderr)
        for err in errors:
            print(f"  - {err}", file=sys.stderr)
        return 1

    print(
        f"OK: repository validation passed ({len(REQUIRED_FILES)} required files, "
        f"{checked_manifests} JSON manifests, {quest_count} quests checked)"
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())
