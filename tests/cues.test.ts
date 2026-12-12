import { test, expect } from "vitest";
import { readRelay, encodeRelay } from "../src/packages/relay";
import { describeBoard } from "../src/client/cues";
import { threshold } from "../src/content/clockwork";
import { play } from "../src/engine/clockwork";

const south = "sDDWWFSwAASAFW" + "D".repeat(7) + "d".repeat(7);
test("markers survive the trip and never include inputs", () => {
  const code = encodeRelay([], 1, "Moss", south, "rings");
  expect(code).toMatch(/^wr3~hold~[a-f0-9]{32}~1\.Moss\.rings$/);
  expect(readRelay(code)[0]?.cue).toBe("rings");
  expect(() => readRelay(code.replace("rings", "hidden"))).toThrow();
});
test("the readout names both seats, the hidden pad and the open gate", () => {
  const room = threshold(1);
  const s = play(room, "sDDWWF");
  const label = describeBoard(s);
  expect(label).toContain("Seat 1 at 2,5");
  expect(label).toContain("Seat 2 at 6,3 facing up carrying weight");
  expect(label).toContain("Plate A at 2,5 pressed");
  expect(label).toContain("Gate A at 6,3 open");
  expect(describeBoard(play(room, ""))).toContain("Gate A at 6,3 shut");
});
