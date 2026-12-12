# Review evidence and the merge gate

Run the preflight from a trusted checkout of the default branch before starting an audit. A draft change to the reader cannot authorize itself. The coordinator owns receipt publication. A PR description, a digest in a table and a technical report have no voting power.

## Before starting a round

1. Verify the actual builder and effort from execution evidence. Keep previous credits intact. If the identity is unknown or unsupported, stop.
2. The repository owner records a `PREFLIGHT` plan on that PR using the receipt fields below. Wait for the default-branch reader to process the comment. The reader posts a **pending** status for a valid plan.
3. From a trusted checkout run `node scripts/review-preflight.cjs PR_NUMBER OWNER_COMMENT_ID` with an already authorized GitHub CLI. This command reads GitHub only. It checks the PR, current target and common ancestor, owner comment, status digest, workflow, event and completed consumer run on the current default tip. A nonzero exit blocks the audit. Reread after changes. Three rounds is the limit.
4. Keep ordinary CI, the two independent approval families and manual root inspection of policy changes. Passing preflight has no effect on those requirements.

## Owner records

Use one owner comment per record. The first line is the literal marker `<!-- review-bound v1 -->`. The rest is one fenced JSON object with the language tag `json`. Keep each key unique. Never include private conversations or identities. The reader checks the commenter's repository-owner ID and login against the event. The PR builder declaration can contradict a record and block it. It never grants eligibility.

| Field | Required value |
| --- | --- |
| `pr_number`, `round` | Current PR number and integer round from 1 through 3 |
| `head_sha`, `base_sha`, `merge_base_sha` | Full lower-case Git SHAs for the PR tip, its actual target tip and their common ancestor |
| `author_model`, `author_effort` | Exact executed ID. For `gpt-6.3-astra` use `high` or `xhigh`, matching the single `Built-effort` declaration |
| `verdict` | `PREFLIGHT`, `APPROVE`, a withdrawal such as `REJECT`, or `BUILDER_FIXED` |
| `reviewers` | For preflight only, two objects with exact `model` and `effort` (high or xhigh), each in a distinct family outside the builder's family |
| `evidence_id` | After preflight, the same verified 16–64 lower-case hexadecimal evidence digest or prefix for the round |
| `reviewer_model`, `reviewer_effort` | For a vote, the real independent reviewer ID. An Astra approval requires `high` or `xhigh`. A withdrawal clears that family even if effort is omitted |

The default-branch model map is authoritative. The map at the exact target SHA may exclude a model. It cannot introduce one. A new round clears previous votes. Repeated votes from one family count once. Preserve historical identities even when a newer map excludes them.

## Third-round correction

Only a complete, owner-attested `BUILDER_FIXED` record for round 3 can record a correction. It has no reviewer field. Include the actual prior results, including adverse and uncertain results. Do not infer a missing round.

- `history` contains exactly three entries in order. Each contains `round`, `reviewed_sha`, `base_sha`, `merge_base_sha`, the original `author_model` and matching effort, and `findings` with an `id` and `summary` per item. Include findings for any result other than APPROVE and CLEAR together.
- Each entry contains `opus` with model `claude-opus-5-5`, effort and the actual technical `verdict` (APPROVE, CHANGES or NEEDS_EVIDENCE). Include `astra` with model `gpt-6.3-astra`, effort and supplementary `outcome` (CLEAR, FINDINGS or UNVERIFIED). Both require high or xhigh effort. The consumer checks Git ancestry and each recorded common ancestor. The owner must verify the underlying evidence and labels.
- `corrections` covers every finding ID exactly once. Record the `id`, `change`, `before` and `after`. Each observation needs `sha`, `command`, `result` and `observation`. Demonstrate FAIL on the last reviewed SHA carrying that finding and PASS on the current corrected SHA.
- A valid correction by itself leaves review-bound pending. The two independent current-head approvals remain mandatory. The prior technical outcomes do not supply votes. Missing approvals at the cap leave integration blocked.

## Execution boundary

CI runs separately with read access. After CI completes, the default-branch workflow selects affected open PRs from the live API. PR comment creation, editing and deletion also trigger a fresh read. The status writer checks out only trusted files from the event's default-branch SHA. It uses no candidate checkout, dependency installation, cache or PR artifact. It rechecks the head and target before publishing. The coordinator must verify the exact refs again before integration.

Run `npm test -- tests/review-policy.test.ts tests/review-receipts.test.js` to exercise the reader, workflow entry and preflight against local fixtures. These tests never publish a status.
