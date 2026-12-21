import { Button } from "@infinitary/ui";
import { useEffect, useState } from "react";
import { REST_VOLUME, ROUNDS, STEPS, breathAt, volumeAt } from "./breath";
import { Icon } from "./icons";

const LEAD = STEPS[0]!.seconds;
const ROUND = STEPS.slice(1, 4).reduce((sum, step) => sum + step.seconds, 0);

const waveX = (second: number) => 6 + (256 * second) / ROUND;
/** The first round of the real breath, so the wave and the bloom cannot disagree. */
const waveY = (second: number) => 38 - 30 * volumeAt((LEAD + Math.min(second, ROUND)) * 1000);

/** One round's line from its start up to `until` seconds. */
function wave(until: number): string {
  const seconds = [...Array.from({ length: Math.ceil(until * 10) }, (_, i) => i / 10), until];
  // The very end is the start of the next breath in: empty.
  return `M${seconds.map((s) => `${waveX(s).toFixed(2)} ${waveY(s).toFixed(2)}`).join("L")}`;
}

const WHOLE = wave(ROUND);

const LABELS = [
  { kind: "in", label: "in 4", at: 2 },
  { kind: "hold", label: "hold 7", at: 7.5 },
  { kind: "out", label: "out 8", at: 15 },
] as const;

/** Reduced motion, asked by the system or by the app, whose durations then read zero. */
function still(): boolean {
  return (
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
    parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--dur-med")) === 0
  );
}

/** The time of each frame while a breath runs, unless motion is reduced. */
function useFrames(running: boolean): number {
  const [time, setTime] = useState(0);
  useEffect(() => {
    if (!running || still()) return;
    let frame = requestAnimationFrame(function draw() {
      setTime(Date.now());
      frame = requestAnimationFrame(draw);
    });
    return () => cancelAnimationFrame(frame);
  }, [running]);
  return time;
}

export function BreatheView(props: { startedAt: number | "done" | null; now: number; onToggle: () => void }) {
  const running = typeof props.startedAt === "number";
  const frame = useFrames(running);
  const since = typeof props.startedAt === "number" ? Math.max(0, Math.max(frame, props.now) - props.startedAt) : 0;
  const at = running ? breathAt(since) : null;
  const done = props.startedAt === "done" || (running && !at);
  const step = at?.step ?? null;
  const round = step?.round ?? 0;

  // With reduced motion the drawing jumps to the end of the current count, once a second.
  let drawn = since;
  if (at && still()) {
    const before = STEPS.slice(0, STEPS.indexOf(at.step)).reduce((sum, s) => sum + s.seconds, 0);
    drawn = (before + at.count) * 1000 - 1;
  }
  const volume = at ? volumeAt(drawn) : done ? 0 : REST_VOLUME;
  const core = 26 + 50 * volume;
  const second = done ? ROUND : round > 0 ? drawn / 1000 - LEAD - (round - 1) * ROUND : 0;

  const words = step ? step.words : done ? "Done" : "4-7-8 breath";
  const hint = step ? step.hint : done ? "Breathe normally now." : "Tongue tip behind your top front teeth.";
  const rounds = done ? `${ROUNDS} of ${ROUNDS}` : round > 0 ? `${round} of ${ROUNDS}` : `${ROUNDS} rounds`;
  return (
    <div className="calm-view">
      <div className="calm-hero">
        <svg className="calm-bloom" viewBox="20 0 200 200" role="img" aria-label="Breath bloom">
          <circle className="calm-echo far" cx="120" cy="100" r={core + 20} />
          <circle className="calm-echo" cx="120" cy="100" r={core + 10} />
          <circle className="calm-core" cx="120" cy="100" r={core} />
          <text className="calm-breath-count" x="120" y="115" textAnchor="middle">
            {at && step?.kind !== "lead" ? at.count : ""}
          </text>
        </svg>
        <div aria-live="polite">
          <div className="calm-words">{words}</div>
          <div className="calm-hint">{hint}</div>
        </div>
      </div>
      <svg className="calm-wave" viewBox="0 0 268 56" role="img" aria-label="One round: in 4, hold 7, out 8">
        <path className="calm-wave-line" d={WHOLE} />
        {second > 0 ? <path className="calm-wave-done" d={wave(second)} /> : null}
        <circle className="calm-wave-dot" cx={waveX(second)} cy={waveY(second)} r="5" />
        {LABELS.map((l) => (
          <text key={l.kind} className={step?.kind === l.kind ? "calm-svg-label now" : "calm-svg-label"} x={waveX(l.at)} y="52" textAnchor="middle">
            {l.label}
          </text>
        ))}
      </svg>
      <div className="calm-breath-foot">
        <div className="calm-dots" role="img" aria-label={done ? "All rounds done" : round > 0 ? `Round ${round} of ${ROUNDS}` : `${ROUNDS} rounds`}>
          {Array.from({ length: ROUNDS }, (_, i) => (
            <span key={i} aria-hidden="true" className={`calm-dot${done || i < round - 1 ? " done" : i === round - 1 ? " now" : ""}`} />
          ))}
          <span className="calm-dots-text">{rounds}</span>
        </div>
        <Button onClick={props.onToggle} icon={<Icon name={running ? "stop" : done ? "again" : "play"} />} style={{ minWidth: 88, height: 30, justifyContent: "center", borderRadius: "var(--radius-pill)" }}>
          {running ? "Stop" : done ? "Again" : "Start"}
        </Button>
      </div>
    </div>
  );
}
