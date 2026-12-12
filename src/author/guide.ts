import { threshold } from "../content/clockwork";
import { turn } from "../engine/clockwork";
import { createInitialState, type SimState } from "../engine/state";
import { rule, type Design, type Leg } from "../packages/relay";

export const operations = {
  "room.remix":
    "Propose a different location or keep a manual change. Return a previewable change only.",
  "accessibility.check":
    "Check pickup reachability in both roles and whether a weight may hide the plate.",
  "clue.preview": "Preview a non-directional cue without disclosing inputs.",
  "trail.trace": "Read only the pair credits selected for this brief.",
};
export const names = ["North", "South", "Far south"];
export function brief(
  revision: string,
  room: Design,
  legs: Leg[],
  includeCredits = false,
) {
  return {
    format: "wr-room/1",
    revision,
    rule,
    parent: legs.at(-1)?.slot ?? 0,
    room: { slot: room.slot, cue: room.cue },
    lineage: includeCredits ? legs.map((l) => l.by) : [],
  };
}
export type Brief = ReturnType<typeof brief>;

function fields(raw: unknown, keys: string[]) {
  if (
    typeof raw !== "object" ||
    !raw ||
    Array.isArray(raw) ||
    Object.keys(raw).length !== keys.length ||
    !keys.every((k) => Object.hasOwn(raw, k))
  )
    throw Error("Unexpected or missing fields.");
  return raw as Record<string, unknown>;
}
const validSlot = (v: unknown): v is number => v === 0 || v === 1 || v === 2;
function design({ slot, cue }: Record<string, unknown>): Design {
  if (!validSlot(slot) || (cue !== "plain" && cue !== "rings"))
    throw Error("Choose a known plate and cue.");
  return { slot, cue };
}
export function parseBrief(raw: unknown): Brief {
  const d = fields(raw, [
    "format",
    "revision",
    "rule",
    "parent",
    "room",
    "lineage",
  ]);
  if (
    d.format !== "wr-room/1" ||
    d.rule !== rule ||
    typeof d.revision !== "string" ||
    !/^[\w-]{1,64}$/.test(d.revision) ||
    !validSlot(d.parent)
  )
    throw Error("Invalid room brief.");
  if (
    !Array.isArray(d.lineage) ||
    d.lineage.length > 4 ||
    !d.lineage.every((x) => typeof x === "string" && /^[\w-]{1,16}$/.test(x))
  )
    throw Error("Invalid credits.");
  return {
    format: d.format,
    revision: d.revision,
    rule,
    parent: d.parent,
    room: design(fields(d.room, ["slot", "cue"])),
    lineage: [...d.lineage],
  };
}

// Breadth-first search over legal turns. First move one seat onto the plate,
// then search the other seat's approaches with the first standing still.
// Only distances escape the search. A short approach does not prove a win.
function shortest(
  s: SimState,
  seat: number,
  grab: boolean,
): SimState | undefined {
  const seen = new Set<string>();
  const queue = [s];
  for (let i = 0; i < queue.length; i++) {
    const here = queue[i]!;
    const p = here.players[seat]!;
    const key = [p.x, p.y, p.facing].join(",");
    if (seen.has(key)) continue;
    seen.add(key);
    if (!grab && here.activeChannels.includes("A")) return here;
    if (grab) {
      const next = turn(here, seat ? "F" : "f");
      if (next.players[seat]!.carrying) return next;
    }
    for (const key of seat ? "WASD" : "wasd") queue.push(turn(here, key));
  }
}
function cost(slot: number) {
  const start = createInitialState(threshold(slot), 2);
  return Math.max(
    ...[0, 1].map((seat) => {
      const held = shortest(start, seat, false);
      return held
        ? (shortest(held, 1 - seat, true)?.tick ?? Infinity)
        : Infinity;
    }),
  );
}

export function operate(name: string, raw: unknown) {
  const { room, parent, revision, lineage } = parseBrief(raw);
  switch (name) {
    case "accessibility.check":
      return {
        bothRoles: Number.isFinite(cost(room.slot)),
        coveredMark: room.cue === "plain",
      };
    case "clue.preview":
      return {
        text:
          room.cue === "plain"
            ? "Can you both see when the gate changes?"
            : "Look for a checked border, even under a weight.",
      };
    case "trail.trace":
      return { lineage };
    case "room.remix": {
      const choices =
        room.slot === parent
          ? [0, 1, 2].filter((n) => n !== parent)
          : [room.slot];
      const best = choices
        .map((slot) => ({ slot, steps: cost(slot) }))
        .sort((a, b) => a.steps - b.steps)[0]!;
      if (!Number.isFinite(best.steps))
        throw Error("No approach for both roles. Keep editing.");
      return {
        format: "wr-change/1",
        revision,
        rule,
        slot: best.slot,
        cue: "rings",
      };
    }
    default:
      throw Error("Unknown operation.");
  }
}

export function preview(current: Brief, raw: unknown): Design {
  const change = fields(raw, ["format", "revision", "rule", "slot", "cue"]);
  if (change.format !== "wr-change/1")
    throw Error("Unsupported proposal version.");
  if (change.revision !== current.revision)
    throw Error("This proposal is stale. Export your current edit.");
  if (change.rule !== rule) throw Error("Keep a partner on A during pickup.");
  const next = design(change);
  if (next.slot === current.parent)
    throw Error("Move the plate away from its inherited position.");
  return next;
}

export function markdown(current: Brief) {
  const sample = operate("room.remix", current);
  return [
    "# A gate for two",
    "Keep one partner on A when the other lifts the crate. Either seat must be able to hold.",
    "Read draft.room.json. The built-in sockets are 0 North, 1 South and 2 Far south. Choose a slot different from parent. Rings keep the signal visible under a weight.",
    "Return only a JSON change with the same revision and rule. Edit slot or cue (plain or rings). The authors preview it before testing.",
    "```json\n" + JSON.stringify(sample, null, 2) + "\n```",
  ].join("\n\n");
}
