// The week's finished focus blocks: the instants they ended, nothing else.

import { advance, type Focus } from "./old-focus.ts";

export const KEEP_MS = 14 * 24 * 60 * 60_000;

type Store = { get: (key: string) => Promise<unknown>; set: (key: string, value: number[]) => Promise<unknown> };

/** The focus blocks that ran to their end by `now`. Skip never passes here. */
export function endedBlocks(f: Focus, now: number): number[] {
  const ends: number[] = [];
  let state = f;
  while (state.endsAt !== null && state.endsAt <= now) {
    if (state.phase === "focus") ends.push(state.endsAt);
    state = advance(state, state.endsAt);
  }
  return ends;
}

export function readBlocks(value: unknown): number[] {
  return Array.isArray(value) ? value.filter((x): x is number => typeof x === "number" && Number.isFinite(x)) : [];
}

/** One entry per end time, so two windows that saw the same end count it once. */
export function addBlocks(held: number[], ends: number[], now: number): number[] {
  return [...new Set([...held, ...ends])].filter((end) => end > now - KEEP_MS).sort((a, b) => a - b);
}

let writing: Promise<unknown> = Promise.resolve();

/** Writes one after another, so a second end in this window cannot overwrite the first. */
export function recordBlocks(store: Store, ends: number[]): void {
  if (ends.length === 0) return;
  writing = writing
    .then(async () => store.set("blocks", addBlocks(readBlocks(await store.get("blocks")), ends, Date.now())))
    .catch((error) => console.error("Calm could not keep a finished block", error));
}

/** Blocks per day, Monday to Sunday, of the local week that holds `now`. */
export function weekCounts(blocks: number[], now: number): { days: number[]; today: number } {
  const date = new Date(now);
  const today = (date.getDay() + 6) % 7;
  // Calendar days, not 24 hour steps, so a clock change keeps each block on its own day.
  const midnight = (day: number) => new Date(date.getFullYear(), date.getMonth(), date.getDate() - today + day).getTime();
  const days = Array.from({ length: 7 }, (_, day) => blocks.filter((end) => end >= midnight(day) && end < midnight(day + 1)).length);
  return { days, today };
}
