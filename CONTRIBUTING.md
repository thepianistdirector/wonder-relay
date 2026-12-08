# Contributing to Wonder Relay

Welcome! **Wonder Relay** is an open-source cooperative web puzzle network (**TypeScript + HTML5 Canvas**, **GNU AGPL-3.0**) turning co-op play into a global creative relay. We welcome puzzle designers, TypeScript/web engineers, accessibility specialists, artists, translators, and testers.

## Pick a quest

1. **Browse active quests:** Read [`tanduna/quests.json`](tanduna/quests.json) for all 12 scoped quests (`WR-Q01`–`WR-Q12`) laddering into the [4-quarter roadmap](ROADMAP.md).
2. **Check prerequisites first:** Quests with `"depends_on": []` (including our `good_first_issue: true` starter quests) can be started right now. Quests listing a prerequisite in `depends_on` must wait until that named milestone deliverable is merged on `main`.
3. **GitHub & Tanduna mirrors:** Matching GitHub Issues labeled `quest` are mirrored from `tanduna/quests.json` as soon as the quest manifest merges; live publishing to [Wonder Relay on Tanduna](https://tanduna.com/projects/wonder-relay) is pending MCP sync (tracked in [`BLOCKERS.md`](BLOCKERS.md); legacy planning links remain archived in [`TASKS.md`](TASKS.md)).
4. **Coordinate cleanly:** Comment on the matching issue before starting overlapping work, and keep each PR focused on one quest.

## Architecture map

Wonder Relay separates pure deterministic rules from rendering, networking, and storage so every subsystem stays fast and verifiable:

- `docs/design/` — Adventure blueprints, paper-play protocols, accessibility & non-verbal co-op guides.
- `src/engine/` — Pure deterministic 2D toy-physics simulation, contraption pieces, and strict room schemas (zero DOM dependency).
- `src/content/` — Authored starter rooms and canonical playthrough input logs.
- `src/client/` — HTML5 Canvas renderer, remappable keyboard/gamepad/touch input, high-contrast/symbol accessibility layer, ghost replays.
- `src/net/` — Authoritative co-op state sync, live co-editing sync, and reconnect recovery.
- `src/editor/` — Constrained remix editor state, undo/redo, and pre-save solvability diagnostics.
- `src/packages/` — Bounded, versioned portable room packages, completion proofs, attribution lineage, and branching trail manifests.
- `src/server/` — WebSocket room server, basic accounts, hosted public gallery API, and self-hosted backup/federation tools.
- `tanduna/quests.json` — Machine-readable contributor quests validated by CI.

## How to submit a Pull Request

1. Fork the repository (or create a feature branch off `main`). Never commit directly to `main`.
2. Write a failing test or reproducible check first whenever possible.
3. Stay inside the quest's `scope_paths` and avoid unrelated refactors.
4. Run the verification checks (or verify via GitHub Actions CI):
   - Always: `python3 scripts/validate_repo.py` and `python3 -m unittest discover -s scripts -v`
   - Once `package.json` lands in M1: `npm run typecheck && npm test && npm run build`
   - Apply the relevant domain checks from [`.agents/skills/wonder-relay-validation/SKILL.md`](.agents/skills/wonder-relay-validation/SKILL.md).
5. Open a PR stating:
   - The quest ID (`WR-Qxx`) or problem solved
   - Exact commands run and trimmed results (explicitly note any unrun checks)
   - Reproducible evidence for gameplay, accessibility, or design artifacts

## Working with coding agents

Coding agents are welcome as tools when a contributor or maintainer verifies the result against the acceptance criteria. Read [AGENTS.md](AGENTS.md) for conventions and guardrails.

- Accepted, reproducible work matters—not raw diff volume.
- Label paper-play or synthetic observations separately from human playtests.
- Never report unrun checks as passing.

## Boundaries & licensing

- Never commit secrets, API keys, credentials, or private user data.
- Do not introduce marketplaces, speculative economies/tokens, or AI-generated world pipelines (explicitly out of scope per [ROADMAP.md](ROADMAP.md)).
- Only contribute material you have the right to publish under [GNU AGPL-3.0](LICENSE), preserving attribution and third-party licenses.
