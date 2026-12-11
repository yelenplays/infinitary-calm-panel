import { LENGTH_MS, clock, type Phase } from "./focus";

const MIDDLE = 120;
const INNER = 62;
const OUTER = 90;

/** The point at radius `r`, `angle` degrees clockwise from 12 o'clock. */
function point(r: number, angle: number): [number, number] {
  const a = (angle * Math.PI) / 180;
  const round = (n: number) => Math.round(n * 100) / 100;
  return [round(MIDDLE + r * Math.sin(a)), round(MIDDLE - r * Math.cos(a))];
}

/** The band between the two radii, clockwise from one angle to another. */
function band(from: number, to: number): string {
  const sweep = to - from;
  if (sweep <= 0.01) return "";
  // A whole circle cannot be one arc: two half circles outside, two back inside.
  if (sweep >= 359.99) {
    const ring = (r: number, way: 0 | 1) => `M${point(r, 0)}A${r} ${r} 0 1 ${way} ${point(r, 180)}A${r} ${r} 0 1 ${way} ${point(r, 0)}Z`;
    return ring(OUTER, 1) + ring(INNER, 0);
  }
  const big = sweep > 180 ? 1 : 0;
  return `M${point(OUTER, from)}A${OUTER} ${OUTER} 0 ${big} 1 ${point(OUTER, to)}L${point(INNER, to)}A${INNER} ${INNER} 0 ${big} 0 ${point(INNER, from)}Z`;
}

const hhmm = (time: number) => {
  const date = new Date(time);
  return [date.getHours(), date.getMinutes()].map((n) => String(n).padStart(2, "0")).join(":");
};

/** The time left as a solid band that shrinks back to 12 o'clock, ringed by minute ticks. */
export function TimeDisk(props: { phase: Phase; name: string; left: number; endsAt: number | null; paused: boolean; label: string }) {
  const minutes = LENGTH_MS[props.phase] / 60_000;
  const step = minutes <= 5 ? 0.5 : 1;
  const major = minutes <= 5 ? 1 : 5;
  const angle = Math.max(0, Math.min(1, props.left / LENGTH_MS[props.phase])) * 360;
  const [x1, y1] = point(INNER - 4, angle);
  const [x2, y2] = point(103, angle);
  return (
    <svg className="calm-disk" viewBox="0 0 240 240" role="img" aria-label={props.label}>
      {Array.from({ length: minutes / step }, (_, i) => {
        const minute = i * step;
        const long = minute % major === 0;
        const at = (minute / minutes) * 360;
        const from = point(long ? 94 : 98, at);
        const to = point(103, at);
        const text = point(113, at);
        return (
          <g key={minute}>
            <line className={long ? "calm-tick long" : "calm-tick"} x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} />
            {long ? (
              <text className="calm-svg-label" x={text[0]} y={text[1] + 4} textAnchor="middle">
                {minute}
              </text>
            ) : null}
          </g>
        );
      })}
      <path className="calm-gone" d={band(angle, 360)} />
      <path className={props.phase === "focus" ? "calm-left" : "calm-left rest"} d={band(0, angle)} />
      <line className="calm-hand" x1={x1} y1={y1} x2={x2} y2={y2} />
      <text className="calm-phase" x={MIDDLE} y="98" textAnchor="middle">
        {props.name}
      </text>
      <text className="calm-time" x={MIDDLE} y="132" textAnchor="middle">
        {clock(props.left)}
      </text>
      <text className="calm-svg-label" x={MIDDLE} y="154" textAnchor="middle">
        {props.endsAt !== null ? `ends ${hhmm(props.endsAt)}` : props.paused ? "paused" : `${minutes} min`}
      </text>
    </svg>
  );
}
