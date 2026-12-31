// Property tests for time.ts with a seeded generator and no packages.
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  EMPTY,
  FIRST,
  FRESH_MS,
  KEEP_MS,
  LENGTH_MS,
  clock,
  fromOld,
  left,
  pack,
  readPress,
  readStart,
  ring,
  view,
  type Kind,
  type Press,
  type State,
} from "../time.ts";
import { catchUp, readFocus } from "./old-focus.ts";
import { endedBlocks } from "./old-week.ts";

const RUNS = Number(process.env.RUNS ?? 1000);
function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const T0 = Date.UTC(2026, 11, 7, 8, 0, 0);
const KINDS: Kind[] = ["start", "start", "start", "pause", "skip", "reset", "focus-now", "here"];

function presses(r: () => number, n: number, span = 40 * 60): Press[] {
  const out: Press[] = [];
  let t = T0;
  for (let i = 0; i < n; i++) {
    t += Math.floor(r() * span) * 1000;
    const kind = KINDS[Math.floor(r() * KINDS.length)]!;
    out.push({ at: t, kind, win: r() < 0.5 ? "A" : "B" });
  }
  return out;
}

function prop(name: string, check: (r: () => number, seed: number) => void) {
  test(name, () => {
    for (let seed = 1; seed <= RUNS; seed++) {
      try {
        check(rng(seed), seed);
      } catch (error) {
        throw new Error(`seed ${seed}: ${(error as Error).message}`);
      }
    }
  });
}

/** A second-by-second countdown, written apart from time.ts, as the meaning of a press list. */
function model(list: Press[], now: number) {
  let phase: State["phase"] = "focus", block = 1, running = false, leftS = LENGTH_MS.focus / 1000;
  const ends: number[] = [];
  const sorted = [...list].sort((a, b) => a.at - b.at || (a.win < b.win ? -1 : a.win > b.win ? 1 : 0) || (a.kind < b.kind ? -1 : 1));
  let i = 0;
  const toNext = () => {
    if (phase === "focus") { phase = block >= 4 ? "long" : "short"; running = true; }
    else { block = phase === "long" ? 1 : block + 1; phase = "focus"; running = false; }
    leftS = LENGTH_MS[phase] / 1000;
  };
  for (let t = T0; t <= now; t += 1000) {
    if (running && leftS === 0) { if (phase === "focus") ends.push(t); toNext(); }
    while (i < sorted.length && sorted[i]!.at === t) {
      const p = sorted[i++]!;
      if (p.kind === "start") running = true;
      if (p.kind === "pause") running = false;
      if (p.kind === "skip") toNext();
      if (p.kind === "reset") { phase = "focus"; block = 1; running = false; leftS = LENGTH_MS.focus / 1000; }
      if (p.kind === "focus-now") { if (phase !== "focus") toNext(); running = true; }
    }
    if (t < now && running) leftS--;
  }
  return { phase, block, running, leftS, ends };
}

prop("the fold means what a plain countdown means", (r) => {
  const list = presses(r, 1 + Math.floor(r() * 12));
  const now = list.at(-1)!.at + Math.floor(r() * 3600) * 1000;
  const v = view(EMPTY, list, now);
  const m = model(list, now);
  assert.deepEqual(
    { phase: v.state.phase, block: v.state.block, running: v.state.endsAt !== null, leftS: left(v.state, now) / 1000, ends: v.ends },
    m,
  );
});

prop("arrival order never matters (two windows, one answer)", (r) => {
  const list = presses(r, 2 + Math.floor(r() * 12));
  const now = list.at(-1)!.at + Math.floor(r() * 3600) * 1000;
  const shuffled = [...list].sort(() => r() - 0.5);
  assert.deepEqual(view(EMPTY, shuffled, now), view(EMPTY, list, now));
});

