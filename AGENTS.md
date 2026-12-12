# Wonder Relay — Agent Operating Guide

This repository is the open-source home of **Wonder Relay** (`github.com/thepianistdirector/wonder-relay`), licensed under **GNU AGPL-3.0**.

## Owner-confirmed direction (2026-12-08)

- **12-month north star:** An instantly playable web co-op game (TypeScript + HTML5 Canvas) with a simple constrained remix editor and shareable remixable chapter chains via packages/links. `(owner: 2026-12-08-wonder-relay-wonder-relay-north-star-f1cfd0)`
- **Ambition bar:** Pursue a bold, concrete, outcome-driven 12-month vision and full 4-quarter roadmap (M1–M8 in `ROADMAP.md`)—turning co-op play into a global, open-source creative relay of verified, remixable worlds—with small scoped quests laddering directly up to it. `(owner: 2026-12-08-wonder-relay-wonder-relay-ambition-directiv-28c0a5)`
- **First users and contributors:** 2–4 friends/couples playing in the browser, plus indie TypeScript/web developers and puzzle designers contributing pieces, rooms, and fixes. `(owner: 2026-12-08-wonder-relay-wonder-relay-audience-ea808d)`
- **First release (v0.1) proof:** Two players solve three cooperative toy-physics rooms, edit one room in a constrained editor, and export a package that another group plays without friction. `(owner: 2026-12-08-wonder-relay-wonder-relay-v01-proof-295723)`
- **Scope boundary:** No marketplaces, speculative economies, or AI-generated worlds. Basic accounts and a hosted public gallery **are** in scope from v0.1. `(owner: 2026-12-08-wonder-relay-wonder-relay-out-of-scope-782c81)`
- **Public repo CI runner:** Because `wonder-relay` is public, GitHub Actions CI runs on GitHub's free `ubuntu-latest` hosted runners (not InstaBox), and builds/tests run in CI or on an approved cloud box rather than on the local Mac. `(owner: 2026-12-08-wonder-relay-wonder-relay-ci-runner-7bd572, 2026-12-07-global-heavy-commands-off-mac-291c70)`

## Architecture & Stack

- **Game client & editor (`src/client/`, `src/editor/`):** TypeScript, HTML5 Canvas, Vite, Vitest.
- **Core simulation (`src/engine/`):** Pure deterministic tick-based 2D toy-physics and contraption logic with zero DOM dependency so headless replay tests, multiplayer authority, verified completion proofs, and editor diagnostics share the exact same rules.
- **Multiplayer, accounts & public gallery (`src/net/`, `src/server/`):** TypeScript WebSocket room sync (expanding to live co-op editing in Q2) + lightweight HTTP/JSON API for basic accounts, public gallery discovery, and self-hostable federation (Q4).
- **Portable packages & trails (`src/packages/`):** Bounded, schema-versioned JSON room packages and branching trail manifests with attribution/remix provenance and non-destructive validation.

## Development Workflow

1. **One task, one worktree, one branch, one PR.** Never commit directly to `main` or force-push `main`.
2. **Test first:** Write or run a failing acceptance check before implementing, and include the trimmed red/green output in the PR proof note.
3. **Heavy commands off the Mac:** Run builds, test suites, typechecks, and browser tests in GitHub Actions CI (`ubuntu-latest`) or on a cloud box, never on the local Mac `(owner: 2026-12-07-global-heavy-commands-off-mac-291c70, 2026-12-08-wonder-relay-wonder-relay-ci-runner-7bd572)`.
4. **Cross-family review gate:** Every PR carries `Built-by: <executed-model-id>` in its body and requires two independent cross-family `APPROVE` verdict comments (`<!-- review-bound v1 -->`) bound to the current head SHA, target and merge base, plus green CI, before merge. Any PR modifying `.github/workflows/review-bound.yml` or `.github/review-models.json` must also be manually inspected by the root before merge.
   - **Before any audit** run `node scripts/review-preflight.cjs PR_NUMBER OWNER_COMMENT_ID` from trusted default-branch code. Stop unless the [live consumer, eligible models and owner receipt path](docs/review-bound.md) pass for the current head and merge base. Never start a fourth round.
5. **Repository checks:**
   - Governance & quest manifest check: `python3 scripts/validate_repo.py`
   - Validator unit tests: `python3 -m unittest discover -s scripts -v`
   - TypeScript workspace: `npm run typecheck`, `npm test`, `npm run build`
6. **State tracking:** Update `PROGRESS.md` inside each PR that changes project state, record owner-only decisions or unmet prerequisites in `BLOCKERS.md`, and keep task contracts in the active tracking GitHub issue.

## Hard Guardrails

- Keep **AGPL-3.0** intact; never alter license terms.
- Never commit secrets, tokens, or private user data.
- Never incur spend, purchase services, call paid APIs, or publish external announcements without explicit owner approval.
- Do not change GitHub repository settings.
- Write all code, documentation, issues, PRs, and commit messages in English.
