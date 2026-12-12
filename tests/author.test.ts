import { expect, test } from "vitest";
import { brief, operate, preview } from "../src/author/guide";
const current = brief(
  "tab-1",
  { slot: 2, cue: "plain" },
  [{ slot: 1, by: "Hidden" }],
  false,
);
test("the local planner evaluates both roles and keeps manual edits", () => {
  const analysis = operate("accessibility.check", current);
  expect(analysis).toMatchObject({ bothRoles: true, coveredMark: true });
  const reply = operate("room.remix", current);
  expect(reply).toEqual({
    format: "wr-change/1",
    revision: "tab-1",
    slot: 2,
    cue: "rings",
    rule: "hold",
  });
  expect(preview(current, reply)).toEqual({ slot: 2, cue: "rings" });
  expect(current.room.cue).toBe("plain");
  expect(JSON.stringify([analysis, reply, current])).not.toMatch(
    /Hidden|recording|moves|solution/,
  );
});
test("reject stale edits, a missing partner, altered credits and invalid sockets", () => {
  const reply = operate("room.remix", current);
  for (const change of [
    { slot: 1 },
    { slot: 3 },
    { rule: "solo" },
    { cue: "invisible" },
    { by: "Robot" },
    { revision: "tab-0" },
    { format: "wr-change/0" },
    { run: "aaaa" },
  ]) {
    expect(() => preview(current, { ...reply, ...change })).toThrow();
  }
  expect(() =>
    operate("trail.trace", { ...current, lineage: ["Alice", 3] }),
  ).toThrow();
  expect(() =>
    operate("clue.preview", {
      ...current,
      room: { ...current.room, run: "wasd" },
    }),
  ).toThrow();
});
test("only selected lineage travels, and no agent can edit it", () => {
  const withCredit = brief(
    "tab-2",
    { slot: 0, cue: "rings" },
    [{ slot: 1, by: "First" }],
    true,
  );
  expect(operate("trail.trace", current)).toEqual({ lineage: [] });
  expect(operate("trail.trace", withCredit)).toEqual({ lineage: ["First"] });
  expect(operate("clue.preview", withCredit)).toHaveProperty("text");
});
test("a fresh creator gets a different plate and either seat can approach it", () => {
  for (const slot of [0, 1, 2]) {
    const b = brief(
      "a",
      { slot, cue: "plain" },
      slot ? [{ slot, by: "A" }] : [],
      false,
    );
    expect(preview(b, operate("room.remix", b)).slot).not.toBe(slot);
    expect(operate("accessibility.check", b)).toMatchObject({
      bothRoles: true,
    });
  }
});
