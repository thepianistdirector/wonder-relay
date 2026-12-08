import { describe, expect, it } from "vitest";
import { validateRoomDefinition, type RoomDefinition } from "../src/engine/schema";

function makeValidRoom(): RoomDefinition {
  return {
    schemaVersion: 1,
    id: "room-1-threshold",
    title: "The Counterweight Threshold",
    width: 12,
    height: 8,
    spawns: [
      { x: 1, y: 3 },
      { x: 1, y: 4 },
    ],
    exit: { x: 10, y: 4, requiredChannels: ["A"] },
    pieces: [
      { id: "w1", kind: "wall", x: 5, y: 2 },
      { id: "c1", kind: "crate", x: 3, y: 3 },
      { id: "p1", kind: "plate", x: 4, y: 5, channel: "A" },
      { id: "g1", kind: "gate", x: 8, y: 4, requiredChannels: ["A"] },
      { id: "s1", kind: "spring", x: 6, y: 3, direction: "right" },
    ],
  };
}

describe("validateRoomDefinition", () => {
  it("accepts a valid cooperative room definition", () => {
    const result = validateRoomDefinition(makeValidRoom());
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.room.id).toBe("room-1-threshold");
      expect(result.room.pieces).toHaveLength(5);
    }
  });

  it("rejects non-object inputs and unsupported schema versions", () => {
    expect(validateRoomDefinition(null).ok).toBe(false);
    const badVersion = { ...makeValidRoom(), schemaVersion: 99 };
    const result = validateRoomDefinition(badVersion);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors.some((e) => e.code === "UNSUPPORTED_SCHEMA_VERSION")).toBe(true);
    }
  });

  it("rejects rooms with fewer than 2 spawns or spawns inside walls", () => {
    const oneSpawn = { ...makeValidRoom(), spawns: [{ x: 1, y: 3 }] };
    const res1 = validateRoomDefinition(oneSpawn);
    expect(res1.ok).toBe(false);
    if (!res1.ok) {
      expect(res1.errors.some((e) => e.code === "INVALID_SPAWNS")).toBe(true);
    }

    const blockedSpawn = makeValidRoom();
    blockedSpawn.spawns[0] = { x: 5, y: 2 }; // overlaps wall w1
    const res2 = validateRoomDefinition(blockedSpawn);
    expect(res2.ok).toBe(false);
    if (!res2.ok) {
      expect(res2.errors.some((e) => e.code === "SPAWN_BLOCKED")).toBe(true);
    }
  });

  it("rejects duplicate piece IDs, out-of-bounds pieces, and invalid spring directions", () => {
    const broken = makeValidRoom();
    broken.pieces.push({ id: "c1", kind: "crate", x: 20, y: 2 });
    broken.pieces.push({
      id: "s-bad",
      kind: "spring",
      x: 2,
      y: 2,
      direction: "diagonal" as never,
    });
    const result = validateRoomDefinition(broken);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      const codes = new Set(result.errors.map((e) => e.code));
      expect(codes.has("DUPLICATE_PIECE_ID")).toBe(true);
      expect(codes.has("OUT_OF_BOUNDS")).toBe(true);
      expect(codes.has("INVALID_DIRECTION")).toBe(true);
    }
  });

  it("rejects gates or exits requiring channels with no plate or switch emitter", () => {
    const broken = makeValidRoom();
    broken.pieces.push({ id: "g-dangling", kind: "gate", x: 7, y: 4, requiredChannels: ["D"] });
    const result = validateRoomDefinition(broken);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors.some((e) => e.code === "DANGLING_CHANNEL")).toBe(true);
    }
  });

  it("reports dangling channels at the gate's original input path", () => {
    const broken = makeValidRoom();
    broken.pieces.unshift({ id: "bad-kind", kind: "lava" as never, x: 2, y: 2 });
    broken.pieces.push({ id: "g-dangling", kind: "gate", x: 7, y: 4, requiredChannels: ["D"] });
    const result = validateRoomDefinition(broken);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      const dangling = result.errors.find((e) => e.code === "DANGLING_CHANNEL");
      expect(dangling?.path).toBe(`$.pieces[${broken.pieces.length - 1}].requiredChannels`);
    }
  });

  it("rejects requiredChannels lists longer than the channel palette", () => {
    const broken = makeValidRoom();
    broken.pieces[3] = { id: "g1", kind: "gate", x: 8, y: 4, requiredChannels: ["A", "A", "A", "A", "A"] };
    const result = validateRoomDefinition(broken);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      const channelErrors = result.errors.filter((e) => e.code === "INVALID_CHANNEL");
      expect(channelErrors).toHaveLength(1);
      expect(channelErrors[0]?.path).toBe("$.pieces[3].requiredChannels");
    }
  });

  it("returns a validation result instead of throwing on values that cannot be stringified", () => {
    const hostile = JSON.parse(
      '{"schemaVersion":{"toString":null},"id":"r","title":"t","width":12,"height":8,' +
        '"spawns":[{"x":1,"y":1},{"x":2,"y":1}],"exit":{"x":5,"y":5},' +
        '"pieces":[{"id":"p","kind":{"toString":null},"x":{"toString":null},"y":1}]}',
    );
    const result = validateRoomDefinition(hostile);
    expect(result.ok).toBe(false);
  });

  it("rejects rooms exceeding the bounded MAX_PIECES limit", () => {
    const huge = makeValidRoom();
    huge.pieces = Array.from({ length: 129 }, (_, i) => ({
      id: `w-${i}`,
      kind: "wall" as const,
      x: i % 12,
      y: Math.floor(i / 12) % 8,
    }));
    const result = validateRoomDefinition(huge);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors.some((e) => e.code === "TOO_MANY_PIECES")).toBe(true);
    }
  });
});
