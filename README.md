# Wonder Relay

**Play a co-op adventure, remix its next chapter, and leave a new world for the next group.**

Wonder Relay is an open-source cooperative web puzzle network (**TypeScript + HTML5 Canvas**, **GNU AGPL-3.0**) turning co-op games from closed consumer products into a living creative relay: 2–4 friends open a browser link with zero installs, solve tactile physics contraptions together, spend three minutes remixing a room in a toy-simple in-browser editor, and pass their chapter onward via portable packages and a hosted public gallery—with full visible remix attribution, verified solvability, and zero marketplaces, speculative economies, or AI-generated worlds.

![Wonder Relay: aspirational concept, not a screenshot](assets/vision-concept.png)

## Status

- **Stage:** Active v0.1 development (Q1 — *Play, Remix, Pass It On*).
- **Live in the repo now:** Bold 12-month quarterly [vision & roadmap (M1–M8)](ROADMAP.md), CI governance & manifest validator (`scripts/validate_repo.py` + unit tests on free public GitHub `ubuntu-latest` runners), [12 scoped contributor quests](tanduna/quests.json), and the [domain validation skill](.agents/skills/wonder-relay-validation/SKILL.md).
- **Building next (Q1 / v0.1):** Three-room design spec & TypeScript/Vite/Vitest scaffold (M1), deterministic 2D toy-physics simulation & Canvas client with authoritative WebSocket co-op sync (M1–M2), constrained remix editor, portable room packages, and basic accounts + hosted public gallery (M3).
- **Honesty note:** The header image is an AI-generated concept reference ([provenance](assets/README.md)), not a game screenshot. Legacy planning tasks in [`TASKS.md`](TASKS.md) are superseded by [`ROADMAP.md`](ROADMAP.md) and [`tanduna/quests.json`](tanduna/quests.json).

## How to run

Run the repository governance, quest schema, and validator checks now:

```bash
python3 scripts/validate_repo.py
python3 -m unittest discover -s scripts -v
```

Once the TypeScript + Vite + Vitest workspace (`package.json`) lands in M1:

```bash
npm install
npm run dev        # launch the local browser game client
npm run typecheck  # strict TypeScript check
npm test           # deterministic simulation, editor, package & gallery tests
npm run build      # production bundle check
```

## How to contribute

You can contribute via **Tanduna** or directly with a **GitHub Pull Request**:

1. **Pick a scoped quest:** Browse [`tanduna/quests.json`](tanduna/quests.json) for all 12 active quests (`WR-Q01`–`WR-Q12`, including starter quests with zero code prerequisites marked `good_first_issue: true`). Matching GitHub Issues labeled `quest` will be mirrored right after this baseline merges; live publishing to [Wonder Relay on Tanduna](https://tanduna.com/projects/wonder-relay) is tracked in [`BLOCKERS.md`](BLOCKERS.md) until MCP sync opens (legacy planning links remain archived in [`TASKS.md`](TASKS.md)).
2. **Submit a GitHub PR:** Branch off `main`, keep your diff inside the quest's `scope_paths`, add tests or reproducible evidence, run `python3 scripts/validate_repo.py` (plus `npm test` once `package.json` lands), and open a PR naming the quest ID (`WR-Qxx`).

Read [CONTRIBUTING.md](CONTRIBUTING.md) for architecture boundaries and PR guidelines, and [AGENTS.md](AGENTS.md) if you work with coding agents.

## Scope boundaries

- **In scope:** 2–4 player instant browser co-op (TypeScript + HTML5 Canvas), deterministic toy physics, constrained solo & live co-op remix editor, portable share/replay packages with verified solvability and remix lineage, basic accounts, hosted public gallery (v0.1), branching trails, localization, accessibility, and self-hostable federation (v1.0).
- **Explicitly out of scope:** Marketplaces, paid cosmetics/tokens, speculative economies, AI-generated worlds, and open unmoderated public chat for children.

## License

Published under [GNU AGPL-3.0](LICENSE). Contributions are accepted under the same license with attribution preserved.
