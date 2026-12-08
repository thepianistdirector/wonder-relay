# Wonder Relay Roadmap

## 12-Month North Star

Build **Wonder Relay** into an instantly playable, open-source web cooperative puzzle adventure (**TypeScript + HTML5 Canvas**, **GNU AGPL-3.0**) where 2–4 friends or couples solve tactile physics contraptions together, remix a room in a constrained in-browser editor, and pass the next chapter onward via portable packages, links, and a hosted public gallery.

- **First users and contributors:** 2–4 friends/couples playing in the browser, alongside indie TypeScript/web developers and puzzle designers contributing pieces, rooms, accessibility improvements, and fixes.
- **v0.1 proof bar:** Two players solve three cooperative toy-physics rooms, edit one room in the constrained editor, and export or publish a package that another group plays without friction.
- **Explicitly out of scope:** Marketplaces, speculative economies/tokens, and AI-generated worlds. Basic accounts and a hosted public gallery **are** in scope from v0.1 so groups can publish and discover remixes easily.

Milestones below are ordered by dependency, not calendar promises. Each milestone closes only when its observable outcomes are proven with reproducible tests and runnable artifacts.

---

## M1 — Toy Physics & Three-Room Blueprint (v0.1 Foundation)

*Prove the core cooperative verbs and deterministic simulation before building UI polish.*

- **Design:** Author the concrete 3-room cooperative puzzle specification (`docs/design/three-room-adventure.md`) covering player verbs, room-by-room discoveries, mistake recovery, and ending payoff.
- **Scaffold:** Initialize the TypeScript + Vite + Vitest workspace and strict room/contraption data schemas (`src/engine/schema.ts`).
- **Deterministic simulation:** Implement pure tick-based 2D toy physics (`src/engine/sim.ts`) for 2–4 players: movement, grab/carry/throw, crates, pressure plates, springs, wired switches/gates, room completion, and instant soft-lock reset.

**Observable outcomes:**
1. Invalid room definitions (missing spawns, out-of-bounds entities, broken wire targets) are rejected by unit tests with actionable diagnostics.
2. Identical input logs produce identical state hashes across repeated headless runs.
3. Competing grabs resolve deterministically without stranding objects, and room reset cleanly restores initial state.

---

## M2 — Playable Starter Adventure & Co-op Sync (v0.1 Play)

*Make the three-room starter adventure joyful, accessible, and reliable for two players online or locally.*

- **Starter rooms & Canvas client:** Author all three starter rooms (`src/content/starter-adventure.ts`) and build the HTML5 Canvas renderer (`src/client/`) with non-color-only visual signifiers (shapes, patterns, labels), keyboard-only navigation, remappable controls, and toggle-grab assist mode.
- **Authoritative co-op sync:** Implement server-authoritative room state sync over WebSocket (`src/net/`, `src/server/room-server.ts`) with idempotent input sequencing and reconnect snapshots.

**Observable outcomes:**
1. An automated playthrough solves all three starter rooms end-to-end using canonical cooperative inputs.
2. Every interactive element conveys state without relying on color or sound alone, and full play works with keyboard-only input.
3. Two independent clients complete puzzles together while surviving delayed/duplicate inputs (no double completions or stranded objects) and mid-puzzle reconnects with exact state recovery.

---

## M3 — Constrained Remix Editor, Portable Packages & Public Gallery (v0.1 Complete)

*Complete the play → remix → share → replay loop.*

- **Constrained remix editor:** Build an in-browser room editor (`src/editor/`) using the proven toy pieces, with undo/redo, instant live playtest, and pre-save diagnostics for impossible spawns, missing exits, or dangling wires.
- **Portable share/replay packages:** Export and import bounded, schema-versioned JSON room packages (`src/packages/`) preserving creator attribution and remix lineage while safely rejecting unsupported, oversized, or malformed files.
- **Basic accounts & hosted public gallery:** Provide lightweight accounts (username/passphrase hashed with scrypt, HTTP-only sessions) and a hosted public gallery (`src/server/`) to publish, browse, inspect attribution, and launch/remix packages.

**Observable outcomes:**
1. A creator modifies a starter room, sees clear diagnostics on broken edits, undoes/redoes cleanly, playtests live, and exports a package.
2. A second group imports or opens that package from the public gallery in a fresh browser session and completes it without local creator files or arbitrary host code execution.
3. Untrusted, oversized, or wrong-version packages fail cleanly without damaging existing state, and remix attribution survives export → publish → remix cycles.

---

## M4 — Branching Adventure Trails & Creator Provenance (v0.2)

*Connect individual rooms into community-authored adventure trails while keeping authorship transparent.*

- **Branching trails:** Link completed rooms into ordered or branching trails with visible skip/recovery paths when a chapter is removed or unavailable.
- **Provenance & review tools:** Display full creator/remix chains, license checks (blocking public distribution if rights metadata is missing while allowing local editing), and reproducible issue reports.

**Observable outcomes:**
1. A broken or missing chapter in a trail displays a clear skip/recovery path instead of dead-ending the group.
2. Players can inspect original author, remix lineage, and license for every chapter in a trail.

---

## M5 — Community Curation, Accessibility & Safety (v0.3)

*Make discovery fair, inclusive, and safe without opaque algorithms or monetization.*

- **Curated discovery & moderation:** Tag-based and chronological discovery (no paid boosts or opaque ranking), content reports, and non-destructive takedown placeholders.
- **Inclusive play & creation sessions:** Structured accessibility testing across reading, timing, motor, and visual needs, fixing highest-impact barriers.

**Observable outcomes:**
1. Removing a reported room halts new distribution and leaves an intelligible placeholder in existing trails.
2. Documented accessibility barriers from real sessions are resolved and re-verified on both player and creator flows.

---

## M6 — Sustainable Open Operations (v1.0)

*Prove replay value and make self-hosting straightforward.*

- **Play-create-pass field study:** Measure completion, successful remix handoff, and where groups get stuck, publishing honest findings and fixes.
- **Self-hosting & backup packaging:** Document hosting budgets, automated backup/restore with intact attribution, and supported client targets.

**Observable outcomes:**
1. An independent operator restores a gallery backup on a fresh host with full creator attribution preserved.
2. Measured bandwidth, storage, and moderation effort are published before scaling public access.

---

See [`tanduna/quests.json`](tanduna/quests.json) and GitHub issues labeled `quest` for scoped tasks ready to pick up now.
