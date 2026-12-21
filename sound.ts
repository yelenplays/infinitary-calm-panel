// Calm end-of-phase chimes made with Web Audio in the window, so sound plays on the computer the captain uses.

export type ToneKind = "focus" | "break";

type Strike = {
  offset: number;
  attack: number;
  release: number;
  partials: readonly (readonly [hz: number, peak: number])[];
};

// Warm two-note ascending fifth (C5 -> G5) when a 25-minute focus block finishes;
// one softer bell (E5) when a break finishes.
const FOCUS_CHIME: readonly Strike[] = [
  {
    offset: 0,
    attack: 0.018,
    release: 1.5,
    partials: [
      [523.25, 0.34],
      [1046.5, 0.09],
      [783.99, 0.05],
    ],
  },
  {
    offset: 0.45,
    attack: 0.018,
    release: 2.0,
    partials: [
      [783.99, 0.3],
      [1567.98, 0.06],
      [523.25, 0.1],
    ],
  },
];

const BREAK_CHIME: readonly Strike[] = [
  {
    offset: 0,
    attack: 0.018,
    release: 1.8,
    partials: [
      [659.25, 0.28],
      [1318.5, 0.06],
    ],
  },
];

// Give macOS CoreAudio a short lead-in on a fresh context so the first strike is never clipped.
const START_LEAD_SEC = 0.08;
// Never ring late if a restricted browser kept the context suspended until a much later click.
const MAX_RESUME_WAIT_MS = 2_500;

/** Creates a fresh AudioContext for the chime so it always uses the current audio device, then closes it. */
export function playTone(kind: ToneKind = "focus"): void {
  let context: AudioContext;
  try {
    context = new AudioContext();
  } catch {
    return;
  }
  const asked = Date.now();
  const strikes = kind === "focus" ? FOCUS_CHIME : BREAK_CHIME;
  let started = false;
  const closeLater = (ms: number) => setTimeout(() => void context.close().catch(() => {}), ms);
  const play = () => {
    if (started) return;
    started = true;
    if (Date.now() - asked >= MAX_RESUME_WAIT_MS) {
      void context.close().catch(() => {});
      return;
    }
    const durationSec = ring(context, strikes);
    closeLater(Math.ceil((durationSec + 0.35) * 1000));
  };
  if (context.state === "running") {
    play();
    return;
  }
  const abandon = closeLater(MAX_RESUME_WAIT_MS + 100);
  void context
    .resume()
    .then(() => {
      clearTimeout(abandon);
      play();
    })
    .catch(() => {
      clearTimeout(abandon);
      void context.close().catch(() => {});
    });
}

function ring(context: AudioContext, strikes: readonly Strike[]): number {
  const base = context.currentTime + START_LEAD_SEC;
  const master = context.createGain();
  master.gain.value = 0.9;
  master.connect(context.destination);

  let lastStop = START_LEAD_SEC;
  for (const strike of strikes) {
    const start = base + strike.offset;
    const stop = start + strike.release + 0.02;
    lastStop = Math.max(lastStop, START_LEAD_SEC + strike.offset + strike.release + 0.04);
    for (const [hz, peak] of strike.partials) {
      const tone = context.createOscillator();
      const volume = context.createGain();
      tone.type = "sine";
      tone.frequency.value = hz;
      volume.gain.setValueAtTime(0.0005, start);
      volume.gain.exponentialRampToValueAtTime(peak, start + strike.attack);
      volume.gain.exponentialRampToValueAtTime(0.0005, start + strike.release);
      volume.gain.linearRampToValueAtTime(0, stop);
      tone.connect(volume).connect(master);
      tone.start(start);
      tone.stop(stop + 0.01);
    }
  }
  return lastStop;
}
