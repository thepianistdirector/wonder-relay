# Wonder Relay

**Who holds the plate, and who goes through the gate?** Step off too early and your friend is stranded. Bring the crate back and its weight frees you both. Now move the plate across the room. The next pair inherits a different walk home.

Wonder Relay is a browser puzzle game in development for two to four friends. The aim is to finish a short chapter together and leave one playable change for someone else, with credit for every pair along the way.

**Today on main** you can test the room checker and try the [two-person walkthrough](docs/first-relay.md) on paper. The browser opens a shell. Play, editing, sharing and accounts are still development targets.

**First contribution** — [WR-Q02](https://tanduna.com/projects/wonder-relay/quests/tsk_d4427595090ea30ac8e47ee586c43893) starts with a drawing. Show the open and closed A gate in grayscale. Can a partner trace its wire without hearing a cue? Check the current claim and [contribution guide](CONTRIBUTING.md) before starting.

![Concept art of toy figures working together along a winding path](docs/assets/cover.png)

*Concept illustration by Codex. [Art notes](docs/assets/IMAGES.md) explain the intended look. Gameplay evidence belongs with a tested revision.*

## Try the room checker

Use Node 22, npm and Python 3.12 on a cloud development machine. From a fresh checkout:

```sh
npm ci
npm test -- tests/schema.test.ts
npm run dev
```

Open the local URL printed by Vite. Expect a title and an empty board on the baseline. Stop the server with Ctrl+C. The [test fixture](tests/schema.test.ts) has a gate that needs channel A. Change just the plate to B in a scratch copy. The checker should reject the orphaned A with `DANGLING_CHANNEL`. Restore the plate and run the test again. A valid layout can still be impossible to finish.

## The first ten minutes we want

| Time target | What friends do |
| --- | --- |
| 0–5 min | Choose roles, pass the crate, try a spring and open the two-channel vault. Reset a mistake without losing earlier rooms. |
| 5–8 min | Change one plate, undo, try again, then finish the changed room before sharing it. |
| 8–10 min | Open the chapter in a clean browser, check the credit and let the next pair discover the new route. |

These are design targets. We have no measured player times or enjoyment results.

[Room designs](docs/design/three-room-adventure.md) · [Six demos and the next year](ROADMAP.md) · [Quest contracts](tanduna/quests.json) · [Tanduna](https://tanduna.com/projects/wonder-relay) · [Progress](PROGRESS.md)

Built with TypeScript and HTML5 Canvas under [GNU AGPL-3.0](LICENSE). No marketplaces, speculative tokens or AI-generated worlds.
