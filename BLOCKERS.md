# Wonder Relay — Blockers

Entries below require action or a decision from the repository owner (Lucas). Remove an entry once resolved.

## 2026-12-08 — InstaBox GitHub App installation for Wonder Relay CI (if migration desired)
Task/PR: [#2](https://github.com/thepianistdirector/wonder-relay/pull/2)   Branch: task/T1
Blocked on: Installing the InstaBox GitHub App on `thepianistdirector/wonder-relay` (and configuring external fork approval policy) requires repo settings access, which agents cannot change. Currently 0 InstaBox runners are registered, so `ci.yml` uses free public `ubuntu-latest` to avoid 24-hour queued jobs and zero InstaBox starts.
Options: (a) Keep free public `ubuntu-latest` for this open-source repo / (b) Install the InstaBox GitHub App on `wonder-relay` so a follow-up PR can migrate heavy non-fork CI jobs to `instabox-medium`.   Recommendation: (a) for cheap public validation, or (b) once heavy Node/browser CI suites warrant it.
Evidence: `gh api repos/thepianistdirector/wonder-relay/actions/runners` returned `total_count: 0`; repo is public (`private: false`).

## 2026-12-08 — Publish Wonder Relay project and quests to tanduna.com via MCP
Task/PR: T2 / Tanduna launch (~18:45Z)   Branch: main
Blocked on: `tanduna.*` MCP tools are not yet connected in this session; waiting for the root launch thread to notify when MCP access to tanduna.com is ready.
Options: (a) Wait for root thread notification and publish via `tanduna.*` MCP tools / (b) Keep quests authored in `tanduna/quests.json` and matching GitHub issues ready for immediate sync once MCP is live.   Recommendation: (b) now, then execute (a) immediately upon notification.
Evidence: Current tool declarations do not include `tanduna.*` MCP tools yet; brief instructs not to block on it and to keep quests in repo + GitHub issues first.
