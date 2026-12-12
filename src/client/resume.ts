import { names } from "../author/guide";
import { restoreCopy, workshopLimit, type Draft } from "../packages/workshop";

export function resume(onSelect: () => void, apply: (draft: Draft) => void) {
  const panel = document.querySelector<HTMLDetailsElement>("#resume-panel")!;
  const input = panel.querySelector("input")!;
  const note = panel.querySelector("p")!;
  const accept = panel.querySelector<HTMLButtonElement>("#restore-draft")!;
  const cancel = panel.querySelector<HTMLButtonElement>("#keep-board")!;
  let waiting: Draft | undefined;
  let request = 0;
  function clear() {
    request++;
    waiting = undefined;
    note.textContent = "";
    accept.hidden = cancel.hidden = true;
  }
  input.onchange = async () => {
    clear();
    const current = request;
    const file = input.files?.[0];
    input.value = "";
    if (!file) return;
    onSelect();
    try {
      if (file.size > workshopLimit) throw Error();
      const draft = await restoreCopy(await file.text());
      if (current !== request) return;
      waiting = draft;
      note.textContent =
        names[draft.room.slot] +
        " · " +
        draft.room.cue +
        " · " +
        (draft.legs.map((leg) => leg.by).join(" → ") || "Original") +
        ". Resuming replaces this board and its unsaved edits.";
      accept.hidden = cancel.hidden = false;
    } catch {
      if (current === request)
        note.textContent =
          "Cannot read this working copy. Check the file and Web Crypto. Your board is safe.";
    }
  };
  cancel.onclick = clear;
  accept.onclick = () => {
    if (!waiting) return;
    const draft = waiting;
    clear();
    panel.open = false;
    apply(draft);
  };
  return clear;
}
