import { expect, test } from "vitest";
import { chapter, threshold } from "../src/content/clockwork";
import { movePiece } from "../src/editor/model";
import { play } from "../src/engine/clockwork";
import { validateRoomDefinition } from "../src/engine/schema";

test("the crossing rule survives normalization and a plate edit", () => {
  const room = chapter[1]!;
  const checked = validateRoomDefinition(JSON.parse(JSON.stringify(room)));
  const edit = movePiece({ room }, "pad", 7, 5);
  if (!checked.ok || !edit.ok) throw Error("Expected a valid spring room.");
  for (const candidate of [checked.room, edit.doc.room]) {
    expect(play(candidate, "dfdddd").players[0]!.x).toBe(2);
    expect(play(candidate, "dfdfAFSFWDDddd").completed).toBe(true);
  }
});

test("refuse a malformed, detached or unpowered crossing", () => {
  for (const crossing of [
    null,
    { x: 3, y: 3, channel: "A" },
    { x: 0, y: 0, channel: "B" },
    { x: 3.5, y: 3, channel: "B" },
  ]) {
    expect(validateRoomDefinition({ ...chapter[1], crossing }).ok).toBe(false);
  }
});
test("the lift rule survives validation, serialization and editing", () => {
  const room = threshold(1);
  const checked = validateRoomDefinition(JSON.parse(JSON.stringify(room)));
  const edit = movePiece({ room }, "pad", 1, 4);
  if (!checked.ok || !edit.ok) throw Error("Expected a valid threshold.");
  for (const candidate of [checked.room, edit.doc.room]) {
    expect(play(candidate, "sDDWWwF").players[1]!.carrying).toBeNull();
    expect(play(candidate, "sDDWWwFsF").players[1]!.carrying).toBe("weight");
  }
  for (const holdOnLift of [null, "B", 1, { channel: "A" }]) {
    expect(validateRoomDefinition({ ...room, holdOnLift }).ok).toBe(false);
  }
});
