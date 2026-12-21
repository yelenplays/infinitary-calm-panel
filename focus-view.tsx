import { Button, IconButton } from "@infinitary/ui";
import { CycleStrip } from "./cycle-strip";
import { Icon } from "./icons";
import { quoteAt } from "./quotes";
import { QUOTES } from "./quote-view";
import { LENGTH_MS, left as leftMs, type State } from "./time";
import { TimeDisk } from "./time-disk";
import { WeekStrip } from "./week-strip";

const NAMES = { focus: "Focus", short: "Short break", long: "Long break" } as const;
const endTime = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit" });

export function FocusView(props: {
  focus: State;
  now: number;
  blocks: number[];
  onToggle: () => void;
  onSkip: () => void;
  onReset: () => void;
  onBreathe: () => void;
}) {
  const { focus, now } = props;
  // Whole seconds, so the disk moves exactly when the digits do.
  const left = Math.ceil(leftMs(focus, now) / 1000) * 1000;
  const onBreak = focus.phase !== "focus";
  const quote = quoteAt(((focus.quote % QUOTES) + QUOTES) % QUOTES);
  const { endsAt } = focus;
  const running = endsAt !== null;
  const paused = focus.leftMs !== null;
  return (
    <div className="calm-view">
      <div className="calm-hero">
        <TimeDisk phase={focus.phase} left={left} />
        <div className="calm-phase">
          <div className="calm-words">{NAMES[focus.phase]}</div>
          <div className="calm-hint">
            {running ? `ends ${endTime.format(endsAt)}` : paused ? "paused" : `${LENGTH_MS[focus.phase] / 60_000} min`}
          </div>
          <div className="calm-controls">
            <IconButton size={28} label="Reset" onClick={props.onReset} style={{ border: "1px solid var(--line-2)" }}>
              <Icon name="reset" />
            </IconButton>
            <Button size="sm" onClick={props.onToggle} icon={<Icon name={running ? "pause" : "play"} />}
              style={{ height: 28, padding: "0 var(--space-1)", gap: "var(--space-1)", justifyContent: "center", borderRadius: "var(--radius-pill)" }}>
              {running ? "Pause" : paused ? "Resume" : "Start"}
            </Button>
            <IconButton size={28} label="Skip" onClick={props.onSkip} style={{ border: "1px solid var(--line-2)" }}>
              <Icon name="skip" />
            </IconButton>
          </div>
        </div>
      </div>
      <CycleStrip focus={focus} left={left} />
      {onBreak ? (
        <div className="calm-break">
          <p className="calm-break-quote">{`“${quote.text}”`}</p>
          <div className="calm-break-foot">
            <span className="calm-break-author">{quote.author}</span>
            <Button size="sm" variant="secondary" onClick={props.onBreathe} style={{ paddingInline: "var(--space-2)", borderRadius: "var(--radius-pill)" }}>
              Breathe 4-7-8
            </Button>
          </div>
        </div>
      ) : (
        <WeekStrip blocks={props.blocks} />
      )}
    </div>
  );
}
