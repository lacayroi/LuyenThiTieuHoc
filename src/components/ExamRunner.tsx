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
  RotateCcw,
  Settings2,
  Send,
  Sparkles,
  Volume2,
  X,
  XCircle,
} from 'lucide-react';
import type { ExamAttempt, ExamPaper, Question } from '../types/exam';
import { getAnswerRuleWarning, isQuestionCorrect } from '../data/examRegistry';
import { Icon, Stars } from '../art/Icons';
import { Mascot } from './Mascot';
import { NumberPad } from './NumberPad';
import { DiagramRenderer } from './DiagramRenderer';
import { Celebration } from './Celebration';
import { canReadAloud, cheerFor, percentOf, readAloud, scale10, speakEnglish, starsFor, usesRawPoints } from '../utils/score';
import { isMuted, playDing, playOops, playWin, setMuted } from '../utils/sound';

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

/** Answers that can be typed with digits only, so the on-screen number pad is enough. */
const PLAIN_NUMBER = /^\d[\d.,]*(\/\d+)?$/;

const isTouchDevice = () => typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches;

function praiseFor(combo: number, points: number): string {
  if (combo >= 5) return `${combo} câu liền! Không ai cản nổi con!`;
  if (combo >= 3) return `${combo} câu đúng liên tiếp!`;
  return `Chính xác! +${points} điểm`;
}

