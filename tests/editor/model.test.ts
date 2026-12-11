import { test, expect } from "vitest";
import { validateRoomDefinition, MAX_PIECES } from "../../src/engine/schema";
import {
  type EditorDoc,
  placePiece,
  removePiece,
  movePiece,
  setChannel,
  setDirection,
  moveSpawn,
  moveExit,
} from "../../src/editor/model";
const doc: EditorDoc = {
  room: {
    schemaVersion: 1,
    id: "forge",
    title: "Forge",
    width: 8,
    height: 6,
    spawns: [
      { x: 0, y: 0 },
      { x: 0, y: 1 },
    ],
    exit: { x: 7, y: 5 },
    pieces: [
      { id: "wall-1", kind: "wall", x: 3, y: 2 },
      { id: "wall-3", kind: "wall", x: 3, y: 3 },
      { id: "pad", kind: "plate", x: 1, y: 1, channel: "A" },
      { id: "door", kind: "gate", x: 4, y: 3, requiredChannels: ["A"] },
      { id: "spring", kind: "spring", x: 2, y: 3, direction: "left" },
    ],
  },
};
test("each valid operation yields a fresh checked room", () => {
  const saved = structuredClone(doc);
  const added = placePiece(doc, "wall", 1, 3);
  expect(added).toMatchObject({
    ok: true,
    doc: {
      room: {
        pieces: expect.arrayContaining([
          expect.objectContaining({ id: "wall-2" }),
        ]),
      },
    },
  });
  for (const change of [
    added,
    movePiece(doc, "pad", 2, 1),
    removePiece(doc, "door"),
    setDirection(doc, "spring", "up"),
    setChannel(doc, "door", "A"),
    moveSpawn(doc, 0, 1, 4),
    moveExit(doc, 5, 5),
    placePiece(doc, "crate", 1, 1),
    placePiece(doc, "switch", 5, 1, { channel: "C" }),
  ]) {
    if (!change.ok) throw Error(change.reason);
    expect(change.doc).not.toBe(doc);
    expect(validateRoomDefinition(change.doc.room).ok).toBe(true);
  }
  expect(doc).toEqual(saved);
});
test("refusals explain what happened and preserve the draft", () => {
  const saved = structuredClone(doc);
  const full: EditorDoc = {
    room: {
      ...doc.room,
      pieces: Array.from({ length: MAX_PIECES }, (_, i) => ({
        id: String(i),
        kind: "plate",
        x: 2,
        y: 3,
        channel: "B",
      })),
    },
  };
  for (const result of [
    placePiece(full, "wall", 2, 2),
    placePiece(doc, "crate", 3, 3),
    movePiece(doc, "wall-1", 3, 3),
    movePiece(doc, "pad", 8, 2),
    moveSpawn(doc, 0, 3, 2),
    moveSpawn(doc, -1, 1, 2),
    moveExit(doc, 3, 2),
    removePiece(doc, "pad"),
    setChannel(doc, "pad", "B"),
    setDirection(doc, "pad", "up"),
    movePiece(doc, "missing", 1, 1),
  ]) {
    expect(result).toMatchObject({
      ok: false,
      reason: expect.stringMatching(/\S/),
    });
  }
  expect(doc).toEqual(saved);
});
