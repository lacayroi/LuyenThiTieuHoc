/** Tiny synthesized sound effects, so no audio files are needed (works offline). */

const STORAGE_MUTE_KEY = 'timo_edu_muted_v1';

let muted = (() => {
  try {
    return localStorage.getItem(STORAGE_MUTE_KEY) === '1';
  } catch {
    return false;
  }
})();

export const isMuted = () => muted;

export function setMuted(next: boolean) {
  muted = next;
  try {
    localStorage.setItem(STORAGE_MUTE_KEY, next ? '1' : '0');
  } catch {
    // ignore storage errors
  }
}

/** One shared context: iOS allows only a few, and it must be resumed after a tap. */
let ctx: AudioContext | null = null;

function tone(steps: { f: number; t: number }[], duration: number, volume = 0.08, type: OscillatorType = 'sine') {
  if (muted) return;
  try {
    ctx ??= new AudioContext();
    if (ctx.state === 'suspended') void ctx.resume();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    for (const s of steps) osc.frequency.setValueAtTime(s.f, ctx.currentTime + s.t);
    gain.gain.setValueAtTime(volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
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
