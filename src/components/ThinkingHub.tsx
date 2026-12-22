import { useState } from 'react';
import { ArrowLeft, ChevronRight } from 'lucide-react';
import type { ExamAttempt, ExamPaper, ExamTrack, Grade } from '../types/exam';
import type { RecordActivity } from '../types/learner';
import { buildBrainChallenge, makeBrainId } from '../data/brainBuilder';
import { addDays, dateKey, daySeed } from '../utils/learner';
import { percentOf, starsFor } from '../utils/score';
import { Icon, Stars, SubjectGlyph } from '../art/Icons';
import { TRACK_COLOR } from './ExamCard';
import { Sudoku } from './games/Sudoku';
import { TargetNumber } from './games/TargetNumber';
import { MathRush } from './games/MathRush';

interface ThinkingHubProps {
  grade: Grade;
  attempts: Record<string, ExamAttempt>;
  onStart: (exam: ExamPaper) => void;
  onBrowseTrack: (track: ExamTrack) => void;
  record: RecordActivity;
  rushBest: number;
  onRushFinish: (score: number) => void;
}

type Game = 'sudoku' | 'target' | 'rush' | null;

const GAME_TITLES = { sudoku: 'Sudoku mini', target: 'Tìm đích số', rush: 'Đua tính nhanh' };

const POLYA = [
  { icon: 'eye' as const, title: 'Đọc kỹ', desc: 'Đề cho gì? Hỏi gì? Gạch chân số và từ khoá.' },
  { icon: 'pencil' as const, title: 'Vẽ ra', desc: 'Tóm tắt bằng sơ đồ, hình vẽ hoặc bảng.' },
  { icon: 'lens' as const, title: 'Thử số nhỏ', desc: 'Bí quá? Thử với số nhỏ hơn để tìm quy luật.' },
  { icon: 'target' as const, title: 'Kiểm tra', desc: 'Thay đáp án vào đề xem có đúng không.' },
];

