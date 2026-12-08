# Wonder Relay — Progress Log

## Current Status (2026-12-08)

- **Stage:** Contributor-ready launch baseline (Q1 / v0.1 *Play, Remix, Pass It On* underway).
- **Owner direction locked:** Bold 12-month web co-op creative relay vision (TypeScript + HTML5 Canvas, GNU AGPL-3.0, Q1–Q4 / M1–M8), targeting 2–4 friends/couples and indie TS/web contributors; v0.1 proves 3 co-op toy-physics rooms + constrained remix editor + portable packages + basic accounts & hosted public gallery; marketplaces and AI-generated worlds remain explicitly out of scope; public repo CI runs on GitHub's free `ubuntu-latest` runners.
- **License check:** `gh api repos/thepianistdirector/wonder-relay/license --jq .license.spdx_id` returns `AGPL-3.0` on `main`.
- **Tracking issue:** [#1 Wonder Relay v0.1 Execution Plan & Task Contracts](https://github.com/thepianistdirector/wonder-relay/issues/1).

## Completed Milestones

- Founding vision, concept art, legacy planning archive, and validation skill published on `main` (`4259163`).
- **T1 ([#2](https://github.com/thepianistdirector/wonder-relay/pull/2), `273a932`):** Repository governance (`AGENTS.md`, `PROGRESS.md`, `BLOCKERS.md`), deterministic repo validation (`scripts/validate_repo.py` + unit tests), GitHub Actions CI, and `review-bound` verification workflow.
- **T2 ([#3](https://github.com/thepianistdirector/wonder-relay/pull/3)):** Ambitious 12-month quarterly `ROADMAP.md` (M1–M8), updated `README.md`, `AGENTS.md`, `CONTRIBUTING.md`, `TASKS.md` superseded banner, 12 scoped contributor quests in `tanduna/quests.json` with validator/tests, and `review-bound.yml` public-repo trigger fix.

## Up Next

- Mirror all 12 quests from `tanduna/quests.json` to GitHub Issues labeled `quest` (and `good first issue` for zero-prerequisite starter quests), and publish to `tanduna.com` once MCP access is live.
- **T3–T9 (Q1 / v0.1):** Three-room design spec & TS/Vite/Vitest scaffold, deterministic 2D toy-physics simulation, 3-room starter adventure Canvas client, authoritative WebSocket co-op sync, constrained remix editor, portable room packages, and basic accounts + hosted public gallery.
