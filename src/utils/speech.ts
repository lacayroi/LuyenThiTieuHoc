/**
 * Speech recognition for speaking practice (Web Speech API). Works in Chrome/Edge (desktop,
 * Android) and Safari on iOS 14.5+; on unsupported browsers the UI falls back to "listen and
 * repeat" with self-check. Needs microphone permission; Chrome sends audio to its speech service.
 */

interface RecognitionResultLike {
  0: { transcript: string; confidence: number };
}
interface RecognitionEventLike {
  results: ArrayLike<RecognitionResultLike>;
}
interface RecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((e: RecognitionEventLike) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  abort: () => void;
}
type RecognitionCtor = new () => RecognitionLike;

function getCtor(): RecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function canRecognizeSpeech(): boolean {
  return getCtor() !== null;
}

/** Listens once in English. Resolves with what was heard ('' if nothing). */
export function listenOnce(onStart?: () => void): { promise: Promise<string>; cancel: () => void } {
  const Ctor = getCtor();
  if (!Ctor) return { promise: Promise.reject(new Error('unsupported')), cancel: () => {} };
  const rec = new Ctor();
  rec.lang = 'en-US';
  rec.interimResults = false;
  rec.maxAlternatives = 3;
  const promise = new Promise<string>((resolve, reject) => {
    let heard = '';
    rec.onresult = (e) => {
      heard = e.results[0]?.[0]?.transcript ?? '';
    };
    rec.onerror = (e) => {
      if (e.error === 'no-speech' || e.error === 'aborted') resolve('');
      else reject(new Error(e.error));
    };
    rec.onend = () => resolve(heard);
  });
  rec.start();
  onStart?.();
  return { promise, cancel: () => rec.abort() };
}

const normalize = (s: string) =>
  s
    .toLowerCase()
    .replace(/[’']/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);

/** 0–100: how many target words were heard (order-insensitive, forgiving for kids). */
export function speechScore(target: string, heard: string): number {
  const want = normalize(target);
  const got = normalize(heard);
  if (want.length === 0) return 0;
  const pool = [...got];
  let hit = 0;
  for (const w of want) {
    const i = pool.indexOf(w);
    if (i >= 0) {
      hit++;
      pool.splice(i, 1);
    }
  }
  return Math.round((hit / want.length) * 100);
}
