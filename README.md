# Wonder Relay

**Who holds the plate, and who goes through the gate?** Step off too early and your friend is stranded. Bring the crate back and its weight frees you both. Now move the plate across the room. The next pair inherits a different walk home.

Wonder Relay is a browser puzzle game in development for two to four friends. The aim is to finish a short chapter together and leave one playable change for someone else, with credit for every pair along the way.

**Today on main** you can test the room checker and try the [two-person walkthrough](docs/first-relay.md) on paper. The browser opens a shell. Play, editing, sharing and accounts are still development targets.

**Play the [browser draft](https://github.com/thepianistdirector/wonder-relay/pull/29)** with a friend on one keyboard or two tap pads. Save a changed room for another pair. Use the same build and send only the new player file. Version 1 files from #21 include winning moves. Keep them private.

**First contribution** — Try the [non-color symbols in review](https://github.com/thepianistdirector/wonder-relay/pull/22) against the running game. Cover the plate with the crate. Can your friend tell whether the gate is open with sound off? Record which mark disappeared, the build and the input method. Check [WR-Q02](https://tanduna.com/projects/wonder-relay/quests/tsk_d4427595090ea30ac8e47ee586c43893) and the [contribution guide](CONTRIBUTING.md) before taking work.

![The playable draft with two seats, a plate on the left and a crate behind the upper gate](docs/assets/clockwork-runtime.png)

*Historical opening screen from Chromium at `8345770`, before the spring correction. The walkthrough below uses a newer build. [Art and capture notes](docs/assets/IMAGES.md).*

## Play the demonstration

On a cloud development machine with Node 22, start in an empty directory. Give both pairs the same tested revision (`5634ad80`).

```sh
git init wonder-relay
cd wonder-relay
git remote add origin https://github.com/thepianistdirector/wonder-relay.git
git fetch --depth=1 origin 5634ad809f5098b8cbc5f4e32065129ad4e3d7d7
git switch --detach FETCH_HEAD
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
