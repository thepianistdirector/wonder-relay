import { expect, test } from "vitest";
import { renderAscii, ASCII_LEGEND } from "../../src/engine/ascii";
import { createInitialState } from "../../src/engine/state";

test("seats cover pieces and crates cover springs and plates", () => {
  const state = createInitialState(
    {
      schemaVersion: 1,
      id: "pad",
      title: "Pad",
      width: 8,
      height: 6,
      spawns: [
        { x: 0, y: 0 },
        { x: 1, y: 0 },
      ],
      exit: { x: 7, y: 5 },
      pieces: [
        { id: "a", kind: "plate", channel: "A", x: 1, y: 0 },
        { id: "b", kind: "plate", channel: "A", x: 2, y: 0 },
        { id: "c", kind: "crate", x: 2, y: 0 },
        { id: "d", kind: "gate", requiredChannels: ["A"], x: 3, y: 0 },
        { id: "e", kind: "switch", channel: "A", x: 4, y: 0 },
        { id: "f", kind: "wall", x: 5, y: 0 },
        { id: "g", kind: "spring", direction: "up", x: 6, y: 0 },
      ],
    },
    2,
  );
  const rest = "\n........".repeat(4) + "\n.......E";
  expect(ASCII_LEGEND.floor).toBe(".");
  expect(renderAscii(state)).toBe("12C|s#^." + rest);
  expect(
    renderAscii({
      ...state,
      activeChannels: ["A"],
      switchesOn: ["e"],
      crates: [{ ...state.crates[0]!, x: 6 }],
    }),
  ).toBe("12_:S#C." + rest);
});
