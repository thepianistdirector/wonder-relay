# Contributing to Wonder Relay

Welcome! **Wonder Relay** is an open-source cooperative web puzzle game (**TypeScript + HTML5 Canvas**, **GNU AGPL-3.0**). We welcome puzzle designers, TypeScript/web engineers, accessibility advocates, artists, and testers.

## Pick a task

1. **On Tanduna:** Visit [Wonder Relay on Tanduna](https://tanduna.com/projects/wonder-relay) to claim or submit work against a quest.
2. **On GitHub:** Browse [`tanduna/quests.json`](tanduna/quests.json) or filter open GitHub Issues by the `quest` label (`good first issue` marks beginner-friendly tasks).
3. Comment on the issue before starting if someone else may already be working on it. Keep each PR focused on one task.

## Architecture map

Wonder Relay keeps pure game rules separate from rendering, networking, and storage so every subsystem stays deterministically testable:

- `docs/design/` — Adventure design specs, paper-play protocols, and accessibility guides.
- `src/engine/` — Pure deterministic 2D toy-physics simulation and strict room/contraption schemas (no DOM dependency).
- `src/content/` — Authored starter rooms and canonical playthrough fixtures.
- `src/client/` — HTML5 Canvas renderer, keyboard/remappable input, high-contrast/symbol accessibility layer.
- `src/net/` — Authoritative co-op state sync protocol and reconnect recovery.
- `src/editor/` — Constrained remix editor state, undo/redo, and pre-save solvability diagnostics.
- `src/packages/` — Bounded, versioned portable room packages with attribution and remix lineage.
- `src/server/` — Lightweight WebSocket room server, basic accounts, and hosted public gallery API.
- `tanduna/quests.json` — Machine-readable contributor quests mirrored to GitHub Issues.

## How to submit a Pull Request

1. Fork the repository (or create a feature branch off `main`). Never commit directly to `main`.
2. Write a failing test or reproducible check first whenever possible.
3. Keep changes small and inside the task's `scope_paths`. Avoid unrelated refactors.
4. Run the verification checks:
   - Always: `python3 scripts/validate_repo.py`
   - Once `package.json` is present: `npm run typecheck && npm test && npm run build`
   - For domain-specific game, editor, sync, or package changes, apply the relevant checks from [`.agents/skills/wonder-relay-validation/SKILL.md`](.agents/skills/wonder-relay-validation/SKILL.md).
5. Open a PR describing:
   - What problem or quest ID (`WR-Qxx`) it solves
   - Exact commands you ran and their trimmed results (honestly note any unrun checks)
   - Reproducible evidence for gameplay, accessibility, or design artifacts

## Working with coding agents

Coding agents are welcome as tools, provided a human or maintainer verifies the result against the task's acceptance criteria. Read [AGENTS.md](AGENTS.md) for repository conventions and guardrails.

- Accepted, reproducible work matters—not raw diff volume.
- Label synthetic or paper-play observations separately from real human playtests.
- Never self-report unrun checks as passing.

## Boundaries & licensing

- Never commit secrets, API keys, credentials, or private user data.
- Do not introduce marketplaces, speculative economies, or AI-generated world pipelines (explicitly out of scope per [ROADMAP.md](ROADMAP.md)).
- Only contribute material you have the right to publish under [GNU AGPL-3.0](LICENSE), and preserve attribution and third-party license notices.
