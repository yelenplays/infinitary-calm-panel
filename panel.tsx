import type { PanelProps } from "@infinitary/contracts";
import { focusWithRing } from "@infinitary/ui";
import { useCallback, useEffect, useRef, useState } from "react";
import { ROUNDS, breathAt } from "./breath";
import { BreatheView } from "./breathe-view";
import styles from "./calm.css";
import breatheStyles from "./breathe.css";
import {
  FRESH_END_MS,
  advance,
  catchUp,
  leftMs,
  naturalEnd,
  pause,
  readFocus,
  reset,
  start,
  type Focus,
  type NaturalEnd,
} from "./focus";
import focusStyles from "./focus.css";
import { FocusView } from "./focus-view";
import { Icon } from "./icons";
import { QUOTES, QuoteView } from "./quote-view";
import quoteStyles from "./quote.css";
import { playTone } from "./sound";
import { endedBlocks, readBlocks, recordBlocks } from "./week";

type Tab = "focus" | "breathe" | "quote";

const TABS: { id: Tab; label: string }[] = [
  { id: "focus", label: "Focus" },
  { id: "breathe", label: "Breathe" },
  { id: "quote", label: "Quote" },
];

/** This page instance: the window last used for the timer chimes immediately; others wait briefly. */
const PAGE = Math.random().toString(36).slice(2);
/** Grace period for the owning page to chime first before a remounted or other open window steps in. */
const FALLBACK_CHIME_MS = 2_000;

const isTab = (value: unknown): value is Tab => TABS.some((tab) => tab.id === value);

