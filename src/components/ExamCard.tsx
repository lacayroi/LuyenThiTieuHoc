import React from 'react';
import { Play } from 'lucide-react';
import type { ExamAttempt, ExamPaper, ExamTrack } from '../types/exam';
import { Icon, Stars, SubjectGlyph } from '../art/Icons';
import { TERM_LABELS, TEXTBOOK_LABELS } from '../types/exam';
import { percentOf, scoreDisplay, starsFor } from '../utils/score';

interface ExamCardProps {
  exam: ExamPaper;
  attempt?: ExamAttempt;
  /** Most stars ever earned; still shown while the paper is being redone */
  bestStars?: number;
  onStart: (exam: ExamPaper) => void;
}

// Each subject gets a notebook-cover colour, shown on its label and the spine of its worksheet card.
export const TRACK_COLOR: Record<ExamTrack, string> = {
  'moet-math': '#d95f0e',
  'moet-vietnamese': '#e5484d',
  english: '#3d63dd',
  timo: '#0b7f91',
  archimedes: '#2d5a47',
};

export const ExamCard: React.FC<ExamCardProps> = ({ exam, attempt, bestStars = 0, onStart }) => {
  const color = TRACK_COLOR[exam.track];

  const hasListening = exam.track === 'english' && exam.questions.some((q) => q.audioText);
  const facts = [
    `Lớp ${exam.grade}`,
    TERM_LABELS[exam.term],
    `${exam.questions.length} câu`,
    `${exam.durationMinutes} phút`,
    ...(exam.track === 'english' ? [] : (exam.textbooks ?? []).map((tb) => TEXTBOOK_LABELS[tb].short)),
  ];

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
          {bestStars > 0 && <Stars count={bestStars} className="w-4 h-4" />}
          <span className="font-hand text-lg text-sun-dark whitespace-nowrap">
            đang làm {answeredCount}/{exam.questions.length}
          </span>
        </span>
      );
    }
    const pct = percentOf(attempt.score, attempt.maxAutoScore);
    return (
      <span className="flex sm:flex-col items-center sm:items-end gap-1.5 sm:gap-0.5">
        <Stars count={Math.max(bestStars, starsFor(pct))} className="w-4 h-4" />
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
      <span className="absolute inset-y-0 left-0 w-2.5" style={{ background: color }} />
      <div className="flex items-start gap-3.5 min-w-0">
        <div
          className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl flex items-center justify-center shrink-0 text-white group-hover:-rotate-6 transition-transform"
          style={{ background: color }}
        >
          <SubjectGlyph track={exam.track} className="w-10 h-10 sm:w-12 sm:h-12" />
        </div>
        <div className="min-w-0">
          <h3 className="font-display font-bold text-[17px] text-ink leading-snug">
            {exam.title}
          </h3>
          <p className="text-[13px] text-slate-500 mt-1">{facts.join(' · ')}</p>
          {(hasListening || exam.isNationalSimulation) && (
            <p className="mt-1 flex items-center gap-1.5 text-[13px] font-semibold text-slate-600">
              <Icon name={hasListening ? 'headphones' : 'medal'} className="w-4 h-4" />
              {hasListening ? 'Có bài nghe' : 'Như thi Vòng Quốc gia'}
            </p>
          )}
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