export function ThinkingHub({ grade, attempts, onStart, onBrowseTrack, record, rushBest, onRushFinish }: ThinkingHubProps) {
  const [game, setGame] = useState<Game>(null);
  const today = dateKey();
  const todayId = makeBrainId(grade, daySeed(today));
  const todayAttempt = attempts[todayId];

  const week = Array.from({ length: 7 }, (_, i) => {
    const key = addDays(today, i - 6);
    const id = makeBrainId(grade, daySeed(key));
    const a = attempts[id];
    return { key, day: daySeed(key), a, label: i === 6 ? 'Nay' : key.slice(8) + '/' + key.slice(5, 7) };
  });

  if (game) {
    return (
      <section className="sheet p-4 sm:p-6  space-y-4">
        <button
          type="button"
          onClick={() => setGame(null)}
          className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-500 hover:text-slate-800 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Góc tư duy
        </button>
        <h2 className="font-display font-extrabold text-2xl text-slate-800">
          {GAME_TITLES[game]} lớp {grade}
        </h2>
        {game === 'sudoku' ? (
          <Sudoku grade={grade} onSolved={() => record('sudoku', 30)} />
        ) : game === 'rush' ? (
          <MathRush grade={grade} best={rushBest} onFinish={onRushFinish} />
        ) : (
          <TargetNumber grade={grade} onSolved={() => record('target', 15)} />
        )}
      </section>
    );
  }

  const pct = todayAttempt?.status === 'completed' ? percentOf(todayAttempt.score, todayAttempt.maxAutoScore) : null;

  return (
    <div className="space-y-6">
      <h1 className="font-display font-extrabold text-3xl text-ink">
        <span className="squiggle">Góc tư duy</span>
      </h1>

      {/* Daily challenge — written on a classroom chalkboard */}
      <section className="chalkboard rounded-2xl p-5 sm:p-6 text-white relative">
        <p className="font-hand text-xl text-[#f9e79f]">Thử thách hôm nay • Lớp {grade}</p>
        <h2 className="font-hand text-3xl sm:text-4xl leading-tight mt-0.5">5 câu đố — mỗi ngày một bộ mới</h2>
        <p className="text-sm text-white/80 mt-2 max-w-lg">
          Quy luật, suy luận, giả thiết tạm, đếm hình… Bí thì mở <b className="text-[#f9e79f]">gợi ý từng bước</b>. Tự nghĩ ra mới là giỏi nhất!
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => onStart(buildBrainChallenge(grade, daySeed(today)))}
            className="btn3d btn3d-sun px-5 py-3 font-display font-extrabold text-lg"
          >
            {pct !== null ? 'Xem lại bài hôm nay' : todayAttempt ? 'Làm tiếp' : 'Bắt đầu thử thách'}
          </button>
          {pct !== null && (
            <span className="inline-flex items-center gap-2 font-hand text-xl">
              <Stars count={starsFor(pct)} className="w-5 h-5" /> đúng {todayAttempt!.correctCount}/{todayAttempt!.totalAutoCount}
            </span>
          )}
        </div>

        {/* chalk tray with the last 7 days */}
        <div className="mt-5 pt-3 border-t-2 border-dashed border-white/20 grid grid-cols-7 gap-1.5">
          {week.map((d) => {
            const done = d.a?.status === 'completed';
            return (
              <button
                key={d.key}
                type="button"
                onClick={() => onStart(buildBrainChallenge(grade, d.day))}
                className={`rounded-lg py-1.5 text-center font-hand text-base leading-tight transition cursor-pointer ${
                  done ? 'bg-white/90 text-chalk' : 'hover:bg-white/10 text-white/80'
                }`}
                title={done ? 'Đã làm' : 'Làm bù ngày này'}
              >
                <div className="text-lg leading-none">{done ? '✓' : d.a ? '…' : '○'}</div>
                {d.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Games */}
      <section className="grid sm:grid-cols-2 gap-4">
        {(
          [
            ['sudoku', 'sudoku', 'Sudoku mini', `Bảng ${grade <= 3 ? '4×4' : '6×6'} bằng số hoặc hình trái cây. Rèn suy luận loại trừ.`, '+30 XP', '#2d5a47', '#e3efe8'],
            ['rush', 'rocket', 'Đua tính nhanh', `Tính nhẩm trong 60 giây.${rushBest ? ` Kỷ lục của con: ${rushBest} phép.` : ''}`, '+1 XP/phép', '#3d63dd', '#e6ecfc'],
            ['target', 'target', 'Tìm đích số', 'Ghép các số bằng phép tính để ra số đích. Tính nhẩm linh hoạt.', '+15 XP', '#e5484d', '#fde8e8'],
          ] as const
        ).map(([key, icon, title, desc, xp, color, tint]) => (
          <button
            key={key}
            type="button"
            onClick={() => setGame(key)}
            className="text-left rounded-[1.25rem] p-4 border-2 transition active:translate-y-[3px] cursor-pointer flex gap-4 items-center"
            style={{ background: tint, borderColor: color, boxShadow: `0 4px 0 0 ${color}` }}
          >
            <span className="w-16 h-16 shrink-0 rounded-2xl bg-white border-2 flex items-center justify-center -rotate-6" style={{ borderColor: color }}>
              <Icon name={icon} className="w-10 h-10" />
            </span>
            <span className="min-w-0">
              <span className="flex items-center gap-2">
                <span className="font-display font-extrabold text-xl text-ink">{title}</span>
                <span className="font-hand text-lg whitespace-nowrap" style={{ color }}>{xp}</span>
              </span>
              <span className="block text-sm text-slate-600 leading-snug">{desc}</span>
            </span>
          </button>
        ))}
      </section>

      {/* Problem-solving method */}
      <section>
        <h3 className="font-display font-extrabold text-2xl text-ink px-1">
          <span className="marker">4 bước giải toán</span>
        </h3>
        <p className="font-hand text-lg text-slate-500 px-1">Áp dụng cho mọi bài khó. Bố mẹ cùng con nói to từng bước nhé!</p>
        <ol className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-3">
          {POLYA.map((s, i) => (
            <li key={s.title} className="sheet p-3 relative">
              <span className="absolute -top-3 -left-2 w-8 h-8 rounded-full bg-chalk text-white font-display font-extrabold flex items-center justify-center border-2 border-white">
                {i + 1}
              </span>
              <div className="text-right"><Icon name={s.icon} className="w-8 h-8" /></div>
              <div className="font-display font-bold text-[15px] text-ink leading-tight">{s.title}</div>
              <p className="text-xs text-slate-500 mt-0.5">{s.desc}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Links to existing advanced banks */}
      <section className="grid sm:grid-cols-2 gap-3">
        {(
          [
            ['archimedes', 'Đề Toán tư duy Archimedes', 'Bồi dưỡng HSG, ôn thi lớp 6 CLC'],
            ['timo', 'Toán TIMO song ngữ', 'Logic, số học, hình học, tổ hợp'],
          ] as const
        ).map(([track, title, desc]) => (
          <button
            key={track}
            type="button"
            onClick={() => onBrowseTrack(track)}
            className="btn3d btn3d-white text-left px-4 py-3 flex items-center gap-3"
          >
            <span className="w-11 h-11 rounded-xl flex items-center justify-center text-white shrink-0" style={{ background: TRACK_COLOR[track] }}>
              <SubjectGlyph track={track} className="w-8 h-8" />
            </span>
            <span className="flex-1 min-w-0">
              <span className="block font-display font-bold text-base text-ink leading-tight">{title}</span>
              <span className="block text-xs text-slate-500">{desc}</span>
            </span>
            <ChevronRight className="w-5 h-5 shrink-0 text-slate-400" />
          </button>
        ))}
      </section>
    </div>
  );
}
