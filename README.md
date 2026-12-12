# Wonder Relay

**Play a co-op puzzle with friends, remix one room, and pass it on to the next group.**

![Three toy figures cooperate in a puzzle room while a path of further rooms winds into the distance (illustration, not a screenshot)](docs/assets/cover.png)

Most co-op games end when the credits roll. Wonder Relay turns playing together into making together. Two to four friends open a link in a browser, with nothing to install and nothing to buy, and solve small hands-on puzzle rooms: one friend holds down a plate, another carries a crate through the gate, a spring throws it over a wall. Then they spend three minutes changing one room in a toy-simple editor and send it to another group as the next chapter, with their names on it. Every room remembers who made it and what it was remixed from.

It is open source under the GNU AGPL-3.0, written in TypeScript for the browser, and has no marketplace, no paid items and no AI-generated worlds.

## Who it is for

- **Players:** friends, couples and families, 2 to 4 people, on laptops today and on tablets and gamepads later.
- **Contributors:** TypeScript and web developers, puzzle and level designers, artists, translators and accessibility testers.

## What works today, and what does not exist yet

- **Works today:** the design of the three starter rooms ([spec](docs/design/three-room-adventure.md)), a TypeScript, Vite and Vitest workspace, and a strict room-file checker (`src/engine/schema.ts`) with tests that run on every pull request.
- **Not built yet:** the game itself. Nobody can play a room yet; the puzzle rules, the drawing, online play, the editor and sharing are the work of the next three months. The images on this page are illustrations of the goal, not screenshots.

| | |
|---|---|
| ![Two toy figures cooperate: one holds a plate while a crate flies toward a spring and the exit (illustration)](docs/assets/coop-room.png) | ![The remix editor: a grid room, a tray of pieces, undo and play buttons, two cursors placing a spring (illustration)](docs/assets/remix-editor.png) |
| ![A branching tree of remixed rooms, each with the flag of the group that made it (illustration)](docs/assets/relay-trail.png) | Image prompts and tools: [docs/assets/IMAGES.md](docs/assets/IMAGES.md) |

## Roadmap

The next three months are planned as seven waves, each with published quests on [Tanduna](https://tanduna.com/projects/wonder-relay):

1. **Starter quests** (Dec 8 to 13): the rules, symbols, pings, strings and test rooms are written down.
2. **The puzzle rules run** (Dec 14 to 27): moving, carrying, plates, switches, springs, gates and reset work in tests.
3. **Three rooms you can finish** (Dec 28 to Jan 10): the three starter rooms are proven solvable and recoverable.
4. **Play in a browser tab** (Jan 11 to 24): two people on one keyboard play all three rooms.
5. **Play together online** (Jan 25 to Feb 7): two computers, one four-letter code, the same room.
6. **Remix a room in three minutes** (Feb 8 to 21): edit, wire, undo, test.
7. **Pass it on** (Feb 22 to Mar 7): share a room as a file or link, with credit, safely.

The 12-month plan and the 3-year and 5-year vision are in [ROADMAP.md](ROADMAP.md).

## How to run

Node 22:

```bash
npm ci
npm run dev        # local page (the playable game arrives in wave 4)
npm run typecheck
npm test
npm run build
python3 scripts/validate_repo.py   # repository and quest checks
```

## How to contribute

1. **Pick a quest** on [Tanduna](https://tanduna.com/projects/wonder-relay) or in [`tanduna/quests.json`](tanduna/quests.json). Each quest says why it matters, what to build, which files to touch, how it is checked and what it depends on. Quests with no prerequisites are good first contributions.
2. **Open a pull request** that names the quest (for example `WR-Q13`), stays inside its allowed paths and passes its required command. CI runs on GitHub's free runners.

Read [CONTRIBUTING.md](CONTRIBUTING.md) first, and [AGENTS.md](AGENTS.md) if you work with coding agents.

## Out of scope

Marketplaces, paid cosmetics, tokens or any speculative economy; AI-generated worlds; open unmoderated public chat for children.

## License

[GNU AGPL-3.0](LICENSE). Contributions are accepted under the same license, with attribution preserved.
