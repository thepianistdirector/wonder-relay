# Wonder Relay — Progress Log

## Current Status (2026-12-08)

- **Stage:** Contributor-ready launch baseline merged; Q1 / v0.1 (*Play, Remix, Pass It On*) M1 TypeScript + HTML5 Canvas implementation underway.
- **Owner direction locked:** Bold 12-month web co-op creative relay vision (TypeScript + HTML5 Canvas, GNU AGPL-3.0, Q1–Q4 / M1–M8), targeting 2–4 friends/couples and indie TS/web contributors; v0.1 proves 3 co-op toy-physics rooms + constrained remix editor + portable packages + basic accounts & hosted public gallery; marketplaces and AI-generated worlds remain explicitly out of scope; public repo CI runs on GitHub's free `ubuntu-latest` runners.
- **License check:** `gh api repos/thepianistdirector/wonder-relay/license --jq .license.spdx_id` returns `AGPL-3.0` on `main`.
- **Tracking issue:** [#1 Wonder Relay v0.1 Execution Plan & Task Contracts](https://github.com/thepianistdirector/wonder-relay/issues/1).

## Local handoff demonstration · December 11

This branch combines the unmerged state and editor foundations from [#19](https://github.com/thepianistdirector/wonder-relay/pull/19) and [#20](https://github.com/thepianistdirector/wonder-relay/pull/20). [Try the three-room demo](docs/clockwork-demo.md). The Cloud build passed 31 TypeScript tests. Automated Chromium sessions finished the changed layout by file and link with final fingerprint `1049f4e72bf40517`. No multiplayer service or human study ran. No quest completion is implied.

## Completed Milestones

- Founding vision, concept art, legacy planning archive, and validation skill published on `main` (`4259163`).
- **T1 ([#2](https://github.com/thepianistdirector/wonder-relay/pull/2), `273a932`):** Repository governance (`AGENTS.md`, `PROGRESS.md`, `BLOCKERS.md`), deterministic repo validation (`scripts/validate_repo.py` + unit tests), GitHub Actions CI, and `review-bound` verification workflow.
- **T2 ([#3](https://github.com/thepianistdirector/wonder-relay/pull/3), `a2fbd79`):** Ambitious 12-month quarterly `ROADMAP.md` (M1–M8), updated `README.md`, `AGENTS.md`, `CONTRIBUTING.md`, `TASKS.md` superseded banner, 12 scoped contributor quests in `tanduna/quests.json` (mirrored to GitHub Issues labeled `quest` / `good first issue`), and quest schema validation.
- **T3 ([#16](https://github.com/thepianistdirector/wonder-relay/pull/16)):** Three-room cooperative design spec (`docs/design/three-room-adventure.md`), TypeScript + Vite + Vitest workspace (`package.json`, `tsconfig.json`, `vite.config.ts`, `index.html`), strict bounded room schema validator (`src/engine/schema.ts`) with unit tests (`tests/schema.test.ts`), and Node typecheck/test/build steps in CI.

## Up Next

- **T4:** Deterministic 2D toy-physics and cooperative contraption simulation (`src/engine/sim.ts`).
- **T5:** Authored 3-room starter adventure (`src/content/starter-adventure.ts`) and playable HTML5 Canvas client (`src/client/`).
- **T6–T9:** Authoritative WebSocket co-op sync, constrained remix editor, portable share/replay packages, and basic accounts + hosted public gallery.
- Publish project and quests to `tanduna.com` once MCP access is live (tracked in `BLOCKERS.md`).

### Correct the local handoff

The spring room accepted a route around both launchers. The lane now requires the receiving player to secure the weight before the sender crosses. A browser check found a prefilled credit. Senders now enter their own nickname. Same-tab fragment changes validate a new chapter and retain the board on an invalid link. The editor carries the WR-Q70 collision and wiring checks.

The lower approach let a carrier walk the crate past the launch. Both openings now have a spring on the sender's edge. The old bypasses fail and the scripted win still launches the weight. The room validator retains the crossing through a plate edit. Delayed file reads yield to newer board selections, including failed reads.

A blocked spring now returns a stationary crate only to its launch side. The receiver cannot lift it through the divider. The authored launch still wins after reset. The playable simulation now reads occupied plates and active switches before the first turn and on reset, without moving anything. The underlying switch-only state constructor remains unchanged.

## A reply without spoilers · draft

In this branch the shared A plate must be held at pickup. The sender checks their win locally. The player file contains the rule, socket choices and pair credits. The handoff check moved the plate south and back to the original pair via a second change to Far south. The two scripted return runs ended at `e63109102396d478`. Recognition is local to the sending tab. No real pair, network session or release was tested.

The repeat pickup after stepping off A failed its new check. The room now names the required channel for every lift. Reoccupying A restores the action, including when the pieces have generated IDs.

The validator now retains the hold channel through a JSON round trip and an editor move. A carrier in the closed gate can step out. The rescue message appears only inside the alcove.

## Carry an accessible variation · draft

The Rings cue survives transfer and undo/redo. A 390-pixel Chromium viewport completed the south variation using the separate tap pads. Checked the text description with the plate occupied. Human accessibility testing is pending.

In a 360px viewport the occupied ring hid the facing pointer and the finished board consumed arrow keys. Pointers now paint last with a contrasting outline. A channel keeps its line pattern when powered. Only the mark changes.

The vault previously combined two requirements into one state. The rim now uses each channel's pattern, with separate power marks and a text equivalent. A Chromium check follows the gate from A alone to both channels and finishes the room.

Rings now repeats the channel shape alongside its letter and state after painting the players and crate. The browser check samples the circle on occupied A and checks both vault badges.

## Local author review · draft

An on-device search compares pickup cost for both seat assignments. JSON and Markdown allow offline review. Chromium rejected a solo proposal and an obsolete reply, preserved the manual plate edit and tested a corrected cue through undo, redo and a new win. No remote inference or participant test ran.

A test run and reset invalidated a pending proposal without changing the design. Reopening the same room now keeps its revision. An edit, undo or redo still retires it.

## Interoperable author operations · draft

CLI, loopback HTTP and an MCP stdio server reuse the browser's planner. The official SDK client exercised four read-only operations. Chromium exported a selective JSON brief, previewed a real CLI reply and compared it with the offline Markdown sample and local suggestion. Individual vendor clients and remote inference remain untested.

CLI parity now covers every local operation. The HTTP client received 400 for a normal UTF-8 JSON header before the fix. UTF-8 and bare JSON now pass. Other types and browser origins remain refused.

### Keep two replies when the first tab closes

A local reply book retains one sent room and up to eight distinct replies. Its checksum covers only the version and playable codes. Moves stay out of both exports. The first book check failed to import the missing codec. The new tests reject foreign ancestry, duplicate replies, extra fields and corruption. Chromium on successive loopback origins shut down the source, opened the saved room, returned two different branches, restored the book and rejected a damaged copy with the in-progress state intact. See [the rehearsal](docs/clockwork-demo.md#come-home-after-the-tab-closes). This draft supplies partial M8 evidence only.

A second send in one tab failed to recognize its reply. Two unrelated pairs using identical layouts and credits also produced the same code. New version 3 chains carry a random 128-bit origin. A tab with no replies follows the new send, and populated books are preserved.

Two unrelated version 2 books with identical home text previously combined their replies. Opening a second legacy book now requires a fresh tab. Standalone recovery works in either order. Legacy replies retain version 2. The earliest reader accepts plain replies only. A Rings chapter needs a Rings-capable reader. Automatic matching is limited to version 3.

A return opened while the first book was being verified previously disappeared on save. Matching version 3 replies now join the verified book without restarting play. Run `python3 scripts/check_arrival.py` against the preview to inspect the downloaded book in both arrival orders, including unrelated and legacy controls.

### Resume a review after closing the editor

The first Chromium check timed out waiting for Save working copy. The private working copy now recovers the exact proposal revision and parent chain. The separate exported brief still omits nicknames by default. A fresh profile rejected a damaged save, cancelled a preview, restored the draft and accepted the local CLI response. Another edit invalidated the proposal. A fresh win retained both credits. The checksum is a corruption check only.

Restoring a second working copy while the first editor was open exported parent credits without a new opt-in. Replacement now clears the checkbox, text and pending decision. Resetting a play attempt preserves a pending restore preview. Test exports retain their own origin and revision.

A delayed relay could replace a restored draft or dismiss its preview. Selecting a private copy now retires the older file read immediately. Chromium resolved it before and after acceptance and checked that the newer choice remained intact.

### Discover what changed on the way home

The first browser check caught unsolicited placement advice while carrying the weight in a received chapter. Incoming rooms now offer an optional question about the board. Only after a win can a pair compare their own turns against the parent. Tests and Chromium checked a failed route, a first divergence at turn one and a clean reset. This scripted result measures no human discovery.

A received room now offers a reset reminder when the carrier is stranded, without placing the weight for the pair. The comparison reports the parent outcome even on a control layout with identical signals.

A received room now offers a neutral reset reminder on the closed gate as well as inside the alcove. Only the interior message describes a player behind the gate. The browser check walks off the gate without a reset and keeps the optional clue and comparison private until requested.

In a returned room the player standing on a closed gate can step back without losing the run. The alcove keeps its separate recovery reminder. The browser check now releases A before a pickup, restores the hold and walks off the gate. It also checks that comparison stays hidden until a win.
