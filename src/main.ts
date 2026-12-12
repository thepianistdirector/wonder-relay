import { compare } from "./author/compare";
import { resume } from "./client/resume";
import { createBook } from "./client/book";
import "./client/clockwork.css";
import { describeBoard, tapControls } from "./client/cues";
import { createGuide } from "./client/guide";
import { names } from "./author/guide";
import { draw } from "./client/board";
import { chapter, threshold } from "./content/clockwork";
import { createHistory } from "./editor/history";
import { createInitialState } from "./engine/state";
import { turn, onPad } from "./engine/clockwork";
import { renderAscii } from "./engine/ascii";
import { hashState } from "./engine/hash";
import {
  type Leg,
  type Design,
  encodeRelay,
  readRelay,
  maxLegs,
  maxTurns,
} from "./packages/relay";

const el = (id: string) => document.getElementById(id)!;
const label = (id: string, text: string) => {
  el(id).textContent = text;
};
const ctx = (el("game-canvas") as HTMLCanvasElement).getContext("2d")!;
const controls: Record<string, string> = {
  w: "w",
  a: "a",
  s: "s",
  d: "d",
  f: "f",
  e: "e",
  arrowup: "W",
  arrowleft: "A",
  arrowdown: "S",
  arrowright: "D",
  k: "F",
  l: "E",
};

