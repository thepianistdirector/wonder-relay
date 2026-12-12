# Review evidence and the merge gate

Before spending or requesting any review, run the preflight from a trusted checkout of the default branch. A draft change to the reader cannot authorize itself. The coordinator owns receipt publication. A PR description, a digest in a table and a technical report have no voting power.

## Before starting a round

1. Verify the actual builder and effort from execution evidence. Keep previous credits intact. If the identity is unknown or unsupported, stop.
2. The repository owner records a `PREFLIGHT` plan on that PR using the receipt fields below. Wait for the default-branch reader to process the comment. The reader posts a **pending** status for a valid plan.
3. From a trusted checkout run `node scripts/review-preflight.cjs PR_NUMBER OWNER_COMMENT_ID` with an already authorized GitHub CLI. This command reads GitHub only. It requires existing owner access, an unlocked PR, local policy files identical to the current main commit and a plan still valid across all comment pages. It checks the PR, current target and common ancestor, owner comment, status digest, workflow, event and completed consumer run on the current default tip. A nonzero exit blocks the audit. Reread after changes. Three rounds is the limit.
4. Keep ordinary CI, the two independent approval families and manual root inspection of policy changes. Passing preflight has no effect on those requirements.

## Owner records

Use one unedited owner comment per record. The first line is the literal marker `<!-- review-bound v1 -->`. The rest is one fenced JSON object with the language tag `json`. Keep each key unique. Never include private conversations or identities. The reader checks the commenter's repository-owner ID and login against the event. The PR builder declaration can contradict a record and block it. It never grants eligibility.

| Field | Required value |
| --- | --- |
| `pr_number`, `round` | Current PR number and integer round from 1 through 3 |
| `head_sha`, `base_sha`, `merge_base_sha` | Full lower-case Git SHAs for the PR tip, its actual target tip and their common ancestor |
| `pr_body_sha256` | Full lowercase SHA-256 of the trimmed UTF-8 PR description, including the builder lines |
| `author_model`, `author_effort` | Exact executed ID. For `gpt-6.3-astra` use `high` or `xhigh`, matching the single `Built-effort` declaration |
| `verdict` | `PREFLIGHT`, `APPROVE`, a withdrawal such as `REJECT`, or `BUILDER_FIXED` |
| `reviewers` | For preflight only, two objects with exact `model` and `effort` (high or xhigh), each in a distinct family outside the builder's family |
| `evidence_id` | After preflight, the same verified 16–64 lower-case hexadecimal evidence digest or prefix for the round |
| `reviewer_model`, `reviewer_effort` | For a vote, the real independent reviewer ID. Every approval requires `high` or `xhigh`. The literal medium Neon ID cannot vote. A withdrawal clears that family even if effort is omitted |

The default-branch model map is authoritative. The map at the exact target SHA may exclude a model. It cannot introduce one. A new round clears previous votes. Repeated votes from one family count once. Preserve historical identities even when a newer map excludes them.

## Ordinary third-round correction

Only a complete, owner-attested `BUILDER_FIXED` record for round 3 can record a correction. It has no reviewer field. Include the actual prior results, including adverse and uncertain results. Do not infer a missing round.

- `history` contains exactly three entries in order. Each contains `round`, `reviewed_sha`, `base_sha`, `merge_base_sha`, the original `author_model` and matching effort, and `findings` with an `id` and `summary` per item. Include findings for any result other than APPROVE and CLEAR together.
- Each entry contains `opus` with model `claude-opus-5-5`, effort and the actual technical `verdict` (APPROVE, CHANGES or NEEDS_EVIDENCE). Include `astra` with model `gpt-6.3-astra`, effort and supplementary `outcome` (CLEAR, FINDINGS or UNVERIFIED). Both require high or xhigh effort. The consumer checks Git ancestry and each recorded common ancestor. The owner must verify the underlying evidence and labels.
- `corrections` covers every finding ID exactly once. Record the `id`, `change`, `before` and `after`. Each observation needs `sha`, `command`, `result` and `observation`. Demonstrate FAIL on the last reviewed SHA carrying that finding and PASS on the current corrected SHA.
- A valid correction by itself leaves review-bound pending. The two independent current-head approvals remain mandatory. The prior technical outcomes do not supply votes. Missing approvals at the cap leave integration blocked.

## Withdrawals and missing comments

Withdraw by appending an owner record. Leave every earlier record intact. A later legitimate vote must still meet the same round, scope, evidence and effort checks. Removing a withdrawal cannot reinstate an earlier approval.

For a blocked decision with readable records, the single `review-bound` status retains the PR number, record count and SHA-256 of the ordered owner records. A pending preflight keeps its existing ticket. A receipt edit or deletion reported by GitHub leaves a failure for that PR and head. Before accepting ordinary or archived evidence, the reader checks prior status history for missing or changed records. It also reads all pages of GitHub's PR comment deletion events, including events that preceded a queued run. These reads can only block a decision.

