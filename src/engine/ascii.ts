import { isGateOpen, type SimState } from "./state";

export const ASCII_LEGEND = {
  floor: ".",
  wall: "#",
  crate: "C",
  plate: "_",
  spring: { up: "^", down: "v", left: "<", right: ">" },
  closed: "|",
  open: ":",
  off: "s",
  on: "S",
  exit: "E",
  players: ["1", "2", "3", "4"],
} as const;

export function renderAscii(s: SimState): string {
  const l = ASCII_LEGEND;
  const { width, height, pieces, exit } = s.room;
  const rows = Array.from({ length: height }, () =>
    Array<string>(width).fill(l.floor),
  );
  for (const p of pieces) {
    if (p.kind === "crate") continue;
    rows[p.y]![p.x] =
      p.kind === "gate"
        ? isGateOpen(s, p)
          ? l.open
          : l.closed
        : p.kind === "switch"
          ? s.switchesOn.includes(p.id)
            ? l.on
            : l.off
          : p.kind === "spring"
            ? l.spring[p.direction!]
            : l[p.kind];
  }
  rows[exit.y]![exit.x] = l.exit;
  for (const c of s.crates) if (c.carriedBy === null) rows[c.y]![c.x] = l.crate;
  for (const p of s.players) rows[p.y]![p.x] = l.players[p.seat]!;
  return rows.map((row) => row.join("")).join("\n");
}
