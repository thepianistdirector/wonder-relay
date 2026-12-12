// Keep immutable snapshots. A fork after undo cannot affect an earlier history.
interface History<T> {
  readonly present: T;
  readonly canUndo: boolean;
  readonly canRedo: boolean;
  push(next: T): History<T>;
  undo(): History<T>;
  redo(): History<T>;
}
export function createHistory<T>(initial: T, limit = 200): History<T> {
  if (!Number.isSafeInteger(limit) || limit < 0)
    throw new RangeError("Expected a non-negative history limit");
  function at(items: T[], index: number): History<T> {
    const current: History<T> = {
      present: items[index]!,
      canUndo: index > 0,
      canRedo: index + 1 < items.length,
      push(next) {
        const branch = items.slice(Math.max(0, index + 1 - limit), index + 1);
        branch.push(next);
        return at(branch, branch.length - 1);
      },
      undo: () => (index === 0 ? current : at(items, index - 1)),
      redo: () => (index === items.length - 1 ? current : at(items, index + 1)),
    };
    return current;
  }
  return at([initial], 0);
}
