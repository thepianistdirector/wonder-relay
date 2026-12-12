# Wonder Relay

**Make a puzzle together. Send it around the world. Play the surprise that comes home.**

Who holds the plate while the other lifts the crate? Step away too soon and your friend is stuck. Switch roles, finish three rooms and move the plate. A second pair must find their own route. When their version comes back, can you still solve the puzzle you started?

Wonder Relay is a browser game in development for two to four friends. The [main branch](https://github.com/thepianistdirector/wonder-relay/tree/e830ecd4cf2fdb4cbcd0f7a0b5ccf72f7d54f704) has a room checker and an empty board. Two seats are playable in the draft.

**Play the [browser draft](https://github.com/thepianistdirector/wonder-relay/pull/29)** with a friend on one keyboard or two tap pads. Save a changed room for another pair. Use the same build and send only the new player file. Version 1 files from #21 include winning moves. Keep them private.

**First contribution** — Try the [non-color symbols in review](https://github.com/thepianistdirector/wonder-relay/pull/22) against the running game. Cover the plate with the crate. Can your friend tell whether the gate is open with sound off? Record which mark disappeared, the build and the input method. Check [WR-Q02](https://tanduna.com/projects/wonder-relay/quests/tsk_d4427595090ea30ac8e47ee586c43893) and the [contribution guide](CONTRIBUTING.md) before taking work.

![A returned Clockwork room with both seats at the start and credits for Moss and Fern](docs/assets/returned-chapter.png)

*Historical Chromium capture from `aef2b23`. The walkthrough uses a later build. The [concept illustrations](docs/assets/IMAGES.md) explore possible art directions.*

## Play the demonstration

On a cloud development machine with Node 22, start in an empty directory. Give both pairs the same tested revision (`5b8df898`).

```sh
git init wonder-relay
cd wonder-relay
git remote add origin https://github.com/thepianistdirector/wonder-relay.git
git fetch --depth=1 origin 5b8df89862332a67861d6b569421eefac8b180fa
git switch --detach FETCH_HEAD
npm ci
npm run dev
```

Open the Vite URL. One friend moves with WASD and handles the crate with F. The other uses the arrows and K. E and L toss or flip. Take turns tapping. Try stepping onto ● A while a partner approaches the crate. Let go too soon, then step back. R resets this room. For a walkthrough, open the [Clockwork guide](https://github.com/thepianistdirector/wonder-relay/blob/5b8df89862332a67861d6b569421eefac8b180fa/docs/clockwork-demo.md).

## The first ten minutes we want

| Target | Try it together |
| --- | --- |
| 0–5 minutes | Decide who holds, trade a crate across a spring, open the vault. Swap roles after a reset. |
| 5–8 minutes | Choose **Remix a room**. Move A from North to South. Try the old approach, undo, redo and win the new room. |
| 8–10 minutes | Make a link, save the relay file and keep a private reply book. Give the file to another pair running the same build. A localhost link needs a server at that address. |

**When it comes back** — Fern moved A farther south and added rings to show when a weight covers the plate. Restore your book and open their relay. Both of you still matter at pickup. Finish before you compare. The game tries your own turns on the parent and shows where the gates first disagreed. The players’ files contain no winning sequence.

The demo has three fixed plate positions, four changes per chain, 300 turns between resets and editable nicknames. It has no online seats, identity checks, account service or public gallery. Save before closing. Automated tests show state changes. The times above and player discovery still need a [two-pair study](docs/first-relay.md).

## Bring your own tools

Ask the local guide to check a route to pickup or suggest a clearer marker. Review, discard or correct it. Share selected JSON and Markdown offline, keep your private working copy and resume later. The [author tools](https://github.com/thepianistdirector/wonder-relay/blob/5b8df89862332a67861d6b569421eefac8b180fa/docs/author-tools.md) expose the same four operations through TypeScript, CLI, loopback HTTP and optional MCP. No hosted inference or paid account is required.

## Try the room checker on main

From a clean main checkout on Node 22, run `npm ci` and `npm test -- tests/schema.test.ts`. In a scratch copy of the [fixture](tests/schema.test.ts), leave the gate on A and switch its only plate to B. Check for `DANGLING_CHANNEL`. Restore the plate and run again. Valid structure alone cannot establish solvability.

[Room designs](docs/design/three-room-adventure.md) · [Six demos and the next year](ROADMAP.md) · [Structured plan](project-plan.json) · [Quest contracts](tanduna/quests.json) · [Tanduna](https://tanduna.com/projects/wonder-relay) · [Progress](PROGRESS.md)

TypeScript and HTML5 Canvas under [GNU AGPL-3.0](LICENSE). No marketplaces, speculative economies or AI-generated worlds.
