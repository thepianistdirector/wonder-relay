import type { ChannelId, Direction, RoomDefinition, RoomPiece } from "./schema";

export interface PlayerState {
  seat: number;
  x: number;
  y: number;
  facing: Direction;
  carrying: string | null;
}
export interface CrateState {
  id: string;
  x: number;
  y: number;
  carriedBy: number | null;
}
export interface SimState {
  room: RoomDefinition;
  tick: number;
  players: PlayerState[];
  crates: CrateState[];
  switchesOn: string[];
  activeChannels: ChannelId[];
  completed: boolean;
}

export function createInitialState(
  room: RoomDefinition,
  playerCount: number,
): SimState {
  if (
    !Number.isInteger(playerCount) ||
    playerCount < 2 ||
    playerCount > room.spawns.length
  )
    throw new RangeError("Expected at least two seats and a spawn per seat");
  const switches = room.pieces.filter(
    (p) => p.kind === "switch" && p.initialActive,
  );
  return {
    room,
    tick: 0,
    completed: false,
    players: room.spawns
      .slice(0, playerCount)
      .map(({ x, y }, seat) => ({
        seat,
        x,
        y,
        facing: "down",
        carrying: null,
      })),
    crates: room.pieces
      .filter((p) => p.kind === "crate")
      .map(({ id, x, y }) => ({ id, x, y, carriedBy: null })),
    switchesOn: switches.map((p) => p.id).sort(),
    activeChannels: [...new Set(switches.map((p) => p.channel!))].sort(),
  };
}

export function isGateOpen(state: SimState, gate: RoomPiece): boolean {
  return (
    gate.requiredChannels?.every((c) => state.activeChannels.includes(c)) ??
    false
  );
}
export function isBlocked(state: SimState, x: number, y: number): boolean {
  const { room } = state;
  const here = (p: { x: number; y: number }) => p.x === x && p.y === y;
  return (
    x < 0 ||
    y < 0 ||
    x >= room.width ||
    y >= room.height ||
    state.players.some(here) ||
    state.crates.some((c) => c.carriedBy === null && here(c)) ||
    room.pieces.some(
      (p) =>
        here(p) &&
        (p.kind === "wall" || (p.kind === "gate" && !isGateOpen(state, p))),
    )
  );
}
