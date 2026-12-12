import { test, expect } from "vitest";
import { hashState, canonicalize } from "../../src/engine/hash";
import type { SimState } from "../../src/engine/state";

const s: SimState = {
  room: {
    schemaVersion: 1,
    id: "clé",
    title: "Key",
    width: 8,
    height: 6,
    spawns: [
      { x: 0, y: 0 },
      { x: 1, y: 0 },
    ],
    exit: { x: 7, y: 5 },
    pieces: [{ kind: "crate", id: "c", x: 2, y: 2 }],
  },
  tick: 0,
  completed: false,
  activeChannels: [],
  switchesOn: [],
  players: [0, 1].map((seat) => ({
    seat,
    x: seat,
    y: 0,
    facing: "down",
    carrying: null,
  })),
  crates: [{ id: "c", x: 2, y: 2, carriedBy: null }],
};
test("stable UTF-8 fingerprint independent of construction order", () => {
  const reversed = {
    ...s,
    players: [...s.players]
      .reverse()
      .map((p) => ({
        carrying: p.carrying,
        facing: p.facing,
        y: p.y,
        x: p.x,
        seat: p.seat,
      })),
  };
  expect(canonicalize(reversed)).toBe(canonicalize(s));
  expect(hashState(s)).toMatch(/^[0-9a-f]{16}$/);
  expect(hashState(s)).toBe("10ac8c05c7196f9f");
});
test.each(["tick", "player", "crate", "switch", "completion"])(
  "%s changes the fingerprint",
  (field) => {
    const next = structuredClone(s);
    if (field === "tick") next.tick++;
    if (field === "player") next.players[0]!.y++;
    if (field === "crate") next.crates[0]!.y++;
    if (field === "switch") next.switchesOn.push("lever");
    if (field === "completion") next.completed = true;
    expect(hashState(next)).not.toBe(hashState(s));
  },
);
