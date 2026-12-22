import { Icon } from '../../art/Icons';
import { useEffect, useRef, useState } from 'react';
import type { Grade } from '../../types/exam';
import { int, type Rand } from '../../data/quickPracticeBuilder';
import { playDing, playOops, playWin } from '../../utils/sound';

const SECONDS = 60;
const rand: Rand = Math.random;

interface Sum {
  text: string;
  answer: number;
  options: number[];
}

/** One mental-arithmetic question with four close options, sized for the grade. */
export function makeSum(grade: Grade): Sum {
  const kind = int(rand, 0, 3);
  let text: string;
  let answer: number;
  if (kind < 2) {
    const max = { 2: 50, 3: 100, 4: 300, 5: 500 }[grade];
    const step = grade >= 4 ? 5 : 1;
    const a = int(rand, 5, max / step) * step;
    const b = int(rand, 2, max / step) * step;
    [text, answer] = kind === 0
      ? [`${a} + ${b}`, a + b]
      : [`${Math.max(a, b)} − ${Math.min(a, b)}`, Math.abs(a - b)];
  } else {
    const x = grade === 2 ? [2, 5][int(rand, 0, 1)] : int(rand, 2, 9);
    const y = grade >= 4 ? int(rand, 3, 12) : int(rand, 2, 10);
    [text, answer] = kind === 2 ? [`${x} × ${y}`, x * y] : [`${x * y} : ${x}`, y];
  }
  const options = new Set([answer]);
  while (options.size < 4) {
    const d = [1, 2, 3, 5, 10][int(rand, 0, 4)] * (rand() < 0.5 ? -1 : 1);
    if (answer + d >= 0) options.add(answer + d);
  }
  return { text, answer, options: [...options].sort((p, q) => p - q) };
}

interface MathRushProps {
  grade: Grade;
  best: number;
  onFinish: (score: number) => void;
}

/** "Đua tính nhanh": as many sums as possible in 60 seconds; each right answer moves the rocket. */
export function MathRush({ grade, best, onFinish }: MathRushProps) {
  const [phase, setPhase] = useState<'ready' | 'play' | 'done'>('ready');
  const [left, setLeft] = useState(SECONDS);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [sum, setSum] = useState<Sum>(() => makeSum(grade));
  const [picked, setPicked] = useState<number | null>(null);
  const bestBefore = useRef(best);
  const nextTimer = useRef(0);

  useEffect(() => {
    if (phase !== 'play') return;
    const t = window.setInterval(() => setLeft((s) => Math.max(0, s - 1)), 1000);
    return () => window.clearInterval(t);
  }, [phase]);

  useEffect(() => () => window.clearTimeout(nextTimer.current), []);

  useEffect(() => {
    if (phase !== 'play' || left > 0) return;
    window.clearTimeout(nextTimer.current);
    playWin();
    setPhase('done');
    onFinish(score);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [left, phase]);

  const start = () => {
    bestBefore.current = best;
    setLeft(SECONDS);
    setScore(0);
    setCombo(0);
    setPicked(null);
    setSum(makeSum(grade));
    setPhase('play');
  };

  const choose = (value: number) => {
    if (picked !== null) return;
    const right = value === sum.answer;
    setPicked(value);
    setCombo(right ? combo + 1 : 0);
    if (right) {
      playDing();
      setScore((s) => s + 1);
    } else {
      playOops();
    }
    // A wrong pick stays on screen longer so the child can read the right answer.
    nextTimer.current = window.setTimeout(() => {
      setPicked(null);
      setSum(makeSum(grade));
    }, right ? 280 : 1400);
  };

  if (phase !== 'play') {
    const isRecord = score > bestBefore.current;
    return (
      <div className="chalkboard rounded-2xl px-5 py-8 text-center text-white">
        {phase === 'ready' ? (
          <>
            <p className="font-hand text-3xl leading-tight">{SECONDS} giây, con tính đúng được mấy phép?</p>
            <p className="mt-2 text-sm text-white/85">Mỗi phép đúng đưa tên lửa bay xa hơn. Sai thì xem đáp án rồi bay tiếp.</p>
          </>
        ) : (
          <>
            <p className="font-hand text-2xl text-[#f9e79f]">{isRecord ? 'Kỷ lục mới!' : 'Hết giờ!'}</p>
            <p className="font-hand text-6xl leading-tight">{score} phép đúng</p>
          </>
        )}
        <p className="mt-2 font-hand text-xl text-[#f9e79f]">Kỷ lục của con: {Math.max(best, score)}</p>
        <button type="button" onClick={start} className="btn3d btn3d-sun mt-5 px-8 py-3 font-display font-extrabold text-lg">
          {phase === 'ready' ? 'Bắt đầu' : 'Chơi lại'}
        </button>
      </div>
    );
  }

  const progress = Math.min(1, score / Math.max(15, bestBefore.current));
  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <div className="flex-1 h-3 rounded-full bg-slate-100 overflow-hidden">
          <div
            className={`h-full transition-all duration-1000 ease-linear ${left <= 10 ? 'bg-pen' : 'bg-leaf'}`}
            style={{ width: `${(left / SECONDS) * 100}%` }}
          />
        </div>
        <span className="w-14 text-right font-display font-extrabold text-lg tabular-nums" aria-label={`Còn ${left} giây`}>{left}s</span>
      </div>

      <div className="chalkboard rounded-2xl px-4 pt-3 pb-6 text-white overflow-hidden">
        <div className="flex justify-between font-hand text-xl">
          <span>{score} đúng</span>
          <span className="text-[#f9e79f]">{combo >= 3 ? `Liên tiếp ${combo}!` : ''}</span>
        </div>
        <div className="relative h-9 border-b-2 border-dashed border-white/30">
          <span className="absolute bottom-0 text-3xl transition-all duration-500" style={{ left: `${progress * 86}%` }} aria-hidden="true">
            <Icon name="rocket" className="w-8 h-8 rotate-45" />
          </span>
        </div>
        <div className="mt-5 text-center font-hand text-7xl leading-none tabular-nums" data-testid="sum">{sum.text}</div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {sum.options.map((o) => {
          const shown = picked !== null;
          const cls = shown && o === sum.answer ? '' : shown && o === picked ? 'btn3d-pen animate-shake' : 'btn3d-white';
          return (
            <button key={o} type="button" onClick={() => choose(o)} className={`btn3d ${cls} h-18 font-display font-extrabold text-3xl tabular-nums`}>
              {o}
            </button>
          );
        })}
      </div>
    </div>
  );
}