// A window behind another window's Pause or Reset counted a block that never ran out.
prop("a paused or reset block never becomes a week square", (r) => {
  const list = presses(r, 2 + Math.floor(r() * 12));
  const now = list.at(-1)!.at + 3 * 3600_000;
  const { ends } = view(EMPTY, list, now);
  for (const end of ends) {
    const before = list.filter((p) => p.at < end && p.kind !== "here").sort((a, b) => b.at - a.at)[0];
    const s = view(EMPTY, list.filter((p) => p.at < end), end - 1);
    assert.equal(s.state.phase, "focus", `square at ${end} was not a focus block`);
    assert.ok(s.state.endsAt === end, `square at ${end} was not running to its end`);
    assert.ok(before === undefined || before.kind !== "pause" || before.at < end - LENGTH_MS.focus);
  }
});

// A boundary race and a page id that changed on reload kept the tone silent.
prop("each end rings once, in the window of the last press, also after a reload", (r) => {
  const list = presses(r, 2 + Math.floor(r() * 10), 30 * 60);
  const sorted = [...list].sort((a, b) => a.at - b.at || (a.win < b.win ? -1 : a.win > b.win ? 1 : 0) || (a.kind < b.kind ? -1 : a.kind > b.kind ? 1 : 0));
  const ownerBefore = (endAt: number) => sorted.filter((p) => p.at < endAt).at(-1)?.win ?? "";
  const stop = list.at(-1)!.at + 2 * 3600_000;
  // `heard` is what each window keeps with rail.keep, so a reload starts from it.
  const heard: Record<string, number> = { A: T0, B: T0 };
  const rings = new Map<number, string[]>();
  const natural = new Map<number, string>();
  for (let t = T0; t <= stop; t += 1000 * (1 + Math.floor(r() * 60))) {
    const v = view(EMPTY, list.filter((p) => p.at <= t), t);
    if (v.last) natural.set(v.last.at, ownerBefore(v.last.at));
    for (const win of ["A", "B"]) {
      const end = ring(v, win, heard[win]!, t);
      if (!end) continue;
      heard[win] = end.at;
      rings.set(end.at, [...(rings.get(end.at) ?? []), win]);
    }
  }
  for (const [at, wins] of rings) assert.equal(wins.length, 1, `end ${at} rang in ${wins.join(", ")}`);
  for (const [at, owner] of natural) {
    assert.ok(owner.length > 0, `end ${at} had no press before it`);
    assert.deepEqual(rings.get(at), [owner], `end ${at} did not ring in ${owner}`);
  }
});

prop("after sleep an old end stays silent", (r) => {
  const list = presses(r, 2 + Math.floor(r() * 10));
  const t = list.at(-1)!.at + Math.floor(r() * 4 * 3600) * 1000;
  const v = view(EMPTY, list, t);
  if (!v.last) return;
  const rang = ring(v, v.last.owner, 0, t);
  assert.equal(rang !== null, t - v.last.at < FRESH_MS);
});

prop("a packed day gives the same timer and squares, also packed twice", (r) => {
  const old = presses(r, 1 + Math.floor(r() * 6));
  const was = view(EMPTY, old, old.at(-1)!.at);
  const start = fromOld({ ...was.state, pausedLeftMs: was.state.leftMs }, old.at(-1)!.at, was.ends);
  const list = presses(r, 5 + Math.floor(r() * 40), 6 * 3600).map((p) => ({ ...p, at: p.at + (start.at - T0) + 1000 }));
  const now = list.at(-1)!.at + Math.floor(r() * 20 * 86400) * 1000;
  const packed = pack(start, list, now);
  const same = (v: ReturnType<typeof view>, at: number) => ({ ...v, last: v.last && v.last.at >= at ? v.last : null });
  assert.deepEqual(same(view(packed, list, now), packed.at), same(view(start, list, now), packed.at));
  assert.deepEqual(pack(packed, list, now), packed);
  const behind = pack(packed, list, now - Math.floor(r() * 3 * 86400) * 1000);
  assert.deepEqual(same(view(behind, list, now), packed.at), same(view(packed, list, now), packed.at));
  const later = now + Math.floor(r() * 20 * 86400) * 1000;
  const again = pack(packed, list, later);
  assert.deepEqual(same(view(again, list, later), again.at), same(view(start, list, later), again.at));
});

