import { movePiece } from "../editor/model";
import type { RoomDefinition, RoomPiece, ChannelId } from "../engine/schema";

const wall = (x: number, y: number): RoomPiece => ({
  id: "wall-" + x + "-" + y,
  kind: "wall",
  x,
  y,
});
const divider = (x: number, ...gaps: number[]) =>
  Array.from({ length: 7 }, (_, y) => y)
    .filter((y) => !gaps.includes(y))
    .map((y) => wall(x, y));
const vault = (x: number, requiredChannels: ChannelId[]): RoomPiece => ({
  kind: "gate",
  id: "vault",
  x,
  y: 3,
  requiredChannels,
});
const board = { schemaVersion: 1, width: 11, height: 7 } as const;
const first: RoomDefinition = {
  ...board,
  id: "threshold",
  title: "The Counterweight Threshold",
  spawns: [
    { x: 1, y: 3 },
    { x: 3, y: 3 },
  ],
  exit: { x: 9, y: 3, requiredChannels: ["A"] },
  pieces: [
    ...divider(7, 3),
    vault(7, ["A"]),
    ...[4, 6].flatMap((x) => [wall(x, 0), wall(x, 1), wall(x, 2)]),
    wall(5, 0),
    { id: "alcove", kind: "gate", x: 5, y: 2, requiredChannels: ["A"] },
    { id: "weight", kind: "crate", x: 5, y: 1 },
    { id: "pad", kind: "plate", x: 1, y: 2, channel: "A" },
  ],
};
export const sockets = [2, 4, 5];
export function threshold(slot: number): RoomDefinition {
  const result = movePiece({ room: first }, "pad", 1, sockets[slot]!);
  if (!result.ok) throw Error("Unknown plate position.");
  return { ...result.doc.room, id: "threshold-" + slot };
}
export interface ClockworkRoom extends RoomDefinition {
  // Players wait for the receiver to secure the weight before crossing.
  crossing?: { x: number; y: number; channel: ChannelId };
}
export const chapter: ClockworkRoom[] = [
  threshold(0),
  {
    ...board,
    id: "spring",
    crossing: { x: 3, y: 3, channel: "B" },
    title: "The Spring Relay",
    spawns: [
      { x: 1, y: 3 },
      { x: 7, y: 3 },
    ],
    exit: { x: 9, y: 3, requiredChannels: ["B"] },
    pieces: [
      // Both lanes start at the wall. The lower spring sends the carrier
      // back left before a handoff can bypass the upper launch.
      ...divider(3, 3, 5),
      ...divider(4, 3, 5),
      ...divider(5, 3, 5),
      ...divider(8, 3),
      vault(8, ["B"]),
      { id: "weight", kind: "crate", x: 2, y: 3 },
      { id: "send", kind: "spring", x: 3, y: 3, direction: "right" },
      { id: "return", kind: "spring", x: 3, y: 5, direction: "left" },
      { id: "pad", kind: "plate", x: 7, y: 5, channel: "B" },
    ],
  },
  {
    ...board,
    id: "workshop",
    title: "The Synchronized Workshop",
    spawns: [
      { x: 2, y: 5 },
      { x: 4, y: 5 },
    ],
    exit: { x: 9, y: 3, requiredChannels: ["A", "B"] },
    pieces: [
      ...divider(8, 3, 5),
      vault(8, ["A", "B"]),
      wall(1, 0),
      wall(3, 0),
      { id: "lift", kind: "spring", x: 2, y: 4, direction: "up" },
      { id: "lever", kind: "switch", x: 2, y: 0, channel: "A" },
      { id: "weight", kind: "crate", x: 5, y: 5 },
      { id: "send", kind: "spring", x: 6, y: 5, direction: "right" },
      { id: "pad", kind: "plate", x: 9, y: 5, channel: "B" },
    ],
  },
];
