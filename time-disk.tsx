import { LENGTH_MS, clock, type Phase } from "./focus";

/** A clockwise countdown with the same minute ticks at any phase length. */
export function TimeDisk({ phase, left }: { phase: Phase; left: number }) {
  const minutes = LENGTH_MS[phase] / 60_000;
  const step = minutes <= 5 ? 0.5 : 1;
  const major = minutes <= 5 ? 1 : 5;
  const fraction = Math.max(0, Math.min(1, left / LENGTH_MS[phase]));
  const rest = phase !== "focus";
  return (
    <svg className="calm-disk" viewBox="0 0 96 96" role="img" aria-label={`${clock(left)} left`}>
      {Array.from({ length: minutes / step }, (_, i) => {
        const minute = i * step;
        const long = minute % major === 0;
        return (
          <line key={minute} className={long ? "calm-tick long" : "calm-tick"}
            x1="48" y1="2" x2="48" y2={long ? 6 : 4} transform={`rotate(${minute / minutes * 360} 48 48)`} />
        );
      })}
      <g fill="none" transform="rotate(-90 48 48)">
        <circle cx="48" cy="48" r="34" strokeWidth="10" stroke="var(--line-1)" />
        <circle cx="48" cy="48" r="34" pathLength="1" strokeDasharray={`${fraction} 1`}
          strokeWidth="10" stroke="var(--accent)" />
        {rest && <circle cx="48" cy="48" r="34" pathLength="1" strokeDasharray={`${fraction} 1`}
          strokeWidth="8" stroke="var(--bg-1)" />}
      </g>
      <line className="calm-hand" x1="48" y1="2" x2="48" y2="20" transform={`rotate(${fraction * 360} 48 48)`} />
      <text className="calm-time" x="48" y="54" textAnchor="middle">{clock(left)}</text>
    </svg>
  );
}
