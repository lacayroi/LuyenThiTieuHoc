import { Mascot } from '../Mascot';
import { Icon } from '../../art/Icons';
import { useState } from 'react';
import { Lightbulb, RefreshCw, Undo2 } from 'lucide-react';
import type { Grade } from '../../types/exam';
import { int, mulberry32, pick, shuffle, type Rand } from '../../data/quickPracticeBuilder';
import { playDing, playOops, playWin } from '../../utils/sound';

type Op = '+' | '−' | '×' | ':';

interface Step {
  a: number;
  op: Op;
  b: number;
  res: number;
}

interface Puzzle {
  numbers: number[];
  target: number;
  solution: Step[];
}

const apply = (a: number, op: Op, b: number): number | null => {
  if (op === '+') return a + b;
  if (op === '−') return a - b >= 0 ? a - b : null;
  if (op === '×') return a * b;
  return b !== 0 && a % b === 0 ? a / b : null;
};

function opsFor(grade: Grade): Op[] {
  if (grade === 2) return ['+', '−'];
  if (grade === 3) return ['+', '−', '×'];
  return ['+', '−', '×', ':'];
}

function generate(grade: Grade, rand: Rand): Puzzle {
  const count = grade === 2 ? 3 : 4;
  const max = grade <= 3 ? 9 : 12;
  const allowed = opsFor(grade);
  for (let attempt = 0; attempt < 50; attempt++) {
    const numbers = Array.from({ length: count }, () => int(rand, 1, max));
    const order = shuffle(numbers, rand);
    let acc = order[0];
    const solution: Step[] = [];
    for (const n of order.slice(1)) {
      const valid = allowed.filter((op) => {
        const r = apply(acc, op, n);
        if (r === null || r > 100) return false;
        if ((op === '×' || op === ':') && (n === 1 || acc === 1)) return false;
        if (op === '−' && r === 0) return false;
        return true;
      });
      if (valid.length === 0) break;
      const op = pick(rand, valid);
      const res = apply(acc, op, n)!;
      solution.push({ a: acc, op, b: n, res });
      acc = res;
    }
    if (solution.length === count - 1 && acc >= 5 && !numbers.includes(acc)) {
      return { numbers, target: acc, solution };
    }
  }
  return { numbers: [2, 3, 4], target: 20, solution: [{ a: 2, op: '+', b: 3, res: 5 }, { a: 5, op: '×', b: 4, res: 20 }] };
}

interface Tile {
  id: number;
  value: number;
}

interface TargetNumberProps {
  grade: Grade;
  onSolved: () => void;
}

