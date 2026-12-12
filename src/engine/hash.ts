import type { SimState } from "./state";

// Explicit nested keys keep JSON stable across producers. Never sort live arrays.
export function canonicalize(s: SimState): string {
  return JSON.stringify({
    roomId: s.room.id,
    tick: s.tick,
    players: [...s.players]
      .sort((a, b) => a.seat - b.seat)
      .map(({ seat, x, y, facing, carrying }) => ({
        seat,
        x,
        y,
        facing,
        carrying,
      })),
    crates: [...s.crates]
      .sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))
      .map(({ id, x, y, carriedBy }) => ({ id, x, y, carriedBy })),
    switchesOn: [...s.switchesOn].sort(),
    activeChannels: [...s.activeChannels].sort(),
    completed: s.completed,
  });
}

const encoder = new TextEncoder();
// FNV-1a detects replay divergence. It does not authenticate a package.
export function hashState(s: SimState): string {
  let hash = 0xcbf29ce484222325n;
  for (const byte of encoder.encode(canonicalize(s)))
    hash = BigInt.asUintN(64, (hash ^ BigInt(byte)) * 0x100000001b3n);
  return hash.toString(16).padStart(16, "0");
}
