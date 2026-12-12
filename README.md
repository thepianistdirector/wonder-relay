# Wonder Relay

**Who holds the plate, and who goes through the gate?** Step off too early and your friend is stranded. Bring the crate back and its weight frees you both. Now move the plate across the room. The next pair inherits a different walk home.

Wonder Relay is a browser puzzle game in development for two to four friends. The aim is to finish a short chapter together and leave one playable change for someone else, with credit for every pair along the way.

**Today on main** you can test the room checker and try the [two-person walkthrough](docs/first-relay.md) on paper. The browser opens a shell. Play, editing, sharing and accounts are still development targets.

**Play the draft** — [Try three rooms and pass a changed plate](https://github.com/thepianistdirector/wonder-relay/blob/8345770d1ff7268e9c6659f3acd8f1dab4464011/docs/clockwork-demo.md) in [PR #21](https://github.com/thepianistdirector/wonder-relay/pull/21). Two people share a keyboard. A different pair can open the saved file in the same build.

**First contribution** — [WR-Q02](https://tanduna.com/projects/wonder-relay/quests/tsk_d4427595090ea30ac8e47ee586c43893) has a [draft for review](https://github.com/thepianistdirector/wonder-relay/pull/22). Sketch the open and closed A gate in grayscale. Can a partner trace its wire without hearing a cue? Check the current claim and [contribution guide](CONTRIBUTING.md) before starting.

![The playable draft with two seats, a plate on the left and a crate behind the upper gate](docs/assets/clockwork-runtime.png)

*Chromium capture from draft `8345770`. See the [concept illustration](docs/assets/cover.png) and [art notes](docs/assets/IMAGES.md) for the intended look.*

## Play the demonstration

Use a fresh directory on a cloud development machine with Node 22. Fetch only the demo branch.

```sh
git clone --single-branch --branch feat/clockwork-handoff https://github.com/thepianistdirector/wonder-relay.git
cd wonder-relay
npm ci
npm run dev
```

Open the Vite URL. Amber uses WASD and F, Coral uses the arrows and K. Tap up as Amber to open both gates. Move Coral right twice, up twice, then press K to lift the crate. Press R to reset this room. For a handoff across machines, send the saved file. A local URL needs the same server address.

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
