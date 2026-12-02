import React from 'react';
import { BookOpen, Calculator, FileText, Globe2, Sparkles } from 'lucide-react';
import type { ExamAttempt, ExamPaper } from '../types/exam';
import { TERM_LABELS, TEXTBOOK_LABELS } from '../types/exam';

interface ExamCardProps {
  exam: ExamPaper;
  attempt?: ExamAttempt;
  onStart: (exam: ExamPaper) => void;
}

export const ExamCard: React.FC<ExamCardProps> = ({ exam, attempt, onStart }) => {
  const renderIcon = () => {
    switch (exam.track) {
      case 'moet-math':
        return (
          <div className="w-11 h-11 rounded-xl bg-orange-50 border border-orange-100 flex items-center justify-center shrink-0 text-orange-500">
            <FileText className="w-5 h-5" />
          </div>
        );
      case 'moet-vietnamese':
        return (
          <div className="w-11 h-11 rounded-xl bg-rose-50 border border-rose-100 flex items-center justify-center shrink-0 text-rose-500">
            <BookOpen className="w-5 h-5" />
          </div>
        );
      case 'timo':
        return (
          <div className="w-11 h-11 rounded-xl bg-sky-50 border border-sky-100 flex items-center justify-center shrink-0 text-sky-600">
            <Globe2 className="w-5 h-5" />
          </div>
        );
      case 'archimedes':
        return (
          <div className="w-11 h-11 rounded-xl bg-violet-50 border border-violet-100 flex items-center justify-center shrink-0 text-violet-600">
            {exam.grade >= 4 ? <Calculator className="w-5 h-5" /> : <Sparkles className="w-5 h-5" />}
          </div>
        );
    }
  };

  const renderStatusPill = () => {
    if (!attempt) {
      return (
        <span className="px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-600 whitespace-nowrap">
          Chưa làm
        </span>
      );
    }
    if (attempt.status === 'in-progress') {
      const answeredCount = Object.values(attempt.answers).filter((v) => v.trim() !== '').length;
      return (
        <span className="px-3 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 whitespace-nowrap">
          Đang làm ({answeredCount}/{exam.questions.length})
        </span>
      );
    }

    const scoreDisplay =
      exam.track === 'timo' || exam.track === 'archimedes'
        ? `${attempt.score}/${attempt.maxAutoScore}đ`
        : `${Math.round((attempt.score / Math.max(1, attempt.maxAutoScore)) * 10 * 10) / 10}đ`;

    return (
      <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-700 whitespace-nowrap">
        Đã làm • {scoreDisplay}
      </span>
    );
  };

  return (
    <button
      type="button"
      onClick={() => onStart(exam)}
      className="w-full text-left bg-white hover:bg-emerald-50/30 border border-slate-100 hover:border-emerald-300 rounded-2xl p-4 shadow-xs hover:shadow-md transition-all duration-150 flex items-start justify-between gap-3 group cursor-pointer"
    >
      <div className="flex items-start gap-3.5 min-w-0">
        {renderIcon()}
        <div className="min-w-0">
          <h3 className="font-bold text-[15px] text-slate-800 group-hover:text-emerald-700 transition-colors leading-snug">
            {exam.title}
          </h3>
          <p className="text-xs text-slate-500 mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="font-medium text-slate-600">
              {exam.questions.length} câu • {exam.durationMinutes} phút
            </span>
            <span>•</span>
            <span>{TERM_LABELS[exam.term]}</span>
          </p>
          <div className="flex flex-wrap items-center gap-1.5 mt-2">
            <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold bg-slate-100 text-slate-700">
              Lớp {exam.grade}
            </span>
            {exam.textbooks?.map((tb) => (
              <span
                key={tb}
                className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold border ${TEXTBOOK_LABELS[tb].color}`}
              >
                {TEXTBOOK_LABELS[tb].short}
              </span>
            ))}
            {exam.isNationalSimulation && (
              <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold bg-amber-100 text-amber-800 border border-amber-200">
                Vòng Quốc gia • 25 câu
              </span>
            )}
            {exam.isBilingual && (
              <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold bg-sky-100 text-sky-800 border border-sky-200">
                Song ngữ Anh - Việt
              </span>
            )}
            {exam.track === 'archimedes' && (
              <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold bg-violet-100 text-violet-800 border border-violet-200">
                Tư duy nâng cao
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="shrink-0 flex flex-col items-end gap-2">
        {renderStatusPill()}
        <span className="text-xs font-semibold text-emerald-600 opacity-0 group-hover:opacity-100 transition-opacity">
          {attempt?.status === 'completed' ? 'Xem lại / Thi lại →' : 'Làm bài →'}
        </span>
      </div>
    </button>
  );
};
