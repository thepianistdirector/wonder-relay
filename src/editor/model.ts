import {
  MAX_PIECES,
  validateRoomDefinition,
  type RoomDefinition,
  type RoomPiece,
  type ChannelId,
  type Direction,
  type PieceKind,
} from "../engine/schema";

export interface EditorDoc {
  room: RoomDefinition;
}
type Result = { ok: true; doc: EditorDoc } | { ok: false; reason: string };
type Options = Pick<
  RoomPiece,
  "channel" | "direction" | "initialActive" | "requiredChannels"
>;
const fail = (reason: string): Result => ({ ok: false, reason });

// Structural validity only. A successful edit still needs a fresh winning run.
function check(room: RoomDefinition): Result {
  const result = validateRoomDefinition(room);
  if (!result.ok) return fail(result.errors[0]!.message);
  const solids = new Set<string>();
  for (const p of result.room.pieces) {
    if (p.kind !== "wall" && p.kind !== "gate" && p.kind !== "crate") continue;
    const key = p.x + "," + p.y;
    if (solids.has(key))
      return fail("A solid piece already occupies this tile.");
    solids.add(key);
  }
  if (result.room.spawns.some(({ x, y }) => solids.has(x + "," + y)))
    return fail("Keep solid pieces off player spawns.");
  const { x, y } = result.room.exit;
  if (solids.has(x + "," + y)) return fail("Keep solid pieces off the exit.");
  return { ok: true, doc: { room: result.room } };
}

export function placePiece(
  { room }: EditorDoc,
  kind: PieceKind,
  x: number,
  y: number,
  opts: Options = {},
): Result {
  if (room.pieces.length >= MAX_PIECES)
    return fail("Remove a piece before adding another.");
  const used = new Set(room.pieces.map((p) => p.id));
  let n = 1;
  while (used.has(kind + "-" + n)) n++;
  const piece = { ...opts, kind, id: kind + "-" + n, x, y };
  return check({ ...room, pieces: [...room.pieces, piece] });
}

function change(
  { room }: EditorDoc,
  id: string,
  patch: (p: RoomPiece) => RoomPiece | null,
): Result {
  const current = room.pieces.find((p) => p.id === id);
  if (!current) return fail("Choose a piece on the board.");
  const next = patch(current);
  if (!next) return fail("This setting does not apply to that piece.");
  return check({
    ...room,
    pieces: room.pieces.map((p) => (p === current ? next : p)),
  });
}

export function movePiece(doc: EditorDoc, id: string, x: number, y: number) {
  return change(doc, id, (p) => ({ ...p, x, y }));
}
export function removePiece({ room }: EditorDoc, id: string): Result {
  const pieces = room.pieces.filter((p) => p.id !== id);
  return pieces.length === room.pieces.length
    ? fail("Choose a piece on the board.")
    : check({ ...room, pieces });
}
export function setChannel(doc: EditorDoc, id: string, channel: ChannelId) {
  const target = doc.room.pieces.find((p) => p.id === id);
  if (target?.kind === "gate" && target.requiredChannels?.length !== 1)
    return fail("Choose a gate with a single channel.");
  return change(doc, id, (p) => {
    if (p.kind === "gate") return { ...p, requiredChannels: [channel] };
    if (p.kind === "plate" || p.kind === "switch") return { ...p, channel };
    return null;
  });
}
export function setDirection(doc: EditorDoc, id: string, direction: Direction) {
  return change(doc, id, (p) =>
    p.kind === "spring" ? { ...p, direction } : null,
  );
}
export function moveSpawn(
  { room }: EditorDoc,
  index: number,
  x: number,
  y: number,
): Result {
  if (!Number.isInteger(index) || index < 0 || index >= room.spawns.length)
    return fail("Choose an existing spawn.");
  return check({
    ...room,
    spawns: room.spawns.map((p, i) => (i === index ? { x, y } : p)),
  });
}
export function moveExit({ room }: EditorDoc, x: number, y: number) {
  return check({ ...room, exit: { ...room.exit, x, y } });
}
