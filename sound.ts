// One soft tone, made in the window, so it plays on the computer the captain uses.

let audio: AudioContext | null = null;

/** Call from the captain's click: a window may only start sound after one. */
export function readySound(): void {
  try {
    audio ??= new AudioContext();
    if (audio.state === "suspended") void audio.resume().catch(() => {});
  } catch {
    // No sound in this window; the panel still shows the change.
  }
}

export function playTone(): void {
  readySound();
  const context = audio;
  if (!context) return;
  const asked = Date.now();
  // A window that cannot start sound yet must not ring late, on some later click.
  void context
    .resume()
    .then(() => {
      if (Date.now() - asked < 3_000) ring(context);
    })
    .catch(() => {});
}

/** A low bell: the note and a quieter fifth above it, fading over two seconds. */
function ring(context: AudioContext): void {
  const at = context.currentTime + 0.02;
  for (const [hz, peak] of [
    [528, 0.12],
    [792, 0.04],
  ] as const) {
    const tone = context.createOscillator();
    const volume = context.createGain();
    tone.frequency.value = hz;
    volume.gain.setValueAtTime(0.0001, at);
    volume.gain.exponentialRampToValueAtTime(peak, at + 0.06);
    volume.gain.exponentialRampToValueAtTime(0.0001, at + 2);
    tone.connect(volume).connect(context.destination);
    tone.start(at);
    tone.stop(at + 2.05);
  }
}
