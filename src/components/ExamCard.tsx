import React from 'react';
import { Play } from 'lucide-react';
import type { ExamAttempt, ExamPaper, ExamTrack } from '../types/exam';
import { TERM_LABELS, TEXTBOOK_LABELS } from '../types/exam';
import { percentOf, scoreDisplay, starsFor } from '../utils/score';

interface ExamCardProps {
  exam: ExamPaper;
  attempt?: ExamAttempt;
  onStart: (exam: ExamPaper) => void;
}

export const TRACK_STYLE: Record<ExamTrack, { emoji: string; bubble: string; ring: string }> = {
  'moet-math': { emoji: '🔢', bubble: 'bg-orange-100', ring: 'hover:border-orange-300' },
  'moet-vietnamese': { emoji: '📖', bubble: 'bg-rose-100', ring: 'hover:border-rose-300' },
  english: { emoji: '🔤', bubble: 'bg-fuchsia-100', ring: 'hover:border-fuchsia-300' },
  timo: { emoji: '🌏', bubble: 'bg-sky-100', ring: 'hover:border-sky-300' },
  archimedes: { emoji: '🧠', bubble: 'bg-violet-100', ring: 'hover:border-violet-300' },
};

export function Stars({ count, className = '' }: { count: number; className?: string }) {
  return (
    <span className={`whitespace-nowrap ${className}`} aria-label={`${count} sao`}>
      {[0, 1, 2].map((i) => (
        <span key={i} className={i < count ? '' : 'opacity-20 grayscale'}>
          ⭐
        </span>
      ))}
    </span>
  );
}

export const ExamCard: React.FC<ExamCardProps> = ({ exam, attempt, onStart }) => {
  const style = TRACK_STYLE[exam.track];

  const renderStatus = () => {
    if (!attempt) {
      return (
        <span className="px-3 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-500 whitespace-nowrap">
          Chưa làm
        </span>
      );
    }
    if (attempt.status === 'in-progress') {
      const answeredCount = Object.values(attempt.answers).filter((v) => v.trim() !== '').length;
      return (
        <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 whitespace-nowrap">
          ✏️ Đang làm {answeredCount}/{exam.questions.length}
        </span>
      );
    }
    const pct = percentOf(attempt.score, attempt.maxAutoScore);
    return (
      <span className="flex sm:flex-col items-center sm:items-end gap-1.5 sm:gap-0.5">
        <Stars count={starsFor(pct)} className="text-sm" />
        <span className="px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-emerald-100 text-emerald-700 whitespace-nowrap">
          {scoreDisplay(exam, attempt)}
        </span>
      </span>
    );
  };

  const actionLabel =
    attempt?.status === 'completed' ? 'Xem lại' : attempt ? 'Làm tiếp' : 'Làm bài';

  return (
    <button
      type="button"
      onClick={() => onStart(exam)}
      className={`w-full text-left bg-white border-2 border-white ${style.ring} rounded-3xl p-4 shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all duration-150 flex flex-col sm:flex-row sm:items-center justify-between gap-3 group cursor-pointer`}
    >
      <div className="flex items-start gap-3.5 min-w-0">
        <div
          className={`w-12 h-12 sm:w-14 sm:h-14 rounded-2xl ${style.bubble} flex items-center justify-center shrink-0 text-2xl sm:text-3xl group-hover:scale-110 transition-transform`}
        >
          {style.emoji}
        </div>
        <div className="min-w-0">
          <h3 className="font-display font-extrabold text-base text-slate-800 leading-snug">
            {exam.title}
          </h3>
          <p className="text-xs text-slate-500 mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="font-semibold text-slate-600">
              📝 {exam.questions.length} câu • ⏱️ {exam.durationMinutes} phút
            </span>
            <span>•</span>
            <span>{TERM_LABELS[exam.term]}</span>
          </p>
          <div className="flex flex-wrap items-center gap-1.5 mt-2">
            <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-bold bg-slate-100 text-slate-700">
              Lớp {exam.grade}
            </span>
            {exam.track !== 'english' &&
              exam.textbooks?.map((tb) => (
                <span
                  key={tb}
                  className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold border ${TEXTBOOK_LABELS[tb].color}`}
                >
                  {TEXTBOOK_LABELS[tb].short}
                </span>
              ))}
            {exam.track === 'english' && exam.questions.some((q) => q.audioText) && (
              <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold bg-fuchsia-100 text-fuchsia-800 border border-fuchsia-200">
                🎧 Có bài nghe
              </span>
            )}
            {exam.isNationalSimulation && (
              <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold bg-amber-100 text-amber-800 border border-amber-200">
                Vòng Quốc gia • 25 câu
              </span>
            )}
            {exam.isBilingual && exam.track !== 'english' && (
              <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold bg-sky-100 text-sky-800 border border-sky-200">
                Song ngữ Anh - Việt
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="shrink-0 flex sm:flex-col items-center sm:items-end justify-between gap-2 pt-3 sm:pt-0 border-t sm:border-0 border-slate-100">
        {renderStatus()}
        <span className="inline-flex items-center gap-1 px-4 py-2 sm:px-3 sm:py-1.5 rounded-xl text-sm sm:text-xs font-extrabold bg-emerald-500 group-hover:bg-emerald-600 text-white shadow-sm">
          <Play className="w-3 h-3 fill-current" />
          {actionLabel}
        </span>
      </div>
    </button>
  );
};
