import { Mascot } from '../Mascot';
import { useMemo, useState } from 'react';
import { Eraser, RefreshCw } from 'lucide-react';
import type { Grade } from '../../types/exam';
import { mulberry32, shuffle, type Rand } from '../../data/quickPracticeBuilder';
import { playWin } from '../../utils/sound';

const SYMBOLS = ['🍎', '🍌', '🍇', '🍓', '🍊', '🍉'];

interface Layout {
  n: number;
  br: number; // rows per box
  bc: number; // cols per box
  holes: number;
}

function layoutFor(grade: Grade): Layout {
  if (grade === 2) return { n: 4, br: 2, bc: 2, holes: 8 };
  if (grade === 3) return { n: 4, br: 2, bc: 2, holes: 10 };
  if (grade === 4) return { n: 6, br: 2, bc: 3, holes: 18 };
  return { n: 6, br: 2, bc: 3, holes: 22 };
}

function permuteGroups(count: number, size: number, rand: Rand): number[] {
  const groups = shuffle(Array.from({ length: count / size }, (_, i) => i), rand);
  return groups.flatMap((g) => shuffle(Array.from({ length: size }, (_, i) => g * size + i), rand));
}

function generate({ n, br, bc, holes }: Layout, seed: number): number[][] {
  const rand = mulberry32(seed);
  const digits = shuffle(Array.from({ length: n }, (_, i) => i + 1), rand);
  const rows = permuteGroups(n, br, rand);
  const cols = permuteGroups(n, bc, rand);
  const solved = rows.map((r) => cols.map((c) => digits[((r % br) * bc + Math.floor(r / br) + c) % n]));
  const cells = shuffle(Array.from({ length: n * n }, (_, i) => i), rand).slice(0, holes);
  for (const i of cells) solved[Math.floor(i / n)][i % n] = 0;
  return solved;
}

interface SudokuProps {
  grade: Grade;
  onSolved: () => void;
}

