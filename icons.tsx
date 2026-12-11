// Small drawings in the text color. Each is centred by its weight, not its box.

const line = { fill: "none", stroke: "currentColor", strokeWidth: 1.4, strokeLinecap: "round", strokeLinejoin: "round" } as const;
const solid = { fill: "currentColor" } as const;

const ICONS = {
  focus: [14, <><circle cx="7" cy="7" r="5.6" {...line} /><path d="M7 7V1.4A5.6 5.6 0 0 1 12.3 8.8Z" {...solid} /></>],
  breathe: [14, <path d="M1 9.5C3 9.5 3.6 4 5.6 4S7.4 7 7.8 7 9.6 7 10.2 7c1.2 0 1.6 2.5 2.8 2.5" {...line} />],
  quote: [14, <path d="M2 11V7.6C2 5 3.2 3.4 5.6 3l.4 1.2C4.7 4.6 4.1 5.4 4 6.6h2V11Zm6.2 0V7.6c0-2.6 1.2-4.2 3.6-4.6l.4 1.2c-1.3.4-1.9 1.2-2 2.4h2V11Z" {...solid} />],
  reset: [14, <><path d="M2.6 7a4.4 4.4 0 1 0 1.3-3.1" {...line} /><path d="M3.4 1.4v2.9h2.9" {...line} /></>],
  skip: [14, <><path d="M3 2.6v8.8L9.4 7Z" {...solid} /><path d="M11 2.6v8.8" {...line} /></>],
  back: [14, <path d="M8.4 3l-4 4 4 4" {...line} />],
  next: [14, <path d="M5.6 3l4 4-4 4" {...line} />],
  play: [12, <path d="M3.2 1.6v8.8L10.4 6Z" {...solid} />],
  pause: [12, <><rect x="2.4" y="1.8" width="2.6" height="8.4" rx="0.8" {...solid} /><rect x="7" y="1.8" width="2.6" height="8.4" rx="0.8" {...solid} /></>],
  stop: [12, <rect x="2" y="2" width="8" height="8" rx="1.4" {...solid} />],
  again: [12, <path d="M2.2 6a3.8 3.8 0 1 0 1.1-2.7M2.9 1.2v2.4h2.4" {...line} />],
} as const;

export function Icon({ name }: { name: keyof typeof ICONS }) {
  const [size, drawing] = ICONS[name];
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true" style={{ flex: "none" }}>
      {drawing}
    </svg>
  );
}
