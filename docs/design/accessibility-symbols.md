# Read the board with the sound off

A player holding A needs to tell a friend which gate opened. Keep the same letter and shape on the source, wire, gate and exit indicator. Leave the shape visible when a foot or crate covers the source. This is a rendering specification. Testing with players is still required.

## Follow a signal

| Channel | Mark | Wire in board pixels | Token |
| --- | --- | --- | --- |
| A | ● A · circle | continuous | `#125654` |
| B | ▲ B · upright triangle | 6 on, 3 off | `#923617` |
| C | ■ C · square | 1 on, 3 off | `#303F85` |
| D | ◆ D · diamond | 7 on, 3 off, 1 on, 3 off | `#722854` |

Use [the tokens](accessibility-tokens.json). Convert `solid` to an empty dash array. Split the other strings on spaces and parse numbers. Use a two-pixel minimum stroke at a 32-pixel tile. Scale lengths with the board. At crossings, break the lower path with a floor-colored gap. Only a ring with a letter means a junction. Repeat the letter after each crossing. Preserve the dash pattern when active. Add a check beside each powered mark and a short horizontal bar beside each idle mark.

## Identify a piece and its state

| Piece | At rest | In use or changed |
| --- | --- | --- |
| Wall | Hatched, unbroken block | A blocked move leaves the block intact and shows the player's facing pointer |
| Crate | Full-size box with X braces | A small X box sits beside its carrier's numeral. A tossed crate keeps the X and lands at full size |
| Plate | Raised oval with a gap under it | Recessed oval with no gap. Repeat the checked channel on its rim |
| Switch | Lever leaning left, OFF | Lever leaning right, ON. Repeat its channel beside the handle |
| Spring | Two arrowheads aimed along the launch lane | Compressed coil at takeoff, then the same arrowheads. Show the landing outline even with motion reduced |
| Gate | Bars across the passage and a mark for every required channel | Retract the bars only when all marks are checked. Keep the jambs and show OPEN |
| Exit | Checkered center and four edge dots. Empty pips show the required seats | Fill one numbered pip per occupied spot. Show missing channels while waiting and a flag on completion |

In the workshop, a checked circle and a barred triangle mean **A is on, B is missing**. The gate must still have bars. Remove the crate from B and verify that the triangle returns to idle immediately.

## Recognize a partner

| Seat | Fixed silhouette |
| --- | --- |
| 1 | Round body with 1 |
| 2 | Rounded square with 2 |
| 3 | Six-sided body with 3 |
| 4 | Upright capsule with 4 |

Keep the number upright during movement. A separate pointer indicates facing, including a turn against a wall. Preserve number and silhouette while carrying, launching and standing on an exit. Use a dashed outer outline and a pause symbol for a disconnected seat. Return to a solid outline on rejoin. All state changes need a persistent cue when sound and motion are disabled.

## Contrast budget

Use a flat cream backing behind each mark, including wires, labels and numerals. Piece outlines, text, hatching and checkers use ink. Reverse ink and cream for filled pips. The five pairs below are the full set of meaningful foreground and background combinations. Separate adjacent dark strokes with cream. Keep decorative colors outside the information-bearing areas.

| Foreground | Backing | WCAG contrast | Text ≥ 4.5 | Objects ≥ 3 |
| --- | --- | ---: | --- | --- |
| Ink #123C3D | #F1E5C5 | 9.63 | Pass | Pass |
| A #125654 | #F1E5C5 | 6.74 | Pass | Pass |
| B #923617 | #F1E5C5 | 6.07 | Pass | Pass |
| C #303F85 | #F1E5C5 | 7.70 | Pass | Pass |
| D #722854 | #F1E5C5 | 7.80 | Pass | Pass |

Ratios use WCAG relative luminance for opaque sRGB tokens, rounded to two decimals after comparison. Check actual rasterization separately at the smallest supported tile size. Run from the repository root:

```sh
python3 - <<'PY'
import json
def linear(byte):
    v = int(byte, 16) / 255
    return v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4
def luminance(rgb):
    return sum(w * linear(rgb[i:i+2]) for i, w in zip((1, 3, 5), (0.2126, 0.7152, 0.0722)))
data = json.load(open("docs/design/accessibility-tokens.json"))
for color in [data["ink"], *(c["color"] for c in data["channels"].values())]:
    low, high = sorted(map(luminance, (color, data["floor"])))
    ratio = (high + 0.05) / (low + 0.05)
    assert ratio >= 4.5
    print(color, round(ratio, 2))
PY
```

For a first manual check, draw the closed and open A gate and the half-powered workshop gate in grayscale. Cover the plate with a crate. Ask a partner to identify the missing channel, then the carrier, without naming a color. Log the answer and the first mark they misread. No player results are assumed here.
