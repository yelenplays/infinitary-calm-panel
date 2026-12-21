import type { PanelProps } from "@infinitary/contracts";
import { focusWithRing } from "@infinitary/ui";
import { useCallback, useEffect, useRef, useState } from "react";
import { ROUNDS, breathAt } from "./breath";
import { BreatheView } from "./breathe-view";
import styles from "./calm.css";
import breatheStyles from "./breathe.css";
import focusStyles from "./focus.css";
import { FocusView } from "./focus-view";
import { Icon } from "./icons";
import { QuoteView } from "./quote-view";
import quoteStyles from "./quote.css";
import { playTone } from "./sound";
import {
  EMPTY,
  fromOld,
  left,
  pack,
  readPress,
  readStart,
  ring,
  view,
  type Kind,
  type Press,
  type Start,
  type View,
} from "./time";

type Tab = "focus" | "breathe" | "quote";
type Kept = { win: string; heard: number };

const TABS: { id: Tab; label: string }[] = [
  { id: "focus", label: "Focus" },
  { id: "breathe", label: "Breathe" },
  { id: "quote", label: "Quote" },
];

const isTab = (value: unknown): value is Tab => TABS.some((tab) => tab.id === value);

function readKept(value: unknown): Kept | null {
  if (typeof value !== "object" || value === null) return null;
  const v = value as Record<string, unknown>;
  if (typeof v.win !== "string" || !v.win || typeof v.heard !== "number" || !Number.isFinite(v.heard)) return null;
  return { win: v.win, heard: v.heard };
}

function makeWin(): string {
  return Math.random().toString(36).slice(2, 10);
}