export function TargetNumber({ grade, onSolved }: TargetNumberProps) {
  const [puzzle, setPuzzle] = useState(() => generate(grade, mulberry32(Math.floor(Math.random() * 1e9))));
  const initialTiles = (p: Puzzle): Tile[] => p.numbers.map((value, id) => ({ id, value }));
  const [tiles, setTiles] = useState<Tile[]>(() => initialTiles(puzzle));
  const [history, setHistory] = useState<{ tiles: Tile[]; text: string }[]>([]);
  const [first, setFirst] = useState<number | null>(null);
  const [op, setOp] = useState<Op | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [hintLevel, setHintLevel] = useState(0);
  const [won, setWon] = useState(false);
  const [nextId, setNextId] = useState(100);

  const reset = (p = puzzle) => {
    setTiles(initialTiles(p));
    setHistory([]);
    setFirst(null);
    setOp(null);
    setMessage(null);
    setWon(false);
  };

  const newPuzzle = () => {
    const p = generate(grade, mulberry32(Math.floor(Math.random() * 1e9)));
    setPuzzle(p);
    setHintLevel(0);
    reset(p);
  };

  const tapTile = (t: Tile) => {
    if (won) return;
    if (first === null || op === null) {
      setFirst(t.id === first ? null : t.id);
      setMessage(null);
      return;
    }
    if (t.id === first) return;
    const a = tiles.find((x) => x.id === first)!;
    const res = apply(a.value, op, t.value);
    if (res === null) {
      playOops();
      setMessage(op === ':' ? `${a.value} không chia hết cho ${t.value}. Thử cách khác nhé!` : 'Kết quả không được là số âm. Thử đổi thứ tự xem!');
      setOp(null);
      return;
    }
    const merged: Tile = { id: nextId, value: res };
    setNextId((n) => n + 1);
    const nextTiles = [...tiles.filter((x) => x.id !== a.id && x.id !== t.id), merged];
    setHistory((h) => [...h, { tiles, text: `${a.value} ${op} ${t.value} = ${res}` }]);
    setTiles(nextTiles);
    setFirst(null);
    setOp(null);
    setMessage(null);
    if (nextTiles.length === 1) {
      if (res === puzzle.target) {
        setWon(true);
        playWin();
        onSolved();
      } else {
        playOops();
        setMessage(`Ra ${res} rồi, chưa phải ${puzzle.target}. Bấm "Quay lại" và thử cách khác nhé!`);
      }
    } else {
      playDing();
    }
  };

  const undo = () => {
    const last = history[history.length - 1];
    if (!last) return;
    setTiles(last.tiles);
    setHistory((h) => h.slice(0, -1));
    setFirst(null);
    setOp(null);
    setMessage(null);
  };

  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-600">
        Dùng <b>tất cả</b> các số bên dưới, mỗi số một lần, với phép tính{' '}
        <b>{opsFor(grade).join(' ')}</b> để ra đúng <b>số đích</b>. Bấm một số → chọn phép tính → bấm số thứ hai.
      </p>

      <div className="flex items-center justify-center gap-3">
        <span className="text-sm font-bold text-slate-500">Số đích</span>
        <span className="chalkboard px-7 py-2 rounded-xl text-white font-hand text-5xl">
          <Icon name="target" className="w-9 h-9 mr-2 -mt-1" />{puzzle.target}
        </span>
      </div>

      <div className="flex flex-wrap justify-center gap-3 min-h-20">
        {tiles.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => tapTile(t)}
            className={`w-20 h-20 rounded-3xl font-display font-extrabold text-3xl border-4 transition cursor-pointer animate-pop ${
              won && tiles.length === 1
                ? 'bg-emerald-400 border-emerald-500 text-white'
                : first === t.id
                ? 'bg-yellow-300 border-yellow-500 text-yellow-950 scale-110'
                : 'bg-white border-sky-200 text-sky-700 hover:border-sky-400 hover:-translate-y-0.5'
            }`}
          >
            {t.value}
          </button>
        ))}
      </div>

      {!won && (
        <div className="flex justify-center gap-2">
          {opsFor(grade).map((o) => (
            <button
              key={o}
              type="button"
              disabled={first === null}
              onClick={() => setOp(o)}
              className={`w-14 h-14 rounded-2xl text-3xl font-black border-2 transition cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed ${
                op === o ? 'bg-sky-500 border-sky-600 text-white' : 'bg-white border-slate-200 text-slate-700 hover:border-sky-300'
              }`}
            >
              {o}
            </button>
          ))}
        </div>
      )}

      {history.length > 0 && (
        <div className="flex flex-wrap justify-center gap-1.5">
          {history.map((h, i) => (
            <span key={i} className="px-2.5 py-1 rounded-lg bg-slate-100 text-xs font-bold text-slate-600">
              {h.text}
            </span>
          ))}
        </div>
      )}

      {message && <p className="text-center text-sm font-bold text-rose-600">{message}</p>}

      {hintLevel > 0 && !won && (
        <div className="p-3 rounded-2xl bg-amber-50 border border-amber-200 text-sm text-amber-900 text-center">
          Gợi ý: {hintLevel === 1
            ? `Thử bắt đầu bằng: ${puzzle.solution[0].a} ${puzzle.solution[0].op} ${puzzle.solution[0].b}`
            : `Một cách giải: ${puzzle.solution.map((s) => `${s.a} ${s.op} ${s.b} = ${s.res}`).join(' → ')}`}
        </div>
      )}

      {won ? (
        <div className="text-center p-4 rounded-2xl bg-emerald-50 border-2 border-emerald-300 animate-pop">
          <Mascot size={110} mood="cheer" />
          <p className="font-display font-extrabold text-lg text-emerald-700">Trúng đích! +15 XP</p>
          <button type="button" onClick={newPuzzle} className="mt-2 px-5 py-2.5 rounded-xl bg-emerald-500 text-white font-extrabold text-sm cursor-pointer">
            Câu tiếp theo
          </button>
        </div>
      ) : (
        <div className="flex flex-wrap justify-center gap-2">
          <button type="button" onClick={undo} disabled={history.length === 0} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border-2 border-slate-200 bg-white text-xs font-extrabold text-slate-600 disabled:opacity-40 cursor-pointer">
            <Undo2 className="w-3.5 h-3.5" /> Quay lại
          </button>
          <button type="button" onClick={() => setHintLevel((h) => Math.min(2, h + 1))} disabled={hintLevel >= 2} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-100 border-2 border-amber-200 text-xs font-extrabold text-amber-800 disabled:opacity-40 cursor-pointer">
            <Lightbulb className="w-3.5 h-3.5" /> {hintLevel === 0 ? 'Gợi ý' : 'Xem cách giải'}
          </button>
          <button type="button" onClick={newPuzzle} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-sky-500 text-white text-xs font-extrabold cursor-pointer">
            <RefreshCw className="w-3.5 h-3.5" /> Câu khác
          </button>
        </div>
      )}
    </div>
  );
}
