# Wonder Relay — Progress Log

## Return journey · round four

Main remains `e830ecd4`. The [playable stack](https://github.com/thepianistdirector/wonder-relay/pull/29) builds on #21. Drafts #23–29 cover the shared pickup, visible signals, local suggestions, CLI/API/MCP parity, a private reply book, delayed author review and a post-win comparison. The [roadmap](ROADMAP.md) maps six demos and eight milestones to a single set of contracts. All 36 active task IDs and revision hashes matched the authenticated snapshot. No claims, completions or edits were sent to Tanduna.

At `aef2b23`, 51 TypeScript tests passed. Scripted Chromium completed all three rooms. Two browser profiles sent different responses after the original server stopped. A fresh client replayed the scripted routes to matching final states and rejected a damaged book without losing a move. A separate script closed the editor, restored a private copy and refused a stale suggestion. The solution stayed out of player exports. These local results cannot establish independent hosting, accessible use by a person or a time to discovery.

## December 11 review

[PR #17](https://github.com/thepianistdirector/wonder-relay/pull/17) supplied the concept illustrations and earlier plan. Its 57 records predate the latest public replacements. The revised [manifest](tanduna/quests.json) retains 49 replacements and three later proposals separately from 36 open contracts. No game milestone has been certified. See the [demo checks](ROADMAP.md) and [access limits](BLOCKERS.md).

## Submitted work · December 12

| Draft | What to check | Evidence in Cloud |
| --- | --- | --- |
| [#19 · WR-Q64](https://github.com/thepianistdirector/wonder-relay/pull/19) | Seat state, input validation, board text and hash | Nine focused tests on `8515af0` |
| [#20 · WR-Q70](https://github.com/thepianistdirector/wonder-relay/pull/20) | Reject a broken edit and fork after undo | Four focused tests on `d50eff8` |
| [#21 · Clockwork demo](https://github.com/thepianistdirector/wonder-relay/pull/21) | Combine #19 and #20 for a local two-seat pass | 31 TypeScript tests on `8345770`. Chromium finished the changed route in separate file and link sessions |
| [#22 · WR-Q02](https://github.com/thepianistdirector/wonder-relay/pull/22) | Follow a gate by letter, shape and pattern | Five token pairs checked on `523c723` |

These are unmerged proposals. The three quest drafts stay inside their published path lists. Neither a draft nor an automated browser pass establishes completion on Tanduna. The demo is an integration experiment. The remaining contracts still require merged prerequisites.

## Baseline on main (2026-12-11)

- **Stage:** Contributor-ready launch baseline merged; Q1 / v0.1 (*Play, Remix, Pass It On*) M1 TypeScript + HTML5 Canvas implementation underway.
- **Owner direction locked:** Bold 12-month web co-op creative relay vision (TypeScript + HTML5 Canvas, GNU AGPL-3.0, Q1–Q4 / M1–M8), targeting 2–4 friends/couples and indie TS/web contributors; v0.1 proves 3 co-op toy-physics rooms + constrained remix editor + portable packages + basic accounts & hosted public gallery; marketplaces and AI-generated worlds remain explicitly out of scope; public repo CI runs on GitHub's free `ubuntu-latest` runners.
- **License check:** `gh api repos/thepianistdirector/wonder-relay/license --jq .license.spdx_id` returns `AGPL-3.0` on `main`.
- **Tracking issue:** [#1 Wonder Relay v0.1 Execution Plan & Task Contracts](https://github.com/thepianistdirector/wonder-relay/issues/1).

## Completed Milestones

- Founding vision, concept art, legacy planning archive, and validation skill published on `main` (`4259163`).
- **T1 ([#2](https://github.com/thepianistdirector/wonder-relay/pull/2), `273a932`):** Repository governance (`AGENTS.md`, `PROGRESS.md`, `BLOCKERS.md`), deterministic repo validation (`scripts/validate_repo.py` + unit tests), GitHub Actions CI, and `review-bound` verification workflow.
- **T2 ([#3](https://github.com/thepianistdirector/wonder-relay/pull/3), `a2fbd79`):** Ambitious 12-month quarterly `ROADMAP.md` (M1–M8), updated `README.md`, `AGENTS.md`, `CONTRIBUTING.md`, `TASKS.md` superseded banner, 12 scoped contributor quests in `tanduna/quests.json` (mirrored to GitHub Issues labeled `quest` / `good first issue`), and quest schema validation.
- **T3 ([#16](https://github.com/thepianistdirector/wonder-relay/pull/16)):** Three-room cooperative design spec (`docs/design/three-room-adventure.md`), TypeScript + Vite + Vitest workspace (`package.json`, `tsconfig.json`, `vite.config.ts`, `index.html`), strict bounded room schema validator (`src/engine/schema.ts`) with unit tests (`tests/schema.test.ts`), and Node typecheck/test/build steps in CI.

## Archived launch checklist · December 8

This original checklist records intent before publication. The project and quests are now public. Use the current manifest for paths and the release blockers for synchronization status.

- **T4:** Deterministic 2D toy-physics and cooperative contraption simulation (`src/engine/sim.ts`).
- **T5:** Authored 3-room starter adventure (`src/content/starter-adventure.ts`) and playable HTML5 Canvas client (`src/client/`).
- **T6–T9:** Authoritative WebSocket co-op sync, constrained remix editor, portable share/replay packages, and basic accounts + hosted public gallery.
- Publish project and quests to `tanduna.com` once MCP access is live (tracked in `BLOCKERS.md`).
