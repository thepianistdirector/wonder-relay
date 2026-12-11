# Wonder Relay — Three-Room Starter Adventure Design Spec

This document specifies the v0.1 starter adventure (**The Clockwork Relay**) for **Wonder Relay** (2–4 players, TypeScript + HTML5 Canvas). Every contraption piece defined here is intended for use with the constrained in-browser remix editor (M3).

## Core Player Verbs

1. **Move** — Navigate the 2D room grid smoothly with deterministic collision.
2. **Grab / Release** — Pick up an adjacent `crate`, carry it while moving, and place it down (supports both hold-to-carry and toggle-grab assist).
3. **Toss / Activate** — Toss a carried crate up to two clear tiles forward in the facing direction, or flip an adjacent `switch`.
4. **Room Reset (`R`)** — Immediately reset the current room's crates, switches, and player positions to clean initial state without losing progress in earlier rooms.

## Starter piece palette

Every starter room and every community remix is composed from this bounded set of pieces:

| Piece | Role | Signal / Properties | Non-Color Signifier |
|---|---|---|---|
| `wall` | Impassable barrier | Solid tile | Hatch-bordered masonry block |
| `crate` | Grabbable weighted object | Can depress `plate` and be launched by `spring` | Cross-braced wooden box icon |
| `plate` | Weight-activated trigger | Emits `channel` (`A`–`D`) while a player or crate stands on it | Recessed pad + channel glyph |
| `switch` | Toggle trigger | Toggles `channel` (`A`–`D`) when a player activates it | Lever silhouette + ON/OFF angle + glyph |
| `spring` | Directional launcher | Propels a player or crate along `direction` (`up`/`down`/`left`/`right`) | Coiled chevron arrow pointing in launch direction |
| `gate` | Wired barrier | Solid until all `requiredChannels` are active | Slotted bars + required channel glyphs |
| `exit` | Cooperative goal pad | Completes room when all active players occupy distinct cells on the exit or its four orthogonal neighbors and all `requiredChannels` are active | Checkerboard portal + player count pips |

### Channel Accessibility Mapping

| Channel | Geometric Glyph | Wire Line Style |
|---|---|---|
| `A` | Circle (`●`) | Solid |
| `B` | Triangle (`▲`) | Dashed |
| `C` | Square (`■`) | Dotted |
| `D` | Diamond (`◆`) | Dash-dot |

---

## Room 1 — The Counterweight Threshold

- **Distinct interaction introduced:** Weight-based `plate` + `crate` grabbing and handoff.
- **Layout & shared discovery:** A `gate` wired to Channel `A` blocks the `exit`. A second `gate` (also Channel `A`) protects an alcove holding a `crate`. Stepping on `plate` A opens the alcove so a teammate can grab the `crate` and place it onto `plate` A—freeing the first player so both can walk through the open exit gate together.
- **Mistake & recovery:** If a player drops the crate in a corner or lets the alcove gate close while standing on the wrong side, pressing `R` resets Room 1 immediately while keeping the session intact.

## Room 2 — The Spring Relay

- **Distinct interaction introduced:** Directional `spring` pads launching crates and players across separated lanes.
- **Layout & shared discovery:** Two parallel chambers separated by a wall with clear launch gaps with two `spring` pads facing opposite directions. Player 1 places a `crate` onto the rightward `spring` to launch it up to three clear tiles through a gap into Player 2's chamber. Player 2 carries that crate onto `plate` B, unlocking the Channel `B` `gate` so Player 1 can take the return `spring` lane and join Player 2 on the `exit`.
- **Mistake & recovery:** Launching the crate into the wrong wall never destroys or permanently traps it; it lands within reach or can be restored with instant `R` reset.

## Room 3 — The Synchronized Workshop

- **Distinct interaction introduced:** Multi-channel coordination combining `switch`, `plate`, `spring`, and a dual-channel `gate` (`requiredChannels: ["A", "B"]`).
- **Layout & shared discovery:** The final vault exit is sealed behind a dual-channel `gate` requiring both Channel `A` (`switch`) and Channel `B` (`plate`). Player 1 uses a `spring` to reach the upper catwalk and toggle `switch` A while Player 2 routes a `crate` via a lower `spring` onto `plate` B. Both channels light up together, opening the vault to the final `exit`.
- **Ending payoff:** Completing Room 3 celebrates the group's run and immediately offers **"Remix a Room"**—opening any of the three rooms in the constrained remix editor so the group can modify one contraption, test it, and share/publish the next chapter for another group.
