import { test, expect } from "vitest";
import { compare } from "../src/author/compare";
import { readRelay } from "../src/packages/relay";

const south = "sDDWWFSwAASAFW" + "D".repeat(7) + "d".repeat(7);
const far = "ssDDWWFSwwAASSAFWW" + "D".repeat(7) + "d".repeat(7);
const incoming = readRelay("wr2~hold~1.Moss~2.Fern.rings");
test("a failed attempt cannot unlock a comparison", () => {
  expect(() => compare(incoming, south)).toThrow();
  expect(() => compare(incoming, "")).toThrow();
  expect(() => compare([], south)).toThrow();
});
test("compare the same local inputs on the parent without returning actions", () => {
  expect(compare(incoming, far)).toEqual({
    turn: 1,
    here: false,
    alsoWon: false,
  });
  expect(compare(readRelay("wr2~hold~1.Moss"), south)).toEqual({
    turn: 1,
    here: true,
    alsoWon: false,
  });
  expect(compare(incoming, "ad" + far)?.turn).toBe(3);
});
test("report the parent outcome even when the signals never differ", () => {
  // Exercise the comparison directly on an identical control layout.
  const control = [
    { slot: 1, by: "Tide" },
    { slot: 1, by: "Dune" },
  ];
  expect(compare(control, south)).toEqual({ turn: null, alsoWon: true });
});
