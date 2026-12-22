import type { ExamPaper, Grade, Question } from '../types/exam';
import { buildMockExam, parseMockExamId } from './mockExamBuilder';
import { MOET_MATH_23 } from './exams/moetMath23';
import { MOET_MATH_45 } from './exams/moetMath45';
import { MOET_MATH_EXTRA } from './exams/moetMathExtra';
import { MOET_VIETNAMESE_23 } from './exams/moetVietnamese23';
import { MOET_VIETNAMESE_45 } from './exams/moetVietnamese45';
import { TIMO_EXAMS } from './exams/timoMath';
import { TIMO_NATIONAL_P2 } from './exams/timoNationalP2';
import { TIMO_NATIONAL_345 } from './exams/timoNational345';
import { ARCHIMEDES_EXAMS } from './exams/archimedesMath';
import { ENGLISH_EXAMS } from './exams/englishPrimary';
import { buildQuickPractice, parseQuickId, type QuickSubject } from './quickPracticeBuilder';
import { buildBrainChallenge, parseBrainId } from './brainBuilder';

export const ALL_EXAMS: ExamPaper[] = [
  ...TIMO_NATIONAL_P2,
  ...TIMO_NATIONAL_345,
  ...MOET_MATH_23,
  ...MOET_MATH_45,
  ...MOET_MATH_EXTRA,
  ...MOET_VIETNAMESE_23,
  ...MOET_VIETNAMESE_45,
  ...ENGLISH_EXAMS,
  ...TIMO_EXAMS,
  ...ARCHIMEDES_EXAMS,
];

export function normalizeAnswer(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .replace(/,/g, '.')
    .replace(/\.0+$/, '');
}

export function isQuestionCorrect(question: Question, userAnswer: string | undefined): boolean {
  if (!userAnswer || !userAnswer.trim()) return false;
  if (question.type === 'essay') return false;
  if (question.type === 'mcq') {
    return userAnswer.trim() === question.correctAnswer.trim();
  }

  const normalizedUser = normalizeAnswer(userAnswer);
  const compactUser = normalizedUser.replace(/\s+/g, '');
  // "25.000" or "25 000" is how pupils are taught to write 25000.
  const groupedUser = /^\d{1,3}([. ]\d{3})+$/.test(userAnswer.trim())
    ? userAnswer.trim().replace(/[. ]/g, '')
    : null;

  const candidates = [question.correctAnswer, ...(question.acceptedAnswers ?? [])];
  return candidates.some((cand) => {
    const normCand = normalizeAnswer(cand);
    return groupedUser === normCand || normalizedUser === normCand || compactUser === normCand.replace(/\s+/g, '');
  });
}

/**
 * Checks Fermat Education TIMO National Round Answer Sheet rules and returns
 * a friendly Vietnamese warning if the student's format violates official rules.
 */
export function getAnswerRuleWarning(
  question: Question,
  userAnswer: string | undefined
): string | null {
  if (!userAnswer || !userAnswer.trim()) return null;
  const val = userAnswer.trim();

  if (question.answerFormat === 'english-word') {
    const hasVietnameseChars = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i.test(val);
    if (hasVietnameseChars) {
      return 'Lỗi quy chế Phiếu trả lời: Thứ / Tháng / Chẵn-Lẻ bắt buộc viết bằng TIẾNG ANH (không viết tiếng Việt).';
    }
    const abbreviations = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun', 'jan', 'feb', 'mar', 'apr', 'jun', 'jul', 'aug', 'sep', 'sept', 'oct', 'nov', 'dec'];
    if (abbreviations.includes(val.toLowerCase().replace(/\./g, ''))) {
      return 'Lỗi quy chế Phiếu trả lời: Không được viết tắt (ví dụ phải viết đầy đủ Monday, September, Wednesday).';
    }
  }

  if (question.answerFormat === 'full-equation') {
    if (!/\d/.test(val)) {
      return 'Lỗi quy chế Phiếu trả lời: Câu điền dấu phải viết TOÀN BỘ phép tính (chỉ viết dấu +, - không được tính điểm).';
    }
  }

  if (question.answerFormat === 'number') {
    if (/\d+\s*[a-zA-ZÀ-ỹ²³]+/.test(val)) {
      return 'Lưu ý Phiếu trả lời: Đáp án là số chỉ cần viết số, không cần viết thêm đơn vị (cm, g, tuổi...).';
    }
  }

  if (question.answerFormat === 'fraction') {
    const match = val.match(/^(\d+)\s*\/\s*(\d+)$/);
    if (match) {
      const a = Number(match[1]);
      const b = Number(match[2]);
      if (b !== 0) {
        const gcd = (x: number, y: number): number => (y === 0 ? x : gcd(y, x % y));
        if (gcd(a, b) > 1) {
          return 'Lỗi quy chế Khối 5+: Đáp án phân số BẮT BUỘC phải viết dưới dạng phân số tối giản!';
        }
      }
    }
  }

  return null;
}

export function getExamById(id: string): ExamPaper | undefined {
  const found = ALL_EXAMS.find((e) => e.id === id);
  if (found) return found;
  const gen = parseMockExamId(id);
  if (gen) return generateMockExam(gen.grade, gen.seed) ?? undefined;
  const quick = parseQuickId(id);
  if (quick) return generateQuickPractice(quick.subject, quick.grade, quick.seed) ?? undefined;
  const brain = parseBrainId(id);
  if (brain) return buildBrainChallenge(brain.grade, brain.day);
  return undefined;
}

/** 10-question drill (Toán sinh số / Tiếng Anh rút từ ngân hàng), reproducible from its seed. */
export function generateQuickPractice(subject: QuickSubject, grade: Grade, seed: number): ExamPaper | null {
  return buildQuickPractice(subject, grade, seed, ALL_EXAMS);
}

/** Random-but-reproducible National-Round style paper for a grade (see mockExamBuilder). */
export function generateMockExam(grade: Grade, seed: number): ExamPaper | null {
  return buildMockExam(grade, seed, ALL_EXAMS);
}
