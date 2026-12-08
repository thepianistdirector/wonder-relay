# Wonder Relay

**Play a co-op adventure, remix its next chapter, and leave a new world for the next group.**

Wonder Relay is an open-source cooperative web puzzle game (**TypeScript + HTML5 Canvas**, **GNU AGPL-3.0**) built for 2–4 friends or couples to play instantly in the browser: solve tactile toy-physics contraptions across three linked rooms, remix a room in a constrained in-browser editor, and pass your chapter onward via portable packages or a hosted public gallery—with no marketplace, no speculative economy, and no AI-generated worlds.

![Wonder Relay: aspirational concept, not a screenshot](assets/vision-concept.png)

## Status

- **Stage:** Active v0.1 development (contributor-ready launch baseline).
- **What is in the repo right now:** Owner-confirmed product direction, [milestone roadmap](ROADMAP.md), CI governance & manifest validator (`scripts/validate_repo.py`), [10 scoped starter quests](tanduna/quests.json), and the [validation skill](.agents/skills/wonder-relay-validation/SKILL.md).
- **What is being built next (v0.1):** Three-room design spec and TypeScript/Vite/Vitest scaffold (M1), deterministic 2D toy-physics co-op simulation & Canvas client with WebSocket sync (M1–M2), constrained remix editor, portable room packages, and basic accounts + hosted public gallery (M3).
- **Honesty note:** The header image is an AI-generated concept reference ([provenance](assets/README.md)), not an in-game screenshot.

## How to run

Until the TypeScript workspace lands in M1 (T3), run the repository governance and quest validator:

```bash
python3 scripts/validate_repo.py
```

Once the TypeScript + Vite workspace (`package.json`) lands in M1:

```bash
npm install
npm run dev        # run the local web game client
npm run typecheck  # TypeScript strict check
npm test           # deterministic simulation, editor, package & API tests
npm run build      # production bundle check
```

## How to contribute

You can contribute either through **Tanduna** or directly with a **GitHub Pull Request**:

1. **Via Tanduna:** Browse [Wonder Relay on Tanduna](https://tanduna.com/projects/wonder-relay) or pick a scoped quest from [`tanduna/quests.json`](tanduna/quests.json) (mirrored in GitHub Issues labeled `quest`).
2. **Via GitHub PR:** Pick an open issue (look for `quest` and `good first issue`), branch off `main`, make a small focused change with tests or reproducible evidence, run `python3 scripts/validate_repo.py` (and `npm test` once code is present), and open a PR referencing the issue/quest ID.

Read [CONTRIBUTING.md](CONTRIBUTING.md) for architecture boundaries, testing expectations, and domain validation rules, and [AGENTS.md](AGENTS.md) if you are working with coding agents.

## Scope boundaries

- **In scope for v0.1:** 2–4 player web co-op (TypeScript + HTML5 Canvas), 3 authored toy-physics puzzle rooms, keyboard-first accessibility & remapping, constrained in-browser remix editor, bounded portable share/replay packages with attribution, basic accounts, and a hosted public gallery.
- **Out of scope:** Marketplaces, paid cosmetics/tokens, speculative economies, AI-generated worlds, and open unmoderated public chat for children.

## License

Published under [GNU AGPL-3.0](LICENSE). Contributions are accepted under the same license with attribution preserved.