export function Sudoku({ grade, onSolved }: SudokuProps) {
  const layout = layoutFor(grade);
  const { n, br, bc } = layout;
  const [seed, setSeed] = useState(() => Math.floor(Math.random() * 1e9));
  const puzzle = useMemo(() => generate(layout, seed), [layout.n, layout.holes, seed]); // eslint-disable-line react-hooks/exhaustive-deps
  const [grid, setGrid] = useState<number[][]>(() => puzzle.map((r) => [...r]));
  const [sel, setSel] = useState<[number, number] | null>(null);
  const [useSymbols, setUseSymbols] = useState(grade <= 3);
  const [solved, setSolved] = useState(false);

  const show = (v: number) => (v === 0 ? '' : useSymbols ? SYMBOLS[v - 1] : String(v));

  const conflicts = useMemo(() => {
    const bad = new Set<string>();
    for (let r = 0; r < n; r++)
      for (let c = 0; c < n; c++) {
        const v = grid[r][c];
        if (!v) continue;
        for (let k = 0; k < n; k++) {
          if (k !== c && grid[r][k] === v) bad.add(`${r}-${c}`);
          if (k !== r && grid[k][c] === v) bad.add(`${r}-${c}`);
        }
        const r0 = Math.floor(r / br) * br, c0 = Math.floor(c / bc) * bc;
        for (let i = r0; i < r0 + br; i++)
          for (let j = c0; j < c0 + bc; j++) if ((i !== r || j !== c) && grid[i][j] === v) bad.add(`${r}-${c}`);
      }
    return bad;
  }, [grid, n, br, bc]);

  const newPuzzle = () => {
    const s = Math.floor(Math.random() * 1e9);
    setSeed(s);
    setGrid(generate(layout, s).map((r) => [...r]));
    setSel(null);
    setSolved(false);
  };

  const put = (v: number) => {
    if (!sel || solved) return;
    const [r, c] = sel;
    if (puzzle[r][c] !== 0) return;
    const next = grid.map((row) => [...row]);
    next[r][c] = v;
    setGrid(next);
    const full = next.every((row) => row.every((x) => x > 0));
    if (full) {
      // validate the finished board
      const ok = next.every((row, i) =>
        row.every((x, j) => {
          for (let k = 0; k < n; k++) if ((k !== j && row[k] === x) || (k !== i && next[k][j] === x)) return false;
          const r0 = Math.floor(i / br) * br, c0 = Math.floor(j / bc) * bc;
          for (let a = r0; a < r0 + br; a++) for (let b = c0; b < c0 + bc; b++) if ((a !== i || b !== j) && next[a][b] === x) return false;
          return true;
        })
      );
      if (ok) {
        setSolved(true);
        playWin();
        onSolved();
      }
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-slate-600 max-w-md">
          Điền {useSymbols ? 'hình' : 'số'} sao cho <b>mỗi hàng, mỗi cột và mỗi ô đậm</b> đều có đủ {n} {useSymbols ? 'hình' : `số từ 1 đến ${n}`}, không trùng nhau.
        </p>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setUseSymbols((s) => !s)}
            className="px-3 py-2 rounded-xl border-2 border-slate-200 bg-white text-xs font-extrabold text-slate-600 hover:border-violet-300 cursor-pointer"
          >
            {useSymbols ? 'Dùng số' : 'Dùng hình trái cây'}
          </button>
          <button
            type="button"
            onClick={newPuzzle}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-violet-500 hover:bg-violet-600 text-white text-xs font-extrabold cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Bảng mới
          </button>
        </div>
      </div>

      <div
        className="mx-auto grid border-[3px] border-slate-700 rounded-2xl overflow-hidden w-full bg-white"
        style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))`, maxWidth: n === 4 ? 300 : 380 }}
      >
        {grid.map((row, r) =>
          row.map((v, c) => {
            const given = puzzle[r][c] !== 0;
            const isSel = sel?.[0] === r && sel?.[1] === c;
            const same = sel && v !== 0 && grid[sel[0]][sel[1]] === v;
            const bad = conflicts.has(`${r}-${c}`);
            const thickRight = (c + 1) % bc === 0;
            const thickBottom = (r + 1) % br === 0;
            return (
              <button
                key={`${r}-${c}`}
                type="button"
                onClick={() => setSel([r, c])}
                className={`aspect-square flex items-center justify-center font-display font-extrabold transition cursor-pointer ${
                  n === 4 ? 'text-3xl' : 'text-2xl'
                } ${
                  bad
                    ? 'bg-rose-100 text-rose-600'
                    : isSel
                    ? 'bg-yellow-200'
                    : same
                    ? 'bg-violet-100'
                    : given
                    ? 'bg-slate-100 text-slate-800'
                    : 'bg-white text-violet-600'
                } ${solved ? '!bg-emerald-100' : ''}`}
                style={{
                  borderRight: c === n - 1 ? 'none' : thickRight ? '3px solid #334155' : '1px solid #cbd5e1',
                  borderBottom: r === n - 1 ? 'none' : thickBottom ? '3px solid #334155' : '1px solid #cbd5e1',
                }}
              >
                {show(v)}
              </button>
            );
          })
        )}
      </div>

      {solved ? (
        <div className="text-center p-4 rounded-2xl bg-emerald-50 border-2 border-emerald-300 animate-pop">
          <Mascot size={110} mood="cheer" />
          <p className="font-display font-extrabold text-lg text-emerald-700">Tuyệt vời! Con đã giải xong bảng Sudoku! +30 XP</p>
          <button type="button" onClick={newPuzzle} className="mt-2 px-5 py-2.5 rounded-xl bg-emerald-500 text-white font-extrabold text-sm cursor-pointer">
            Chơi bảng khác
          </button>
        </div>
      ) : (
        <div className="flex flex-wrap justify-center gap-2">
          {Array.from({ length: n }, (_, i) => i + 1).map((v) => (
            <button
              key={v}
              type="button"
              disabled={!sel || puzzle[sel[0]][sel[1]] !== 0}
              onClick={() => put(v)}
              className="w-14 h-14 rounded-2xl bg-white border-2 border-violet-200 hover:border-violet-400 hover:bg-violet-50 text-2xl font-display font-extrabold text-violet-700 shadow-sm disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
            >
              {useSymbols ? SYMBOLS[v - 1] : v}
            </button>
          ))}
          <button
            type="button"
            disabled={!sel || puzzle[sel[0]][sel[1]] !== 0}
            onClick={() => put(0)}
            className="w-14 h-14 rounded-2xl bg-slate-100 border-2 border-slate-200 text-slate-500 flex items-center justify-center disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
            title="Xoá"
          >
            <Eraser className="w-5 h-5" />
          </button>
        </div>
      )}
      {conflicts.size > 0 && !solved && (
        <p className="text-center text-xs font-bold text-rose-600">Ô màu đỏ đang bị trùng — con thử nghĩ lại nhé!</p>
      )}
    </div>
  );
}
