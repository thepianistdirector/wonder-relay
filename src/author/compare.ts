import { threshold } from "../content/clockwork";
import { createInitialState } from "../engine/state";
import { turn } from "../engine/clockwork";
import { maxTurns, type Leg } from "../packages/relay";

// Compare the receiving pair's own inputs. No author's recording is needed.
export function compare(legs: Leg[], run: string) {
  const last = legs.at(-1);
  if (!last || run.length > maxTurns || !/^[wasdfeWASDFE]+$/.test(run))
    throw Error("Play a reply first.");
  let current = createInitialState(threshold(last.slot), 2);
  let parent = createInitialState(threshold(legs.at(-2)?.slot ?? 0), 2);
  let difference: { turn: number; here: boolean } | undefined;
  for (const action of run) {
    current = turn(current, action);
    parent = turn(parent, action);
    const here = current.activeChannels.includes("A");
    if (here !== parent.activeChannels.includes("A"))
      difference ??= { turn: current.tick, here };
  }
  if (!current.completed) throw Error("Finish the reply first.");
  return difference
    ? { ...difference, alsoWon: parent.completed }
    : { turn: null, alsoWon: parent.completed };
}