const goals = [
  "Who holds the gate?",
  "Send the crate across.",
  "Open the vault.",
];
const tips = [
  "Stand on ● A. Your partner can now fetch the crate from the alcove. Bring it back through the gate before stepping off.",
  "Amber, face the crate and pick it up. Put it on the double arrow. Coral, catch it on your side and set it on ▲ B so Amber can cross.",
  "Take the upward spring to flip ● A. Send the crate along the lower spring to hold ▲ B. Meet at the exit.",
];
let legs: Leg[] = [];
let index = 0;
let history = createHistory<Design>({ slot: 0, cue: "plain" });
let mode: "chapter" | "received" | "edit" | "test" = "chapter";
let state = createInitialState(chapter[0]!, 2);
let run = "";
let activeFragment = "";
const book = createBook((code) => openRelay(code));
let isReturn = false;
let selection = 0;
let timer: number | undefined;
const original = (): Design => ({
  slot: legs.at(-1)?.slot ?? 0,
  cue: legs.at(-1)?.cue ?? "plain",
});
function button(
  name: string,
  click: () => void,
  primary = false,
  disabled = false,
) {
  const b = document.createElement("button");
  b.textContent = name;
  b.onclick = click;
  b.disabled = disabled;
  if (primary) b.className = "primary";
  el("actions").append(b);
}
function field(title: string, value: string, readOnly = false) {
  const wrap = document.createElement("label");
  wrap.textContent = title;
  const input = document.createElement("input");
  input.value = value;
  input.readOnly = readOnly;
  if (!readOnly) input.maxLength = 16;
  wrap.append(input);
  el("actions").append(wrap);
  return input;
}
const updateGuide = createGuide(el("guide"), (next) => {
  history = history.push(next);
  begin();
  label("note", "Change applied. Undo to go back.");
});
// A later working-copy selection takes precedence even during its preview.
const clearResume = resume(
  () => {
    selection++;
  },
  ({ revision, room, legs: parents }) => {
    window.history.replaceState(null, "", location.pathname);
    legs = parents;
    activeFragment = "";
    index = 0;
    isReturn = false;
    mode = "edit";
    history = createHistory(room);
    begin(revision);
    label(
      "note",
      "Draft restored. Preview a response or test your room together.",
    );
  },
);
function begin(revision?: string, resetting = false) {
  selection++;
  if (!resetting) clearResume();
  updateGuide(mode === "edit" ? history.present : null, legs, revision);
  clearInterval(timer);
  timer = undefined;
  state = createInitialState(
    mode === "chapter" ? chapter[index]! : threshold(history.present.slot),
    2,
  );
  run = "";
  label("note", "");
  render();
}
function edit() {
  if (mode !== "test") history = createHistory(original());
  mode = "edit";
  index = 0;
  begin();
}
function share() {
  const input = field("Pair credit · use a nickname", "");
  button(
    "Make relay link",
    () => {
      try {
        const alias = input.value.trim();
        const code = encodeRelay(
          legs,
          history.present.slot,
          alias,
          run,
          history.present.cue,
        );
        book.sent(code);
        const link = new URL(location.href);
        link.search = "";
        link.hash = code;
        el("actions").replaceChildren();
        const output = field(
          "Send this link to the next pair",
          link.href,
          true,
        );
        output.select();
        button(
          "Copy link",
          async () => {
            output.select();
            try {
              await navigator.clipboard.writeText(output.value);
              label("note", "Link copied.");
            } catch {
              label("note", "Link selected. Press Ctrl+C or ⌘C.");
            }
          },
          true,
        );
        button("Save relay file", () => {
          const a = document.createElement("a");
          a.href = URL.createObjectURL(
            new Blob([code], { type: "text/plain" }),
          );
          a.download = "clockwork.relay";
          a.click();
          setTimeout(() => URL.revokeObjectURL(a.href), 1000);
        });
        button("Edit again", edit);
        label(
          "note",
          "Only the origin code, rule, plate positions, markers and credits travel. Open their reply here when it comes back.",
        );
      } catch (e) {
        label("note", String(e));
      }
    },
    true,
  );
  button("Edit again", edit);
}
function paint() {
  draw(ctx, state, history.present.cue === "rings");
  label("description", describeBoard(state));
  label("board-text", renderAscii(state));
  const app = el("app");
  app.dataset.roomId = state.room.id;
  app.dataset.state = hashState(state);
  app.dataset.complete = String(state.completed);
  const count = state.players.filter((p) => onPad(state.room, p)).length;
  label(
    "signals",
    state.room.exit
      .requiredChannels!.map(
        (c) =>
          (c === "A" ? "● A" : "▲ B") +
          (state.activeChannels.includes(c) ? " on" : " off"),
      )
      .join("  ·  ") +
      "   /   Exit " +
      count +
      " of 2" +
      (history.present.cue === "rings" ? " · Rings" : ""),
  );
}
function weightOnPlate() {
  return state.crates.some(
    (c) =>
      c.carriedBy === null &&
      state.room.pieces.some(
        (p) => p.kind === "plate" && p.x === c.x && p.y === c.y,
      ),
  );
}
function replyClue() {
  if (!state.activeChannels.includes("A"))
    return "What changes on both gates at once?";
  if (state.players.some((p) => p.carrying))
    return "What could take your friend's weight?";
  if (weightOnPlate()) return "Can you both see the checkered cross?";
  return "Can you keep A lit while your partner explores?";
}
function render() {
  paint();
  el("actions").replaceChildren();
  el("progress").replaceChildren();
  label(
    "progress",
    mode === "chapter" ? "Room " + (index + 1) + " / 3" : "Room 1 remix",
  );
  if (mode === "chapter")
    for (let i = 0; i < 3; i++) {
      const mark = document.createElement("span");
      if (i <= index) mark.className = "lit";
      el("progress").append(mark);
    }
  label(
    "chapter",
    mode === "chapter"
      ? "The Clockwork Relay"
      : "The Clockwork Relay  /  " + names[history.present.slot] + " plate",
  );
  label("title", state.room.title);
  label(
    "mode",
    mode === "test"
      ? "Test your change"
      : mode === "received"
        ? isReturn
          ? "Your room came home"
          : "Passed to you"
        : "Two players · One keyboard",
  );
  label("goal", goals[index]!);
  label("tip", tips[index]!);
  label(
    "credit",
    legs.length
      ? "Original by Wonder Relay → " + legs.map((p) => p.by).join(" → ")
      : "",
  );
  const watching = timer !== undefined;
  (el("reset") as HTMLButtonElement).disabled = mode === "edit";
  for (const pad of document.querySelectorAll<HTMLFieldSetElement>(
    "#tap fieldset",
  ))
    pad.disabled = mode === "edit" || watching || state.completed;
  (el("replay") as HTMLButtonElement).disabled = watching || !run;
  if (watching) {
    label("goal", "Replaying your turns");
    label("tip", "Reset to stop the replay.");
    return;
  }
  if (mode === "edit") {
    label("mode", "Remix a room");
    label("goal", "Where should A go?");
    names.forEach((name, i) =>
      button(
        name,
        () => {
          history = history.push({ ...history.present, slot: i });
          begin();
        },
        false,
        i === history.present.slot,
      ),
    );
    for (const cue of ["plain", "rings"] as const) {
      button(
        cue === "plain" ? "Plain" : "Rings",
        () => {
          history = history.push({ ...history.present, cue });
          begin();
        },
        false,
        history.present.cue === cue,
      );
    }
    label(
      "tip",
      "One holds A while the other lifts. Move the plate. Rings keep the channel pattern and show a check when powered, even under a crate.",
    );
    button(
      "Undo",
      () => {
        history = history.undo();
        begin();
      },
      false,
      !history.canUndo,
    );
    button(
      "Redo",
      () => {
        history = history.redo();
        begin();
      },
      false,
      !history.canRedo,
    );
    button(
      "Test this route",
      () => {
        mode = "test";
        begin();
      },
      true,
      history.present.slot === original().slot,
    );
  } else if (state.completed) {
    label(
      "goal",
      mode === "test" ? "New route proven!" : "Together at the exit!",
    );
    if (mode === "chapter" && index < 2) {
      label("tip", "Both players made it. Your next room is ready.");
      button(
        "Next room",
        () => {
          index++;
          begin();
        },
        true,
      );
    } else if (mode === "test") {
      label("tip", "Your moves stay here. Choose one nickname for your pair.");
      share();
    } else {
      label(
        "tip",
        mode === "received"
          ? "You solved their change. Move the plate and send back your own surprise."
          : "Pass the first room on with a new plate position. The next pair will need a different route.",
      );
      if (mode === "received") {
        button("Compare with the parent", () => {
          const before = legs.at(-2);
          const after = legs.at(-1)!;
          const change = compare(legs, run);
          const summary = [
            (before?.by ?? "Wonder Relay") + " → " + after.by + ".",
            names[before?.slot ?? 0] + " → " + names[after.slot] + ".",
            (before?.cue ?? "plain") === (after.cue ?? "plain")
              ? "The markers stayed the same."
              : after.cue === "rings"
                ? "They added rings."
                : "They chose plain markers.",
            "Both rooms need one of you on A when the other lifts.",
          ];
          if (change.turn !== null) {
            summary.push(
              "On turn " +
                change.turn +
                " of your run, A was " +
                (change.here
                  ? "on here and off there."
                  : "off here and on there."),
            );
          }
          summary.push(
            change.alsoWon
              ? "Your turns also solved the parent."
              : "Your turns left the parent unfinished.",
          );
          label("note", summary.join(" "));
        });
      }
      if (legs.length < maxLegs) button("Remix a room", edit, true);
      else
        label(
          "tip",
          "Four pairs have passed this chapter. Start a fresh relay.",
        );
      button("Start over", () => {
        legs = [];
        index = 0;
        mode = "chapter";
        history = createHistory<Design>({ slot: 0, cue: "plain" });
        activeFragment = "";
        window.history.replaceState(null, "", location.pathname);
        begin();
      });
    }
  } else {
    if (mode === "received") {
      label("goal", isReturn ? "What did they change?" : "Pass it back.");
      label(
        "tip",
        "One holds ● A while the other lifts. Meet on separate spaces of the exit cross.",
      );
      if (!state.activeChannels.includes("A")) {
        const inside = state.players.some((p) => p.x === 5 && p.y === 1);
        const atGate = state.players.some((p) => p.x === 5 && p.y === 2);
        if (inside || atGate) {
          label(
            "tip",
            (inside
              ? "A friend is behind the closed gate."
              : "The gate is closed.") + " Press R to reset just this room.",
          );
        }
      }
      button("Ask for a clue", () => label("note", replyClue()));
      return;
    }
    if (index === 0 && state.players.some((p) => p.carrying))
      label(
        "tip",
        "Carry it out before your friend steps aside. Stop one tile short of A, facing the plate. Press F or K to set it down.",
      );
    if (
      index === 0 &&
      state.players.some((p) => p.y === 1 && p.x === 5) &&
      !state.activeChannels.includes("A")
    )
      label(
        "tip",
        "Your friend is locked inside. Step back onto ● A to reopen the gate, or press R to reset this room.",
      );
    if (
      state.room.exit.requiredChannels!.every((c) =>
        state.activeChannels.includes(c),
      ) &&
      !state.players.some((p) => p.carrying) &&
      weightOnPlate()
    ) {
      label(
        "tip",
        "Both of you can leave now. Stand on separate squares of the checkered exit cross.",
      );
    }
    if (mode === "test") button("Back to edit", edit);
  }
}
function reset() {
  if (mode === "edit") return;
  begin(undefined, true);
  label("note", "Room reset. Earlier rooms are safe.");
}
el("reset").onclick = reset;
el("replay").onclick = () => {
  if (!run || timer !== undefined) return;
  let frame = 0;
  state = createInitialState(state.room, 2);
  label("note", "");
  timer = window.setInterval(() => {
    state = turn(state, run[frame++]!);
    paint();
    if (frame === run.length) {
      clearInterval(timer);
      timer = undefined;
      render();
      label("note", "Replay complete.");
    }
  }, 130);
  render();
};
window.addEventListener("keydown", (event) => {
  if (
    event.target instanceof HTMLInputElement ||
    event.target instanceof HTMLTextAreaElement ||
    event.ctrlKey ||
    event.altKey ||
    event.metaKey ||
    event.repeat
  )
    return;
  const key = event.key.toLowerCase();
  if (key === "r") return reset();
  const code = controls[key];
  if (!code || mode === "edit" || timer !== undefined || state.completed)
    return;
  event.preventDefault();
  act(code);
});
tapControls(el("tap"), act);
function act(code: string) {
  if (mode === "edit" || timer !== undefined || state.completed) return;
  if (run.length >= maxTurns) {
    label("note", "Recording full. Reset this room to try again.");
    return;
  }
  run += code;
  state = turn(state, code);
  label("note", "");
  render();
}
function openRelay(raw: string, fromFile = false) {
  selection++;
  try {
    const code =
      !fromFile && raw.includes("#") ? raw.slice(raw.indexOf("#") + 1) : raw;
    const checked = readRelay(code);
    activeFragment = "#" + code;
    window.history.replaceState(null, "", location.pathname + activeFragment);
    isReturn = book.receive(code);
    legs = checked;
    (el("incoming") as HTMLInputElement).value = "";
    index = 0;
    history = createHistory(original());
    mode = "received";
    label("error", "");
    (el("import") as HTMLDetailsElement).open = false;
    begin();
  } catch (e) {
    window.history.replaceState(null, "", location.pathname + activeFragment);
    (el("import") as HTMLDetailsElement).open = true;
    label("error", String(e) + " Your current board is safe.");
  }
}
const picker = el("file") as HTMLInputElement;
picker.onchange = async () => {
  const file = picker.files?.[0];
  picker.value = "";
  if (!file) return;
  const current = ++selection;
  const fragment = location.hash;
  const stillSelected = () =>
    current === selection && fragment === location.hash;
  if (file.size > 1500) {
    label("error", "File too large. Your current board is safe.");
    return;
  }
  try {
    const code = await file.text();
    if (stillSelected()) openRelay(code, true);
  } catch {
    if (!stillSelected()) return;
    label("error", "Cannot read this file. Your current board is safe.");
  }
};
el("load").onclick = () =>
  openRelay((el("incoming") as HTMLInputElement).value.trim());
render();
if (location.hash) openRelay(location.hash);
window.addEventListener("hashchange", () => {
  if (location.hash !== activeFragment) openRelay(location.hash);
});
