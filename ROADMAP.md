# Wonder Relay — 12-Month Vision & Roadmap

## What Wonder Relay Changes

Most cooperative games are closed consumer products: you finish a great evening with a friend or partner, the credits roll, and the world stops. If you want to build the next surprise for someone else, you hit a 20-hour engine learning curve, app-store walls, or monetization traps.

**Wonder Relay turns playing together into making together.** Two to four friends open a browser tab—zero installs, zero paywalls, zero AI-generated filler—solve tactile cooperative contraption rooms in minutes, spend three minutes remixing a room together in a toy-simple editor, and pass that playable chapter onward to the next group of friends anywhere in the world.

## 12-Month Vision (December 2026 – December 2027)

By December 2027, **Wonder Relay** aims to become the open-source cooperative relay network of the web (**TypeScript + HTML5 Canvas**, **GNU AGPL-3.0**):

- **Instant browser co-op in under 10 seconds:** Open a link on desktop or mobile, share a 4-letter room code, and play 2–4 player physics puzzles with crisp tactile feedback, zero color/audio barriers, and expressive non-verbal pings.
- **10,000+ human-crafted remixable chapters linked into world-spanning branching trails:** Every room preserves full visible remix genealogy (*remixed from Maya → Leo → Sam*), carries an automated deterministic completion proof so impossible troll rooms cannot pollute public discovery, and can be **edited live in co-op** by friends inside the same room.
- **A living open-source toybox of 100+ composable contraption pieces & biome packs:** Counterweight pulleys, spring relays, mirror beams, timed chimes, conveyor belts, magnet tethers, and visual themes—all pure deterministic TypeScript/JSON modules with zero arbitrary host code execution.
- **Self-hostable, federated public galleries with zero economic distortion:** Basic accounts and a hosted public gallery from v0.1, expanding to one-command self-hosted relay nodes for schools, indie clubs, and friend groups—with **no marketplaces, no speculative economies/tokens, and no AI-generated worlds**.

### What Must Be True to Hit This

1. **Joy in the first 60 seconds:** The authored 3-room starter game must feel genuinely delightful even if a player never opens the editor.
2. **Three-minute remixability:** The constrained editor must feel like a toy, not CAD software—a first-time player must be able to place, test, undo, verify, and publish a remix in under three minutes.
3. **One deterministic, sandboxed core:** Simulation, multiplayer authority, ghost replays, solvability proofs, and untrusted package imports must all share the exact same bounded deterministic engine (`src/engine/`).
4. **Community scale improves quality:** Verified completion proofs, transparent attribution, tag/curated discovery (never paid boosts), and non-destructive moderation must be built into the core protocol before scale arrives.

---

## Quarterly Roadmap (Q1–Q4)

Milestones are ordered by dependency and close only when their observable outcomes are proven with reproducible tests and runnable builds.

### Q1 (Dec 2026 – Mar 2027) — v0.1 "Play, Remix, Pass It On"

*What ships:* Core deterministic 2D toy-physics engine, the 3-room authored starter adventure (*The Clockwork Relay*), HTML5 Canvas client with non-color-only signifiers and remappable keyboard controls, authoritative WebSocket co-op sync, constrained in-browser remix editor with live playtest and pre-save diagnostics, bounded portable JSON room packages, basic accounts, and the hosted public gallery.

*What a user can do:* Open a browser link with a friend, solve 3 co-op rooms in 5 minutes, remix one room in 3 minutes, export a portable package or publish it to the public gallery with attribution, and send a link another group completes with zero installs.

#### M1 — Three-Room Blueprint & Deterministic Toy Physics
- Author the concrete 3-room design spec (`docs/design/three-room-adventure.md`), TypeScript + Vite + Vitest workspace, and strict room schema (`src/engine/schema.ts`).
- Implement pure tick-based 2D toy physics (`src/engine/sim.ts`) for 2–4 players: movement, grab/carry/toss, crates, pressure plates, directional springs, toggle switches, wired gates, room completion, and instant soft-lock reset.
- **Observable outcomes:** Invalid room definitions fail validation with actionable error codes; identical input logs produce identical state hashes across repeated runs; competing grabs resolve deterministically and reset restores clean initial state.

#### M2 — Playable Starter Adventure & Authoritative Co-op Sync
- Author all 3 starter rooms (`src/content/starter-adventure.ts`) and build the Canvas client (`src/client/`) with unique geometric channel glyphs, line patterns, keyboard-only play, remappable keys, and toggle-grab assist.
- Implement server-authoritative WebSocket room sync (`src/net/`, `src/server/room-server.ts`) with idempotent input sequencing and reconnect state snapshots.
- **Observable outcomes:** Automated playthrough solves all 3 rooms end-to-end via canonical inputs; every interactive element is readable without color or sound alone; two independent clients survive delayed/duplicate inputs and mid-puzzle disconnects without double completions or stranded objects.

