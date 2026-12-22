import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  Clock,
  Flag,
  HelpCircle,
  Languages,
  RotateCcw,
  Send,
  Sparkles,
  Volume2,
  X,
  XCircle,
  Zap,
} from 'lucide-react';
import type { ExamAttempt, ExamPaper, Question } from '../types/exam';
import { getAnswerRuleWarning, isQuestionCorrect } from '../data/examRegistry';
import { DiagramRenderer } from './DiagramRenderer';
import { Celebration } from './Celebration';
import { cheerFor, percentOf, scale10, speakEnglish, starsFor, usesRawPoints } from '../utils/score';
import { playDing, playOops, playWin } from '../utils/sound';

function ListenButton({ text, big = false }: { text: string; big?: boolean }) {
  return (
    <button
      type="button"
      onClick={() => speakEnglish(text)}
      className={`btn3d btn3d-sky inline-flex items-center gap-2 font-display font-bold ${
        big ? 'px-5 py-3 text-base' : 'px-3 py-1.5 text-xs'
      }`}
      title="Bấm để nghe (có thể nghe nhiều lần)"
    >
      <Volume2 className={big ? 'w-5 h-5' : 'w-4 h-4'} />
      {big ? 'Bấm để nghe' : 'Nghe lại'}
    </button>
  );
}

interface ExamRunnerProps {
  exam: ExamPaper;
  existingAttempt?: ExamAttempt;
  onSaveAttempt: (attempt: ExamAttempt) => void;
  onExit: () => void;
  /** Quick practice: start a brand-new generated paper of the same kind */
  onNextQuick?: () => void;
}

const OPTION_COLORS = [
  'bg-sky-100 text-sky-700',
  'bg-amber-100 text-amber-700',
  'bg-violet-100 text-violet-700',
  'bg-rose-100 text-rose-700',
];

const QUICK_TIMO_GLOSSARY = [
  ['Sum / Difference', 'Tổng / Hiệu'],
  ['Product / Quotient', 'Tích / Thương'],
  ['Remainder / Divisible by', 'Số dư / Chia hết cho'],
  ['Consecutive / Distinct', 'Liên tiếp / Khác nhau'],
  ['Even / Odd / Prime', 'Chẵn / Lẻ / Số nguyên tố'],
  ['Unit digit / Trailing zeros', 'Chữ số tận cùng / Số 0 tận cùng'],
  ['Perimeter / Area / Volume', 'Chu vi / Diện tích / Thể tích'],
  ['Vertex (Vertices) / Edge', 'Đỉnh / Cạnh'],
  ['At least / Guarantee', 'Ít nhất / Chắc chắn'],
  ['Shortest path / Grid', 'Đường đi ngắn nhất / Lưới'],
];

