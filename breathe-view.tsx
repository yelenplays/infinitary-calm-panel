import { Button } from "@infinitary/ui";
import { ROUNDS, breathAt } from "./breath";
import { Dots } from "./focus-view";

const SEGMENTS = [
  { kind: "in", label: "in 4" },
  { kind: "hold", label: "hold 7" },
  { kind: "out", label: "out 8" },
] as const;

/** Reduced motion, asked by the system or by the app, whose durations then read zero. */
function still(): boolean {
  return (
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
    parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--dur-med")) === 0
  );
}

export function BreatheView(props: { startedAt: number | "done" | null; now: number; onToggle: () => void }) {
  const running = typeof props.startedAt === "number";
  const at = typeof props.startedAt === "number" ? breathAt(props.now - props.startedAt) : null;
  const done = props.startedAt === "done";
  const step = at?.step ?? null;
  const round = step?.round ?? 0;
  const words = step ? step.words : done ? "Done" : "4-7-8 breath";
  const hint = step ? step.hint : done ? "Breathe normally now." : "Tongue tip behind your top front teeth.";
  // The circle moves only while a breath runs, easing over the step's own length.
  const size = step ? (step.wide ? 1 : 0.44) : 0.56;
  const glide = step && !still() ? `transform ${step.seconds}s ease-in-out` : "none";
  return (
    <div className="calm-view">
      <svg className="calm-dial" viewBox="0 0 152 152" role="img" aria-label="Breath circle">
        <circle className="calm-edge" cx="76" cy="76" r="68" />
        <circle className="calm-breath" cx="76" cy="76" r="64" style={{ transform: `scale(${size})`, transition: glide }} />
        <text className="calm-time" x="76" y="86" textAnchor="middle">
          {at && step?.kind !== "lead" ? at.count : ""}
        </text>
      </svg>
      <div className="calm-words" aria-live="polite">
        {words}
      </div>
      <div className="calm-hint">{hint}</div>
      <div className="calm-track" aria-hidden="true">
        {SEGMENTS.map((segment) => (
          <div key={segment.kind} className={step?.kind === segment.kind ? "calm-seg now" : "calm-seg"}>
            <div className="calm-bar" />
            <div className="calm-seg-label">{segment.label}</div>
          </div>
        ))}
      </div>
      <Dots
        spoken={done ? "All rounds done" : round > 0 ? `Round ${round} of ${ROUNDS}` : `${ROUNDS} rounds`}
        done={done ? ROUNDS : Math.max(0, round - 1)}
        now={round > 0 ? round - 1 : -1}
        label={done ? `${ROUNDS} of ${ROUNDS}` : round > 0 ? `${round} of ${ROUNDS}` : `${ROUNDS} rounds`}
      />
      <div className="calm-row">
        <Button size="sm" onClick={props.onToggle}>
          {running ? "Stop" : done ? "Again" : "Start"}
        </Button>
      </div>
    </div>
  );
}
