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
