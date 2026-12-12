import { expect, test } from "vitest";
import { chapter, threshold } from "../src/content/clockwork";
import { movePiece, moveSpawn, placePiece } from "../src/editor/model";
import { play, turn } from "../src/engine/clockwork";
import { createInitialState } from "../src/engine/state";

test("a blocked return spring cannot pass a stationary weight to the receiver", () => {
  const room = chapter[1]!;
  const handoff = "dfssdfSSAAAF";
  const stalled = play(room, handoff);
  expect(play(room, handoff + "DDFWWDwwdDDdd").completed).toBe(false);
  expect(stalled.crates[0]).toMatchObject({ x: 3, y: 5, carriedBy: null });
  expect(turn(stalled, "f").players[0]!.carrying).toBe("weight");
  expect(turn(stalled, "w").crates[0]!.x).toBeLessThan(3);
  expect(play(room, handoff + "rdfdfAFSFWDDddd").completed).toBe(true);
});

test.each(["player", "crate"])("a %s on A opens the gate before the first input and after reset", (kind) => {
  const doc = { room: threshold(0) };
  const holder = kind === "player"
    ? moveSpawn(doc, 0, 1, 2)
    : movePiece(doc, "weight", 1, 2);
  if (!holder.ok) throw Error(holder.reason);
  const entry = moveSpawn(holder.doc, 1, 5, 3);
  if (!entry.ok) throw Error(entry.reason);
  const room = entry.doc.room;
  expect(createInitialState(room, 2).activeChannels).toEqual([]);
  const start = play(room, "");
  expect(start.activeChannels).toEqual(["A"]);
  expect(turn(start, "W").players[1]!.y).toBe(2);
  const reset = play(room, "sr");
  expect(reset.activeChannels).toEqual(["A"]);
  expect(turn(reset, "W").players[1]!.y).toBe(2);
});

test("opening channels combine switches and plates without triggering a spring turn", () => {
  const edited = placePiece({ room: threshold(0) }, "switch", 2, 1, {
    channel: "B", initialActive: true,
  });
  if (!edited.ok) throw Error(edited.reason);
  const room = { ...edited.doc.room, spawns: [{ x: 1, y: 2 }, { x: 3, y: 3 }] };
  const start = play(room, "");
  expect(start.tick).toBe(0);
  expect(start.activeChannels).toEqual(["A", "B"]);
  expect(turn(start, "s").activeChannels).toEqual(["B"]);
  const spring = { ...chapter[1]!, spawns: [{ x: 3, y: 5 }, { x: 7, y: 3 }] };
  expect(play(spring, "").players[0]!.x).toBe(3);
});
