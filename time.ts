// The Calm timer as one pure function of button presses.
// Nothing here imports or writes; every window calls view() and gets the same answer.

export type Phase = "focus" | "short" | "long";
export type Kind = "start" | "pause" | "skip" | "reset" | "focus-now" | "quote" | "here";
export type Press = { at: number; kind: Kind; win: string; by?: number };
export type State = { phase: Phase; block: number; endsAt: number | null; leftMs: number | null; quote: number };
/** Where the fold starts: the migrated old timer, or a packed day. */
export type Start = { at: number; state: State; ends: number[]; owner: string };
export type End = { phase: Phase; at: number; owner: string };
export type View = { state: State; ends: number[]; last: End | null; owner: string };

export const BLOCKS = 4;
export const LENGTH_MS: Record<Phase, number> = { focus: 25 * 60_000, short: 5 * 60_000, long: 20 * 60_000 };
export const KEEP_MS = 14 * 24 * 60 * 60_000;
/** An end this window noticed later than this does not ring, such as after sleep. */
export const FRESH_MS = 180_000;
const DAY = 24 * 60 * 60_000;
const KINDS = new Set<string>(["start", "pause", "skip", "reset", "focus-now", "quote", "here"]);

export const FIRST: State = { phase: "focus", block: 1, endsAt: null, leftMs: null, quote: 0 };
export const EMPTY: Start = { at: 0, state: FIRST, ends: [], owner: "" };

export const left = (s: State, now: number): number =>
  s.endsAt !== null ? Math.max(0, s.endsAt - now) : s.leftMs ?? LENGTH_MS[s.phase];

export function clock(ms: number): string {
  const total = Math.ceil(ms / 1000);
  const two = (n: number) => String(n).padStart(2, "0");
  return `${two(Math.floor(total / 60))}:${two(total % 60)}`;
}

function next(s: State, at: number): State {
  if (s.phase === "focus") {
    const phase: Phase = s.block >= BLOCKS ? "long" : "short";
    return { ...s, phase, endsAt: at + LENGTH_MS[phase], leftMs: null, quote: s.quote + 1 };
  }
  return { ...s, phase: "focus", block: s.phase === "long" ? 1 : s.block + 1, endsAt: null, leftMs: null };
}

function press(s: State, p: Press): State {
  const run = (x: State) => (x.endsAt === null ? { ...x, endsAt: p.at + left(x, p.at), leftMs: null } : x);
  switch (p.kind) {
    case "start": return run(s);
    case "pause": return s.endsAt === null ? s : { ...s, endsAt: null, leftMs: left(s, p.at) };
    case "skip": return next(s, p.at);
    case "reset": return { ...FIRST, quote: s.quote };
    case "focus-now": return run(s.phase === "focus" ? s : next(s, p.at));
    case "quote": return { ...s, quote: s.quote + (p.by ?? 1) };
    case "here": return s;
  }
}

const order = (a: Press, b: Press) =>
  a.at - b.at || (a.win < b.win ? -1 : a.win > b.win ? 1 : 0) || (a.kind < b.kind ? -1 : a.kind > b.kind ? 1 : 0);

/** The whole timer at `now`: state, finished focus blocks, the last natural end and whose window rings it. */
export function view(start: Start, presses: Press[], now: number): View {
  let s = start.state;
  let owner = start.owner;
  let last: End | null = null;
  const ends = new Set(start.ends);
  const runTo = (t: number) => {
    while (s.endsAt !== null && s.endsAt <= t) {
      last = { phase: s.phase, at: s.endsAt, owner };
      if (s.phase === "focus") ends.add(s.endsAt);
      s = next(s, s.endsAt);
    }
  };
  for (const p of presses.filter((p) => p.at >= start.at).sort(order)) {
    runTo(p.at);
    s = press(s, p);
    owner = p.win;
  }
  runTo(now);
  return { state: s, ends: [...ends].filter((e) => e <= now && e > now - KEEP_MS).sort((a, b) => a - b), last, owner };
}

/** Rings at most once per end, only in the window of the last press before it, only while fresh. */
export function ring(v: View, me: string, heard: number, now: number): End | null {
  const end = v.last;
  if (!end || end.at <= heard || end.owner !== me || now - end.at >= FRESH_MS) return null;
  return end;
}

/** The old keys as the first start: nothing of `blocks` is lost. */
export function fromOld(focus: unknown, focusAt: number, blocks: unknown): Start {
  const f = (typeof focus === "object" && focus !== null ? focus : {}) as Record<string, unknown>;
  const num = (x: unknown) => (typeof x === "number" && Number.isFinite(x) ? x : null);
  const phase: Phase = f.phase === "short" || f.phase === "long" ? f.phase : "focus";
  const block = num(f.block) !== null && (f.block as number) >= 1 && (f.block as number) <= BLOCKS ? Math.floor(f.block as number) : 1;
  const state: State = { phase, block, endsAt: num(f.endsAt), leftMs: num(f.pausedLeftMs), quote: Math.max(0, Math.floor(num(f.quote) ?? 0)) };
  const ends = Array.isArray(blocks) ? blocks.filter((x): x is number => num(x) !== null) : [];
  return { at: focusAt, state, ends, owner: "" };
}

/** A packed day: the start at the UTC midnight 14 days back, the same in every window. */
export function pack(start: Start, presses: Press[], now: number): Start {
  const at = Math.floor((now - KEEP_MS) / DAY) * DAY;
  if (at <= start.at) return start;
  const v = view(start, presses.filter((p) => p.at < at), at);
  // Squares before `at` are older than 14 days in every later view, so only moved old squares stay.
  return { at, state: v.state, ends: start.ends.filter((e) => e > at), owner: v.owner };
}

const finite = (x: unknown): x is number => typeof x === "number" && Number.isFinite(x);

export function readStart(value: unknown): Start | null {
  if (typeof value !== "object" || value === null) return null;
  const s = value as Record<string, unknown>;
  if (!finite(s.at) || typeof s.state !== "object" || s.state === null) return null;
  const st = s.state as Record<string, unknown>;
  const phase: Phase = st.phase === "short" || st.phase === "long" ? st.phase : "focus";
  const block = finite(st.block) && st.block >= 1 && st.block <= BLOCKS ? Math.floor(st.block) : 1;
  const state: State = {
    phase,
    block,
    endsAt: finite(st.endsAt) ? st.endsAt : null,
    leftMs: finite(st.leftMs) ? st.leftMs : null,
    quote: finite(st.quote) ? Math.floor(st.quote) : 0,
  };
  const ends = Array.isArray(s.ends) ? s.ends.filter(finite) : [];
  return { at: s.at, state, ends, owner: typeof s.owner === "string" ? s.owner : "" };
}

export function readPress(value: unknown): Press | null {
  if (typeof value !== "object" || value === null) return null;
  const p = value as Record<string, unknown>;
  if (!finite(p.at) || typeof p.kind !== "string" || !KINDS.has(p.kind) || typeof p.win !== "string" || !p.win) return null;
  return finite(p.by)
    ? { at: p.at, kind: p.kind as Kind, win: p.win, by: p.by }
    : { at: p.at, kind: p.kind as Kind, win: p.win };
}