export default function Panel({ store, asks, rail }: PanelProps) {
  const [tab, setTab] = useState<Tab>("focus");
  const [ready, setReady] = useState(false);
  const [breath, setBreath] = useState<number | "done" | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const [, bump] = useState(0);

  const identity = useRef<Kept>(readKept(rail?.kept) ?? { win: makeWin(), heard: 0 });
  const startEntry = useRef<{ key: string; value: Start } | null>(null);
  const startKeys = useRef<{ key: string; at: number }[]>([]);
  const pressEntries = useRef<{ key: string; value: Press }[]>([]);
  const pending = useRef<Map<string, Press>>(new Map());
  const waiting = useRef<{ kind: Kind; by?: number } | null>(null);
  const lastAt = useRef(0);
  const picked = useRef(false);
  const migrating = useRef(false);
  const tabs = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!readKept(rail?.kept)) void rail?.keep(identity.current);
  }, [rail]);

  const currentPresses = useCallback((): Press[] => {
    if (pending.current.size === 0) return pressEntries.current.map((e) => e.value);
    const seen = new Set(pressEntries.current.map((e) => e.key));
    const list = pressEntries.current.map((e) => e.value);
    for (const [key, p] of pending.current) {
      if (!seen.has(key)) list.push(p);
    }
    return list;
  }, []);

  const checkRing = useCallback(
    (v: View, time: number) => {
      const end = ring(v, identity.current.win, identity.current.heard, time);
      if (!end) return;
      identity.current = { win: identity.current.win, heard: end.at };
      void rail?.keep(identity.current);
      playTone(end.phase === "focus" ? "focus" : "break");
    },
    [rail],
  );

  const load = useCallback(async () => {
    const [rawStarts, rawPresses] = await Promise.all([store.list("start/"), store.list("press/")]);
    const starts = rawStarts
      .map((entry) => ({ key: entry.key, value: readStart(entry.value) }))
      .filter((entry): entry is { key: string; value: Start } => entry.value !== null)
      .sort((a, b) => b.value.at - a.value.at);
    const presses = rawPresses
      .map((entry) => ({ key: entry.key, value: readPress(entry.value) }))
      .filter((entry): entry is { key: string; value: Press } => entry.value !== null);

    let chosen = starts[0] ?? null;
    if (!chosen) {
      const all = await store.list();
      const focusEntry = all.find((entry) => entry.key === "focus");
      const blocksEntry = all.find((entry) => entry.key === "blocks");
      const first =
        focusEntry || blocksEntry
          ? fromOld(focusEntry?.value, focusEntry?.updatedAt ?? 0, blocksEntry?.value)
          : EMPTY;
      const key = `start/${first.at}`;
      chosen = { key, value: first };
      if (!migrating.current) {
        migrating.current = true;
        try {
          await store.set(key, first);
        } finally {
          migrating.current = false;
        }
      }
    }

    startEntry.current = chosen;
    startKeys.current = starts.length > 0 ? starts.map((e) => ({ key: e.key, at: e.value.at })) : [{ key: chosen.key, at: chosen.value.at }];
    pressEntries.current = presses;
    for (const e of presses) pending.current.delete(e.key);

    const time = Date.now();
    const v = view(chosen.value, currentPresses(), time);
    checkRing(v, time);
    setNow(time);
    setReady(true);
    bump((n) => n + 1);
  }, [store, currentPresses, checkRing]);

  useEffect(() => {
    void load();
    return store.subscribe((key) => {
      if (key === "tab") return;
      void load();
    });
  }, [store, load]);

  // The last tab is read once: another window's tab never moves this one.
  useEffect(() => {
    void store.get("tab").then((value) => {
      if (!picked.current && isTab(value)) setTab(value);
    });
  }, [store]);

  const writePress = useCallback(
    async (kind: Kind, by?: number) => {
      const start = startEntry.current;
      if (!start) {
        waiting.current = { kind, by };
        return;
      }
      const at = Math.max(Date.now(), lastAt.current + 1);
      lastAt.current = at;
      const p: Press =
        by !== undefined ? { at, kind, win: identity.current.win, by } : { at, kind, win: identity.current.win };
      const key = `press/${at}-${p.win}`;
      pending.current.set(key, p);

      const all = currentPresses();
      const v = view(start.value, all, at);
      checkRing(v, at);
      setNow(at);
      bump((n) => n + 1);

      await store.set(key, p);

      const latestStart = startEntry.current;
      if (!latestStart) return;
      const packed = pack(latestStart.value, currentPresses(), at);
      if (packed.at <= latestStart.value.at) return;

      const packedKey = `start/${packed.at}`;
      await store.set(packedKey, packed);
      const stalePresses = pressEntries.current.filter((e) => e.value.at < packed.at);
      const staleStarts = startKeys.current.filter((e) => e.at < packed.at);
      startEntry.current = { key: packedKey, value: packed };
      startKeys.current = [...startKeys.current.filter((e) => e.at >= packed.at), { key: packedKey, at: packed.at }];
      pressEntries.current = pressEntries.current.filter((e) => e.value.at >= packed.at);
      for (const [pendingKey, item] of pending.current) {
        if (item.at < packed.at) pending.current.delete(pendingKey);
      }
      for (const entry of stalePresses) await store.delete(entry.key);
      for (const entry of staleStarts) await store.delete(entry.key);
    },
    [store, currentPresses, checkRing],
  );

  useEffect(() => {
    const queued = waiting.current;
    if (!ready || !queued) return;
    waiting.current = null;
    void writePress(queued.kind, queued.by);
  }, [ready, writePress]);

  const currentView = ready && startEntry.current ? view(startEntry.current.value, currentPresses(), now) : null;
  const endsAt = currentView?.state.endsAt ?? null;
  const ticking = endsAt !== null || typeof breath === "number";

  useEffect(() => {
    if (!ticking) return;
    const timer = setInterval(() => {
      const time = Date.now();
      setNow(time);
      setBreath((b) => (typeof b === "number" && !breathAt(time - b) ? "done" : b));
      if (startEntry.current) checkRing(view(startEntry.current.value, currentPresses(), time), time);
    }, 250);
    return () => clearInterval(timer);
  }, [ticking, currentPresses, checkRing]);

  // Wake at the exact deadline and on return to the window even when repeating intervals are throttled.
  useEffect(() => {
    if (endsAt === null) return;
    const refreshView = () => {
      const time = Date.now();
      if (startEntry.current) checkRing(view(startEntry.current.value, currentPresses(), time), time);
      setNow(time);
    };
    const wake = setTimeout(refreshView, Math.max(0, endsAt - Date.now()) + 25);
    const onShow = () => {
      if (!document.hidden) refreshView();
    };
    document.addEventListener("visibilitychange", onShow);
    window.addEventListener("focus", onShow);
    return () => {
      clearTimeout(wake);
      document.removeEventListener("visibilitychange", onShow);
      window.removeEventListener("focus", onShow);
    };
  }, [endsAt, currentPresses, checkRing]);

  const show = useCallback(
    (next: Tab) => {
      picked.current = true;
      setTab(next);
      void store.set("tab", next);
    },
    [store],
  );

  /** Any click or key in the panel while running: the tone follows the captain to this window. */
  const claim = () => {
    const start = startEntry.current;
    if (!start) return;
    const v = view(start.value, currentPresses(), Date.now());
    if (v.state.endsAt === null || v.owner === identity.current.win) return;
    void writePress("here");
  };

  const breathe = useCallback(() => {
    show("breathe");
    setNow(Date.now());
    setBreath(Date.now());
  }, [show]);

  useEffect(
    () =>
      asks.subscribe((ask) => {
        if (ask === "quote") show("quote");
        if (ask === "breathe") breathe();
        if (ask === "start-focus") {
          show("focus");
          void writePress("focus-now");
        }
      }),
    [asks, show, breathe, writePress],
  );

  useEffect(() => asks.onFocus(() => focusWithRing(tabs.current?.querySelector<HTMLElement>("[aria-pressed='true']") ?? null)), [asks]);

  // The folded header: one short line, changing at most once a minute.
  const breathing = typeof breath === "number" ? breathAt(now - breath) : null;
  let summary = "";
  if (breathing) summary = `Breathing · ${Math.max(1, breathing.step.round)} of ${ROUNDS}`;
  else if (currentView && (currentView.state.endsAt !== null || currentView.state.leftMs !== null)) {
    const name = currentView.state.phase === "focus" ? "Focus" : "Break";
    const minutes = Math.max(1, Math.ceil(left(currentView.state, now) / 60_000));
    summary = `${name} · ${minutes} min${currentView.state.endsAt === null ? " · paused" : ""}`;
  }
  useEffect(() => {
    rail?.summarize(summary ? [{ text: summary }] : null);
  }, [rail, summary]);

  const onToggle = () => {
    const start = startEntry.current;
    if (!start) return;
    const v = view(start.value, currentPresses(), Date.now());
    void writePress(v.state.endsAt === null ? "start" : "pause");
  };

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
      {tab === "focus" && currentView ? (
        <FocusView
          focus={currentView.state}
          now={now}
          blocks={currentView.ends}
          onToggle={onToggle}
          onSkip={() => void writePress("skip")}
          onReset={() => void writePress("reset")}
          onBreathe={breathe}
        />
      ) : null}
      {tab === "breathe" ? (
        <BreatheView startedAt={breath} now={now} onToggle={() => (typeof breath === "number" ? setBreath(null) : breathe())} />
      ) : null}
      {tab === "quote" && currentView ? (
        <QuoteView index={currentView.state.quote} onBack={() => void writePress("quote", -1)} onNext={() => void writePress("quote", 1)} />
      ) : null}
    </div>
  );
}
