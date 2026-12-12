import { expect, test } from "vitest";
import { threshold } from "../src/content/clockwork";
import { play } from "../src/engine/clockwork";
import { encodeRelay, readRelay } from "../src/packages/relay";

const south = "sDDWWFSwAASAFW" + "D".repeat(7) + "d".repeat(7);
test("the holder cannot walk off before the other seat lifts the weight", () => {
  const room = threshold(1);
  const early = play(room, "sDDWWwF");
  expect(early.players[1]?.carrying).toBeNull();
  expect(play(room, "sDDWWwFsF").players[1]?.carrying).toBe("weight");
});
test("two different winning runs must export byte-identical player files", () => {
  const base = "wr3~hold~" + "a".repeat(32) + "~2.Tide";
  const parents = readRelay(base);
  const code = encodeRelay(parents, 1, "Moss", south);
  expect(code).toBe(encodeRelay(parents, 1, "Moss", "ad" + south));
  expect(code).toBe(base + "~1.Moss");
  expect(readRelay(code)).toEqual([...parents, { slot: 1, by: "Moss" }]);
  expect(() => readRelay(code + "." + south)).toThrow();
  expect(() => readRelay(code.replace("hold", "solo"))).toThrow();
  expect(() => encodeRelay([], 1, "Moss", "a")).toThrow();
  expect(() => encodeRelay([], 1, "Moss", south + "A")).toThrow();
});

test.each([
  [0, "WAA", "S", "aawafs"],
  [1, "SAA", "W", "aasafw"],
  [2, "SSAA", "WW", "aassafww"],
] as const)(
  "the partners can swap roles at socket %i",
  (slot, approach, clear, carry) => {
    const run =
      approach + "ddddwwfs" + clear + carry + "d".repeat(7) + "D".repeat(7);
    expect(play(threshold(slot), run).completed).toBe(true);
  },
);

test("every lift needs a holder, independent of piece ids", () => {
  const room = threshold(1);
  const second = play(room, "sDDWWFSwAFF");
  expect(second.players[1]!.carrying).toBeNull();
  expect(play(room, "sDDWWFSwAFFsF").players[1]!.carrying).toBe("weight");
  const renamed = {
    ...room,
    pieces: room.pieces.map((p, i) => ({ ...p, id: p.kind + "-" + i })),
  };
  expect(play(renamed, "sDDWWwF").players[1]!.carrying).toBeNull();
  expect(play(renamed, "sDDWWwFsF").players[1]!.carrying).toBeTruthy();
});