export const ExamRunner: React.FC<ExamRunnerProps> = ({
  exam,
  existingAttempt,
  onSaveAttempt,
  onExit,
  onNextQuick,
}) => {
  const isInitiallyCompleted = existingAttempt?.status === 'completed';

  const [mode, setMode] = useState<'taking' | 'review'>(
    isInitiallyCompleted ? 'review' : 'taking'
  );
  const [answers, setAnswers] = useState<Record<string, string>>(
    existingAttempt?.answers ?? {}
  );
  const [flaggedIds, setFlaggedIds] = useState<string[]>(
    existingAttempt?.flaggedIds ?? []
  );
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showPassage, setShowPassage] = useState(true);
  const [showBilingual, setShowBilingual] = useState(!exam.isNationalSimulation);
  const [showGlossary, setShowGlossary] = useState(false);
  const [showAnswerSheet, setShowAnswerSheet] = useState(false);
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);
  const [reviewFilter, setReviewFilter] = useState<'all' | 'wrong'>('all');
  const [retryIds, setRetryIds] = useState<string[] | null>(null);
  const [practiceNoTimer, setPracticeNoTimer] = useState(
    existingAttempt?.practiceNoTimer ?? false
  );
  const previousPracticeMode = useRef(practiceNoTimer);
  const [instantCheck, setInstantCheck] = useState(Boolean(exam.isQuickPractice));
  const [checkedIds, setCheckedIds] = useState<string[]>([]);
  const [showCelebration, setShowCelebration] = useState(false);
  /** How many hints of each question the child has opened */
  const [hintsShown, setHintsShown] = useState<Record<string, number>>({});
  /** Guards against submitting twice (timer and button, or React running an effect twice) */
  const submittedRef = useRef(false);
  const feedbackRef = useRef<HTMLDivElement>(null);

  // On small screens the right/wrong panel sits below the fold: bring it into view.
  useEffect(() => {
    feedbackRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [checkedIds]);

  const totalSeconds = exam.durationMinutes * 60;
  const [secondsLeft, setSecondsLeft] = useState<number>(() => {
    if (existingAttempt && existingAttempt.status === 'in-progress') {
      const savedAt = Date.parse(existingAttempt.updatedAt);
      // Only the national-round simulation keeps counting while the child is away; other papers pause.
      const elapsedSinceSave = exam.isNationalSimulation && !existingAttempt.practiceNoTimer && Number.isFinite(savedAt)
        ? Math.max(0, Math.floor((Date.now() - savedAt) / 1000))
        : 0;
      return Math.max(0, totalSeconds - existingAttempt.timeSpentSeconds - elapsedSinceSave);
    }
    return totalSeconds;
  });

  const activeQuestions = useMemo(() => {
    if (!retryIds) return exam.questions;
    return exam.questions.filter((q) => retryIds.includes(q.id));
  }, [exam.questions, retryIds]);

  const currentQuestion: Question =
    activeQuestions[Math.min(currentIndex, activeQuestions.length - 1)] ?? exam.questions[0];

  // Countdown timer when taking
  useEffect(() => {
    if (mode !== 'taking' || practiceNoTimer) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [mode, practiceNoTimer]);

  // Auto-submit if countdown hits 0
  useEffect(() => {
    if (mode === 'taking' && !practiceNoTimer && secondsLeft === 0) {
      finalizeSubmit();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [secondsLeft, mode, practiceNoTimer]);

  // Persist answers on change and checkpoint elapsed time every 15 seconds.
  useEffect(() => {
    if (mode !== 'taking' || retryIds || secondsLeft === 0) return;
    const practiceModeChanged = previousPracticeMode.current !== practiceNoTimer;
    previousPracticeMode.current = practiceNoTimer;
    const hasAnswersOrFlags = Object.keys(answers).length > 0 || flaggedIds.length > 0;
    const isTimeCheckpoint = !practiceNoTimer && (secondsLeft === totalSeconds || secondsLeft % 15 === 0);
    if (!hasAnswersOrFlags && !isTimeCheckpoint && !practiceModeChanged) return;

    const timeSpent = Math.max(0, totalSeconds - secondsLeft);
    onSaveAttempt({
      examId: exam.id,
      status: 'in-progress',
      answers,
      flaggedIds,
      score: 0,
      maxAutoScore: exam.questions.reduce((acc, q) => acc + (q.type === 'essay' ? 0 : q.points), 0),
      correctCount: 0,
      totalAutoCount: exam.questions.filter((q) => q.type !== 'essay').length,
      timeSpentSeconds: timeSpent,
      practiceNoTimer,
      updatedAt: new Date().toISOString(),
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [answers, flaggedIds, secondsLeft, mode, retryIds, practiceNoTimer]);

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const evaluateResults = (targetAnswers: Record<string, string>) => {
    let score = 0;
    let maxAutoScore = 0;
    let correctCount = 0;
    let totalAutoCount = 0;

    for (const q of exam.questions) {
      if (q.type === 'essay') continue;
      totalAutoCount++;
      maxAutoScore += q.points;
      if (isQuestionCorrect(q, targetAnswers[q.id])) {
        score += q.points;
        correctCount++;
      }
    }
    return { score, maxAutoScore, correctCount, totalAutoCount };
  };

  const finalizeSubmit = () => {
    if (submittedRef.current) return;
    submittedRef.current = true;
    playWin();
    const res = evaluateResults(answers);
    const timeSpent = retryIds ? existingAttempt?.timeSpentSeconds ?? 0 : practiceNoTimer ? 0 : Math.max(0, totalSeconds - secondsLeft);
    onSaveAttempt({
      examId: exam.id,
      status: 'completed',
      answers,
      flaggedIds,
      ...res,
      timeSpentSeconds: timeSpent,
      practiceNoTimer,
      updatedAt: new Date().toISOString(),
    });
    setShowSubmitConfirm(false);
    setRetryIds(null);
    setShowCelebration(true);
    setMode('review');
    setCurrentIndex(0);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRestartAll = () => {
    submittedRef.current = false;
    setAnswers({});
    setFlaggedIds([]);
    setRetryIds(null);
    setSecondsLeft(totalSeconds);
    setPracticeNoTimer(false);
    setCheckedIds([]);
    setShowCelebration(false);
    setCurrentIndex(0);
    setReviewFilter('all');
    setMode('taking');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRetryWrong = () => {
    const wrongIds = exam.questions
      .filter((q) => q.type !== 'essay' && !isQuestionCorrect(q, answers[q.id]))
      .map((q) => q.id);
    if (wrongIds.length === 0) return;
    submittedRef.current = false;
    // Retrying is untimed: the clock may already be at zero, which would submit at once.
    setSecondsLeft(totalSeconds);
    setPracticeNoTimer(true);
    const nextAnswers = { ...answers };
    for (const id of wrongIds) {
      delete nextAnswers[id];
    }
    setAnswers(nextAnswers);
    setCheckedIds((prev) => prev.filter((id) => !wrongIds.includes(id)));
    setShowCelebration(false);
    setRetryIds(wrongIds);
    setCurrentIndex(0);
    setMode('taking');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleFlag = (qId: string) => {
    setFlaggedIds((prev) =>
      prev.includes(qId) ? prev.filter((id) => id !== qId) : [...prev, qId]
    );
  };

  const results = useMemo(() => evaluateResults(answers), [answers, exam.questions]);

  const topicStats = useMemo(() => {
    const map = new Map<string, { correct: number; total: number }>();
    for (const q of exam.questions) {
      if (q.type === 'essay') continue;
      const cur = map.get(q.topicTag) ?? { correct: 0, total: 0 };
      cur.total += 1;
      if (isQuestionCorrect(q, answers[q.id])) cur.correct += 1;
      map.set(q.topicTag, cur);
    }
    return Array.from(map.entries());
  }, [exam.questions, answers]);

  const wrongQuestions = useMemo(
    () => exam.questions.filter((q) => q.type !== 'essay' && !isQuestionCorrect(q, answers[q.id])),
    [exam.questions, answers]
  );

  const getTimoMedal = (pct: number) => {
    if (pct >= 80) return { label: 'Huy chương Vàng (Gold Award)', color: 'bg-amber-100 text-amber-800 border-amber-300' };
    if (pct >= 60) return { label: 'Huy chương Bạc (Silver Award)', color: 'bg-slate-100 text-slate-700 border-slate-300' };
    if (pct >= 40) return { label: 'Huy chương Đồng (Bronze Award)', color: 'bg-orange-100 text-orange-800 border-orange-300' };
    return { label: 'Chứng nhận Khuyến khích (Merit)', color: 'bg-sky-50 text-sky-700 border-sky-200' };
  };

  const unansweredCount = activeQuestions.filter(
    (q) => !(answers[q.id] && answers[q.id].trim() !== '')
  ).length;

  // ==================== REVIEW MODE ====================
  if (mode === 'review') {
    const pct = percentOf(results.score, results.maxAutoScore);
    const scoreScale10 = scale10(results.score, results.maxAutoScore);
    const rawPoints = usesRawPoints(exam.track);
    const stars = starsFor(pct);
    const cheer = cheerFor(pct);
    const hasEssay = exam.questions.some((q) => q.type === 'essay');
    const displayedQuestions =
      reviewFilter === 'wrong' ? wrongQuestions : exam.questions;

    return (
      <div className="min-h-screen kid-bg pb-14">
        {showCelebration && (
          <Celebration
            pct={pct}
            scoreText={rawPoints ? `${results.score}/${results.maxAutoScore}` : `${scoreScale10}/10`}
            correctCount={results.correctCount}
            totalCount={results.totalAutoCount}
            wrongCount={wrongQuestions.length}
            hasEssay={hasEssay}
            onReview={() => setShowCelebration(false)}
            onRetryWrong={wrongQuestions.length > 0 ? handleRetryWrong : undefined}
            onNextQuick={onNextQuick}
            onExit={onExit}
          />
        )}
        <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-200 pt-safe">
          <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={onExit}
              className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-700 hover:text-emerald-700 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              Kho đề thi
            </button>
            <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
              Kết quả & Lời giải chi tiết
            </span>
          </div>
        </header>

        <main className="max-w-4xl mx-auto px-4 pt-6 space-y-5">
          {/* Score Hero Card */}
          <section className="sheet p-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
              <div className="space-y-2">
                <p className="font-display font-extrabold text-2xl text-amber-600">{cheer.title}</p>
                <h1 className="font-extrabold text-lg text-slate-800">{exam.title}</h1>
                <p className="text-sm text-slate-600">{cheer.message}</p>
                {exam.track === 'timo' && (
                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${
                      getTimoMedal(pct).color
                    }`}
                  >
                    <Award className="w-4 h-4" />
                    {getTimoMedal(pct).label}
                  </span>
                )}
                {hasEssay && (
                  <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 inline-block">
                    Lưu ý: Phần Tập làm văn / Tự luận được đối chiếu theo bảng tiêu chí & bài mẫu bên dưới.
                  </p>
                )}
              </div>

              <div className="flex items-center gap-4 shrink-0 bg-white border-2 border-pen/40 rounded-2xl p-4 -rotate-2 shadow-[0_3px_0_0_rgb(229_72_77/0.25)]">
                <div className="text-4xl">{cheer.emoji}</div>
                <div className="text-center">
                  <div className="font-hand text-5xl leading-none text-pen">
                    {rawPoints ? `${results.score}/${results.maxAutoScore}` : `${scoreScale10}/10`}
                  </div>
                  <div className="text-lg leading-none mt-1" aria-label={`${stars} sao`}>
                    {[0, 1, 2].map((i) => (
                      <span key={i} className={i < stars ? '' : 'opacity-20 grayscale'}>⭐</span>
                    ))}
                  </div>
                  <div className="text-[11px] font-bold text-slate-500 uppercase mt-1">
                    {rawPoints ? 'Tổng điểm' : hasEssay ? 'Điểm phần tự chấm' : 'Điểm'}
                  </div>
                </div>
                <div className="h-10 w-px bg-emerald-200" />
                <div className="text-center">
                  <div className="text-2xl font-black text-slate-800">
                    {results.correctCount}/{results.totalAutoCount}
                  </div>
                  <div className="text-[11px] font-bold text-slate-500 uppercase mt-0.5">
                    Câu đúng ({pct}%)
                  </div>
                </div>
              </div>
            </div>

            {/* Topic breakdown */}
            <div className="mt-6 pt-5 border-t border-slate-100">
              <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">
                Phân tích theo mạch kiến thức
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                {topicStats.map(([topic, stat]) => {
                  const tPct = Math.round((stat.correct / stat.total) * 100);
                  return (
                    <div
                      key={topic}
                      className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1.5"
                    >
                      <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                        <span className="truncate">{topic}</span>
                        <span className="text-emerald-700">
                          {stat.correct}/{stat.total}
                        </span>
                      </div>
                      <div className="h-1.5 rounded-full bg-slate-200 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            tPct >= 80
                              ? 'bg-emerald-500'
                              : tPct >= 50
                              ? 'bg-amber-400'
                              : 'bg-rose-400'
                          }`}
                          style={{ width: `${tPct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Action buttons */}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setReviewFilter('all')}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold border cursor-pointer ${
                    reviewFilter === 'all'
                      ? 'bg-slate-800 text-white border-slate-800'
                      : 'bg-white text-slate-600 border-slate-200'
                  }`}
                >
                  Tất cả ({exam.questions.length})
                </button>
                <button
                  type="button"
                  onClick={() => setReviewFilter('wrong')}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold border cursor-pointer ${
                    reviewFilter === 'wrong'
                      ? 'bg-rose-600 text-white border-rose-600'
                      : 'bg-white text-rose-600 border-rose-200'
                  }`}
                >
                  Câu làm sai ({wrongQuestions.length})
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                {wrongQuestions.length > 0 && (
                  <button
                    type="button"
                    onClick={handleRetryWrong}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-amber-500 hover:bg-amber-600 text-white cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Làm lại {wrongQuestions.length} câu sai
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleRestartAll}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Thi lại từ đầu
                </button>
              </div>
            </div>
          </section>

          {/* Detailed Question Review List */}
          {displayedQuestions.length === 0 ? (
            <div className="sheet p-8 text-center">
              <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto mb-2" />
              <p className="font-bold text-slate-800">Tuyệt vời! Bé đã trả lời đúng tất cả các câu hỏi!</p>
            </div>
          ) : (
            <div className="space-y-4">
              {displayedQuestions.map((q) => {
                const origIdx = exam.questions.findIndex((item) => item.id === q.id);
                const userAns = answers[q.id] ?? '';
                const correct = isQuestionCorrect(q, userAns);

                return (
                  <div
                    key={q.id}
                    className={`bg-white rounded-2xl p-5 border shadow-xs ${
                      q.type === 'essay'
                        ? 'border-sky-200'
                        : correct
                        ? 'border-emerald-200'
                        : 'border-rose-200'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-1 rounded-lg text-xs font-extrabold bg-slate-100 text-slate-700">
                          Câu {origIdx + 1}
                        </span>
                        <span className="text-xs font-semibold text-slate-500">{q.topicTag}</span>
                        <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-slate-50 text-slate-500 border border-slate-200">
                          {q.level}
                        </span>
                      </div>

                      {q.type === 'essay' ? (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-sky-700 bg-sky-50 px-2.5 py-1 rounded-full">
                          <Sparkles className="w-3.5 h-3.5" /> Tự luận ({q.points}đ)
                        </span>
                      ) : correct ? (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Đúng (+{q.points}đ)
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-rose-700 bg-rose-50 px-2.5 py-1 rounded-full">
                          <XCircle className="w-3.5 h-3.5" /> Chưa đúng
                        </span>
                      )}
                    </div>

                    {q.passage && (
                      <div className="mb-3 p-3.5 rounded-xl bg-amber-50/50 border border-amber-100 text-xs sm:text-sm text-slate-700 whitespace-pre-line">
                        <div className="font-bold text-amber-900 mb-1">{q.passageTitle}</div>
                        {q.passage}
                      </div>
                    )}

                    {q.audioText && (
                      <div className="mb-2 flex flex-wrap items-center gap-2">
                        <ListenButton text={q.audioText} />
                        <span className="text-xs text-slate-500 italic">Bài nghe: "{q.audioText}"</span>
                      </div>
                    )}
                    <p className="font-bold text-slate-800 whitespace-pre-line">{q.prompt}</p>
                    {q.promptVi && (
                      <p className="text-sm text-sky-700 mt-1 italic">{q.promptVi}</p>
                    )}

                    {q.diagram && <DiagramRenderer spec={q.diagram} />}

                    {q.type === 'mcq' && q.options && (
                      <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {q.options.map((opt, oIdx) => {
                          const isSelected = userAns === String(oIdx);
                          const isRight = q.correctAnswer === String(oIdx);
                          return (
                            <div
                              key={oIdx}
                              className={`px-3.5 py-2.5 rounded-xl border text-sm flex items-center justify-between gap-2 ${
                                isRight
                                  ? 'bg-emerald-50 border-emerald-400 text-emerald-900 font-bold'
                                  : isSelected
                                  ? 'bg-rose-50 border-rose-400 text-rose-900 font-semibold'
                                  : 'bg-slate-50/60 border-slate-200 text-slate-600'
                              }`}
                            >
                              <span>
                                <strong className="mr-1.5">{String.fromCharCode(65 + oIdx)}.</strong>
                                {opt}
                              </span>
                              {isRight && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
                              {isSelected && !isRight && (
                                <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {q.type === 'fill' && (
                      <div className="mt-3 space-y-2">
                        <div className="flex flex-wrap items-center gap-3 text-sm">
                          <div className="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700">
                            Bé trả lời: <strong>{userAns || '(Bỏ trống)'}</strong>
                          </div>
                          <div className="px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200">
                            Đáp án đúng: <strong>{q.correctAnswer}</strong>
                          </div>
                        </div>
                        {getAnswerRuleWarning(q, userAns) && (
                          <div className="text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
                            {getAnswerRuleWarning(q, userAns)}
                          </div>
                        )}
                      </div>
                    )}

                    {q.type === 'essay' && (
                      <div className="mt-3 space-y-3">
                        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-sm">
                          <div className="text-xs font-bold text-slate-500 mb-1">Bài làm của bé:</div>
                          <p className="text-slate-700 whitespace-pre-line">
                            {userAns || '(Bé chưa nhập bài viết)'}
                          </p>
                        </div>
                        {q.rubricChecklist && (
                          <div className="p-3.5 rounded-xl bg-sky-50 border border-sky-200 text-xs sm:text-sm space-y-1.5">
                            <div className="font-bold text-sky-900">Tiêu chí chấm điểm (Bộ GD&ĐT):</div>
                            <ul className="space-y-1 text-sky-800">
                              {q.rubricChecklist.map((r, rIdx) => (
                                <li key={rIdx} className="flex items-start gap-2">
                                  <span>✓</span>
                                  <span>{r}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                        {q.sampleAnswer && (
                          <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs sm:text-sm">
                            <div className="font-bold text-emerald-900 mb-1">Bài viết tham khảo:</div>
                            <p className="text-emerald-900 leading-relaxed">{q.sampleAnswer}</p>
                          </div>
                        )}
                      </div>
                    )}

                    <div className="mt-4 p-3.5 rounded-xl bg-amber-50/70 border border-amber-200/80 text-xs sm:text-sm text-slate-700">
                      <div className="font-bold text-amber-900 mb-1">Hướng dẫn giải chi tiết:</div>
                      <p>{q.explanation}</p>
                      {q.explanationVi && (
                        <p className="mt-1.5 text-sky-800 font-medium">
                          <strong>Giải thích (Tiếng Việt):</strong> {q.explanationVi}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </main>
      </div>
    );
  }

  // ==================== TAKING MODE ====================
  const isFlagged = flaggedIds.includes(currentQuestion.id);
  const currentAnswer = answers[currentQuestion.id] ?? '';
  const isChecked = instantCheck && checkedIds.includes(currentQuestion.id);
  const isCurrentCorrect = isQuestionCorrect(currentQuestion, currentAnswer);
  const isLast = currentIndex >= activeQuestions.length - 1;
  const answeredCount = activeQuestions.length - unansweredCount;
  const liveCorrect = activeQuestions.filter(
    (q) => checkedIds.includes(q.id) && isQuestionCorrect(q, answers[q.id])
  ).length;

  const checkCurrent = () => {
    if (!currentAnswer.trim() || currentQuestion.type === 'essay') return;
    setCheckedIds((prev) => (prev.includes(currentQuestion.id) ? prev : [...prev, currentQuestion.id]));
    if (isQuestionCorrect(currentQuestion, currentAnswer)) playDing();
    else playOops();
  };

  const chooseOption = (value: string) => {
    if (isChecked) return;
    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: value }));
    if (instantCheck) {
      setCheckedIds((prev) => (prev.includes(currentQuestion.id) ? prev : [...prev, currentQuestion.id]));
      if (isQuestionCorrect(currentQuestion, value)) playDing();
      else playOops();
    }
  };

  const goNext = () => {
    if (isLast) setShowSubmitConfirm(true);
    else setCurrentIndex((i) => i + 1);
  };

  return (
    <div className="min-h-screen kid-bg pb-[calc(7rem+env(safe-area-inset-bottom))]">
      {/* Top Runner Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200 pt-safe">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onExit}
            className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-600 hover:text-slate-900 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Thoát</span>
          </button>

          <div className="text-center min-w-0 px-2">
            <h1 className="font-extrabold text-sm sm:text-base text-slate-800 truncate">
              {exam.title}
            </h1>
            <p className="text-[11px] text-slate-500">
              Câu {currentIndex + 1}/{activeQuestions.length}
              {retryIds ? ' • Chế độ làm lại câu sai' : ''}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {exam.isNationalSimulation && (
              <button
                type="button"
                onClick={() => setShowAnswerSheet(true)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold bg-violet-50 text-violet-800 border border-violet-200 cursor-pointer"
                title="Xem Phiếu trả lời 25 câu"
              >
                <ClipboardList className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Phiếu TL</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setInstantCheck((v) => !v)}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-extrabold border cursor-pointer ${
                instantCheck
                  ? 'bg-yellow-300 text-yellow-900 border-yellow-400'
                  : 'bg-slate-50 text-slate-600 border-slate-200'
              }`}
              title="Chấm ngay: chọn đáp án là biết đúng/sai liền"
            >
              <Zap className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">
                {instantCheck ? `Chấm ngay • ${liveCorrect} đúng` : 'Chấm ngay'}
              </span>
            </button>
            {exam.isBilingual && (
              <>
                <button
                  type="button"
                  onClick={() => setShowBilingual((v) => !v)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold border cursor-pointer ${
                    showBilingual
                      ? 'bg-sky-50 text-sky-700 border-sky-200'
                      : 'bg-slate-50 text-slate-600 border-slate-200'
                  }`}
                  title="Bật/tắt dịch toàn bộ câu sang tiếng Việt"
                >
                  <Languages className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{showBilingual ? 'Dịch câu' : 'Chuẩn thi'}</span>
                </button>
                {exam.track === 'timo' && (
                <button
                  type="button"
                  onClick={() => setShowGlossary(true)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold bg-amber-50 text-amber-800 border border-amber-200 cursor-pointer"
                  title="Từ vựng Toán Tiếng Anh TIMO"
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Từ vựng</span>
                </button>
                )}
              </>
            )}

            <button
              type="button"
              onClick={() => setPracticeNoTimer((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-extrabold border cursor-pointer ${
                practiceNoTimer
                  ? 'bg-slate-100 text-slate-600 border-slate-200'
                  : secondsLeft < 300
                  ? 'bg-rose-50 text-rose-700 border-rose-200 animate-pulse'
                  : 'bg-emerald-50 text-emerald-700 border-emerald-200'
              }`}
              title="Bấm để chuyển giữa Bấm giờ thi thật và Luyện tập tự do"
            >
              <Clock className="w-3.5 h-3.5" />
              {practiceNoTimer ? 'Luyện tự do' : formatTime(secondsLeft)}
            </button>
          </div>
        </div>

        <div className="max-w-4xl mx-auto px-4 pb-2">
          <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full rounded-full bg-leaf transition-all duration-500"
              style={{ width: `${(answeredCount / Math.max(1, activeQuestions.length)) * 100}%` }}
            />
          </div>
        </div>

        {/* Question quick palette bar */}
        <div className="max-w-4xl mx-auto px-4 pb-2.5 flex items-center gap-1.5 overflow-x-auto">
          {activeQuestions.map((q, idx) => {
            const answered = Boolean(answers[q.id] && answers[q.id].trim() !== '');
            const flagged = flaggedIds.includes(q.id);
            const active = idx === currentIndex;
            const checked = instantCheck && checkedIds.includes(q.id);
            const right = checked && isQuestionCorrect(q, answers[q.id]);
            return (
              <button
                key={q.id}
                type="button"
                onClick={() => setCurrentIndex(idx)}
                className={`w-8 h-8 rounded-lg text-xs font-bold shrink-0 transition relative cursor-pointer ${
                  active
                    ? 'bg-emerald-600 text-white ring-2 ring-emerald-300'
                    : checked
                    ? right
                      ? 'bg-emerald-400 text-white'
                      : 'bg-rose-400 text-white'
                    : answered
                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {idx + 1}
                {flagged && (
                  <span className="w-2 h-2 rounded-full bg-amber-500 absolute -top-0.5 -right-0.5" />
                )}
              </button>
            );
          })}
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 pt-5 space-y-4">
        {/* Reading passage card for Tiếng Việt */}
        {currentQuestion.passage && (
          <section className="bg-amber-50/80 border border-amber-200 rounded-2xl p-4 sm:p-5 shadow-xs">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-amber-900 font-extrabold text-sm">
                <BookOpen className="w-4 h-4" />
                <span>Bài đọc: {currentQuestion.passageTitle}</span>
              </div>
              <button
                type="button"
                onClick={() => setShowPassage((v) => !v)}
                className="text-xs font-bold text-amber-800 underline cursor-pointer"
              >
                {showPassage ? 'Thu gọn bài đọc' : 'Mở bài đọc'}
              </button>
            </div>
            {showPassage && (
              <div className="mt-3 text-sm sm:text-[15px] leading-relaxed text-slate-800 whitespace-pre-line bg-white/80 rounded-xl p-4 border border-amber-100">
                {currentQuestion.passage}
              </div>
            )}
          </section>
        )}

        {/* Active Question Card */}
        <section className="sheet p-5 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-emerald-100 text-emerald-800">
                Câu {currentIndex + 1}
              </span>
              <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-sky-50 text-sky-700 border border-sky-100">
                {currentQuestion.topicTag}
              </span>
              <span className="text-xs font-bold text-slate-400">
                ({currentQuestion.points} điểm)
              </span>
            </div>

            <button
              type="button"
              onClick={() => toggleFlag(currentQuestion.id)}
              className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold border transition cursor-pointer ${
                isFlagged
                  ? 'bg-amber-100 text-amber-800 border-amber-300'
                  : 'bg-slate-50 text-slate-500 border-slate-200 hover:border-amber-300'
              }`}
            >
              <Flag className="w-3.5 h-3.5" />
              {isFlagged ? 'Đã đánh dấu' : 'Đánh dấu'}
            </button>
          </div>

          {currentQuestion.audioText && (
            <div className="mb-4 flex flex-col sm:flex-row sm:items-center gap-2 p-3 rounded-2xl bg-fuchsia-50 border-2 border-dashed border-fuchsia-200">
              <ListenButton text={currentQuestion.audioText} big />
              <span className="text-xs text-fuchsia-800 font-semibold">
                🎧 Bấm nút để nghe, có thể nghe lại nhiều lần nhé!
              </span>
            </div>
          )}

          <h2 className="text-lg sm:text-xl font-bold text-slate-800 leading-relaxed whitespace-pre-line">
            {currentQuestion.prompt}
          </h2>

          {currentQuestion.termsGlossary && (
            <div className="mt-2.5 px-3.5 py-2 rounded-xl bg-amber-50/70 border border-amber-200/80 text-xs text-amber-900">
              <span className="font-extrabold mr-1.5">Thuật ngữ:</span>
              {currentQuestion.termsGlossary}
            </div>
          )}

          {exam.isBilingual && showBilingual && currentQuestion.promptVi && (
            <div className="mt-2.5 p-3 rounded-xl bg-sky-50/70 border border-sky-100 text-sm text-sky-900">
              <span className="font-bold text-xs uppercase text-sky-600 mr-1.5">[Dịch cả câu]</span>
              {currentQuestion.promptVi}
            </div>
          )}

          {currentQuestion.diagram && <DiagramRenderer spec={currentQuestion.diagram} />}

          {currentQuestion.hints && currentQuestion.hints.length > 0 && !isChecked && (
            <div className="mt-4 space-y-2">
              {currentQuestion.hints.slice(0, hintsShown[currentQuestion.id] ?? 0).map((h, i) => (
                <div key={i} className="p-3 rounded-2xl bg-amber-50 border border-amber-200 text-sm text-amber-900 animate-pop">
                  <span className="font-extrabold">💡 Gợi ý {i + 1}:</span> {h}
                </div>
              ))}
              {(hintsShown[currentQuestion.id] ?? 0) < currentQuestion.hints.length && (
                <button
                  type="button"
                  onClick={() =>
                    setHintsShown((prev) => ({ ...prev, [currentQuestion.id]: (prev[currentQuestion.id] ?? 0) + 1 }))
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-100 hover:bg-amber-200 border border-amber-300 text-amber-900 text-xs font-extrabold cursor-pointer"
                >
                  💡 {(hintsShown[currentQuestion.id] ?? 0) === 0 ? 'Con bí rồi? Xem gợi ý' : 'Thêm gợi ý nữa'} (
                  {(hintsShown[currentQuestion.id] ?? 0) + 1}/{currentQuestion.hints.length})
                </button>
              )}
            </div>
          )}

          {/* MCQ Input */}
          {currentQuestion.type === 'mcq' && currentQuestion.options && (
            <div className="mt-5 space-y-2.5">
              {currentQuestion.options.map((opt, idx) => {
                const selected = currentAnswer === String(idx);
                const isRightOpt = currentQuestion.correctAnswer === String(idx);
                const viOpt = currentQuestion.optionsVi?.[idx];
                const optClass = isChecked
                  ? isRightOpt
                    ? 'bg-emerald-50 border-emerald-500 text-emerald-950'
                    : selected
                    ? 'bg-rose-50 border-rose-400 text-rose-900 animate-shake'
                    : 'bg-white border-slate-100 text-slate-400'
                  : selected
                  ? 'bg-[#e6ecfc] border-sky text-ink'
                  : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-700';
                const badgeClass = isChecked
                  ? isRightOpt
                    ? 'bg-emerald-500 text-white'
                    : selected
                    ? 'bg-rose-500 text-white'
                    : 'bg-slate-100 text-slate-400'
                  : selected
                  ? 'bg-sky text-white'
                  : OPTION_COLORS[idx % OPTION_COLORS.length];
                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={isChecked}
                    onClick={() => chooseOption(String(idx))}
                    className={`w-full text-left p-4 rounded-2xl border-2 border-b-[5px] active:border-b-2 active:translate-y-[3px] disabled:active:translate-y-0 disabled:active:border-b-[5px] transition-[transform,background-color] flex items-start gap-3 cursor-pointer disabled:cursor-default ${optClass}`}
                  >
                    <span
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-extrabold shrink-0 ${badgeClass}`}
                    >
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <div>
                      <div className="font-semibold text-base sm:text-lg">{opt}</div>
                      {exam.isBilingual && showBilingual && viOpt && viOpt !== opt && (
                        <div className="text-xs text-sky-700 mt-0.5">{viOpt}</div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {/* Fill-in Input */}
          {currentQuestion.type === 'fill' && (
            <div className="mt-5 space-y-3">
              <label className="block text-xs font-bold text-slate-500 uppercase">
                {currentQuestion.answerFormat === 'shape'
                  ? 'Chọn / Vẽ hình đáp án đúng vào Phiếu trả lời:'
                  : currentQuestion.answerFormat === 'full-equation'
                  ? 'Viết TOÀN BỘ phép tính đúng vào Phiếu trả lời:'
                  : currentQuestion.answerFormat === 'english-word'
                  ? 'Viết đáp án bằng TIẾNG ANH ĐẦY ĐỦ (không viết tắt):'
                  : currentQuestion.answerFormat === 'fraction'
                  ? 'Viết phân số TỐI GIẢN (dạng a/b) vào Phiếu trả lời:'
                  : 'Nhập đáp án vào Phiếu trả lời:'}
              </label>

              {currentQuestion.answerFormat === 'shape' ? (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {[
                    { key: 'circle', symbol: '○', label: 'Hình tròn' },
                    { key: 'triangle', symbol: '△', label: 'Hình tam giác' },
                    { key: 'square', symbol: '□', label: 'Hình vuông' },
                    { key: 'diamond', symbol: '◇', label: 'Hình thoi' },
                  ].map((sh) => {
                    const selected =
                      currentAnswer.trim().toLowerCase() === sh.key ||
                      currentAnswer.trim() === sh.symbol;
                    return (
                      <button
                        key={sh.key}
                        type="button"
                        disabled={isChecked}
                        onClick={() => chooseOption(sh.key)}
                        className={`p-3.5 rounded-2xl border-2 text-center transition cursor-pointer ${
                          selected
                            ? 'bg-emerald-50 border-emerald-500 text-emerald-900 shadow-xs'
                            : 'bg-white border-slate-200 hover:border-emerald-300 text-slate-700'
                        }`}
                      >
                        <div className="text-3xl leading-none mb-1.5">{sh.symbol}</div>
                        <div className="text-xs font-bold">{sh.label}</div>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="flex items-center gap-2 max-w-md">
                  <input
                    type="text"
                    value={currentAnswer}
                    readOnly={isChecked}
                    onChange={(e) =>
                      setAnswers((prev) => ({ ...prev, [currentQuestion.id]: e.target.value }))
                    }
                    onKeyDown={(e) => {
                      if (e.key !== 'Enter') return;
                      if (instantCheck && !isChecked) checkCurrent();
                      else if (!isLast) setCurrentIndex((i) => i + 1);
                    }}
                    placeholder={
                      currentQuestion.answerFormat === 'english-word'
                        ? 'Ví dụ: Monday, September, odd...'
                        : currentQuestion.answerFormat === 'full-equation'
                        ? 'Ví dụ: 12 + 7 - 4 + 3 = 18'
                        : currentQuestion.answerFormat === 'fraction'
                        ? 'Ví dụ: 11/12'
                        : exam.track === 'english'
                        ? 'Gõ câu trả lời...'
                        : 'Ví dụ: 36'
                    }
                    className={`w-full px-4 py-3 rounded-2xl border-2 focus:outline-none text-xl font-bold text-slate-800 ${
                      isChecked
                        ? isCurrentCorrect
                          ? 'border-emerald-500 bg-emerald-50'
                          : 'border-rose-400 bg-rose-50'
                        : 'border-slate-200 focus:border-emerald-500'
                    }`}
                  />
                  {currentQuestion.unitHint && (
                    <span className="px-3 py-3 rounded-2xl bg-slate-100 text-slate-600 text-sm font-bold whitespace-nowrap">
                      {currentQuestion.unitHint}
                    </span>
                  )}
                  {instantCheck && !isChecked && (
                    <button
                      type="button"
                      disabled={!currentAnswer.trim()}
                      onClick={checkCurrent}
                      className="btn3d btn3d-sun px-4 py-3 font-display font-bold text-sm whitespace-nowrap"
                    >
                      Kiểm tra ✓
                    </button>
                  )}
                </div>
              )}

              {getAnswerRuleWarning(currentQuestion, currentAnswer) && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
                  ⚠ {getAnswerRuleWarning(currentQuestion, currentAnswer)}
                </div>
              )}

              <p className="text-xs text-slate-400">
                {exam.isNationalSimulation
                  ? 'Quy chế Vòng Quốc gia: Với đáp án số chỉ ghi số (không ghi đơn vị); Thứ/Tháng/Chẵn-Lẻ viết tiếng Anh đầy đủ; Câu điền dấu ghi cả phép tính.'
                  : 'Mẹo: Chỉ cần nhập số hoặc từ ngắn gọn; số lớn viết liền (ví dụ 25000), số thập phân dùng dấu phẩy (ví dụ 3,5). Ấn Enter để đi tiếp.'}
              </p>
            </div>
          )}

          {/* Essay Input */}
          {currentQuestion.type === 'essay' && (
            <div className="mt-5 space-y-3">
              <label className="block text-xs font-bold text-slate-500 uppercase">
                Bài viết của bé (Tập làm văn):
              </label>
              <textarea
                rows={6}
                value={currentAnswer}
                onChange={(e) =>
                  setAnswers((prev) => ({ ...prev, [currentQuestion.id]: e.target.value }))
                }
                placeholder="Bé hãy viết đoạn văn/bài văn của mình vào đây nhé. Sau khi nộp bài, hệ thống sẽ hiện bảng tiêu chí và bài mẫu tham khảo!"
                className="w-full p-4 rounded-2xl border-2 border-slate-200 focus:border-emerald-500 focus:outline-none text-base leading-relaxed text-slate-800"
              />
              {currentQuestion.rubricChecklist && (
                <div className="p-3.5 rounded-xl bg-sky-50 border border-sky-100 text-xs text-sky-900 space-y-1">
                  <div className="font-bold">Gợi ý dàn ý cần có:</div>
                  {currentQuestion.rubricChecklist.map((item, i) => (
                    <div key={i}>• {item}</div>
                  ))}
                </div>
              )}
            </div>
          )}

          {isChecked && currentQuestion.type !== 'essay' && (
            <div
              ref={feedbackRef}
              className={`mt-5 p-4 rounded-2xl border-2 animate-pop scroll-mb-28 ${
                isCurrentCorrect ? 'bg-emerald-50 border-emerald-300' : 'bg-rose-50 border-rose-300'
              }`}
            >
              <div className="flex items-center gap-2 font-display font-extrabold text-lg">
                {isCurrentCorrect ? (
                  <span className="text-emerald-700">🎉 Chính xác! +{currentQuestion.points} điểm</span>
                ) : (
                  <span className="text-rose-700">
                    😅 Chưa đúng rồi! Đáp án đúng:{' '}
                    <span className="underline">
                      {currentQuestion.type === 'mcq' && currentQuestion.options
                        ? `${String.fromCharCode(65 + Number(currentQuestion.correctAnswer))}. ${
                            currentQuestion.options[Number(currentQuestion.correctAnswer)]
                          }`
                        : currentQuestion.correctAnswer}
                    </span>
                  </span>
                )}
              </div>
              <p className="mt-1.5 text-sm text-slate-700">💡 {currentQuestion.explanationVi ?? currentQuestion.explanation}</p>
              <button
                type="button"
                onClick={goNext}
                className="btn3d btn3d-sky mt-3 inline-flex items-center gap-1.5 px-5 py-2.5 font-display font-bold"
              >
                {isLast ? 'Xem kết quả' : 'Câu tiếp theo'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </section>
      </main>

      {/* Bottom Sticky Action Bar */}
      <footer className="fixed bottom-0 inset-x-0 z-30 bg-white border-t-2 border-line pb-safe">
        <div className="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <button
            type="button"
            disabled={currentIndex === 0}
            onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
            className="btn3d btn3d-white inline-flex items-center gap-1.5 px-3 sm:px-4 py-2.5 font-display font-bold text-sm whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="sm:hidden">Trước</span>
            <span className="hidden sm:inline">Câu trước</span>
          </button>

          <button
            type="button"
            onClick={() => setShowSubmitConfirm(true)}
            className="btn3d flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-6 py-2.5 font-display font-bold text-base whitespace-nowrap"
          >
            <Send className="w-4 h-4" />
            Nộp bài
          </button>

          <button
            type="button"
            disabled={currentIndex >= activeQuestions.length - 1}
            onClick={() => setCurrentIndex((i) => Math.min(activeQuestions.length - 1, i + 1))}
            className="btn3d btn3d-white inline-flex items-center gap-1.5 px-3 sm:px-4 py-2.5 font-display font-bold text-sm whitespace-nowrap"
          >
            <span className="sm:hidden">Sau</span>
            <span className="hidden sm:inline">Câu sau</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </footer>

      {/* Answer Sheet Modal (25 questions grouped by 5 sections) */}
      {showAnswerSheet && (
        <div className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="sheet max-w-2xl w-full p-5 sm:p-6 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-extrabold text-base sm:text-lg text-slate-800">
                  Phiếu Trả Lời (Answer Sheet) • 25 Câu
                </h3>
                <p className="text-xs text-slate-500">
                  Bấm vào từng ô để chuyển nhanh đến câu hỏi tương ứng
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAnswerSheet(false)}
                className="p-1.5 rounded-full hover:bg-slate-100 text-slate-400 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {activeQuestions.map((q, idx) => {
                const val = answers[q.id]?.trim();
                const warn = getAnswerRuleWarning(q, val);
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => {
                      setCurrentIndex(idx);
                      setShowAnswerSheet(false);
                    }}
                    className={`p-3 rounded-xl border text-left flex items-center justify-between gap-2 transition cursor-pointer ${
                      warn
                        ? 'bg-rose-50 border-rose-300'
                        : val
                        ? 'bg-emerald-50/70 border-emerald-200'
                        : 'bg-slate-50 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-[11px] font-bold text-slate-500">
                        Câu {idx + 1} • {q.topicTag}
                      </div>
                      <div className="text-sm font-extrabold text-slate-800 truncate">
                        {val || '— Chưa điền —'}
                      </div>
                    </div>
                    {warn ? (
                      <span className="text-[11px] font-bold text-rose-600 shrink-0">Sai quy chế</span>
                    ) : val ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    ) : null}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TIMO Glossary Modal */}
      {showGlossary && (
        <div className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="sheet max-w-md w-full p-5 max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-extrabold text-base text-slate-800">
                Từ điển nhanh Toán Tiếng Anh TIMO
              </h3>
              <button
                type="button"
                onClick={() => setShowGlossary(false)}
                className="p-1 rounded-full hover:bg-slate-100 text-slate-400 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="divide-y divide-slate-100 text-sm">
              {QUICK_TIMO_GLOSSARY.map(([en, vi]) => (
                <div key={en} className="py-2 flex items-center justify-between gap-3">
                  <span className="font-bold text-sky-800">{en}</span>
                  <span className="text-slate-600 text-right">{vi}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Submit Confirm Modal */}
      {showSubmitConfirm && (
        <div className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="sheet max-w-sm w-full p-6">
            <div className="flex items-center gap-2.5 text-slate-800 mb-2">
              <AlertCircle className="w-6 h-6 text-emerald-600 shrink-0" />
              <h3 className="font-extrabold text-lg">Xác nhận nộp bài?</h3>
            </div>
            <p className="text-sm text-slate-600 mb-5">
              {unansweredCount > 0
                ? `Bé còn ${unansweredCount} câu chưa trả lời. Bé có muốn kiểm tra lại trước khi nộp không?`
                : 'Bé đã hoàn thành tất cả các câu hỏi! Bấm Nộp bài để xem điểm và lời giải chi tiết.'}
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowSubmitConfirm(false)}
                className="px-4 py-2 rounded-xl text-sm font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                Làm tiếp
              </button>
              <button
                type="button"
                onClick={finalizeSubmit}
                className="btn3d px-5 py-2 font-display font-bold"
              >
                Nộp bài ngay
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
