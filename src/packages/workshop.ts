import { brief, parseBrief } from "../author/guide";
import {
  lineageCode,
  maxLegs,
  readRelay,
  type Design,
  type Leg,
} from "./relay";
import { seal } from "./seal";

export const workshopLimit = 2048;
export type Draft = { revision: string; room: Design; legs: Leg[] };

export function workingCopy({ revision, room, legs }: Draft) {
  if (legs.length >= maxLegs) throw Error("This relay is full.");
  const parent = legs.length ? lineageCode(legs) : "";
  const draft = parseBrief(brief(revision, room, legs));
  return seal({ format: "wr-workshop/1", parent, draft });
}

export async function restoreCopy(text: string): Promise<Draft> {
  if (text.length > workshopLimit) throw Error("Working copy too large.");
  const { draft, parent } = JSON.parse(text);
  const legs = parent === "" ? [] : readRelay(parent);
  const { revision, room } = parseBrief(draft);
  const copy = { revision, room, legs };
  if ((await workingCopy(copy)) !== text) throw Error("Working copy changed.");
  return copy;
}
