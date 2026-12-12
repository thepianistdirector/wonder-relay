import { threshold } from "../content/clockwork";
import { play } from "../engine/clockwork";

// Player data has no trace field. Each relay selects a closed set of authored
// boards whose solvability is tested for both seats, not arbitrary geometry.
export type Cue = "plain" | "rings";
export interface Design {
  slot: number;
  cue: Cue;
}
export interface Leg {
  origin?: string;
  cue?: Cue;
  slot: number;
  by: string;
}
export const maxTurns = 300;
export const maxLegs = 4;
export const rule = "hold";

export function readRelay(code: string): Leg[] {
  if (code.length > 1500) throw Error("This relay is too long.");
  const [version, promise, ...parts] = code.split("~");
  if (version === "wr1")
    throw Error("This older file contains moves. Ask for a new relay.");
  if (version !== "wr2" && version !== "wr3")
    throw Error("Unsupported relay version.");
  const origin = version === "wr3" ? parts.shift() : undefined;
  if (version === "wr3" && (!origin || !/^[a-f0-9]{32}$/.test(origin)))
    throw Error("Invalid relay origin.");
  if (promise !== rule) throw Error("This chapter needs the shared gate rule.");
  if (!parts.length || parts.length > maxLegs)
    throw Error("Expected one to four chapters.");
  let previous = 0;
  return parts.map((part, i) => {
    const match = /^([012])\.([A-Za-z0-9_-]{1,16})(?:\.(rings))?$/.exec(part);
    if (!match) throw Error("Invalid plate or pair credit.");
    const slot = Number(match[1]);
    if (slot === previous) throw Error("Choose a different plate location.");
    previous = slot;
    return {
      slot,
      by: match[2]!,
      ...(origin && i === 0 ? { origin } : {}),
      ...(match[3] ? { cue: "rings" as const } : {}),
    };
  });
}

// Legacy player files remain playable. Never infer an origin from their nicknames.
export function lineageCode(chain: Leg[]) {
  const origin = chain[0]?.origin;
  if (origin !== undefined && !/^[a-f0-9]{32}$/.test(origin))
    throw Error("Invalid relay origin.");
  if (chain.some((p) => !/^[A-Za-z0-9_-]{1,16}$/.test(p.by)))
    throw Error("Use 1–16 letters, digits, dashes or underscores.");
  const code = [
    ...(origin ? ["wr3", rule, origin] : ["wr2", rule]),
    ...chain.map((p) =>
      [p.slot, p.by, ...(p.cue && p.cue !== "plain" ? [p.cue] : [])].join("."),
    ),
  ].join("~");
  readRelay(code);
  return code;
}

function newOrigin() {
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) =>
    b.toString(16).padStart(2, "0"),
  ).join("");
}

export function encodeRelay(
  parents: Leg[],
  slot: number,
  by: string,
  run: string,
  cue: Cue = "plain",
) {
  const chain: Leg[] = [...parents, { slot, by, cue }];
  if (parents.length === 0) chain[0] = { ...chain[0]!, origin: newOrigin() };
  const code = lineageCode(chain);
  if (
    !/^[wasdfeWASDFE]+$/.test(run) ||
    run.length > maxTurns ||
    !play(threshold(slot), run).completed ||
    play(threshold(slot), run.slice(0, -1)).completed
  )
    throw Error("Finish this version together before passing it on.");
  return code;
}
