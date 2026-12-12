export const ROOM_SCHEMA_VERSION = 1 as const;
export const MIN_ROOM_WIDTH = 8;
export const MAX_ROOM_WIDTH = 40;
export const MIN_ROOM_HEIGHT = 6;
export const MAX_ROOM_HEIGHT = 24;
export const MIN_SPAWNS = 2;
export const MAX_SPAWNS = 4;
export const MAX_PIECES = 128;

export const VALID_CHANNELS = ["A", "B", "C", "D"] as const;
export const VALID_DIRECTIONS = ["up", "down", "left", "right"] as const;
export const VALID_PIECE_KINDS = ["wall", "crate", "plate", "spring", "gate", "switch"] as const;

export type ChannelId = (typeof VALID_CHANNELS)[number];
export type Direction = (typeof VALID_DIRECTIONS)[number];
export type PieceKind = (typeof VALID_PIECE_KINDS)[number];

export interface GridPoint {
  x: number;
  y: number;
}

export interface RoomPiece {
  id: string;
  kind: PieceKind;
  x: number;
  y: number;
  channel?: ChannelId;
  requiredChannels?: ChannelId[];
  direction?: Direction;
  initialActive?: boolean;
}

export interface RoomExit {
  x: number;
  y: number;
  requiredChannels?: ChannelId[];
}

export interface RoomDefinition {
  schemaVersion: typeof ROOM_SCHEMA_VERSION;
  id: string;
  title: string;
  width: number;
  height: number;
  spawns: GridPoint[];
  exit: RoomExit;
  pieces: RoomPiece[];
  // A player can enter this launch spring after a crate powers its plate.
  crossing?: GridPoint & { channel: ChannelId };
  holdOnLift?: ChannelId;
}

export interface RoomValidationError {
  code: string;
  path: string;
  message: string;
}

export type RoomValidationResult =
  | { ok: true; room: RoomDefinition }
  | { ok: false; errors: RoomValidationError[] };

const CHANNEL_SET: ReadonlySet<string> = new Set(VALID_CHANNELS);
const DIRECTION_SET: ReadonlySet<string> = new Set(VALID_DIRECTIONS);
const PIECE_KIND_SET: ReadonlySet<string> = new Set(VALID_PIECE_KINDS);
const UNSAFE_KEYS = new Set(["__proto__", "constructor", "prototype"]);

function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false;
  }
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function isInt(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function describe(value: unknown): string {
  return typeof value === "string" || typeof value === "number" || typeof value === "boolean"
    ? String(value)
    : value === null
      ? "null"
      : typeof value;
}

function pointKey(x: number, y: number): string {
  return `${x},${y}`;
}

function checkUnsafeKeys(obj: Record<string, unknown>, path: string, errors: RoomValidationError[]): void {
  for (const key of Object.keys(obj)) {
    if (UNSAFE_KEYS.has(key)) {
      errors.push({
        code: "UNSAFE_KEY",
        path: `${path}.${key}`,
        message: `Forbidden property key '${key}'`,
      });
    }
  }
}

function parseRequiredChannels(
  raw: unknown,
  path: string,
  required: boolean,
  errors: RoomValidationError[],
): ChannelId[] | undefined {
  if (raw === undefined) {
    if (required) {
      errors.push({
        code: "INVALID_CHANNEL",
        path,
        message: "requiredChannels must be a non-empty array of channel IDs (A-D)",
      });
    }
    return undefined;
  }
  if (!Array.isArray(raw) || (required && raw.length === 0) || raw.length > VALID_CHANNELS.length) {
    errors.push({
      code: "INVALID_CHANNEL",
      path,
      message: `requiredChannels must be an array of at most ${VALID_CHANNELS.length} channel IDs (A-D)`,
    });
    return undefined;
  }
  const out: ChannelId[] = [];
  const seen = new Set<string>();
  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];
    if (typeof ch !== "string" || !CHANNEL_SET.has(ch)) {
      errors.push({
        code: "INVALID_CHANNEL",
        path: `${path}[${i}]`,
        message: `Invalid channel '${describe(ch)}'; expected one of A, B, C, D`,
      });
      continue;
    }
    if (!seen.has(ch)) {
      seen.add(ch);
      out.push(ch as ChannelId);
    }
  }
  return out;
}

