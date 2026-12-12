import { expect, test } from "vitest";
import { restoreCopy, workingCopy, type Draft } from "../src/packages/workshop";
import { seal } from "../src/packages/seal";

const draft: Draft = {
  revision: "session",
  room: { slot: 2, cue: "plain" },
  legs: [{ slot: 1, by: "Moss", cue: "rings" }],
};
test("working copies recover the same draft, parent cue and revision only", async () => {
  const saved = await workingCopy(draft);
  expect(await restoreCopy(saved)).toEqual(draft);
  expect(await restoreCopy(await workingCopy({ ...draft, legs: [] }))).toEqual({
    ...draft,
    legs: [],
  });
  await expect(restoreCopy(saved.replace("Moss", "Fern"))).rejects.toThrow();
  await expect(restoreCopy("x".repeat(2049))).rejects.toThrow();
});
test("a new checksum cannot add fields, remove cooperation or change the inherited slot", async () => {
  const { format, parent, draft: brief } = JSON.parse(await workingCopy(draft));
  for (const extra of [
    { rule: "solo" },
    { moves: "S" },
    { parent: 2 },
    { lineage: ["Other"] },
  ]) {
    const changed = await seal({
      format,
      parent,
      draft: { ...brief, ...extra },
    });
    await expect(restoreCopy(changed)).rejects.toThrow();
  }
});
