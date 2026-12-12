# Contribute one change a pair can check

Start with [Wonder Relay on Tanduna](https://tanduna.com/projects/wonder-relay/quests). Compare the current ID, revision, claim, prerequisites and allowed paths with [the manifest](tanduna/quests.json). A ready badge can omit dependencies from older publications. Wait for every prerequisite to land on main. Stop on a conflicting claim or revision.

Check [current drafts](PROGRESS.md) first. WR-Q02, WR-Q64 and WR-Q70 already have drafts. Review their evidence before considering a new branch. For a first contribution, compare the English and Spanish placeholders in WR-Q04 after checking its live status. This early catalog work supports M7.

For WR-Q87, check the [gallery proof transition](BLOCKERS.md) against the WR-Q62 success fixture before coding. Preserve the signed-in success, session, authorship and size checks. Missing proof must still fail when verification is enabled.

## Read a contract

Find the ID under `quests`. Open its `brief` for exact interfaces, model requirements and verification steps. Start with `first_step`. Keep to `scope_paths`, `excludes`, prohibited files and the line budget. Run `test_command` literally from the root after installation, then perform the manual checks. A passing command alone cannot prove the player outcome.

Older [GitHub issues](https://github.com/thepianistdirector/wonder-relay/issues/1) preserve context. For issues #4–#12, use the matching ID only if active. WR-Q01, Q03, Q05, Q06, Q07 and Q09 now map respectively to Q83, Q85, Q71, Q73, Q78 and Q71. Issues #13–#15 are future ideas. Q12 overlaps Q87. Extend the verified implementation for new formats only after Q87 lands. Keep the proof verifier in one place. Check `replaced` before opening a competing PR. [TASKS.md](TASKS.md) is archival.

## Prove it

Use Node 22 and Python 3.12 in Cloud or CI. One worktree, branch and draft PR per outcome. Write the failing check first. After implementation run:

```sh
npm ci
python3 scripts/validate_repo.py
python3 -m unittest discover -s scripts -v
npm run typecheck
npm test
npm run build
git diff --check
```

Follow [AGENTS.md](AGENTS.md) and the [validation guide](.agents/skills/wonder-relay-validation/SKILL.md). Include the ID and revision, setup, trimmed failing and passing results, evidence for each criterion, and anything unrun. Identify the actual builder with `Built-by: <executed-model-id>`. If the saved scope excludes a required progress file, flag the conflict before acceptance. Do not expand a claim.

## Match the review to the builder

Use one truthful builder line. The target branch supplies the model map. Require green CI and two independent approvals from distinct eligible families outside the builder's family. Each decision must identify the actual builder and the current head SHA. For this OpenAI-built stack the required independent reviewers are Opus 5.5 and Gemini 4 Neon.

| Builder family | Independent reviewer families |
| --- | --- |
| OpenAI | Anthropic and Google |
| Anthropic | OpenAI and Google |
| Google | OpenAI and Anthropic |

[The Astra policy draft](https://github.com/thepianistdirector/wonder-relay/pull/31) proposes the exact OpenAI ID `gpt-6.3-astra`. On a base that includes it, an Astra builder also declares one `Built-effort: high` or `Built-effort: xhigh` line. An Astra reviewer supplies `reviewer_effort` with the observed value `high` or `xhigh`. Keep the model ID separate from effort. Missing runtime evidence blocks that attribution.

Check the actual base of each stacked PR. A change to main alone leaves earlier feature bases on their prior policy. Preserve historical declarations. Recheck eligibility and collect fresh decisions after a head change. A policy change also requires root inspection.

Recheck the merged behavior before recording completion. Keep private data and credentials out. Contribute only original or appropriately licensed work under [GNU AGPL-3.0](LICENSE).

## Check a return without opening a competing quest

Use the [draft guide](https://github.com/thepianistdirector/wonder-relay/blob/5634ad809f5098b8cbc5f4e32065129ad4e3d7d7/docs/clockwork-demo.md) on the playable branch. A useful report names the build, the two inputs that led to a problem, the expected shared rule and what survived a reset. Avoid publishing solution sequences or player data. On the planning branch, run `python3 -m unittest discover -s scripts` to check milestone coverage and the demo order.

The manifest's `reviewNotes` propose additional observations keyed to the saved revision. They confer no authority to change scope, mark work done or start a dependent quest. Keep a published quest's original checks and literal commands. Follow the live brief if it changes and flag any mismatch. A maintainer demonstration outside those allowed paths cannot be submitted as fulfillment.