export function validateRoomDefinition(input: unknown): RoomValidationResult {
  const errors: RoomValidationError[] = [];

  if (!isPlainObject(input)) {
    return {
      ok: false,
      errors: [{ code: "INVALID_ROOT", path: "$", message: "Room definition must be a plain JSON object" }],
    };
  }
  checkUnsafeKeys(input, "$", errors);

  if (input.schemaVersion !== ROOM_SCHEMA_VERSION) {
    errors.push({
      code: "UNSUPPORTED_SCHEMA_VERSION",
      path: "$.schemaVersion",
      message: `Expected schemaVersion ${ROOM_SCHEMA_VERSION}, got ${describe(input.schemaVersion)}`,
    });
  }

  const id = isNonEmptyString(input.id) ? input.id.trim() : "";
  if (!id) {
    errors.push({ code: "INVALID_ID", path: "$.id", message: "Room id must be a non-empty string" });
  }

  const title = isNonEmptyString(input.title) ? input.title.trim() : "";
  if (!title) {
    errors.push({ code: "INVALID_TITLE", path: "$.title", message: "Room title must be a non-empty string" });
  }

  const width = isInt(input.width) ? input.width : -1;
  const height = isInt(input.height) ? input.height : -1;
  if (width < MIN_ROOM_WIDTH || width > MAX_ROOM_WIDTH) {
    errors.push({
      code: "INVALID_DIMENSIONS",
      path: "$.width",
      message: `Room width must be an integer in [${MIN_ROOM_WIDTH}, ${MAX_ROOM_WIDTH}]`,
    });
  }
  if (height < MIN_ROOM_HEIGHT || height > MAX_ROOM_HEIGHT) {
    errors.push({
      code: "INVALID_DIMENSIONS",
      path: "$.height",
      message: `Room height must be an integer in [${MIN_ROOM_HEIGHT}, ${MAX_ROOM_HEIGHT}]`,
    });
  }

  const inBounds = (x: number, y: number): boolean =>
    width >= MIN_ROOM_WIDTH && height >= MIN_ROOM_HEIGHT && x >= 0 && x < width && y >= 0 && y < height;

  const pieces: RoomPiece[] = [];
  const piecePaths: string[] = [];
  const wallCoords = new Set<string>();
  const emittedChannels = new Set<ChannelId>();
  const seenPieceIds = new Set<string>();

  if (!Array.isArray(input.pieces)) {
    errors.push({ code: "INVALID_PIECES", path: "$.pieces", message: "pieces must be an array" });
  } else {
    if (input.pieces.length > MAX_PIECES) {
      errors.push({
        code: "TOO_MANY_PIECES",
        path: "$.pieces",
        message: `Room exceeds maximum of ${MAX_PIECES} pieces (got ${input.pieces.length})`,
      });
    }
    const limit = Math.min(input.pieces.length, MAX_PIECES + 1);
    for (let i = 0; i < limit; i++) {
      const raw = input.pieces[i];
      const pPath = `$.pieces[${i}]`;
      if (!isPlainObject(raw)) {
        errors.push({ code: "INVALID_PIECE", path: pPath, message: "Piece must be a plain object" });
        continue;
      }
      checkUnsafeKeys(raw, pPath, errors);

      const pid = isNonEmptyString(raw.id) ? raw.id.trim() : "";
      if (!pid) {
        errors.push({ code: "INVALID_PIECE_ID", path: `${pPath}.id`, message: "Piece id must be a non-empty string" });
      } else if (seenPieceIds.has(pid)) {
        errors.push({ code: "DUPLICATE_PIECE_ID", path: `${pPath}.id`, message: `Duplicate piece id '${pid}'` });
      } else {
        seenPieceIds.add(pid);
      }

      const kind = typeof raw.kind === "string" && PIECE_KIND_SET.has(raw.kind) ? (raw.kind as PieceKind) : null;
      if (!kind) {
        errors.push({
          code: "INVALID_PIECE_KIND",
          path: `${pPath}.kind`,
          message: `Unknown piece kind '${describe(raw.kind)}'`,
        });
      }

      const x = isInt(raw.x) ? raw.x : -1;
      const y = isInt(raw.y) ? raw.y : -1;
      if (!isInt(raw.x) || !isInt(raw.y) || !inBounds(x, y)) {
        errors.push({
          code: "OUT_OF_BOUNDS",
          path: pPath,
          message: `Piece '${pid || i}' coordinates (${describe(raw.x)}, ${describe(raw.y)}) are out of bounds`,
        });
      }

      if (!kind) continue;

      const piece: RoomPiece = { id: pid, kind, x, y };

      if (kind === "wall" && inBounds(x, y)) {
        wallCoords.add(pointKey(x, y));
      } else if (kind === "plate" || kind === "switch") {
        if (typeof raw.channel !== "string" || !CHANNEL_SET.has(raw.channel)) {
          errors.push({
            code: "INVALID_CHANNEL",
            path: `${pPath}.channel`,
            message: `${kind} '${pid}' must specify channel A, B, C, or D`,
          });
        } else {
          piece.channel = raw.channel as ChannelId;
          emittedChannels.add(piece.channel);
        }
        if (kind === "switch" && raw.initialActive !== undefined) {
          if (typeof raw.initialActive !== "boolean") {
            errors.push({
              code: "INVALID_SWITCH_STATE",
              path: `${pPath}.initialActive`,
              message: "switch initialActive must be a boolean",
            });
          } else {
            piece.initialActive = raw.initialActive;
          }
        }
      } else if (kind === "spring") {
        if (typeof raw.direction !== "string" || !DIRECTION_SET.has(raw.direction)) {
          errors.push({
            code: "INVALID_DIRECTION",
            path: `${pPath}.direction`,
            message: `spring '${pid}' must specify direction up, down, left, or right`,
          });
        } else {
          piece.direction = raw.direction as Direction;
        }
      } else if (kind === "gate") {
        const req = parseRequiredChannels(raw.requiredChannels, `${pPath}.requiredChannels`, true, errors);
        if (req) piece.requiredChannels = req;
      }

      pieces.push(piece);
      piecePaths.push(pPath);
    }
  }

  const spawns: GridPoint[] = [];
  const seenSpawns = new Set<string>();
  if (!Array.isArray(input.spawns) || input.spawns.length < MIN_SPAWNS || input.spawns.length > MAX_SPAWNS) {
    errors.push({
      code: "INVALID_SPAWNS",
      path: "$.spawns",
      message: `Room must define between ${MIN_SPAWNS} and ${MAX_SPAWNS} player spawns`,
    });
  } else {
    for (let i = 0; i < input.spawns.length; i++) {
      const raw = input.spawns[i];
      const sPath = `$.spawns[${i}]`;
      if (!isPlainObject(raw) || !isInt(raw.x) || !isInt(raw.y)) {
        errors.push({ code: "INVALID_SPAWNS", path: sPath, message: "Spawn must have integer x and y" });
        continue;
      }
      if (!inBounds(raw.x, raw.y)) {
        errors.push({ code: "OUT_OF_BOUNDS", path: sPath, message: `Spawn (${raw.x}, ${raw.y}) is out of bounds` });
        continue;
      }
      const key = pointKey(raw.x, raw.y);
      if (seenSpawns.has(key)) {
        errors.push({ code: "DUPLICATE_SPAWN", path: sPath, message: `Duplicate spawn at (${raw.x}, ${raw.y})` });
        continue;
      }
      if (wallCoords.has(key)) {
        errors.push({ code: "SPAWN_BLOCKED", path: sPath, message: `Spawn (${raw.x}, ${raw.y}) overlaps a wall` });
        continue;
      }
      seenSpawns.add(key);
      spawns.push({ x: raw.x, y: raw.y });
    }
  }

  let exit: RoomExit = { x: -1, y: -1 };
  if (!isPlainObject(input.exit) || !isInt(input.exit.x) || !isInt(input.exit.y)) {
    errors.push({ code: "INVALID_EXIT", path: "$.exit", message: "Room exit must have integer x and y" });
  } else {
    checkUnsafeKeys(input.exit, "$.exit", errors);
    if (!inBounds(input.exit.x, input.exit.y)) {
      errors.push({
        code: "OUT_OF_BOUNDS",
        path: "$.exit",
        message: `Exit (${input.exit.x}, ${input.exit.y}) is out of bounds`,
      });
    } else if (wallCoords.has(pointKey(input.exit.x, input.exit.y))) {
      errors.push({
        code: "EXIT_BLOCKED",
        path: "$.exit",
        message: `Exit (${input.exit.x}, ${input.exit.y}) overlaps a wall`,
      });
    }
    const req = parseRequiredChannels(input.exit.requiredChannels, "$.exit.requiredChannels", false, errors);
    exit = req && req.length > 0 ? { x: input.exit.x, y: input.exit.y, requiredChannels: req } : { x: input.exit.x, y: input.exit.y };
  }

  // Referential integrity: every required channel on gates or exit must have a plate or switch emitter.
  for (let i = 0; i < pieces.length; i++) {
    const piece = pieces[i];
    if (!piece || piece.kind !== "gate" || !piece.requiredChannels) continue;
    for (const ch of piece.requiredChannels) {
      if (!emittedChannels.has(ch)) {
        errors.push({
          code: "DANGLING_CHANNEL",
          path: `${piecePaths[i]}.requiredChannels`,
          message: `Gate '${piece.id}' requires channel '${ch}', but no plate or switch emits '${ch}'`,
        });
      }
    }
  }
  if (exit.requiredChannels) {
    for (const ch of exit.requiredChannels) {
      if (!emittedChannels.has(ch)) {
        errors.push({
          code: "DANGLING_CHANNEL",
          path: "$.exit.requiredChannels",
          message: `Exit requires channel '${ch}', but no plate or switch emits '${ch}'`,
        });
      }
    }
  }

  const hasPlate = (channel: unknown): channel is ChannelId =>
    typeof channel === "string" && pieces.some((p) => p.kind === "plate" && p.channel === channel);
  const hold = input.holdOnLift;
  if (hold !== undefined && !hasPlate(hold)) {
    errors.push({ code: "INVALID_HOLD", path: "$.holdOnLift", message: "Choose a plate for the partner to hold" });
  }
  const crossing = input.crossing;
  let launch: RoomDefinition["crossing"];
  if (crossing !== undefined) {
    if (isPlainObject(crossing) && isInt(crossing.x) && isInt(crossing.y) &&
        hasPlate(crossing.channel) &&
        pieces.some((p) => p.kind === "spring" && p.x === crossing.x && p.y === crossing.y)) {
      checkUnsafeKeys(crossing, "$.crossing", errors);
      launch = { x: crossing.x, y: crossing.y, channel: crossing.channel };
    } else {
      errors.push({ code: "INVALID_CROSSING", path: "$.crossing", message: "Choose a spring and a plate channel" });
    }
  }

  if (errors.length > 0) {
    return { ok: false, errors };
  }

  return {
    ok: true,
    room: {
      schemaVersion: ROOM_SCHEMA_VERSION,
      id,
      title,
      width,
      height,
      spawns,
      ...(hasPlate(hold) && { holdOnLift: hold }),
      ...(launch && { crossing: launch }),
      exit,
      pieces,
    },
  };
}
