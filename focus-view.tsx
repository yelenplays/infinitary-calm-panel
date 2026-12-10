import { Button } from "@infinitary/ui";
import { BLOCKS, LENGTH_MS, clock, leftMs, type Focus } from "./focus";
import { quoteAt } from "./quotes";

const RADIUS = 64;
const AROUND = 2 * Math.PI * RADIUS;
const NAMES = { focus: "Focus", short: "Short break", long: "Long break" } as const;

export function Dots({ done, now, label, spoken }: { done: number; now: number; label: string; spoken: string }) {
  return (
    <div className="calm-dots" role="img" aria-label={spoken}>
      {Array.from({ length: BLOCKS }, (_, i) => (
        <span key={i} aria-hidden="true" className={`calm-dot${i < done ? " done" : i === now ? " now" : ""}`} />
      ))}
      <span className="calm-dots-text">{label}</span>
    </div>
  );
}

export function FocusView(props: {
  focus: Focus;
  now: number;
  onToggle: () => void;
  onSkip: () => void;
  onReset: () => void;
  onBreathe: () => void;
}) {
  const { focus, now } = props;
  const left = leftMs(focus, now);
  const share = Math.min(1, left / LENGTH_MS[focus.phase]);
  const onBreak = focus.phase !== "focus";
  const quote = quoteAt(focus.quote);
  const main = focus.endsAt !== null ? "Pause" : focus.pausedLeftMs !== null ? "Resume" : "Start";
  return (
    <div className="calm-view">
      <svg className="calm-dial" viewBox="0 0 152 152" role="img" aria-label={`${NAMES[focus.phase]}, ${clock(left)} left`}>
        <circle className="calm-ring" cx="76" cy="76" r={RADIUS} />
        <circle
          className="calm-arc"
          cx="76"
          cy="76"
          r={RADIUS}
          transform="rotate(-90 76 76)"
          strokeDasharray={AROUND}
          strokeDashoffset={AROUND * (1 - share)}
        />
        <text className="calm-time" x="76" y="80" textAnchor="middle">
          {clock(left)}
        </text>
        <text className="calm-phase-label" x="76" y="104" textAnchor="middle">
          {NAMES[focus.phase]}
        </text>
      </svg>
      <Dots done={onBreak ? focus.block : focus.block - 1} now={onBreak ? -1 : focus.block - 1} label={`${focus.block} of ${BLOCKS}`} spoken={`Block ${focus.block} of ${BLOCKS}`} />
      <div className="calm-row">
        <Button size="sm" onClick={props.onToggle}>
          {main}
        </Button>
        <Button size="sm" variant="secondary" onClick={props.onSkip}>
          Skip
        </Button>
        <Button size="sm" variant="ghost" onClick={props.onReset}>
          Reset
        </Button>
      </div>
      {onBreak ? (
        <div className="calm-break">
          <p className="calm-break-quote">{`“${quote.text}”`}</p>
          <div className="calm-who">
            <span className="calm-author">{quote.author}</span>
            <span className="calm-source">{quote.source}</span>
          </div>
          <div>
            <Button size="sm" variant="secondary" onClick={props.onBreathe}>
              Breathe 4-7-8
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
