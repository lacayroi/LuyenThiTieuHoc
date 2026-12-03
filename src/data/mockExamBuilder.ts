import type { ExamPaper, Grade, Question, TimoTopic } from '../types/exam';

export const MOCK_GEN_PREFIX = 'timo-gen-p';

const TOPICS: TimoTopic[] = [
  'Logical Thinking',
  'Arithmetic',
  'Number Theory',
  'Geometry',
  'Combinatorics',
];

/** Small deterministic PRNG so the same seed always rebuilds the same paper. */
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle<T>(items: T[], rand: () => number): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function makeMockExamId(grade: Grade, seed: number): string {
  return `${MOCK_GEN_PREFIX}${grade}-${seed}`;
}

export function parseMockExamId(id: string): { grade: Grade; seed: number } | null {
  const m = id.match(/^timo-gen-p([2-5])-(\d+)$/);
  if (!m) return null;
  return { grade: Number(m[1]) as Grade, seed: Number(m[2]) };
}

/**
 * Builds a 25-question TIMO National-Round style paper (5 parts x 5 questions)
 * by drawing 5 fill-in questions per topic from every TIMO paper of the grade.
 * `source` is injected to avoid a circular import with the registry.
 */
export function buildMockExam(grade: Grade, seed: number, source: ExamPaper[]): ExamPaper | null {
  const pool = source.filter((e) => e.track === 'timo' && e.grade === grade);
  const rand = mulberry32(seed * 9973 + grade);

  const questions: Question[] = [];
  for (const topic of TOPICS) {
    const candidates = new Map<string, Question>();
    for (const exam of pool) {
      for (const q of exam.questions) {
        if (q.type === 'fill' && q.topicTag === topic) candidates.set(q.id, q);
      }
    }
    const picked = shuffle([...candidates.values()], rand).slice(0, 5);
    if (picked.length < 5) return null;
    questions.push(...picked.map((q) => ({ ...q, points: 4 })));
  }

  return {
    id: makeMockExamId(grade, seed),
    title: `Đề Ghép Ngẫu Nhiên TIMO Khối ${grade} • Mã #${seed}`,
    subtitle:
      '25 câu điền đáp án (5 phần × 5 câu) • 90 phút • 100 điểm • Ghép từ ngân hàng đề các năm',
    grade,
    track: 'timo',
    term: 'final',
    durationMinutes: 90,
    totalPoints: 100,
    yearTag: 'Đề ghép ngẫu nhiên',
    isBilingual: true,
    isNationalSimulation: true,
    curriculumNote:
      'Đề ghép tự động từ ngân hàng câu hỏi TIMO của khối: mỗi phần 5 câu, cùng mã đề luôn cho cùng một bộ câu hỏi.',
    questions,
  };
}
