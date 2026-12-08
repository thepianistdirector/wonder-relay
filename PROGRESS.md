# Wonder Relay — Progress Log

## Current Status (2026-12-08)

- **Stage:** Transitioning from founding planning repository to contributor-ready open-source project and v0.1 implementation.
- **Owner direction locked:** Web co-op game (TypeScript + HTML5 Canvas), targeting 2–4 friends/couples and indie TS/web contributors; v0.1 proves 3 co-op toy-physics rooms + constrained remix editor + portable packages + basic accounts & hosted public gallery; marketplaces and AI-generated worlds are explicitly out of scope.
- **License check:** `gh api repos/thepianistdirector/wonder-relay/license --jq .license.spdx_id` returns `AGPL-3.0` on `main`.
- **Tracking issue:** [#1 Wonder Relay v0.1 Execution Plan & Task Contracts](https://github.com/thepianistdirector/wonder-relay/issues/1).

## Completed Milestones

- Founding vision, concept art, 6-wave proposal, and validation skill published on `main` (`4259163`).

## In Progress

- **T1:** Repository governance (`AGENTS.md`, `PROGRESS.md`, `BLOCKERS.md`), deterministic repo validation (`scripts/validate_repo.py`), GitHub Actions CI, and `review-bound` verification workflow.

## Up Next

- **T2:** Contributor-ready `ROADMAP.md`, `README.md`, `CONTRIBUTING.md`, `tanduna/quests.json` (10 scoped quests), and matching GitHub issues.
- **T3–T9:** v0.1 implementation (3-room design spec, TS/Canvas scaffold, deterministic toy-physics simulation, starter adventure client, co-op sync, remix editor, portable packages, basic accounts & hosted public gallery).
