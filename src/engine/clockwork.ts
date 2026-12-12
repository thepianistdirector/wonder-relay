import type { ClockworkRoom } from "../content/clockwork";
import { createInitialState, isBlocked, type SimState } from "./state";
import type { Direction, GridPoint, RoomDefinition, ChannelId } from "./schema";

const directions: Record<string, Direction> = {
  w: "up",
  a: "left",
  s: "down",
  d: "right",
};
const vectors = {
  up: [0, -1],
  down: [0, 1],
  left: [-1, 0],
  right: [1, 0],
} as const;
const same = (a: GridPoint, b: GridPoint) => a.x === b.x && a.y === b.y;
export const onPad = (room: RoomDefinition, p: GridPoint) =>
  Math.abs(room.exit.x - p.x) + Math.abs(room.exit.y - p.y) <= 1;
function ahead(p: GridPoint, d: Direction) {
  const [dx, dy] = vectors[d];
  return { x: p.x + dx, y: p.y + dy };
}

function slide(s: SimState, p: GridPoint, d: Direction, distance: number) {
  let moved = false;
  for (let i = 0; i < distance; i++) {
    const next = ahead(p, d);
    if (isBlocked(s, next.x, next.y)) break;
    Object.assign(p, next);
    moved = true;
    // A tossed weight lands on the first spring in its path.
    if (
      distance === 2 &&
      s.room.pieces.some(
        (piece) => piece.kind === "spring" && same(piece, next),
      )
    )
      break;
  }
  return moved;
}
function interact(s: SimState, seat: number, key: string) {
  const p = s.players[seat]!;
  const front = ahead(p, p.facing);
  const carried = s.crates.find((c) => c.carriedBy === seat);
  if (directions[key]) {
    p.facing = directions[key];
    const { crossing }: ClockworkRoom = s.room;
    if (
      crossing &&
      same(ahead(p, p.facing), crossing) &&
      !s.room.pieces.some(
        (tile) =>
          tile.kind === "plate" &&
          tile.channel === crossing.channel &&
          s.crates.some((box) => box.carriedBy === null && same(box, tile)),
      )
    )
      return;
    slide(s, p, p.facing, 1);
  } else if (carried) {
    if (slide(s, carried, p.facing, key === "e" ? 2 : 1)) {
      carried.carriedBy = null;
      p.carrying = null;
    }
  } else if (key === "f") {
    const box = s.crates.find((c) => c.carriedBy === null && same(c, front));
    if (box) {
      const { holdOnLift }: ClockworkRoom = s.room;
      if (
        holdOnLift &&
        !s.room.pieces.some(
          (tile) =>
            tile.kind === "plate" &&
            tile.channel === holdOnLift &&
            s.players.some((other) => other.seat !== seat && same(other, tile)),
        )
      )
        return;
      // A stalled spring releases its load only on the launch side.
      const spring = s.room.pieces.find(
        (tile) => tile.kind === "spring" && same(tile, box),
      );
      if (spring && !same(ahead(box, spring.direction!), p)) return;
      box.carriedBy = seat;
      p.carrying = box.id;
    }
  } else if (key === "e") {
    const lever = s.room.pieces.find(
      (l) => l.kind === "switch" && same(l, front),
    );
    if (lever)
      s.switchesOn = s.switchesOn.includes(lever.id)
        ? s.switchesOn.filter((id) => id !== lever.id)
        : [...s.switchesOn, lever.id].sort();
  }
}
function settle(s: SimState) {
  const loose = s.crates.filter((c) => c.carriedBy === null);
  const weights = [...s.players, ...loose];
  const launched = new Set<GridPoint>();
  for (const spring of s.room.pieces) {
    if (spring.kind !== "spring") continue;
    const weight = weights.find((p) => same(p, spring));
    if (weight && !launched.has(weight)) {
      slide(s, weight, spring.direction!, 3);
      launched.add(weight);
    }
  }
  for (const box of s.crates) {
    if (box.carriedBy === null) continue;
    const { x, y } = s.players[box.carriedBy]!;
    box.x = x;
    box.y = y;
  }
  updateSignals(s, weights);
}

// Sample starting occupancy without moving players, launching crates or taking a turn.
export function startRoom(room: RoomDefinition, seats: number): SimState {
  const state = createInitialState(room, seats);
  updateSignals(state, [...state.players, ...state.crates]);
  return state;
}

function updateSignals(s: SimState, weights: GridPoint[]) {
  const signals = new Set<ChannelId>();
  for (const p of s.room.pieces) {
    if (
      (p.kind === "plate" && weights.some((w) => same(p, w))) ||
      (p.kind === "switch" && s.switchesOn.includes(p.id))
    )
      signals.add(p.channel!);
  }
  s.activeChannels = [...signals].sort();
  s.completed =
    s.players.every((p) => onPad(s.room, p)) &&
    (s.room.exit.requiredChannels ?? []).every((c) => signals.has(c));
}

// One key is one turn. Uppercase encodes the second seat, independent of timing.
export function turn(state: SimState, code: string): SimState {
  const tick = state.tick + 1;
  if (state.completed) return { ...state, tick };
  if (code === "r")
    return { ...startRoom(state.room, state.players.length), tick };
  if (!/^[wasdfeWASDFE]$/.test(code)) throw Error("Unknown turn.");
  const s = {
    ...state,
    tick,
    players: state.players.map((p) => ({ ...p })),
    crates: state.crates.map((c) => ({ ...c })),
  };
  const key = code.toLowerCase();
  interact(s, key === code ? 0 : 1, key);
  settle(s);
  return s;
}
export function play(room: RoomDefinition, run: string) {
  return [...run].reduce(turn, startRoom(room, 2));
}
