// Weil's 4-7-8 at one count per second: a 4 second exhale to begin, then
// four rounds of in 4, hold 7, out 8.

export type Step = {
  kind: "lead" | "in" | "hold" | "out";
  seconds: number;
  words: string;
  hint: string;
  /** The circle is wide at the end of this step. */
  wide: boolean;
  round: number;
};

export const ROUNDS = 4;

export const STEPS: Step[] = [
  { kind: "lead", seconds: 4, words: "Breathe out fully", hint: "Through your mouth, with a whoosh.", wide: false, round: 0 },
  ...Array.from({ length: ROUNDS }, (_, i): Step[] => [
    { kind: "in", seconds: 4, words: "Breathe in", hint: "Quietly, through your nose.", wide: true, round: i + 1 },
    { kind: "hold", seconds: 7, words: "Hold", hint: "Easy, no strain.", wide: true, round: i + 1 },
    { kind: "out", seconds: 8, words: "Breathe out", hint: "Through your mouth, with a whoosh.", wide: false, round: i + 1 },
  ]).flat(),
];

export const TOTAL_SECONDS = STEPS.reduce((sum, step) => sum + step.seconds, 0);

/** The step running `ms` after Start and its count from 1, or null once all rounds are done. */
export function breathAt(ms: number): { step: Step; count: number } | null {
  let t = Math.max(0, ms) / 1000;
  for (const step of STEPS) {
    if (t < step.seconds) return { step, count: Math.floor(t) + 1 };
    t -= step.seconds;
  }
  return null;
}