export default function Panel({ store, asks, rail }: PanelProps) {
  const [tab, setTab] = useState<Tab>("focus");
  const [focus, setFocus] = useState<Focus | null>(null);
  const [breath, setBreath] = useState<number | "done" | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const [blocks, setBlocks] = useState<number[]>([]);
  const latest = useRef<Focus | null>(null);
  /** A command that arrived before the timer was read. */
  const waiting = useRef<((f: Focus, time: number) => Focus) | null>(null);
  const picked = useRef(false);
  const tabs = useRef<HTMLDivElement>(null);
  const chimedEnds = useRef<Set<number>>(new Set());
  const fallbackTimers = useRef<Map<number, ReturnType<typeof setTimeout>>>(new Map());
  const refreshing = useRef(false);
  const refreshQueued = useRef(false);

  useEffect(() => {
    const timers = fallbackTimers.current;
    return () => {
      for (const timer of timers.values()) clearTimeout(timer);
      timers.clear();
    };
  }, []);

  const apply = useCallback((next: Focus, time = Date.now()) => {
    latest.current = next;
    setNow(time);
    setFocus(next);
  }, []);

  const save = useCallback(
    (next: Focus, time = Date.now()) => {
      apply(next, time);
      void store.set("focus", next);
    },
    [store, apply],
  );

  const scheduleFallbackChime = useCallback(
    (end: NaturalEnd) => {
      if (chimedEnds.current.has(end.endedAt) || fallbackTimers.current.has(end.endedAt)) return;
      const timer = setTimeout(() => {
        fallbackTimers.current.delete(end.endedAt);
        if (chimedEnds.current.has(end.endedAt)) return;
        void store.get("focus").then((value) => {
          const stored = readFocus(value);
          if (stored.chimed === end.endedAt || chimedEnds.current.has(end.endedAt)) return;
          if (Date.now() - end.endedAt >= FRESH_END_MS) return;
          chimedEnds.current.add(end.endedAt);
          playTone(end.phase === "focus" ? "focus" : "break");
        });
      }, FALLBACK_CHIME_MS);
      fallbackTimers.current.set(end.endedAt, timer);
    },
    [store],
  );

  // Always starts from what the store holds, so a window that lags cannot undo a newer Pause or Reset.
  // Serialized so two ticks near a boundary cannot race and overwrite a freshly recorded chime.
  const refresh = useCallback(() => {
    if (refreshing.current) {
      refreshQueued.current = true;
      return;
    }
    refreshing.current = true;
    const run = async () => {
      try {
        do {
          refreshQueued.current = false;
          const value = await store.get("focus");
          const held = readFocus(value);
          const time = Date.now();
          const current = catchUp(held, time);
          recordBlocks(store, endedBlocks(held, time));
          const end = naturalEnd(latest.current, held, current, time);
          if (end && !chimedEnds.current.has(end.endedAt)) {
            if (end.owner === PAGE) {
              chimedEnds.current.add(end.endedAt);
              playTone(end.phase === "focus" ? "focus" : "break");
              const marked = { ...current, chimed: end.endedAt };
              apply(marked, time);
              await store.set("focus", marked);
              continue;
            }
            scheduleFallbackChime(end);
          }
          if (current.endsAt !== held.endsAt) {
            apply(current, time);
            await store.set("focus", current);
          } else {
            apply(current, time);
          }
        } while (refreshQueued.current);
      } finally {
        refreshing.current = false;
      }
    };
    void run();
  }, [store, apply, scheduleFallbackChime]);

  useEffect(() => {
    const read = () => {
      refresh();
      void store.get("blocks").then((value) => setBlocks(readBlocks(value)));
    };
    read();
    return store.subscribe(read);
  }, [store, refresh]);

  // The last tab is read once: another window's tab never moves this one.
  useEffect(() => {
    void store.get("tab").then((value) => {
      if (!picked.current && isTab(value)) setTab(value);
    });
  }, [store]);

  const ticking = (focus !== null && focus.endsAt !== null) || typeof breath === "number";
  useEffect(() => {
    if (!ticking) return;
    const timer = setInterval(() => {
      const time = Date.now();
      setNow(time);
      setBreath((b) => (typeof b === "number" && !breathAt(time - b) ? "done" : b));
      const held = latest.current;
      if (held?.endsAt && held.endsAt <= time) refresh();
    }, 250);
    return () => clearInterval(timer);
  }, [ticking, refresh]);

  // Wake at the exact deadline and on return to the window even when repeating intervals are throttled.
  const endsAt = focus?.endsAt ?? null;
  useEffect(() => {
    if (endsAt === null) return;
    const wake = setTimeout(() => refresh(), Math.max(0, endsAt - Date.now()) + 25);
    const onShow = () => {
      if (!document.hidden) refresh();
    };
    document.addEventListener("visibilitychange", onShow);
    window.addEventListener("focus", onShow);
    return () => {
      clearTimeout(wake);
      document.removeEventListener("visibilitychange", onShow);
      window.removeEventListener("focus", onShow);
    };
  }, [endsAt, refresh]);

  const show = useCallback(
    (next: Tab) => {
      picked.current = true;
      setTab(next);
      void store.set("tab", next);
    },
    [store],
  );

  /** A change the captain made to the timer: this page now owns its tone, and manual skips do not chime. */
  const act = useCallback(
    (change: (f: Focus, time: number) => Focus) => {
      const held = latest.current;
      if (!held) {
        waiting.current = change;
        return;
      }
      const time = Date.now();
      // A block that ran out just before this press still counts. Read from the store, before the save below:
      // this window's copy may miss another window's Pause or Reset, and would count a block that never ran out.
      void store.get("focus").then((value) => recordBlocks(store, endedBlocks(readFocus(value), time)));
      const caught = catchUp(held, time);
      const next = change(caught, time);
      const chimed = caught.endsAt !== null && next.phase !== caught.phase ? caught.endsAt : next.chimed;
      save({ ...next, by: PAGE, chimed }, time);
    },
    [store, save],
  );

  useEffect(() => {
    const change = waiting.current;
    if (!focus || !change) return;
    waiting.current = null;
    act(change);
  }, [focus, act]);

  /** Any click or key in the panel: the tone follows the captain to this window, also after a restart. */
  const claim = () => {
    const held = latest.current;
    if (!held || held.endsAt === null || held.by === PAGE) return;
    void store.get("focus").then((value) => {
      // A timer button pressed meanwhile has already claimed it.
      const stored = readFocus(value);
      if (latest.current?.by !== PAGE && stored.endsAt !== null && stored.endsAt > Date.now()) save({ ...stored, by: PAGE });
    });
  };

  const breathe = useCallback(() => {
    show("breathe");
    setNow(Date.now());
    setBreath(Date.now());
  }, [show]);

  const turnQuote = (by: 1 | -1) => {
    const held = latest.current;
    if (!held) return;
    // The stored number never goes below 0, so Back from the first quote goes to the last.
    const quote = held.quote + by;
    save({ ...held, quote: quote < 0 ? QUOTES - 1 : quote });
  };

  useEffect(
    () =>
      asks.subscribe((ask) => {
        if (ask === "quote") show("quote");
        if (ask === "breathe") breathe();
        if (ask === "start-focus") {
          show("focus");
          // On a break, this ends the break and starts the next focus block.
          act((f, time) => {
            const block = f.phase === "focus" ? f : advance(f, time);
            return block.endsAt === null ? start(block, time) : block;
          });
        }
      }),
    [asks, show, breathe, act],
  );

  useEffect(() => asks.onFocus(() => focusWithRing(tabs.current?.querySelector<HTMLElement>("[aria-pressed='true']") ?? null)), [asks]);

  // The folded header: one short line, changing at most once a minute.
  const breathing = typeof breath === "number" ? breathAt(now - breath) : null;
  let summary = "";
  if (breathing) summary = `Breathing · ${Math.max(1, breathing.step.round)} of ${ROUNDS}`;
  else if (focus && (focus.endsAt !== null || focus.pausedLeftMs !== null)) {
    const name = focus.phase === "focus" ? "Focus" : "Break";
    const minutes = Math.max(1, Math.ceil(leftMs(focus, now) / 60_000));
    summary = `${name} · ${minutes} min${focus.endsAt === null ? " · paused" : ""}`;
  }
  useEffect(() => {
    rail?.summarize(summary ? [{ text: summary }] : null);
  }, [rail, summary]);

  return (
    <div className="calm" onPointerDown={claim} onKeyDown={claim}>
      <style>{styles + focusStyles + breatheStyles + quoteStyles}</style>
      <div className="calm-tabs" role="group" aria-label="Calm views" ref={tabs}>
        {TABS.map(({ id, label }) => (
          <button key={id} type="button" className="calm-tab" aria-pressed={tab === id} onClick={() => show(id)}>
            <Icon name={id} />
            {label}
          </button>
        ))}
      </div>
      {tab === "focus" && focus ? (
        <FocusView
          focus={focus}
          now={now}
          blocks={blocks}
          onToggle={() => act((f, time) => (f.endsAt === null ? start(f, time) : pause(f, time)))}
          onSkip={() => act((f, time) => advance(f, time))}
          onReset={() => act((f) => reset(f))}
          onBreathe={breathe}
        />
      ) : null}
      {tab === "breathe" ? (
        <BreatheView startedAt={breath} now={now} onToggle={() => (typeof breath === "number" ? setBreath(null) : breathe())} />
      ) : null}
      {tab === "quote" && focus ? <QuoteView index={focus.quote} onBack={() => turnQuote(-1)} onNext={() => turnQuote(1)} /> : null}
    </div>
  );
}
