# Project images

The four illustrations from December 8 explore a possible visual direction. The separate Chromium captures below document specific playable drafts. Neither source records a human playtest.

- **Tool:** the built-in image generation of the Codex CLI (`image_gen` / `$imagegen` skill, Codex CLI 0.172.0), run on 2026-12-08. The tool did not report an underlying model id.
- **Rules:** no text baked into the images, no real people, logos or brands, and one shared visual language across all images.
- **Post-processing:** `cover.png` was center-cropped from 1672x941 to an exact 16:9 (1664x936). The others are as generated.

Each prompt is its scene paragraph followed by the shared style block.

## Shared style block

```text
Flat 2D illustration in a warm paper-cut toybox style, soft top-left light, gentle drop shadows, slight paper grain.
Palette: deep teal background, warm amber and coral accents, cream surfaces, charcoal outlines. No neon, no cyan-magenta glow.
Characters: small round faceless toy figures (bean-shaped, one solid color each: amber, coral, sage, lilac). Never real people, no faces with realistic features.
Pieces: chunky wooden crates with cross braces, round recessed pressure plates, coiled springs with a chevron, lever switches, barred gates, a checkerboard exit pad. Wires between pieces are drawn with distinct line patterns (solid, dashed, dotted, dash-dot) and small shape markers (circle, triangle, square, diamond).
Absolutely no text, letters, numbers, words, logos, brand marks, watermarks or UI labels anywhere in the image.
```

## cover.png (1664x936, 16:9 cover)

```text
Wide 16:9 hero illustration for Wonder Relay. Use the widest landscape size available. In a foreground cutaway puzzle room, an amber figure stands on a recessed pressure plate, a coral figure carries a cross-braced crate, and a sage figure ducks under the rising barred gate. Behind them, a winding paper path leads the eye through a chain of progressively smaller puzzle rooms. Keep the three silhouettes and the gate inside the central crop-safe area.
```

Alt text: Three toy figures cooperate in a puzzle room, one on a plate, one carrying a crate, one passing under an opening gate, while a path of further rooms winds into the distance.

## coop-room.png (1672x941)

```text
Landscape close view of a single Wonder Relay puzzle room. An amber figure holds a pressure plate down with its weight. Follow a clearly visible dashed wire from the plate to a half-raised barred gate. A coral figure has just tossed a cross-braced wooden crate; catch it airborne above a spring pad angled toward the checkerboard exit beyond the gate. Stage this as one readable moment of cooperation.
```

Alt text: One toy figure holds down a plate wired to a gate while another tosses a crate toward a spring pad and the checkerboard exit.

## remix-editor.png (1536x1024)

```text
Landscape illustration of the Wonder Relay remix editor viewed straight on. A cream gridded room canvas fills most of the frame. A compact side tray holds six separate pictorial tools: crate, plate, spring, switch, gate, exit. Above the canvas are a curved undo arrow and a play triangle. Two small figure-shaped pointer cursors, coral and amber, converge on one chevron spring being placed into a grid cell. Keep controls legible using silhouettes alone.
```

Alt text: The remix editor as an illustrative mock: a grid room with wired pieces, a tray of piece icons, undo and play buttons, and two player cursors placing a spring together.

## relay-trail.png (1752x897)

```text
Landscape branching chapter map for Wonder Relay, viewed directly from above. One small room tile at the left leads to two distinct rooms, then forks again into several separate descendants. Draw broad winding paper paths in the teal space between tiles, with clear forks and no crossings. Each cream tile holds its own miniature toy puzzle layout and a small solid-colored group flag pinned to its corner. Readable as a family tree of remixed rooms at thumbnail size.
```

Alt text: A branching tree of room tiles connected by paths, each tile flagged with the color of the group that remixed it.

## Runtime capture

`clockwork-runtime.png` is separate from the four illustrations above. Chromium 156 captured the opening board of the Vite build at commit `8345770` in a 1280 × 900 viewport. The board is drawn by the game. There are no participant observations in this capture.

`returned-chapter.png` is a Chromium capture of the Vite build at `aef2b23` in a 1280 × 900 viewport. A script played three rooms, sent a South variation to a fresh profile, then opened a Far south reply with rings in the original tab. The game rendered the board and credits. This is a working interface under review. It sets no final visual direction.