function OptionRow({ label, note, on, onToggle }: { label: string; note: string; on: boolean; onToggle: () => void }) {
  return (
    <button type="button" role="switch" aria-checked={on} onClick={onToggle} className="w-full flex items-center justify-between gap-3 py-3 text-left cursor-pointer">
      <span>
        <span className="block font-display font-bold text-ink">{label}</span>
        <span className="block text-sm text-slate-500">{note}</span>
      </span>
      <span className={`shrink-0 w-13 h-8 rounded-full p-1 transition-colors ${on ? 'bg-leaf' : 'bg-slate-300'}`}>
        <span className={`block w-6 h-6 rounded-full bg-white transition-transform ${on ? 'translate-x-5' : ''}`} />
      </span>
    </button>
  );
}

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
  // Reopening an unfinished paper goes straight to the first question still empty.
  const [currentIndex, setCurrentIndex] = useState(() =>
    existingAttempt?.status === 'in-progress'
      ? Math.max(0, exam.questions.findIndex((q) => !existingAttempt.answers[q.id]?.trim()))
      : 0
  );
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
  const [showOptions, setShowOptions] = useState(false);
  const [soundOn, setSoundOn] = useState(() => !isMuted());
  /** Right answers in a row, for the praise line */
  const [combo, setCombo] = useState(0);
  const [touch] = useState(isTouchDevice);

  // Voices arrive late on most browsers; re-render so the read-aloud button can appear.
  const [, setVoicesReady] = useState(0);
  useEffect(() => {
    const synth = window.speechSynthesis;
    if (!synth?.addEventListener) return;
    const refresh = () => setVoicesReady((n) => n + 1);
    synth.addEventListener('voiceschanged', refresh);
    return () => synth.removeEventListener('voiceschanged', refresh);
  }, []);

  // A new question starts at the top, in silence.
  useEffect(() => {
    window.scrollTo({ top: 0 });
    return () => window.speechSynthesis?.cancel();
  }, [currentIndex]);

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
    setCombo(0);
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
    setCombo(0);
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
              Quay lại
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
                <p className="font-display font-extrabold text-3xl text-ink"><span className="marker">{cheer.title}</span></p>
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
                <Mascot size={64} mood={pct >= 50 ? 'cheer' : 'happy'} className="rotate-2" />
                <div className="text-center">
                  <div className="font-hand text-5xl leading-none text-pen">
                    {rawPoints ? `${results.score}/${results.maxAutoScore}` : `${scoreScale10}/10`}
                  </div>
                  <Stars count={stars} className="w-6 h-6" />
                  <div className="text-xs font-bold text-slate-500 uppercase mt-1">
                    {rawPoints ? 'Tổng điểm' : hasEssay ? 'Điểm phần tự chấm' : 'Điểm'}
                  </div>
                </div>
                <div className="h-10 w-px bg-emerald-200" />
                <div className="text-center">
                  <div className="text-2xl font-black text-slate-800">
                    {results.correctCount}/{results.totalAutoCount}
                  </div>
                  <div className="text-xs font-bold text-slate-500 uppercase mt-0.5">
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
                    className="btn3d btn3d-sun inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-display font-bold"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Làm lại {wrongQuestions.length} câu sai
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleRestartAll}
                  className="btn3d inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-display font-bold"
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
                        <span className="text-xs font-semibold px-2 py-0.5 rounded bg-slate-50 text-slate-500 border border-slate-200">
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
  /** Short practice shows one question at a time with a single main button, like a game. */
  const isDrill = instantCheck && (Boolean(exam.isQuickPractice) || Boolean(retryIds));
  const showFeedback = isChecked && currentQuestion.type !== 'essay';
  const usePad =
    touch &&
    currentQuestion.type === 'fill' &&
    !['shape', 'full-equation', 'english-word'].includes(currentQuestion.answerFormat ?? '') &&
    PLAIN_NUMBER.test(currentQuestion.correctAnswer ?? '');
  const readable = !exam.isNationalSimulation && canReadAloud(currentQuestion.prompt);

  const markChecked = (value: string) => {
    if (checkedIds.includes(currentQuestion.id)) return;
    setCheckedIds((prev) => [...prev, currentQuestion.id]);
    if (isQuestionCorrect(currentQuestion, value)) {
      setCombo((c) => c + 1);
      playDing();
    } else {
      setCombo(0);
      playOops();
    }
  };

  const checkCurrent = () => {
    if (!currentAnswer.trim() || currentQuestion.type === 'essay') return;
    markChecked(currentAnswer);
  };

  const chooseOption = (value: string) => {
    if (isChecked) return;
    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: value }));
    if (instantCheck) markChecked(value);
  };

  const setTyped = (value: string) => {
    if (!isChecked) setAnswers((prev) => ({ ...prev, [currentQuestion.id]: value }));
  };

  /** Index of the next question without an answer after the current one, wrapping round; -1 if none. */
  const nextUnanswered = () => {
    const n = activeQuestions.length;
    for (let step = 1; step < n; step++) {
      const i = (currentIndex + step) % n;
      if (!answers[activeQuestions[i].id]?.trim()) return i;
    }
    return -1;
  };

  const goNext = () => {
    if (!isDrill && !isLast) {
      setCurrentIndex((i) => i + 1);
      return;
    }
    const target = nextUnanswered();
    if (target >= 0) setCurrentIndex(target);
    else if (currentAnswer.trim()) finalizeSubmit();
    else setShowSubmitConfirm(true);
  };

  const resumeUnanswered = () => {
    setShowSubmitConfirm(false);
    if (currentAnswer.trim()) {
      const target = nextUnanswered();
      if (target >= 0) setCurrentIndex(target);
    }
  };

  return (
    <div className={`min-h-screen kid-bg ${showFeedback ? 'pb-80' : 'pb-[calc(7rem+env(safe-area-inset-bottom))]'}`}>
      {/* Top Runner Header */}
      <header className="sticky top-0 z-30 bg-paper border-b-2 border-line pt-safe">
        <h1 className="sr-only">{exam.title}</h1>
        <div className="max-w-3xl mx-auto px-3 sm:px-4 h-15 flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={onExit}
            aria-label="Thoát (bài được lưu lại)"
            className="w-11 h-11 shrink-0 rounded-xl flex items-center justify-center text-slate-500 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-7 h-7" strokeWidth={2.6} />
          </button>
          <div
            className="flex-1 h-4 rounded-full bg-slate-200 overflow-hidden"
            role="progressbar"
            aria-label="Số câu đã làm"
            aria-valuenow={answeredCount}
            aria-valuemin={0}
            aria-valuemax={activeQuestions.length}
          >
            <div
              className="h-full rounded-full bg-leaf transition-[width] duration-500"
              style={{ width: `${(answeredCount / Math.max(1, activeQuestions.length)) * 100}%` }}
            />
          </div>
          <span className="font-display font-extrabold text-slate-600 tabular-nums whitespace-nowrap">
            {answeredCount}/{activeQuestions.length}
          </span>
          {!practiceNoTimer && (
            <span
              className={`inline-flex items-center gap-1 px-2.5 h-9 rounded-xl border-2 font-display font-bold text-sm tabular-nums ${
                secondsLeft < 300 && !exam.isQuickPractice ? 'border-pen text-pen bg-white' : 'border-line text-slate-600 bg-white'
              }`}
            >
              <Clock className="w-4 h-4" />
              {formatTime(secondsLeft)}
            </span>
          )}
          <button
            type="button"
            onClick={() => setShowOptions(true)}
            aria-label="Tuỳ chọn"
            className="w-11 h-11 shrink-0 rounded-xl flex items-center justify-center text-slate-500 hover:bg-slate-100 cursor-pointer"
          >
            <Settings2 className="w-6 h-6" />
          </button>
        </div>

        {/* Jump to any question: only in real papers */}
        {!isDrill && (
        <div className="max-w-3xl mx-auto px-4 pb-2.5 pt-1 flex items-center gap-1.5 overflow-x-auto">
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
                aria-label={`Câu ${idx + 1}`}
                className={`w-9 h-9 rounded-lg text-sm font-bold shrink-0 transition relative cursor-pointer ${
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
        )}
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
          <div className="flex items-center justify-between gap-2 mb-3">
            <p className="font-hand text-xl text-slate-500 leading-none">
              <span className="text-pen">Câu {currentIndex + 1}</span> · {currentQuestion.topicTag}
              {!isDrill && ` · ${currentQuestion.points} điểm`}
            </p>
            <div className="flex items-center gap-1 -my-2 -mr-2">
              {readable && (
                <button
                  type="button"
                  onClick={() => readAloud(currentQuestion.prompt)}
                  aria-label="Đọc câu hỏi"
                  title="Đọc câu hỏi"
                  className="w-11 h-11 rounded-xl flex items-center justify-center text-sky hover:bg-[#e6ecfc] cursor-pointer"
                >
                  <Volume2 className="w-6 h-6" />
                </button>
              )}
              {!isDrill && (
                <button
                  type="button"
                  onClick={() => toggleFlag(currentQuestion.id)}
                  aria-pressed={isFlagged}
                  aria-label="Đánh dấu để xem lại"
                  title="Đánh dấu để xem lại"
                  className={`w-11 h-11 rounded-xl flex items-center justify-center cursor-pointer ${isFlagged ? 'text-sun-dark bg-[#fff4d6]' : 'text-slate-400 hover:bg-slate-100'}`}
                >
                  <Flag className={`w-5 h-5 ${isFlagged ? 'fill-current' : ''}`} />
                </button>
              )}
            </div>
          </div>

          {currentQuestion.audioText && (
            <div className="mb-4 flex flex-col sm:flex-row sm:items-center gap-2 p-3 rounded-2xl bg-[#e6ecfc] border-2 border-dashed border-sky/40">
              <ListenButton text={currentQuestion.audioText} big />
              <span className="text-sm text-sky-dark font-semibold">
                Bấm nút để nghe, có thể nghe lại nhiều lần nhé!
              </span>
            </div>
          )}

          <h2 className="text-xl sm:text-2xl font-bold text-ink leading-relaxed whitespace-pre-line">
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
                  <span className="font-extrabold">Gợi ý {i + 1}:</span> {h}
                </div>
              ))}
              {(hintsShown[currentQuestion.id] ?? 0) < currentQuestion.hints.length && (
                <button
                  type="button"
                  onClick={() =>
                    setHintsShown((prev) => ({ ...prev, [currentQuestion.id]: (prev[currentQuestion.id] ?? 0) + 1 }))
                  }
                  className="btn3d btn3d-white inline-flex items-center gap-1.5 px-4 py-2 font-display font-bold text-sm"
                >
                  <Icon name="bulb" className="w-5 h-5" /> {(hintsShown[currentQuestion.id] ?? 0) === 0 ? 'Con bí rồi? Xem gợi ý' : 'Thêm gợi ý nữa'} (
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
                  : 'bg-white border-line hover:bg-slate-50 text-ink';
                const badgeClass = isChecked
                  ? isRightOpt
                    ? 'bg-emerald-500 text-white'
                    : selected
                    ? 'bg-rose-500 text-white'
                    : 'bg-slate-100 text-slate-400'
                  : selected
                  ? 'bg-sky text-white'
                  : 'bg-white text-slate-600 border-2 border-slate-300';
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
              <label className="block font-hand text-xl text-slate-500">
                {currentQuestion.answerFormat === 'shape'
                  ? 'Chọn hình đúng:'
                  : currentQuestion.answerFormat === 'full-equation'
                  ? 'Viết cả phép tính đúng:'
                  : currentQuestion.answerFormat === 'english-word'
                  ? 'Viết bằng tiếng Anh, không viết tắt:'
                  : currentQuestion.answerFormat === 'fraction'
                  ? 'Viết phân số tối giản (dạng a/b):'
                  : 'Con viết đáp án:'}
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
                <>
                  <div className="flex items-end gap-3 max-w-md">
                    <input
                      type="text"
                      aria-label="Câu trả lời"
                      autoComplete="off"
                      autoCapitalize="off"
                      spellCheck={false}
                      inputMode={usePad ? 'none' : undefined}
                      value={currentAnswer}
                      readOnly={isChecked}
                      onChange={(e) => setTyped(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key !== 'Enter') return;
                        if (instantCheck && !isChecked) checkCurrent();
                        else if (isChecked || !isLast) goNext();
                      }}
                      placeholder={
                        currentQuestion.answerFormat === 'english-word'
                          ? 'Monday, odd...'
                          : currentQuestion.answerFormat === 'full-equation'
                          ? '12 + 7 - 4 + 3 = 18'
                          : currentQuestion.answerFormat === 'fraction'
                          ? '11/12'
                          : '...'
                      }
                      className={`lined-paper w-full h-[68px] px-4 rounded-xl border-2 focus:outline-none font-hand text-4xl placeholder:text-slate-300 ${
                        isChecked
                          ? isCurrentCorrect
                            ? 'border-leaf text-leaf-dark'
                            : 'border-pen text-pen'
                          : 'border-line text-sky-dark focus:border-sky'
                      }`}
                    />
                    {currentQuestion.unitHint && (
                      <span className="pb-3 font-hand text-2xl text-slate-600 whitespace-nowrap">{currentQuestion.unitHint}</span>
                    )}
                    {instantCheck && !isDrill && !isChecked && (
                      <button
                        type="button"
                        disabled={!currentAnswer.trim()}
                        onClick={checkCurrent}
                        className="btn3d btn3d-sun px-4 h-14 font-display font-bold whitespace-nowrap"
                      >
                        Kiểm tra
                      </button>
                    )}
                  </div>
                  {usePad && !isChecked && (
                    <NumberPad value={currentAnswer} onChange={setTyped} extraKey={currentQuestion.answerFormat === 'fraction' || currentQuestion.correctAnswer?.includes('/') ? '/' : ','} />
                  )}
                </>
              )}

              {getAnswerRuleWarning(currentQuestion, currentAnswer) && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
                  {getAnswerRuleWarning(currentQuestion, currentAnswer)}
                </div>
              )}

              {exam.isNationalSimulation ? (
                <p className="text-sm text-slate-500">
                  Quy chế Vòng Quốc gia: Với đáp án số chỉ ghi số (không ghi đơn vị); Thứ/Tháng/Chẵn-Lẻ viết tiếng Anh đầy đủ; Câu điền dấu ghi cả phép tính.
                </p>
              ) : (
                !usePad && <p className="text-sm text-slate-500">Số thập phân dùng dấu phẩy, ví dụ 3,5. Ấn Enter để đi tiếp.</p>
              )}
            </div>
          )}

          {/* Essay Input */}
          {currentQuestion.type === 'essay' && (
            <div className="mt-5 space-y-3">
              <label className="block font-hand text-xl text-slate-500">
                Bài viết của con:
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

        </section>
      </main>

      {/* Bottom bar: right/wrong panel, one main button in practice, or page turning in real papers */}
      {showFeedback ? (
        <footer
          role="status"
          className={`fixed bottom-0 inset-x-0 z-30 border-t-[3px] pb-safe ${isCurrentCorrect ? 'bg-[#dff3e8] border-leaf' : 'bg-[#fde8e8] border-pen'}`}
        >
          <div className="max-w-3xl mx-auto px-4 pt-3 pb-4">
            <div className="flex gap-3">
              <Mascot size={72} mood={isCurrentCorrect ? 'cheer' : 'think'} className="animate-pop -mt-1" />
              <div className="flex-1 min-w-0 max-h-[34dvh] overflow-y-auto">
                <p className={`font-display font-extrabold text-xl leading-tight ${isCurrentCorrect ? 'text-leaf-dark' : 'text-pen-dark'}`}>
                  {isCurrentCorrect ? praiseFor(combo, currentQuestion.points) : 'Chưa đúng, mình cùng xem nhé'}
                </p>
                {!isCurrentCorrect && (
                  <p className="mt-0.5 font-bold text-ink">
                    Đáp án:{' '}
                    {currentQuestion.type === 'mcq' && currentQuestion.options
                      ? `${String.fromCharCode(65 + Number(currentQuestion.correctAnswer))}. ${currentQuestion.options[Number(currentQuestion.correctAnswer)]}`
                      : currentQuestion.correctAnswer}
                  </p>
                )}
                <p className="mt-1 text-[15px] leading-snug text-slate-700">{currentQuestion.explanationVi ?? currentQuestion.explanation}</p>
              </div>
            </div>
            <button
              type="button"
              autoFocus={!touch}
              onClick={goNext}
              className={`btn3d ${isCurrentCorrect ? '' : 'btn3d-pen'} mt-3 w-full h-14 font-display font-extrabold text-lg`}
            >
              {(isDrill || isLast) && nextUnanswered() < 0 ? 'Xem kết quả' : 'Tiếp tục'}
            </button>
          </div>
        </footer>
      ) : isDrill ? (
        <footer className="fixed bottom-0 inset-x-0 z-30 bg-paper border-t-2 border-line pb-safe">
          <div className="max-w-3xl mx-auto px-4 pt-3 pb-4">
            {currentQuestion.type === 'fill' && currentQuestion.answerFormat !== 'shape' && currentAnswer.trim() ? (
              <button type="button" onClick={checkCurrent} className="btn3d w-full h-14 font-display font-extrabold text-lg">
                Kiểm tra
              </button>
            ) : (
              <button type="button" onClick={goNext} className="btn3d btn3d-white w-full h-14 font-display font-bold text-lg">
                {currentQuestion.type === 'essay' && currentAnswer.trim() ? 'Tiếp tục' : nextUnanswered() < 0 ? 'Nộp bài' : 'Bỏ qua, làm sau'}
              </button>
            )}
          </div>
        </footer>
      ) : (
        <footer className="fixed bottom-0 inset-x-0 z-30 bg-paper border-t-2 border-line pb-safe">
          <div className="max-w-3xl mx-auto px-4 pt-3 pb-4 flex items-center gap-3">
            <button
              type="button"
              disabled={currentIndex === 0}
              onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
              aria-label="Câu trước"
              className="btn3d btn3d-white w-14 h-13 shrink-0 flex items-center justify-center"
            >
              <ArrowLeft className="w-6 h-6" />
            </button>
            {!isLast && (
              <button
                type="button"
                onClick={() => setCurrentIndex((i) => i + 1)}
                className="btn3d btn3d-sky flex-1 h-13 inline-flex items-center justify-center gap-2 font-display font-bold text-lg"
              >
                Câu sau <ArrowRight className="w-5 h-5" />
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowSubmitConfirm(true)}
              className={`btn3d ${isLast ? 'flex-1' : 'btn3d-white px-5'} h-13 inline-flex items-center justify-center gap-2 font-display font-bold text-base whitespace-nowrap`}
            >
              <Send className="w-4 h-4" /> Nộp bài
            </button>
          </div>
        </footer>
      )}

      {/* Options sheet */}
      {showOptions && (
        <div className="fixed inset-0 z-50 bg-slate-900/45 flex items-end sm:items-center justify-center sm:p-4" onClick={() => setShowOptions(false)}>
          <div role="dialog" aria-label="Tuỳ chọn" className="sheet w-full max-w-md p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))]" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-display font-extrabold text-2xl text-ink">Tuỳ chọn</h2>
                <p className="text-sm text-slate-500">{exam.title}</p>
              </div>
              <button type="button" onClick={() => setShowOptions(false)} aria-label="Đóng" className="w-11 h-11 -mr-2 -mt-1 rounded-xl flex items-center justify-center text-slate-500 hover:bg-slate-100 cursor-pointer">
                <X className="w-6 h-6" />
              </button>
            </div>
            <div className="mt-2 divide-y-2 divide-slate-100">
              <OptionRow label="Chấm ngay" note="Chọn đáp án là biết đúng hay sai" on={instantCheck} onToggle={() => setInstantCheck((v) => !v)} />
              <OptionRow
                label="Âm thanh"
                note="Tiếng báo đúng, sai"
                on={soundOn}
                onToggle={() => {
                  setMuted(soundOn);
                  setSoundOn(!soundOn);
                }}
              />
              <OptionRow label="Tính giờ" note={practiceNoTimer ? 'Đang làm thoải mái' : `Còn ${formatTime(secondsLeft)}`} on={!practiceNoTimer} onToggle={() => setPracticeNoTimer((v) => !v)} />
              {exam.isBilingual && (
                <OptionRow label="Dịch tiếng Việt" note="Hiện bản dịch dưới câu hỏi" on={showBilingual} onToggle={() => setShowBilingual((v) => !v)} />
              )}
            </div>
            {(exam.track === 'timo' && exam.isBilingual) || exam.isNationalSimulation ? (
              <div className="mt-3 grid gap-3">
                {exam.track === 'timo' && exam.isBilingual && (
                  <button
                    type="button"
                    onClick={() => {
                      setShowOptions(false);
                      setShowGlossary(true);
                    }}
                    className="btn3d btn3d-white h-12 inline-flex items-center justify-center gap-2 font-display font-bold"
                  >
                    <BookOpen className="w-5 h-5" /> Từ vựng Toán tiếng Anh
                  </button>
                )}
                {exam.isNationalSimulation && (
                  <button
                    type="button"
                    onClick={() => {
                      setShowOptions(false);
                      setShowAnswerSheet(true);
                    }}
                    className="btn3d btn3d-white h-12 inline-flex items-center justify-center gap-2 font-display font-bold"
                  >
                    <ClipboardList className="w-5 h-5" /> Phiếu trả lời
                  </button>
                )}
              </div>
            ) : null}
          </div>
        </div>
      )}

      {/* Answer Sheet Modal (25 questions grouped by 5 sections) */}
      {showAnswerSheet && (
        <div className="fixed inset-0 z-50 bg-slate-900/45 flex items-center justify-center p-4">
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
                      <div className="text-xs font-bold text-slate-500">
                        Câu {idx + 1} • {q.topicTag}
                      </div>
                      <div className="text-sm font-extrabold text-slate-800 truncate">
                        {val || '— Chưa điền —'}
                      </div>
                    </div>
                    {warn ? (
                      <span className="text-xs font-bold text-rose-600 shrink-0">Sai quy chế</span>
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
        <div className="fixed inset-0 z-50 bg-slate-900/45 flex items-center justify-center p-4">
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
        <div className="fixed inset-0 z-50 bg-slate-900/45 flex items-center justify-center p-4">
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
                onClick={resumeUnanswered}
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
