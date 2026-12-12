# Wonder Relay — Progress Log

## Current Status (2026-12-08)

- **Stage:** Contributor-ready launch baseline merged; Q1 / v0.1 (*Play, Remix, Pass It On*) M1 TypeScript + HTML5 Canvas implementation underway.
- **Owner direction locked:** Bold 12-month web co-op creative relay vision (TypeScript + HTML5 Canvas, GNU AGPL-3.0, Q1–Q4 / M1–M8), targeting 2–4 friends/couples and indie TS/web contributors; v0.1 proves 3 co-op toy-physics rooms + constrained remix editor + portable packages + basic accounts & hosted public gallery; marketplaces and AI-generated worlds remain explicitly out of scope; public repo CI runs on GitHub's free `ubuntu-latest` runners.
- **License check:** `gh api repos/thepianistdirector/wonder-relay/license --jq .license.spdx_id` returns `AGPL-3.0` on `main`.
- **Tracking issue:** [#1 Wonder Relay v0.1 Execution Plan & Task Contracts](https://github.com/thepianistdirector/wonder-relay/issues/1).

## Completed Milestones

- Founding vision, concept art, legacy planning archive, and validation skill published on `main` (`4259163`).
- **T1 ([#2](https://github.com/thepianistdirector/wonder-relay/pull/2), `273a932`):** Repository governance (`AGENTS.md`, `PROGRESS.md`, `BLOCKERS.md`), deterministic repo validation (`scripts/validate_repo.py` + unit tests), GitHub Actions CI, and `review-bound` verification workflow.
- **T2 ([#3](https://github.com/thepianistdirector/wonder-relay/pull/3), `a2fbd79`):** Ambitious 12-month quarterly `ROADMAP.md` (M1–M8), updated `README.md`, `AGENTS.md`, `CONTRIBUTING.md`, `TASKS.md` superseded banner, 12 scoped contributor quests in `tanduna/quests.json` (mirrored to GitHub Issues labeled `quest` / `good first issue`), and quest schema validation.
- **T3 ([#16](https://github.com/thepianistdirector/wonder-relay/pull/16)):** Three-room cooperative design spec (`docs/design/three-room-adventure.md`), TypeScript + Vite + Vitest workspace (`package.json`, `tsconfig.json`, `vite.config.ts`, `index.html`), strict bounded room schema validator (`src/engine/schema.ts`) with unit tests (`tests/schema.test.ts`), and Node typecheck/test/build steps in CI.
***

## Proposed Astra policy · December 12

Exactly one builder declaration is required. Conflicting lines previously used the first identity. Tests cover both orders and repeated identical lines.

The proposed OpenAI key is `gpt-6.3-astra`. Use the exact model ID in `Built-by` and declare its effort on a separate `Built-effort: high` or `Built-effort: xhigh` line. For an Astra reviewer, record the same effort values in `reviewer_effort`. Only report an observed run. The reader checks the declaration. It cannot attest to the runtime.

The base branch still controls eligibility. Keep historical records intact. A new head requires two independent approvals from different families outside the author's family. For an Astra author, the reader accepts one Anthropic entry and one Google entry, excluding the medium Neon ID. The project still requires independent Opus 5.5 and Gemini 4 Neon reviews for this stack. Check eligibility against the actual base before relying on any result. Keep green CI and root inspection of this policy change as separate requirements.

The previous reader rejected the proposed key. Replacing the key alone admitted missing effort. Run `npm test -- tests/review-policy.test.ts` to exercise the workflow script with synthetic events and an in-memory GitHub client. These tests issue no verdicts.

### Default-branch receipt check · draft

GitHub reported a startup failure for the earlier trigger. The previous reader also accepted votes without a common ancestor. The [proposed consumer](docs/review-bound.md) uses CI completion and PR comments on the default branch. It checks owner evidence, the live target, Git ancestry and independent families. A third-round correction records evidence without casting a vote.

The preflight blocks audit launch until the installed reader acknowledges the owner's model plan. Local fixtures exercise the new entry point without posting to GitHub. Earlier technical reports did not examine this change. Live execution, independent approvals and root inspection remain pending.

### Archived evidence reader · draft

The proposed [historical path](docs/review-bound.md#pinned-historical-reviews) checks four pinned candidates against original owner comments. It separates an unchanged reviewed head from a correction with one reviewed parent, three recorded rounds, a regression for every finding and successful CI. The fixtures exercise the workflow without issuing verdicts. The archive proves neither model identity nor effort. A generic builder declaration remains insufficient. The policy PR cannot use this path.

### Final policy corrections · draft

Regression fixtures reproduced the loss of withdrawals after deletion or marker removal and a missed stacked PR with an outdated cached target. The proposed reader now checks owner record continuity and live target branches. Only the installed default branch can issue a live result. These builder corrections supply no approval.

- **Depth pass (this PR):** plain-language README and ROADMAP with the next 3 months as seven waves, the 12-month quarters and the 3-year and 5-year vision; 49 quarter quests in `tanduna/quests.json` (schema 2, with waves and Tanduna task ids), published on Tanduna; four Codex-made project images in `docs/assets/` with prompts in `docs/assets/IMAGES.md`.

## Up Next

- Contributors and the maintainer work through waves 2 to 7 (see `ROADMAP.md`); wave 2 starts with `WR-Q13` (simulation state and input contract).
- March 2027: basic accounts and the public gallery (design note `WR-Q57`), completing v0.1.
