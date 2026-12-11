import { BLOCKS, LENGTH_MS, type Focus, type Phase } from "./focus";

const WIDTH = 268;
const GAP = 3;

const SEGMENTS = Array.from({ length: BLOCKS }, (_, i) => {
  const block = i + 1;
  const rest: Phase = block < BLOCKS ? "short" : "long";
  return [
    { block, phase: "focus" as Phase },
    { block, phase: rest },
  ];
}).flat();

const TOTAL_MS = SEGMENTS.reduce((sum, s) => sum + LENGTH_MS[s.phase], 0);
const PER_MS = (WIDTH - GAP * (SEGMENTS.length - 1)) / TOTAL_MS;

/** The whole cycle to scale: four blocks, three short breaks and the long one. */
export function CycleStrip({ focus, left }: { focus: Focus; left: number }) {
  const onBreak = focus.phase !== "focus";
  const elapsed = 1 - Math.max(0, Math.min(1, left / LENGTH_MS[focus.phase]));
  let x = 0;
  return (
    <svg
      className="calm-strip"
      viewBox={`0 0 ${WIDTH} 30`}
      role="img"
      aria-label={onBreak ? `Break after block ${focus.block} of ${BLOCKS}` : `Block ${focus.block} of ${BLOCKS}`}
    >
      {SEGMENTS.map(({ block, phase }) => {
        const isFocus = phase === "focus";
        const at = x;
        const width = LENGTH_MS[phase] * PER_MS;
        x += width + GAP;
        const current = block === focus.block && isFocus !== onBreak;
        const done = block < focus.block || (block === focus.block && isFocus && onBreak);
        const box = { x: at, y: isFocus ? 4 : 7, height: isFocus ? 10 : 4, rx: isFocus ? 3 : 2 };
        return (
          <g key={`${block}-${phase}`}>
            <rect className={done ? "calm-part done" : current ? "calm-part now" : "calm-part"} {...box} width={width} />
            {current && elapsed > 0 ? <rect className="calm-part done" {...box} width={Math.max(1, width * elapsed)} /> : null}
            {isFocus ? (
              <text className={block === focus.block ? "calm-svg-label now" : "calm-svg-label"} x={at + width / 2} y="27" textAnchor="middle">
                {block}
              </text>
            ) : null}
          </g>
        );
      })}
    </svg>
  );
}
