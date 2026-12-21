import { Empty, MicroLabel } from "@infinitary/ui";
import { useEffect, useState } from "react";
import { LENGTH_MS } from "./focus";
import { weekCounts } from "./week";

const WIDTH = 268;
const COLUMN = WIDTH / 7;
const NAMES = ["M", "T", "W", "T", "F", "S", "S"];

/** Keep every block, packing busier days into the same space. */
export function WeekStrip({ blocks }: { blocks: number[] }) {
  // An idle panel still has to move to the next day at midnight.
  const [, setMinute] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setMinute((m) => m + 1), 60_000);
    return () => clearInterval(timer);
  }, []);
  const { days, today } = weekCounts(blocks, Date.now());
  const count = days[today]!;
  const peak = Math.max(...days);
  const columns = Math.max(3, Math.ceil(Math.sqrt(peak)));
  const step = 30 / columns;
  const base = Math.ceil(peak / columns) * step + 3.5;
  return (
    <div className="calm-week">
      <div className="calm-week-head">
        <MicroLabel>This week</MicroLabel>
        <span className="calm-week-today">{`today ${count} · ${(count * LENGTH_MS.focus) / 60_000} min`}</span>
      </div>
      {days.every((n) => n === 0) ? (
        <Empty>No finished blocks yet this week</Empty>
      ) : (
        <svg
          className="calm-week-grid"
          viewBox={`0 0 ${WIDTH} ${base + 16}`}
          role="img"
          aria-label={`Finished focus blocks this week, Monday to Sunday: ${days.join(", ")}`}
        >
          {days.map((n, day) => {
            const middle = day * COLUMN + COLUMN / 2;
            return (
              <g key={day}>
                <line className="calm-week-base" x1={middle - 15} y1={base} x2={middle + 15} y2={base} />
                {Array.from({ length: n }, (_, i) => (
                  <rect key={i} className="calm-week-square"
                    x={middle - 15 + (i % columns + 0.1) * step} y={base - (Math.floor(i / columns) + 1) * step}
                    width={step * 0.8} height={step * 0.8} rx={step * 0.15} />
                ))}
                <text className={day === today ? "calm-svg-label now" : "calm-svg-label"} x={middle} y={base + 14} textAnchor="middle">
                  {NAMES[day]}
                </text>
              </g>
            );
          })}
        </svg>
      )}
    </div>
  );
}
