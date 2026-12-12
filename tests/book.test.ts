import { test, expect } from "vitest";
import { addReply, pack, unpack } from "../src/packages/book";

const home = "wr2~hold~1.Moss";
const one = home + "~2.Fern.rings";
const two = home + "~0.Reed";
test("a portable book keeps both siblings without moves or hidden fields", async () => {
  const original = { home, replies: [one] };
  const next = addReply(original, two);
  expect(original.replies).toEqual([one]);
  expect(addReply(next, one)).toEqual(next);
  const saved = await pack({ ...next, moves: "sDDWWFS" } as typeof next);
  expect(saved).not.toContain("sDDWWFS");
  expect(await unpack(saved)).toEqual({ home, replies: [one, two] });
  await expect(unpack(saved.replace("Reed", "Leaf"))).rejects.toThrow();
  await expect(unpack(saved.replace("rings", "plain"))).rejects.toThrow();
  await expect(
    unpack(saved.replace("{", '{"moves":"sDDWWFS",')),
  ).rejects.toThrow();
});
test("lookalike credits, other rules, injected sequences and excess replies fail closed", async () => {
  const book = { home, replies: [] };
  for (const code of [
    home,
    one.replace("Moss", "Mossy"),
    one.replace("hold", "solo"),
    one + ".www",
  ]) {
    expect(() => addReply(book, code)).toThrow();
  }
  const full = {
    home,
    replies: Array.from({ length: 8 }, (_, n) => home + "~2.P" + n),
  };
  expect(() => addReply(full, two)).toThrow();
  await expect(pack({ home, replies: [one, one] })).rejects.toThrow();
  await expect(unpack("x".repeat(4097))).rejects.toThrow();
});

import { encodeRelay, readRelay } from "../src/packages/relay";

test("two identical layouts and credits have independent origins", () => {
  const south = "sDDWWFSwAASAFW" + "D".repeat(7) + "d".repeat(7);
  const a = encodeRelay([], 1, "Tide", south);
  const b = encodeRelay([], 1, "Tide", south);
  expect(a).not.toBe(b);
  expect(a).toMatch(/^wr3~hold~[a-f0-9]{32}~1\.Tide$/);
  const far = "ssDDWWFSwwAASSAFWW" + "D".repeat(7) + "d".repeat(7);
  const reply = encodeRelay(readRelay(b), 2, "Dune", far);
  expect(reply).toBe(b + "~2.Dune");
  expect(() => addReply({ home: a, replies: [] }, reply)).toThrow();
  expect(() => readRelay("wr3~hold~bad~1.Tide")).toThrow();
});
test("plain and Rings replies keep version 2 without inventing an origin", () => {
  const old = readRelay(home);
  const far = "ssDDWWFSwwAASSAFWW" + "D".repeat(7) + "d".repeat(7);
  expect(encodeRelay(old, 2, "Fern", far, "rings")).toBe(one);
  expect(encodeRelay(old, 2, "Dune", far)).toBe(home + "~2.Dune");
  expect(readRelay(one)[1]?.cue).toBe("rings");
  expect(readRelay(home + "~2.Dune")[1]?.cue).toBeUndefined();
  expect(old[0]?.origin).toBeUndefined();
});
