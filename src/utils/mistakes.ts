import type { ExamAttempt, ExamPaper, ExamTrack, Grade, Question } from '../types/exam';
import { getExamById, isQuestionCorrect } from '../data/examRegistry';

export interface Mistake {
  key: string;
  examTitle: string;
  track: ExamTrack;
  question: Question;
  answer: string;
  updatedAt: string;
}

export interface TopicStat {
  topic: string;
  track: ExamTrack;
  right: number;
  total: number;
  pct: number;
}

const REVIEW_PREFIX = 'review-';
const RV_Q_PREFIX = 'rv~';

export function isReviewPaper(id: string): boolean {
  return id.startsWith(REVIEW_PREFIX);
}

/** Wrong answers across every finished paper (newest first), minus the ones already fixed. */
export function analyzeAttempts(
  attempts: Record<string, ExamAttempt>,
  resolved: string[]
): { mistakes: Mistake[]; topics: TopicStat[] } {
  const resolvedSet = new Set(resolved);
  const mistakes: Mistake[] = [];
  const topicMap = new Map<string, TopicStat>();

  const done = Object.values(attempts)
    .filter((a) => a.status === 'completed' && !isReviewPaper(a.examId))
    .sort((x, y) => (y.updatedAt ?? '').localeCompare(x.updatedAt ?? ''));

  for (const a of done) {
    const exam = getExamById(a.examId);
    if (!exam) continue;
    for (const q of exam.questions) {
      if (q.type === 'essay') continue;
      const ok = isQuestionCorrect(q, a.answers[q.id]);
      const tKey = `${exam.track}|${q.topicTag}`;
      const t = topicMap.get(tKey) ?? { topic: q.topicTag, track: exam.track, right: 0, total: 0, pct: 0 };
      t.total++;
      if (ok) t.right++;
      topicMap.set(tKey, t);

      const key = `${a.examId}::${q.id}`;
      if (!ok && !resolvedSet.has(key)) {
        mistakes.push({ key, examTitle: exam.title, track: exam.track, question: q, answer: a.answers[q.id] ?? '', updatedAt: a.updatedAt });
      }
    }
  }

  const topics = [...topicMap.values()].map((t) => ({ ...t, pct: Math.round((t.right / t.total) * 100) }));
  return { mistakes, topics };
}

/** A 10-question paper built from past mistakes, so the child re-tries exactly what was hard. */
export function buildReviewPaper(mistakes: Mistake[], grade: Grade): ExamPaper {
  const picked = mistakes.slice(0, 10);
  const allEnglish = picked.every((m) => m.track === 'english');
  return {
    id: `${REVIEW_PREFIX}${Date.now()}`,
    title: 'Ôn lại lỗi sai',
    subtitle: `${picked.length} câu con từng làm sai • làm đúng là được gạch khỏi sổ`,
    grade,
    track: allEnglish ? 'english' : 'moet-math',
    term: 'practice',
    durationMinutes: 20,
    totalPoints: picked.length,
    yearTag: 'Sổ lỗi sai',
    isBilingual: picked.some((m) => m.track === 'english' || m.track === 'timo'),
    isQuickPractice: true,
    curriculumNote: 'Mỗi câu làm đúng lần này sẽ được gạch khỏi Sổ lỗi sai. Sai là bình thường — sửa được mới là giỏi!',
    questions: picked.map((m) => ({ ...m.question, id: `${RV_Q_PREFIX}${m.key}`, points: 1 })),
  };
}

/** Keys of mistakes the child fixed in a finished review paper. */
export function fixedMistakeKeys(exam: ExamPaper, attempt: ExamAttempt): string[] {
  return exam.questions
    .filter((q) => q.id.startsWith(RV_Q_PREFIX) && isQuestionCorrect(q, attempt.answers[q.id]))
    .map((q) => q.id.slice(RV_Q_PREFIX.length));
}
