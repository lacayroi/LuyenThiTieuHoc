import React from 'react';
import { Play } from 'lucide-react';
import type { ExamAttempt, ExamPaper, ExamTrack } from '../types/exam';
import { TERM_LABELS, TEXTBOOK_LABELS } from '../types/exam';
import { percentOf, scoreDisplay, starsFor } from '../utils/score';

interface ExamCardProps {
  exam: ExamPaper;
  attempt?: ExamAttempt;
  /** Most stars ever earned; still shown while the paper is being redone */
  bestStars?: number;
  onStart: (exam: ExamPaper) => void;
}

// Each subject gets a notebook-cover colour, shown as the spine of its worksheet card.
export const TRACK_STYLE: Record<ExamTrack, { emoji: string; bubble: string; ring: string; spine: string }> = {
  'moet-math': { emoji: '🔢', bubble: 'bg-orange-100', ring: 'hover:border-orange-300', spine: '#f2711c' },
  'moet-vietnamese': { emoji: '📖', bubble: 'bg-rose-100', ring: 'hover:border-rose-300', spine: '#e5484d' },
  english: { emoji: '🔤', bubble: 'bg-blue-100', ring: 'hover:border-blue-300', spine: '#3d63dd' },
  timo: { emoji: '🌏', bubble: 'bg-teal-100', ring: 'hover:border-teal-300', spine: '#0e8fa3' },
  archimedes: { emoji: '🧠', bubble: 'bg-emerald-100', ring: 'hover:border-emerald-300', spine: '#2d5a47' },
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

export const ExamCard: React.FC<ExamCardProps> = ({ exam, attempt, bestStars = 0, onStart }) => {
  const style = TRACK_STYLE[exam.track];

  const renderStatus = () => {
    if (!attempt) {
      return (
        <span className="font-hand text-lg text-slate-400 whitespace-nowrap">chưa làm</span>
      );
    }
    if (attempt.status === 'in-progress') {
      const answeredCount = Object.values(attempt.answers).filter((v) => v.trim() !== '').length;
      return (
        <span className="flex sm:flex-col items-center sm:items-end gap-1.5 sm:gap-0.5">
          {bestStars > 0 && <Stars count={bestStars} className="text-sm" />}
          <span className="font-hand text-lg text-sun-dark whitespace-nowrap">
            đang làm {answeredCount}/{exam.questions.length}
          </span>
        </span>
      );
    }
    const pct = percentOf(attempt.score, attempt.maxAutoScore);
    return (
      <span className="flex sm:flex-col items-center sm:items-end gap-1.5 sm:gap-0.5">
        <Stars count={Math.max(bestStars, starsFor(pct))} className="text-sm" />
        {/* teacher's mark in red pen */}
        <span className="font-hand text-2xl leading-none text-pen -rotate-6 whitespace-nowrap">{scoreDisplay(exam, attempt)}</span>
      </span>
    );
  };

  const actionLabel =
    attempt?.status === 'completed' ? 'Xem lại' : attempt ? 'Làm tiếp' : 'Làm bài';

  return (
    <button
      type="button"
      onClick={() => onStart(exam)}
      className="relative w-full text-left sheet pl-6 pr-4 py-4 hover:-translate-y-0.5 transition-all duration-150 flex flex-col sm:flex-row sm:items-center justify-between gap-3 group cursor-pointer overflow-hidden"
    >
      <span className="absolute inset-y-0 left-0 w-2.5" style={{ background: style.spine }} />
      <div className="flex items-start gap-3.5 min-w-0">
        <div
          className={`w-12 h-12 sm:w-14 sm:h-14 rounded-xl ${style.bubble} flex items-center justify-center shrink-0 text-2xl sm:text-3xl group-hover:-rotate-6 transition-transform`}
        >
          {style.emoji}
        </div>
        <div className="min-w-0">
          <h3 className="font-display font-bold text-[17px] text-ink leading-snug">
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
              <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold bg-blue-50 text-blue-800 border border-blue-200">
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
        <span className="btn3d inline-flex items-center gap-1 px-4 py-2 sm:px-3.5 sm:py-1.5 text-sm font-display font-bold">
          <Play className="w-3 h-3 fill-current" />
          {actionLabel}
        </span>
      </div>
    </button>
  );
};
