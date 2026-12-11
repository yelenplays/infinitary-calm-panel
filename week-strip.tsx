import { Empty, MicroLabel } from "@infinitary/ui";
import { useEffect, useState } from "react";
import { LENGTH_MS } from "./focus";
import { weekCounts } from "./week";

const WIDTH = 268;
const COLUMN = WIDTH / 7;
const NAMES = ["M", "T", "W", "T", "F", "S", "S"];

/** Seven columns, one square per finished block, three to a row. */
export function WeekStrip({ blocks }: { blocks: number[] }) {
  // An idle panel still has to move to the next day at midnight.
  const [, setMinute] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setMinute((m) => m + 1), 60_000);
    return () => clearInterval(timer);
  }, []);
  const { days, today } = weekCounts(blocks, Date.now());
  const count = days[today]!;
  const rows = Math.max(4, Math.ceil(Math.max(...days) / 3));
  const base = rows * 10 + 7.5;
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
                  <rect key={i} className="calm-week-square" x={middle - 14 + (i % 3) * 10} y={base - 9.5 - Math.floor(i / 3) * 10} width="8" height="8" rx="1.5" />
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
