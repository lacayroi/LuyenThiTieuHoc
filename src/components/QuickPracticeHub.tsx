import { useMemo, useState } from 'react';
import { Zap } from 'lucide-react';
import { generateQuickPractice } from '../data/examRegistry';
import { makeQuickId, parseQuickId, type QuickSubject } from '../data/quickPracticeBuilder';
import type { ExamAttempt, ExamPaper, Grade } from '../types/exam';
import { percentOf, scale10, starsFor } from '../utils/score';
import { Stars } from './ExamCard';

interface QuickPracticeHubProps {
  defaultGrade: Grade;
  attempts: Record<string, ExamAttempt>;
  onStart: (exam: ExamPaper) => void;
}

const SUBJECTS: { key: QuickSubject; emoji: string; title: string; desc: string; gradient: string }[] = [
  {
    key: 'math',
    emoji: '🔢',
    title: 'Toán',
    desc: 'Tính nhẩm, đặt tính, toán có lời văn — mỗi lần một đề mới!',
    gradient: 'from-orange-400 to-amber-400',
  },
  {
    key: 'en',
    emoji: '🔤',
    title: 'Tiếng Anh',
    desc: 'Nghe, từ vựng, ngữ pháp, đọc hiểu — trộn ngẫu nhiên.',
    gradient: 'from-fuchsia-500 to-violet-500',
  },
];

/** Picks an unused seed so every click gives a fresh paper. */
export function newQuickExam(
  subject: QuickSubject,
  grade: Grade,
  attempts: Record<string, ExamAttempt>
): ExamPaper | null {
  let seed = 0;
  do {
    seed = 1000 + Math.floor(Math.random() * 9000);
  } while (attempts[makeQuickId(subject, grade, seed)]);
  return generateQuickPractice(subject, grade, seed);
}

export function QuickPracticeHub({ defaultGrade, attempts, onStart }: QuickPracticeHubProps) {
  const [grade, setGrade] = useState<Grade>(defaultGrade);

  const recent = useMemo(
    () =>
      Object.values(attempts)
        .map((a) => ({ a, parsed: parseQuickId(a.examId) }))
        .filter((x) => x.parsed && x.parsed.grade === grade)
        .sort((x, y) => (y.a.updatedAt ?? '').localeCompare(x.a.updatedAt ?? ''))
        .slice(0, 8),
    [attempts, grade]
  );

  const start = (subject: QuickSubject) => {
    const exam = newQuickExam(subject, grade, attempts);
    if (exam) onStart(exam);
  };

  return (
    <div className="space-y-4">
      <section className="bg-white rounded-3xl p-5 shadow-sm border-2 border-yellow-200">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 shrink-0 rounded-2xl bg-yellow-300 flex items-center justify-center"><span className="text-2xl leading-none animate-float">⚡</span></div>
          <div>
            <h2 className="font-display font-black text-xl text-slate-800">Luyện nhanh 10 câu</h2>
            <p className="text-sm text-slate-500">Chọn đáp án là biết ngay đúng hay sai. Luyện bao nhiêu đề cũng được!</p>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {([2, 3, 4, 5] as Grade[]).map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setGrade(g)}
              className={`w-16 h-12 rounded-2xl font-display font-black text-base border-2 transition cursor-pointer ${
                grade === g
                  ? 'bg-yellow-400 border-yellow-500 text-yellow-950 shadow-md scale-105'
                  : 'bg-white border-slate-200 text-slate-600 hover:border-yellow-300'
              }`}
            >
              Lớp {g}
            </button>
          ))}
        </div>

        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
          {SUBJECTS.map((s) => (
            <button
              key={s.key}
              type="button"
              onClick={() => start(s.key)}
              className={`text-left rounded-3xl p-5 bg-gradient-to-br ${s.gradient} text-white shadow-md hover:shadow-xl hover:-translate-y-1 active:scale-[0.98] transition cursor-pointer`}
            >
              <div className="text-4xl">{s.emoji}</div>
              <div className="font-display font-black text-2xl mt-1">{s.title} lớp {grade}</div>
              <p className="text-sm text-white/90 mt-1">{s.desc}</p>
              <span className="mt-3 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/25 font-extrabold text-sm">
                <Zap className="w-4 h-4" /> Bắt đầu luyện
              </span>
            </button>
          ))}
        </div>
      </section>

      {recent.length > 0 && (
        <section className="bg-white rounded-3xl p-5 shadow-sm border border-slate-100">
          <h3 className="font-display font-extrabold text-base text-slate-800 mb-3">
            📜 Các đề luyện nhanh gần đây • Lớp {grade}
          </h3>
          <div className="space-y-2">
            {recent.map(({ a, parsed }) => {
              const pct = percentOf(a.score, a.maxAutoScore);
              const done = a.status === 'completed';
              return (
                <button
                  key={a.examId}
                  type="button"
                  onClick={() => {
                    const exam = generateQuickPractice(parsed!.subject, parsed!.grade, parsed!.seed);
                    if (exam) onStart(exam);
                  }}
                  className="w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-2xl bg-slate-50 hover:bg-sky-50 border border-slate-100 text-left cursor-pointer"
                >
                  <span className="text-sm font-bold text-slate-700">
                    {parsed!.subject === 'math' ? '🔢 Toán' : '🔤 Tiếng Anh'} • Đề #{parsed!.seed}
                  </span>
                  {done ? (
                    <span className="flex items-center gap-2">
                      <Stars count={starsFor(pct)} className="text-xs" />
                      <span className="text-xs font-extrabold text-emerald-700">
                        {scale10(a.score, a.maxAutoScore)}đ
                      </span>
                    </span>
                  ) : (
                    <span className="text-xs font-bold text-amber-700">✏️ Đang làm</span>
                  )}
                </button>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
