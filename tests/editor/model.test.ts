import { createHistory } from "../../src/editor/history";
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
  for (const [result, reason] of [
    [placePiece(full, "wall", 2, 2), "Remove a piece before adding another."],
    [
      placePiece(doc, "crate", 3, 3),
      "A solid piece already occupies this tile.",
    ],
    [
      movePiece(doc, "wall-1", 3, 3),
      "A solid piece already occupies this tile.",
    ],
    [
      movePiece(doc, "pad", 8, 2),
      "Piece 'pad' coordinates (8, 2) are out of bounds",
    ],
    [moveSpawn(doc, 0, 3, 2), "Spawn (3, 2) overlaps a wall"],
    [moveSpawn(doc, -1, 1, 2), "Choose an existing spawn."],
    [moveExit(doc, 3, 2), "Exit (3, 2) overlaps a wall"],
    [
      removePiece(doc, "pad"),
      "Gate 'door' requires channel 'A', but no plate or switch emits 'A'",
    ],
    [
      setChannel(doc, "pad", "B"),
      "Gate 'door' requires channel 'A', but no plate or switch emits 'A'",
    ],
    [
      setDirection(doc, "pad", "up"),
      "This setting does not apply to that piece.",
    ],
    [movePiece(doc, "missing", 1, 1), "Choose a piece on the board."],
  ] as const) {
    expect(result).toEqual({ ok: false, reason });
  }
  expect(doc).toEqual(saved);
});

test("solids cannot replace starts or the exit in either edit direction", () => {
  const saved = structuredClone(doc);
  for (const result of [
    placePiece(doc, "crate", 0, 0),
    placePiece(doc, "gate", 0, 1, { requiredChannels: ["A"] }),
    movePiece(doc, "door", 0, 0),
    moveSpawn(doc, 0, 4, 3),
  ]) {
    expect(result).toEqual({
      ok: false,
      reason: "Keep solid pieces off player spawns.",
    });
  }
  for (const result of [
    placePiece(doc, "crate", 7, 5),
    placePiece(doc, "gate", 7, 5, { requiredChannels: ["A"] }),
    moveExit(doc, 4, 3),
  ]) {
    expect(result).toEqual({
      ok: false,
      reason: "Keep solid pieces off the exit.",
    });
  }
  expect(doc).toEqual(saved);
});

test("a single channel edit cannot erase another requirement or disturb undo", () => {
  const vault = structuredClone(doc);
  vault.room.pieces.push({
    id: "signal",
    kind: "switch",
    x: 5,
    y: 1,
    channel: "B",
  });
  vault.room.pieces.find((p) => p.id === "door")!.requiredChannels = ["A", "B"];
  const saved = structuredClone(vault);
  const history = createHistory(doc).push(vault);
  expect(setChannel(history.present, "door", "A")).toEqual({
    ok: false,
    reason: "Choose a gate with a single channel.",
  });
  expect(history.present).toEqual(saved);
  expect(history.undo().present).toEqual(doc);
  expect(history.undo().redo().present).toEqual(saved);
});
