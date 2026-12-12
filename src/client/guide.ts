import { workingCopy } from "../packages/workshop";
import { brief, markdown, names, operate, preview } from "../author/guide";
import type { Design, Leg } from "../packages/relay";

function download(name: string, text: string) {
  const a = document.createElement("a");
  a.download = name;
  a.href = URL.createObjectURL(new Blob([text], { type: "text/plain" }));
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
export function createGuide(root: HTMLElement, apply: (d: Design) => void) {
  function select<T extends HTMLElement = HTMLElement>(id: string) {
    return root.querySelector<T>("#" + id)!;
  }
  const decision = select("decision"),
    accept = select("accept");
  const input = select<HTMLTextAreaElement>("proposal");
  const include = select<HTMLInputElement>("include");
  let current: ReturnType<typeof brief>;
  let pending: unknown;
  let lastRoom: Design | undefined;
  let lastParents: Leg[] | undefined;
  function clear(text = "") {
    pending = undefined;
    accept.hidden = true;
    decision.textContent = text;
  }
  function show(raw: unknown) {
    clear();
    const next = preview(current, raw);
    const old = current.room;
    if (next.slot === old.slot && next.cue === old.cue)
      return clear("Your draft already matches. Try the room together.");
    pending = raw;
    decision.textContent = [
      names[old.slot] + " → " + names[next.slot],
      old.cue + " → " + next.cue,
      "Both seats still required.",
    ].join(" · ");
    accept.hidden = false;
  }
  function refuse(err: unknown) {
    clear(
      (err instanceof SyntaxError ? "Invalid JSON." : String(err)) +
        " Your draft is unchanged.",
    );
  }
  input.oninput = () => clear();
  select("suggest").onclick = () => {
    try {
      const proposal = operate("room.remix", current);
      input.value = JSON.stringify(proposal);
      show(proposal);
    } catch (err) {
      refuse(err);
    }
  };
  select("review").onclick = () => {
    try {
      show(JSON.parse(input.value));
    } catch (err) {
      refuse(err);
    }
  };
  accept.onclick = () => {
    try {
      apply(preview(current, pending));
    } catch (err) {
      refuse(err);
    }
  };
  select("reject").onclick = () => {
    input.value = "";
    clear("Kept your edit.");
  };
  select("md").onclick = () => download("BRIEF.md", markdown(current));
  return (room: Design | null, legs: Leg[], savedRevision?: string) => {
    root.hidden = !room;
    clear();
    if (!room || savedRevision !== undefined) {
      include.checked = false;
      input.value = "";
    }
    if (!room) {
      root.removeAttribute("open");
      return;
    }
    // History snapshots are immutable. Only a return from test keeps both references.
    const revision =
      savedRevision ??
      (room === lastRoom && legs === lastParents
        ? current.revision
        : Array.from(crypto.getRandomValues(new Uint32Array(4))).join("-"));
    lastRoom = room;
    lastParents = legs;
    current = brief(revision, room, legs);
    select("working").onclick = async () => {
      try {
        const data = await workingCopy({ revision, room, legs });
        download("draft.workshop", data);
      } catch {
        clear("Could not save. Use HTTPS or localhost with Web Crypto.");
      }
    };
    select("json").onclick = () =>
      download(
        "draft.room.json",
        JSON.stringify(brief(revision, room, legs, include.checked), null, 2),
      );
    const check = operate("accessibility.check", current);
    const clue = operate("clue.preview", current);
    select("analysis").textContent = [
      check.bothRoles
        ? "Both seats can take either role."
        : "Check the approach.",
      check.coveredMark
        ? "A weight can cover the plate mark."
        : "The border stays visible.",
      clue.text,
    ].join(" ");
  };
}
