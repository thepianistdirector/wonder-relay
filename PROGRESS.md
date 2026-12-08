# Wonder Relay — Progress Log

## Current Status (2026-12-08)

- **Stage:** Contributor-ready open-source baseline (T1 merged, T2 ready for merge); v0.1 TypeScript + HTML5 Canvas implementation starting next.
- **Owner direction locked:** Web co-op game (TypeScript + HTML5 Canvas), targeting 2–4 friends/couples and indie TS/web contributors; v0.1 proves 3 co-op toy-physics rooms + constrained remix editor + portable packages + basic accounts & hosted public gallery; marketplaces and AI-generated worlds are explicitly out of scope.
- **License check:** `gh api repos/thepianistdirector/wonder-relay/license --jq .license.spdx_id` returns `AGPL-3.0` on `main`.
- **Tracking issue:** [#1 Wonder Relay v0.1 Execution Plan & Task Contracts](https://github.com/thepianistdirector/wonder-relay/issues/1).

## Completed Milestones

- Founding vision, concept art, 6-wave proposal, and validation skill published on `main` (`4259163`).
- **T1 ([#2](https://github.com/thepianistdirector/wonder-relay/pull/2), `273a932`):** Repository governance (`AGENTS.md`, `PROGRESS.md`, `BLOCKERS.md`), deterministic repo validation (`scripts/validate_repo.py` + unit tests), GitHub Actions CI, and `review-bound` verification workflow.

## In Progress

- **T2:** Contributor-ready `ROADMAP.md` (12-month north star + M1–M6 observable outcomes), `README.md`, `CONTRIBUTING.md`, and 10 well-scoped contributor quests in `tanduna/quests.json` (with schema validation and tests).

## Up Next

- Mirror `tanduna/quests.json` to GitHub Issues labeled `quest` (and `good first issue` where apt) once T2 merges, and publish to `tanduna.com` once MCP access is live.
- **T3–T9:** Build v0.1 autonomously (3-room design spec & TS/Vite/Vitest scaffold, deterministic toy-physics simulation, starter adventure Canvas client, co-op sync, remix editor, portable packages, basic accounts & hosted public gallery).
