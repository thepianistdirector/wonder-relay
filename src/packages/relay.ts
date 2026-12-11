import { threshold } from "../content/clockwork";
import { play } from "../engine/clockwork";

export interface Leg {
  slot: number;
  by: string;
  run: string;
}
export const maxTurns = 300;
export const maxLegs = 4;

// Only references built-in boards. No arbitrary level data, filenames or asset URLs.
export function readRelay(code: string): Leg[] {
  if (code.length > 1500) throw Error("This relay is too long.");
  const [version, ...parts] = code.split("~");
  if (version !== "wr1") throw Error("Unsupported relay version.");
  if (!parts.length || parts.length > maxLegs)
    throw Error("Expected one to four chapters.");
  let previous = 0;
  return parts.map((part) => {
    const match = /^([012])\.([A-Za-z0-9_-]{1,16})\.([wasdfeWASDFE]+)$/.exec(
      part,
    );
    if (!match) throw Error("Invalid plate, credit or recording.");
    const slot = Number(match[1]),
      by = match[2]!,
      run = match[3]!;
    if (slot === previous) throw Error("Choose a different plate location.");
    if (run.length > maxTurns || !play(threshold(slot), run).completed)
      throw Error("The recorded route does not finish this room.");
    previous = slot;
    return { slot, by, run };
  });
}
export function encodeRelay(
  parents: Leg[],
  slot: number,
  by: string,
  run: string,
) {
  if (!/^[A-Za-z0-9_-]{1,16}$/.test(by))
    throw Error("Use 1–16 letters, digits, dashes or underscores.");
  const code = [
    "wr1",
    ...[...parents, { slot, by, run }].map((p) =>
      [p.slot, p.by, p.run].join("."),
    ),
  ].join("~");
  readRelay(code);
  return code;
}
