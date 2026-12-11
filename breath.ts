// Weil's 4-7-8 at one count per second: a 4 second exhale to begin, then
// four rounds of in 4, hold 7, out 8.

export type Step = {
  kind: "lead" | "in" | "hold" | "out";
  seconds: number;
  words: string;
  hint: string;
  round: number;
};

export const ROUNDS = 4;

/** The volume before Start. */
export const REST_VOLUME = 0.35;

export const STEPS: Step[] = [
  { kind: "lead", seconds: 4, words: "Breathe out fully", hint: "Through your mouth, with a whoosh.", round: 0 },
  ...Array.from({ length: ROUNDS }, (_, i): Step[] => [
    { kind: "in", seconds: 4, words: "Breathe in", hint: "Quietly, through your nose.", round: i + 1 },
    { kind: "hold", seconds: 7, words: "Hold", hint: "Easy, no strain.", round: i + 1 },
    { kind: "out", seconds: 8, words: "Breathe out", hint: "Through your mouth, with a whoosh.", round: i + 1 },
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

const ease = (x: number) => (x < 0.5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2);

/** How full the lungs are `ms` after Start, 0 to 1. The first exhale starts part full; after the last round, 0. */
export function volumeAt(ms: number): number {
  let t = Math.max(0, ms) / 1000;
  for (const step of STEPS) {
    if (t < step.seconds) {
      const x = ease(t / step.seconds);
      if (step.kind === "lead") return REST_VOLUME * (1 - x);
      if (step.kind === "hold") return 1;
      return step.kind === "in" ? x : 1 - x;
    }
    t -= step.seconds;
  }
  return 0;
}
