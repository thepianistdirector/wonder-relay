# Wonder Relay — Agent Operating Guide

This repository is the open-source home of **Wonder Relay** (`github.com/thepianistdirector/wonder-relay`), licensed under **GNU AGPL-3.0**.

## Owner-confirmed direction (2026-12-08)

- **12-month north star:** An instantly playable web co-op game (TypeScript + HTML5 Canvas) with a simple constrained remix editor and shareable remixable chapter chains via packages/links. `(owner: 2026-12-08-wonder-relay-wonder-relay-north-star-f1cfd0)`
- **First users and contributors:** 2–4 friends/couples playing in the browser, plus indie TypeScript/web developers and puzzle designers contributing pieces, rooms, and fixes. `(owner: 2026-12-08-wonder-relay-wonder-relay-audience-ea808d)`
- **First release (v0.1) proof:** Two players solve three cooperative toy-physics rooms, edit one room in a constrained editor, and export a package that another group plays without friction. `(owner: 2026-12-08-wonder-relay-wonder-relay-v01-proof-295723)`
- **Scope boundary:** No marketplaces, speculative economies, or AI-generated worlds. Basic accounts and a hosted public gallery **are** in scope from v0.1. `(owner: 2026-12-08-wonder-relay-wonder-relay-out-of-scope-782c81)`

## Architecture & Stack

- **Game client & editor:** TypeScript, HTML5 Canvas, Vite, Vitest.
- **Core simulation (`src/engine/`):** Pure deterministic tick-based 2D toy-physics and contraption logic with zero DOM dependency so headless replay tests, multiplayer sync, and editor diagnostics share the exact same rules.
- **Multiplayer & v0.1 gallery (`src/net/`, `src/server/`):** TypeScript WebSocket room sync + lightweight HTTP/JSON API for basic accounts and public gallery packages.
- **Portable packages (`src/packages/`):** Bounded, schema-versioned JSON room packages with attribution/remix provenance and non-destructive validation.

## Development Workflow

1. **One task, one worktree, one branch, one PR.** Never commit directly to `main` or force-push `main`.
2. **Test first:** Write or run a failing acceptance check before implementing, and include the trimmed red/green output in the PR proof note.
3. **Heavy commands off the Mac:** Run builds, test suites, typechecks, and browser tests in GitHub Actions CI or on the InstaBox cloud box (`t3-lab`), never on the local Mac `(owner: 2026-12-07-global-heavy-commands-off-mac-291c70)`.
4. **Cross-family review gate:** Every PR carries `Built-by: <executed-model-id>` in its body and requires two independent cross-family `APPROVE` verdict comments (`<!-- review-bound v1 -->`) bound to the current head SHA, plus green CI, before merge.
   - Under the 2026-12-08 project director assignment, **Gemini 4 Neon** (`gemini-4-neon`) leads and builds Wonder Relay, and every PR is reviewed by **Claude Opus 5.5** (`claude-opus-5-5`, high) and **GPT-6.2 Astra** (`gpt-6.2-astra`, medium).
5. **Commit attribution:** Commits authored by Gemini 4 Neon end with `Co-Authored-By: Gemini 4 Neon <noreply@google.com>`.
6. **Repository checks:**
   - Governance & manifest check: `python3 scripts/validate_repo.py`
   - Once `package.json` lands: `npm run typecheck`, `npm test`, `npm run build` (run on InstaBox or CI).
7. **State tracking:** Update `PROGRESS.md` inside each PR that changes project state, record owner-only decisions or unmet prerequisites in `BLOCKERS.md`, and keep task contracts in the active tracking GitHub issue.

## Hard Guardrails

- Keep **AGPL-3.0** intact; never alter license terms.
- Never commit secrets, tokens, or private user data.
- Never incur spend, purchase services, call paid APIs, or publish external announcements without explicit owner approval.
- Do not change GitHub repository settings.
- Write all code, documentation, issues, PRs, and commit messages in English.
