import { test, expect } from "vitest";
import { createHistory } from "../../src/editor/history";
test("restore exact values, fork without changing the original future", () => {
  const first = { plate: 1 },
    second = { plate: 3 };
  const a = createHistory(first),
    b = a.push(second),
    c = b.undo();
  expect(a.undo()).toBe(a);
  expect(b.redo()).toBe(b);
  expect(c.present).toBe(first);
  expect(c.redo().present).toBe(second);
  expect(c.canRedo).toBe(true);
  expect(c.push({ plate: 2 }).canRedo).toBe(false);
  expect(b.present).toBe(second);
  expect(a.canUndo).toBe(false);
});
test("drop the oldest snapshot at the history bound", () => {
  const end = createHistory(0, 2).push(1).push(2).push(3);
  const oldest = end.undo().undo();
  expect(oldest.present).toBe(1);
  expect(oldest.canUndo).toBe(false);
  expect(oldest.redo().redo().present).toBe(3);
  expect(createHistory(0, 0).push(1).canUndo).toBe(false);
  expect(() => createHistory(0, -1)).toThrow(RangeError);
});
