export const ACTIONS = [
  "none",
  "up",
  "down",
  "left",
  "right",
  "grab",
  "use",
  "reset",
] as const;
export type Action = (typeof ACTIONS)[number];
export interface TickInput {
  tick: number;
  seat: number;
  action: Action;
}
export interface InputLog {
  roomId: string;
  playerCount: number;
  inputs: TickInput[];
}

function record(x: unknown): x is Record<string, unknown> {
  return typeof x === "object" && x !== null && !Array.isArray(x);
}
function index(x: unknown): x is number {
  return typeof x === "number" && Number.isSafeInteger(x) && x >= 0;
}
export function parseInputLog(
  raw: unknown,
): { ok: true; log: InputLog } | { ok: false; error: string } {
  if (!record(raw) || typeof raw.roomId !== "string" || !raw.roomId.trim())
    return { ok: false, error: "Missing room ID" };
  const { roomId, playerCount, inputs } = raw;
  if (!index(playerCount) || playerCount < 2 || playerCount > 4)
    return { ok: false, error: "Expected two to four seats" };
  if (!Array.isArray(inputs) || inputs.length > 100000)
    return { ok: false, error: "Expected at most 100000 inputs" };
  let previous = -1;
  const seen = new Set<number>();
  const log: InputLog = { roomId, playerCount, inputs: [] };
  for (const value of inputs as unknown[]) {
    if (!record(value) || !index(value.tick) || value.tick < previous)
      return { ok: false, error: "Expected ordered non-negative ticks" };
    const { tick, seat, action } = value;
    if (previous !== tick) seen.clear();
    if (!index(seat) || seat >= playerCount || seen.has(seat))
      return { ok: false, error: "Invalid or duplicate seat at tick " + tick };
    const known = ACTIONS.find((a) => a === action);
    if (!known) return { ok: false, error: "Unknown action at tick " + tick };
    seen.add(seat);
    previous = tick;
    log.inputs.push({ tick, seat, action: known });
  }
  return { ok: true, log };
}