#### M3 — Constrained Remix Editor, Portable Packages & Public Gallery
- Build the in-browser constrained remix editor (`src/editor/`) with undo/redo, instant live playtest, and pre-save diagnostics for missing spawns, blocked spawns, missing exits, or dangling wires.
- Implement bounded, schema-versioned portable room packages (`src/packages/`) preserving creator attribution and remix lineage while safely rejecting unsupported, oversized, or hostile files.
- Ship basic accounts (scrypt password hashing, HTTP-only sessions) and the hosted public gallery (`src/server/`) to publish, browse, inspect lineage, and launch/remix packages.
- **Observable outcomes:** A creator edits a starter room, sees clear diagnostics on broken edits, playtests live, and publishes/exports a package; a fresh group opens it from the gallery or file and completes it with zero local creator files and zero arbitrary host code execution.

---

### Q2 (Apr – Jun 2027) — v0.3 "Live Co-op Remixing & Expanding Toybox"

*What ships:* Real-time multiplayer co-editing (2–4 players build and playtest the same room together), an expanded toybox of 12+ deterministic contraption pieces (counterweight pulleys, timed chimes, laser/mirror relays, conveyor belts, toggle bridges), non-verbal co-op ping wheel and procedural Web Audio tactile cues, gamepad + touch controls, and branching adventure trails.

*What a user can do:* Play a 5-chapter community trail with friends on laptop, gamepad, or tablet; drop into live co-op edit mode together to build Chapter 6; attach it as a new branch on the trail; and explore visual remix trees showing every group's contribution.

#### M4 — Live Co-op Editing & Expanded Toybox
- Add conflict-free room-edit sync so multiple players edit, undo their own strokes, and flip seamlessly between edit and playtest states.
- Ship counterweight pulleys, timed chimes, conveyor belts, and mirror-beam relays as modular deterministic pieces plus non-verbal co-op pings and procedural audio.
- **Observable outcomes:** Concurrent edits from two clients converge cleanly without corrupting room invariants; every new contraption piece passes deterministic replay and soft-lock reset tests; full play works on keyboard, gamepad, and touch.

#### M5 — Branching Adventure Trails & Creator Provenance
- Chain published chapters into discoverable linear and branching adventure trails (`src/packages/trail.ts`) with explicit skip/recovery paths whenever a chapter is unavailable.
- Enforce attribution and license metadata checks on public distribution without blocking local offline remixing.
- **Observable outcomes:** A missing or removed chapter renders a clear skip/recovery path instead of breaking a trail; players inspect original author, full remix lineage, and license for every chapter.

---

### Q3 (Jul – Sep 2027) — v0.6 "Verified Solvability, Ghost Replays & Inclusive Craft"

*What ships:* Deterministic completion-proof verification for public gallery publishing (every published room includes a verified 2-player input proof), optional ghost replays for stuck groups, transparent tag/chronological/curated discovery, community moderation with non-destructive removal placeholders, multi-language localization (English + Spanish + community packs), and a full accessibility audit.

*What a user can do:* Browse curated trails guaranteed to be completable, watch deterministic ghost hints without spoilers ruining the fun, play in their own language with motor/visual/timing assists, and report broken or abusive rooms safely.

#### M6 — Verified Solvability & Deterministic Ghost Replays
- Require a replayable completion proof log verified by the headless engine before a room appears in public discovery; render opt-in ghost traces in-game.
- **Observable outcomes:** An intentionally unsolvable room is rejected from public gallery listing with a clear explanation; verified rooms replay to completion deterministically in CI and on fresh clients.

#### M7 — Safe Community Curation, Localization & Inclusive Play
- Ship tag/chronological/curated playlists (zero opaque ranking or paid boosts), reporting workflows, and non-destructive takedown placeholders.
- Add i18n support (English & Spanish first) and run structured accessibility sessions across motor, reading, timing, and visual needs.
- **Observable outcomes:** Removing a reported chapter stops new distribution while preserving trail continuity via a clean placeholder; top accessibility barriers from real sessions are fixed and re-verified on both play and editor paths.

---

### Q4 (Oct – Dec 2027) — v1.0 "Open Relay Network & Self-Hostable Federation"

*What ships:* One-command self-hostable Wonder Relay server & gallery packaging (container + SQLite/Postgres backup/restore preserving full attribution), federated trail pack mirroring between community instances, validated creator biome/theme packs (pure data/SVG, zero untrusted JS), and published real-world operating cost and field-study reports.

*What a user can do:* Spin up a private classroom, family, or indie-club Wonder Relay node in minutes, mirror favorite community trails across nodes with intact creator credits, participate in seasonal open relay jams, and know every world they built stays portable and open-source forever.

#### M8 — Self-Hostable Federation, Biome Packs & Sustainable Operations
- Package self-hosted deployment, automated backup/restore with intact attribution, and signed/validated read-only pack syncing across gallery instances.
- Ship validated visual biome packs and run a measured play-create-pass field study publishing honest retention, remix handoff, bandwidth, storage, and moderation metrics.
- **Observable outcomes:** An independent operator restores a gallery backup on a fresh host with 100% creator attribution preserved; federated sync rejects malformed or unattributed packs safely; measured hosting and moderation budgets are published openly.

---

See [`tanduna/quests.json`](tanduna/quests.json) for small, scoped quests that ladder directly into M1–M8.