GitHub omits deleted bodies. During the evidence window, an owner deletion, a deletion of unknown authorship or an edited owner comment can therefore block reuse even if it concerned unrelated text. The window starts at the first owner record for this head or its referenced archived rounds. An incomplete history blocks verification. Preserve the records for the coordinator and keep integration on hold. Neither a fresh status nor a correction creates another review round.

## Execution boundary

CI runs separately with read access. After CI completes, the default-branch workflow selects affected open PRs from the live API. PR comment creation, editing and deletion also trigger a fresh read. The status writer checks out only trusted files from the event's default-branch SHA. It uses no candidate checkout, dependency installation, cache or PR artifact. Permissionless notifications cover PR edits, reopens and pushes to non-main branches that carry the metadata workflow. Main pushes run CI. The selector reads each distinct live target branch and includes children when the cached target is stale or the live lookup fails. The verifier independently resolves the target and merge base. It checks for ambiguous heads and rereads owner evidence, the default tip, target and PR before accepting a result. It emits one review-bound status per verified head. The coordinator must verify the exact refs again before integration.

Run `npm test -- tests/review-policy.test.ts tests/review-receipts.test.js` to exercise the reader, workflow entry and preflight against local fixtures. These tests never publish a status.

## Pinned historical reviews

This proposed reader adapts the [Build Commons contract](https://github.com/thepianistdirector/build-commons/blob/83ac4e327a241276479d77bacda5b25272d54f85/.github/review-bound.md). Only the four entries in the trusted [archive](../.github/grouped-reviews.json) can use this path. An empty archive grants nothing. The policy draft is excluded. An outage, missing reviewer or digest alone never qualifies a PR.

Before recording evidence, the owner must check the corresponding PR in every original private source, including the quota observation. Preserve the original author and effort. Only owner-authored, same-repository candidates with a verified `Built-by: gpt-6.3-astra` and one `Built-effort: high` or `Built-effort: xhigh` line qualify here. A generic `gpt-6` declaration cannot establish that identity. Never infer effort or relabel a historical record. The target model map can still veto eligibility. Do not start another review round to fill a gap.

### Wire format for the archive only

Use the owner marker and JSON fence above. Submit separate, original comments in chronological order on the same open PR. A missing, edited, duplicated or intervening owner record blocks verification. Preserve withdrawals. The reader resolves the numeric comment IDs itself. References to a report in the PR description carry no weight.

1. For each required round record Opus first, then Astra. Each record needs `round`, `head_sha`, `base_sha` **meaning the merge base in this format**, `pr_body_sha256`, `author_model`, `author_effort`, `reviewer_model`, `effort`, `verdict`, `findings`, `review_id` and `evidence_sha256`. Use high or xhigh effort and the exact IDs `claude-opus-5-5` and `gpt-6.3-astra`. Use the full provider digest for that round and role from `sources` as `review_id`. Use the full per-PR archive digest for `evidence_sha256` throughout. The body hashes in each pair must agree. Keep the findings as stable IDs. CHANGES, NEEDS_EVIDENCE and FINDINGS require IDs. APPROVE and CLEAR require empty arrays. UNVERIFIED cannot qualify.
2. Finish with an owner attestation without `reviewer_model`. Bind `repo`, `pull_number`, `target_sha` (live target tip), `head_sha` (candidate), `base_sha` (current merge base), `pr_body_sha256`, `author_model`, `author_effort`, `round` 3, `mode` equal to `neon-quota-outage`, `quota_evidence_sha256` and `evidence_sha256`. Both digests must match their distinct archive values.
3. For an unchanged head, supply the final pair only. Use `kind` equal to `grouped_review`, `verdict` equal to `RECORDED`, and `technical` and `supplementary` pointing to those two original comments. Both must bind the current body and reviewed tree. Only Opus APPROVE plus supplemental Astra CLEAR qualifies. CLEAR never counts as an independent vote.
4. For a correction, supply all six comments. Use `kind` equal to `builder_correction`, `verdict` equal to `BUILDER_FIXED` and three ordered `rounds`, each with `round`, `head_sha`, `base_sha`, `technical` and `supplementary`. The last reviewed pair must match the archived APPROVE and FINDINGS. Record the sole parent as `reviewed_parent`. Give descriptive `checks` and the GitHub Actions workflow run ID as `check_run_id`. The public GitHub read must confirm a completed, successful pull request run of this repository's CI workflow for this PR and exact corrected head. An unavailable read blocks the exception.
5. For every distinct finding include one entry in `fixes` with `id`, `finding`, `correction`, a regression command in `test` and two structured observations. Wonder Relay requires `before` and `after` objects with `sha`, `result` and `observation`. Show FAIL on the last reviewed commit carrying the finding and PASS on the candidate. The owner checks the actual results privately. The reader never runs commands from comments.

This path changes only the historical evidence accepted by the reader. Keep ordinary CI, current integration checks, Gauntlet, independent review requirements and manual inspection of policy changes. A status never grants permission to merge.
