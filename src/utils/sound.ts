/** Tiny synthesized sound effects, so no audio files are needed (works offline). */

function tone(steps: { f: number; t: number }[], duration: number, volume = 0.08, type: OscillatorType = 'sine') {
  try {
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    for (const s of steps) osc.frequency.setValueAtTime(s.f, ctx.currentTime + s.t);
    gain.gain.setValueAtTime(volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
    osc.onended = () => void ctx.close();
  } catch {
    // audio not available
  }
}

/** Short "ding" for a right answer. */
export function playDing() {
  tone([{ f: 880, t: 0 }, { f: 1320, t: 0.12 }], 0.35);
}

/** Soft low "bonk" for a wrong answer (gentle, not scary). */
export function playOops() {
  tone([{ f: 330, t: 0 }, { f: 247, t: 0.12 }], 0.3, 0.06, 'triangle');
}

/** Little fanfare for finishing a puzzle. */
export function playWin() {
  tone([{ f: 523, t: 0 }, { f: 659, t: 0.12 }, { f: 784, t: 0.24 }, { f: 1047, t: 0.36 }], 0.7);
}
