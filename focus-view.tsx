import { Button, IconButton } from "@infinitary/ui";
import { CycleStrip } from "./cycle-strip";
import { clock, leftMs, type Focus } from "./focus";
import { Icon } from "./icons";
import { quoteAt } from "./quotes";
import { TimeDisk } from "./time-disk";
import { WeekStrip } from "./week-strip";

const NAMES = { focus: "Focus", short: "Short break", long: "Long break" } as const;

export function FocusView(props: {
  focus: Focus;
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
  const quote = quoteAt(focus.quote);
  const running = focus.endsAt !== null;
  const paused = focus.pausedLeftMs !== null;
  return (
    <div className="calm-view">
      <TimeDisk phase={focus.phase} name={NAMES[focus.phase]} left={left} endsAt={focus.endsAt} paused={paused} label={`${NAMES[focus.phase]}, ${clock(left)} left`} />
      <CycleStrip focus={focus} left={left} />
      <div className="calm-controls">
        <IconButton label="Reset" onClick={props.onReset} style={{ border: "1px solid var(--line-2)" }}>
          <Icon name="reset" />
        </IconButton>
        <Button onClick={props.onToggle} icon={<Icon name={running ? "pause" : "play"} />} style={{ minWidth: 112, height: 36, justifyContent: "center", borderRadius: "var(--radius-pill)" }}>
          {running ? "Pause" : paused ? "Resume" : "Start"}
        </Button>
        <IconButton label="Skip" onClick={props.onSkip} style={{ border: "1px solid var(--line-2)" }}>
          <Icon name="skip" />
        </IconButton>
      </div>
      {onBreak ? (
        <div className="calm-break">
          <p className="calm-break-quote">{`“${quote.text}”`}</p>
          <span className="calm-break-author">{quote.author}</span>
          <div>
            <Button size="sm" variant="secondary" onClick={props.onBreathe} style={{ borderRadius: "var(--radius-pill)" }}>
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
