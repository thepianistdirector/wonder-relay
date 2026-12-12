import { expect, test } from "vitest";
import { parseInputLog } from "../../src/engine/input";
import {
  createInitialState,
  isBlocked,
  isGateOpen,
} from "../../src/engine/state";
import type { RoomDefinition } from "../../src/engine/schema";

const room: RoomDefinition = {
  schemaVersion: 1,
  id: "keys",
  title: "Keys",
  width: 8,
  height: 6,
  spawns: [
    { x: 1, y: 1 },
    { x: 2, y: 1 },
  ],
  exit: { x: 7, y: 5 },
  pieces: [
    { id: "door", kind: "gate", x: 4, y: 2, requiredChannels: ["A", "B"] },
    { id: "brick", kind: "wall", x: 5, y: 2 },
    { id: "z", kind: "switch", x: 0, y: 3, channel: "B", initialActive: true },
    { id: "a", kind: "switch", x: 1, y: 3, channel: "B", initialActive: true },
    { id: "b", kind: "switch", x: 2, y: 3, channel: "A" },
    { id: "box", kind: "crate", x: 3, y: 3 },
  ],
};

test("only initial switches power the board, seats start empty", () => {
  for (const count of [1, 3, 2.5])
    expect(() => createInitialState(room, count)).toThrow(RangeError);
  const state = createInitialState(room, 2);
  expect(state).toEqual({
    room,
    tick: 0,
    completed: false,
    switchesOn: ["a", "z"],
    activeChannels: ["B"],
    players: room.spawns.map((p, seat) => ({
      ...p,
      seat,
      facing: "down",
      carrying: null,
    })),
    crates: [{ id: "box", x: 3, y: 3, carriedBy: null }],
  });
  expect(isGateOpen(state, room.pieces[0]!)).toBe(false);
  for (const [x, y] of [
    [-1, 0],
    [8, 0],
    [0, 6],
    [4, 2],
    [5, 2],
    [3, 3],
    [1, 1],
  ] as const)
    expect(isBlocked(state, x, y)).toBe(true);
  expect(isBlocked({ ...state, activeChannels: ["A", "B"] }, 4, 2)).toBe(false);
  expect(
    isBlocked(
      { ...state, crates: [{ ...state.crates[0]!, carriedBy: 0 }] },
      3,
      3,
    ),
  ).toBe(false);
  expect(isBlocked(state, 7, 5)).toBe(false);
});

test("reject malformed logs before replay", () => {
  const a = { tick: 1, seat: 0, action: "grab" };
  const log = {
    roomId: room.id,
    playerCount: 2,
    inputs: [a, { ...a, seat: 1 }],
  };
  expect(parseInputLog(log)).toEqual({ ok: true, log });
  for (const inputs of [
    [a, a],
    [a, { ...a, tick: 0 }],
    [null],
    {},
    Array(100001).fill(a),
    ...[
      { tick: -1 },
      { tick: 0.5 },
      { seat: -1 },
      { seat: 2 },
      { seat: 0.5 },
      { action: "jump" },
    ].map((change) => [{ ...a, ...change }]),
  ]) {
    expect(parseInputLog({ ...log, inputs }).ok).toBe(false);
  }
  for (const playerCount of [1, 2.5, 5])
    expect(parseInputLog({ ...log, playerCount }).ok).toBe(false);
  expect(parseInputLog(null).ok).toBe(false);
});
