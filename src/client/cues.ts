import { isGateOpen, type SimState } from "../engine/state";
import type { GridPoint } from "../engine/schema";

function at(p: GridPoint) {
  return " at " + (p.x + 1) + "," + (p.y + 1);
}

export function describeBoard(s: SimState) {
  const free = s.crates.filter((c) => c.carriedBy === null);
  const weights = [...s.players, ...free];
  const lines = s.players.map(
    (p) =>
      "Seat " +
      (p.seat + 1) +
      at(p) +
      " facing " +
      p.facing +
      (p.carrying ? " carrying " + p.carrying : ""),
  );
  for (const c of free) lines.push("Crate" + at(c));
  for (const p of s.room.pieces) {
    if (p.kind === "plate") {
      const down = weights.some((w) => w.x === p.x && w.y === p.y);
      lines.push(
        "Plate " + p.channel + at(p) + (down ? " pressed" : " raised"),
      );
    }
    if (p.kind === "gate")
      lines.push(
        "Gate " +
          p.requiredChannels!.join(" and ") +
          at(p) +
          (isGateOpen(s, p) ? " open" : " shut") +
          (p.requiredChannels!.length > 1
            ? ", " +
              p
                .requiredChannels!.map(
                  (c) => c + (s.activeChannels.includes(c) ? " on" : " off"),
                )
                .join(", ")
            : ""),
      );
    if (p.kind === "switch")
      lines.push(
        "Switch " +
          p.channel +
          at(p) +
          (s.switchesOn.includes(p.id) ? " on" : " off"),
      );
    if (p.kind === "spring") lines.push("Spring " + p.direction + at(p));
  }
  const walls = s.room.pieces
    .filter((p) => p.kind === "wall")
    .map((p) => at(p).trim());
  return (
    [
      ...lines,
      "Exit cross centered" + at(s.room.exit),
      "Walls " + walls.join(", "),
    ].join(". ") + "."
  );
}

export function tapControls(root: HTMLElement, act: (code: string) => void) {
  const keys = ["w", "a", "s", "d", "f", "e"];
  const names = [
    "Up",
    "Left",
    "Down",
    "Right",
    "Grab or place",
    "Toss or switch",
  ];
  for (const seat of [1, 2]) {
    const pad = document.createElement("fieldset");
    const legend = document.createElement("legend");
    legend.textContent = "Seat " + seat;
    pad.append(legend);
    keys.forEach((key, i) => {
      const b = document.createElement("button");
      const code = seat === 1 ? key : key.toUpperCase();
      b.dataset.turn = code;
      b.textContent = ["↑", "←", "↓", "→", "Grab", "Use"][i]!;
      b.setAttribute("aria-label", "Seat " + seat + " " + names[i]);
      b.onclick = () => act(code);
      pad.append(b);
    });
    root.append(pad);
  }
}
