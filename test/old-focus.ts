// The Pomodoro timer as plain data. A running block stores the instant it ends,
// never the seconds left, so it survives a folded panel and an app restart.

export type Phase = "focus" | "short" | "long";

export type Focus = {
  phase: Phase;
  /** 1 to 4. The long break follows block 4. */
  block: number;
  /** Set while a block or break runs. */
  endsAt: number | null;
  /** Set while it is paused. */
  pausedLeftMs: number | null;
  /** Which quote is current. It moves on at each break and on Next. */
  quote: number;
  /** The panel page the captain last used for the timer: it chimes first; other pages wait. */
  by: string;
  /** End timestamp already chimed by the owning page, or skipped manually. */
  chimed: number;
};

export type EndedPhase = {
  phase: Phase;
  endedAt: number;
};

export type NaturalEnd = EndedPhase & {
  owner: string;
};

export const BLOCKS = 4;

export const LENGTH_MS: Record<Phase, number> = {
  focus: 25 * 60_000,
  short: 5 * 60_000,
  long: 20 * 60_000,
};

/** A tone for an end noticed later than this is old news, such as after a restart. */
export const FRESH_END_MS = 180_000;
/** Another computer's clock may catch up slightly ahead of this one. */
export const SKEW_MS = 15_000;

export const FRESH: Focus = { phase: "focus", block: 1, endsAt: null, pausedLeftMs: null, quote: 0, by: "", chimed: 0 };

export function leftMs(f: Focus, now: number): number {
  if (f.endsAt !== null) return Math.max(0, f.endsAt - now);
  return f.pausedLeftMs ?? LENGTH_MS[f.phase];
}

export function start(f: Focus, now: number): Focus {
  return { ...f, endsAt: now + leftMs(f, now), pausedLeftMs: null };
}

export function pause(f: Focus, now: number): Focus {
  return { ...f, endsAt: null, pausedLeftMs: leftMs(f, now) };
}

export function reset(f: Focus): Focus {
  return { ...f, phase: "focus", block: 1, endsAt: null, pausedLeftMs: null };
}

/** The current block or break ends at `at`. A break starts by itself; a focus block waits for Start. */
export function advance(f: Focus, at: number): Focus {
  if (f.phase === "focus") {
    const phase: Phase = f.block >= BLOCKS ? "long" : "short";
    return { ...f, phase, endsAt: at + LENGTH_MS[phase], pausedLeftMs: null, quote: f.quote + 1 };
  }
  const block = f.phase === "long" ? 1 : f.block + 1;
  return { ...f, phase: "focus", block, endsAt: null, pausedLeftMs: null };
}

/** Applies every end that has passed, for example after the app was closed. */
export function catchUp(f: Focus, now: number): Focus {
  let state = f;
  while (state.endsAt !== null && state.endsAt <= now) state = advance(state, state.endsAt);
  return state;
}

/** The last phase that ran to its natural end by `now`, if any. */
export function lastEndedPhase(f: Focus, now: number): EndedPhase | null {
  let state = f;
  let last: EndedPhase | null = null;
  while (state.endsAt !== null && state.endsAt <= now) {
    last = { phase: state.phase, endedAt: state.endsAt };
    state = advance(state, state.endsAt);
  }
  return last;
}

/**
 * Detects a fresh natural phase end, whether this window caught it up (`held -> current`)
 * or another window caught it up first (`before -> current`).
 */
export function naturalEnd(before: Focus | null, held: Focus, current: Focus, now: number): NaturalEnd | null {
  const caught = lastEndedPhase(held, now);
  if (caught) {
    if (now - caught.endedAt < FRESH_END_MS && held.chimed !== caught.endedAt && current.chimed !== caught.endedAt) {
      return { phase: caught.phase, endedAt: caught.endedAt, owner: held.by };
    }
    return null;
  }
  if (
    before &&
    before.endsAt !== null &&
    current.phase !== before.phase &&
    current.chimed !== before.endsAt &&
    before.endsAt - now < SKEW_MS &&
    now - before.endsAt < FRESH_END_MS
  ) {
    return { phase: before.phase, endedAt: before.endsAt, owner: before.by };
  }
  return null;
}

/** What the store held, or a fresh timer when it holds nothing usable. */
export function readFocus(value: unknown): Focus {
  if (typeof value !== "object" || value === null) return FRESH;
  const v = value as Partial<Record<keyof Focus, unknown>>;
  const time = (x: unknown) => (typeof x === "number" && Number.isFinite(x) ? x : null);
  return {
    phase: v.phase === "short" || v.phase === "long" ? v.phase : "focus",
    block: typeof v.block === "number" && v.block >= 1 && v.block <= BLOCKS ? Math.floor(v.block) : 1,
    endsAt: time(v.endsAt),
    pausedLeftMs: time(v.pausedLeftMs),
    quote: typeof v.quote === "number" && v.quote >= 0 ? Math.floor(v.quote) : 0,
    by: typeof v.by === "string" ? v.by : "",
    chimed: typeof v.chimed === "number" && Number.isFinite(v.chimed) && v.chimed >= 0 ? v.chimed : 0,
  };
}

export function clock(ms: number): string {
  const total = Math.ceil(ms / 1000);
  const two = (n: number) => String(n).padStart(2, "0");
  return `${two(Math.floor(total / 60))}:${two(total % 60)}`;
}
