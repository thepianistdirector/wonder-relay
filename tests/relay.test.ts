import { test, expect } from "vitest";
import { chapter, threshold } from "../src/content/clockwork";
import { play, turn } from "../src/engine/clockwork";
import { createInitialState } from "../src/engine/state";
import { hashState } from "../src/engine/hash";
import { encodeRelay, readRelay } from "../src/packages/relay";
import { validateRoomDefinition } from "../src/engine/schema";

// Lowercase controls seat 1, capitals seat 2. Each letter is one turn.
const fetch = "DDWWFS";
const win = (depth: number) =>
  ["w", "s", "ss"][depth] +
  fetch +
  ["s", "w", "ww"][depth] +
  "AA" +
  ["W", "S", "SS"][depth] +
  "AF" +
  ["S", "W", "WW"][depth] +
  "D".repeat(7) +
  "d".repeat(7);
const runs = [win(0), "dfdfAFSFWDDddd", "weDFDFWWDDDDssdddddd"];

test.each([0, 1, 2])("recover and replay chapter room %i", (i) => {
  const room = chapter[i]!;
  expect(validateRoomDefinition(room).ok).toBe(true);
  const run = runs[i]!;
  const start = createInitialState(room, 2);
  const failed = play(room, run.slice(0, 5));
  expect(failed.completed).toBe(false);
  const reset = turn(failed, "r");
  expect({ ...reset, tick: 0 }).toEqual(start);
  const end = play(room, run);
  expect(end.completed).toBe(true);
  expect(play(room, run.slice(0, 5) + "r" + run).completed).toBe(true);
  const trace = () => {
    let state = start;
    return [...run].map((code) => {
      state = turn(state, code);
      return hashState(state);
    });
  };
  const reference = trace();
  expect(trace()).toEqual(reference);
  expect(trace()).toEqual(reference);
  expect(reference.at(-1)).toBe(hashState(end));
  expect(play(room, run.toLowerCase()).completed).toBe(false);
});
test("competing grabs give the first seat a single crate", () => {
  const state = createInitialState(chapter[1]!, 2);
  state.players[0]!.facing = "right";
  Object.assign(state.players[1]!, { x: 3, y: 3, facing: "left" });
  const end = turn(turn(state, "f"), "F");
  expect(end.players.map((p) => p.carrying)).toEqual(["weight", null]);
  expect(state.crates[0]!.carriedBy).toBeNull();
});
test("the old route fails and the next pair can solve a changed route", () => {
  for (const slot of [1, 2]) {
    const room = threshold(slot);
    expect(play(room, win(0)).completed).toBe(false);
    const code = encodeRelay([], slot, "Moss", win(slot));
    const imported = readRelay(code);
    expect(imported).toEqual([
      { slot, by: "Moss", origin: expect.stringMatching(/^[a-f0-9]{32}$/) },
    ]);
    expect(play(threshold(imported[0]!.slot), win(slot)).completed).toBe(true);
    const next = readRelay(encodeRelay(imported, 0, "Fern", win(0)));
    expect(next.map((x) => x.by)).toEqual(["Moss", "Fern"]);
  }
});
test("reject unsupported, oversized, missing and unsolved chapters", () => {
  const code = encodeRelay([], 1, "Moss", win(1));
  for (const bad of [
    "x".repeat(5000),
    "garbage",
    code.replace("wr3", "wr9"),
    code.replace("Moss", "<tag>"),
    code.replace("1.Moss", "9.Moss"),
    code.slice(0, -5),
  ])
    expect(() => readRelay(bad)).toThrow();
  expect(() => encodeRelay([], 1, "Moss", win(0))).toThrow();
  expect(() => encodeRelay([], 0, "Moss", win(0))).toThrow();
});

test("a trapped carrier can recover, and a toss stops at masonry", () => {
  const first = chapter[0]!;
  const trapped = play(first, "wDDWWFWsS");
  expect(trapped.players[1]).toMatchObject({ x: 5, y: 1 });
  expect(trapped.activeChannels).toEqual([]);
  expect(trapped.players[1]?.carrying).toBe("weight");
  expect(play(first, "wDDWWFWsSr" + win(0)).completed).toBe(true);
  const toss = play(first, "wDDWWFSAE");
  expect(toss.crates[0]).toMatchObject({ x: 2, y: 3, carriedBy: null });
  const againstWall = play(first, "wDDWWFE");
  expect(againstWall.crates[0]).toMatchObject({ x: 5, y: 1, carriedBy: null });
});

test("a subsequent author cannot smuggle in a fifth chapter", () => {
  const four = readRelay("wr2~hold~1.A~2.B~0.C~1.D");
  expect(() => encodeRelay(four, 0, "E", win(0))).toThrow(/four/);
  expect(() => encodeRelay([], 1, "A~2.Fake.", win(1))).toThrow();
  expect(() => encodeRelay([], 1, "A", "w".repeat(301))).toThrow();
  expect(() => readRelay("wr1~1.A." + win(1))).toThrow(/older/);
});
test("either friend can hold the gate", () => {
  const reversed =
    "WAA" + "ddddwwfs" + "S" + "aawafs" + "d".repeat(7) + "D".repeat(7);
  expect(play(chapter[0]!, reversed).completed).toBe(true);
});

test("both friends are needed to send the weight through the spring lane", () => {
  const room = chapter[1]!;
  expect(play(room, "WdfwdddsdddsfSDDwd").completed).toBe(false);
  expect(play(room, "dfdddd").players[0]!.x).toBe(2);
  expect(play(room, "dfde").crates[0]!.x).toBe(6);
  const caught = play(room, "dfdfAF");
  expect(caught.players[1]!.carrying).toBe("weight");
  expect(play(room, "dfdfAFSFWDDddd").completed).toBe(true);
});

test("a carrier cannot hand the weight through the return lane", () => {
  const room = chapter[1]!;
  expect(play(room, "dfssddddfSSAFWWSFWDDaaawwddd").completed).toBe(false);
  expect(play(room, "dfssdddd").players[0]!.x).toBeLessThan(4);
  expect(play(room, "dfdf").crates[0]).toMatchObject({
    x: 6,
    y: 3,
    carriedBy: null,
  });
  expect(play(room, runs[1]!).completed).toBe(true);
});