prop("moving the old focus and blocks keys loses no square", (r) => {
  const list = presses(r, 1 + Math.floor(r() * 10));
  const now = list.at(-1)!.at + Math.floor(r() * 7200) * 1000;
  const old = view(EMPTY, list, now);
  const focus = { ...old.state, pausedLeftMs: old.state.leftMs, quote: 15, by: "page", chimed: 0 };
  const blocks = old.ends;
  const later = now + Math.floor(r() * 7200) * 1000;
  const moved = view(fromOld(focus, now, blocks), [], later);
  for (const b of blocks.filter((b) => b > later - KEEP_MS)) assert.ok(moved.ends.includes(b), `square ${b} lost`);
  const legacy = catchUp(readFocus(focus), later);
  assert.equal(moved.state.phase, legacy.phase);
  assert.equal(moved.state.block, legacy.block);
  assert.equal(moved.state.endsAt, legacy.endsAt);
  assert.equal(moved.state.leftMs, legacy.pausedLeftMs);
  const newEnds = endedBlocks(readFocus(focus), later);
  for (const e of newEnds.filter((e) => e > later - KEEP_MS)) assert.ok(moved.ends.includes(e));
});

// Asked for with the end of the quotes: what 1.3.0 stored must survive the update, and 1.3.0 stored
// its Back and Next on the quotes among the presses and a quote number in each start.
prop("what 1.3.0 stored keeps every press, every square and the window that rings", (r) => {
  const list = presses(r, 1 + Math.floor(r() * 12));
  const squares = Array.from({ length: Math.floor(r() * 8) }, () => T0 - 1000 * (1 + Math.floor(r() * 9 * 86400)));
  const storedStart = { at: T0, state: { phase: "focus", block: 1, endsAt: null, leftMs: null, quote: Math.floor(r() * 90) - 5 }, ends: squares, owner: "A" };
  const stored: { at: number; kind: string; win: string; by?: number }[] = list.map((p) =>
    r() < 0.3 ? { ...p, kind: "quote", by: r() < 0.5 ? -1 : 1 } : p,
  );
  const now = list.at(-1)!.at + Math.floor(r() * 3600) * 1000;
  const start = readStart(storedStart);
  const read = stored.map(readPress);
  assert.ok(start && read.every((p) => p !== null), "an entry was thrown away");
  const v = view(start, read, now);
  const m = model(stored.filter((p) => p.kind !== "quote") as Press[], now);
  assert.deepEqual(
    { phase: v.state.phase, block: v.state.block, running: v.state.endsAt !== null, leftS: left(v.state, now) / 1000, ends: v.ends },
    { ...m, ends: [...new Set([...squares, ...m.ends])].sort((a, b) => a - b) },
  );
  assert.equal(v.owner, [...stored].sort((a, b) => a.at - b.at || (a.win < b.win ? -1 : 1)).at(-1)!.win);
});

test("a fresh timer is block 1, waiting", () => {
  assert.deepEqual(view(EMPTY, [], T0).state, { phase: "focus", block: 1, endsAt: null, leftMs: null });
  assert.equal(FRESH_MS, 180_000);
});

test("clock formats rounded-up seconds as MM:SS", () => {
  assert.equal(clock(0), "00:00");
  assert.equal(clock(100), "00:01");
  assert.equal(clock(25 * 60_000), "25:00");
});

test("readStart and readPress accept valid entries and reject malformed ones", () => {
  assert.equal(readStart(null), null);
  assert.equal(readStart({ at: "bad", state: FIRST, ends: [], owner: "" }), null);
  assert.deepEqual(readStart({ at: 100, state: FIRST, ends: [50, "x"], owner: "win1" }), {
    at: 100,
    state: FIRST,
    ends: [50],
    owner: "win1",
  });
  assert.equal(readPress(null), null);
  assert.equal(readPress({ at: 100, kind: "bogus", win: "win1" }), null);
  assert.equal(readPress({ at: 100, kind: "here", win: "" }), null);
  assert.deepEqual(readPress({ at: 100, kind: "here", win: "win1" }), {
    at: 100,
    kind: "here",
    win: "win1",
  });
});
