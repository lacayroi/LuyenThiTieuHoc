import type { ExamPaper, Grade, Question } from '../types/exam';
import { buildVietnamese } from './vietnamesePractice';

/**
 * "Luyện nhanh": đề 10 câu sinh tự động, không giới hạn.
 * - Toán: sinh số ngẫu nhiên theo mạch kiến thức của từng lớp.
 * - Tiếng Việt: chính tả, từ loại, từ trái/cùng nghĩa, thành ngữ (xem vietnamesePractice).
 * - Tiếng Anh: rút ngẫu nhiên từ ngân hàng đề Tiếng Anh của lớp đó và lớp dưới.
 * Cùng mã đề (seed) luôn tạo lại đúng bộ câu, nên đề đã làm có thể mở lại.
 */

export type QuickSubject = 'math' | 'vi' | 'en';

export const QUICK_NAMES: Record<QuickSubject, string> = { math: 'Toán', vi: 'Tiếng Việt', en: 'Tiếng Anh' };

const QUICK_ID_RE = /^quick-(math|vi|en)-p([2-5])-(\d+)$/;

export function makeQuickId(subject: QuickSubject, grade: Grade, seed: number): string {
  return `quick-${subject}-p${grade}-${seed}`;
}

export function parseQuickId(id: string): { subject: QuickSubject; grade: Grade; seed: number } | null {
  const m = id.match(QUICK_ID_RE);
  if (!m) return null;
  return { subject: m[1] as QuickSubject, grade: Number(m[2]) as Grade, seed: Number(m[3]) };
}

export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export type Rand = () => number;
export const int = (rand: Rand, min: number, max: number) => min + Math.floor(rand() * (max - min + 1));
export const pick = <T,>(rand: Rand, arr: T[]): T => arr[Math.floor(rand() * arr.length)];
export function shuffle<T>(items: T[], rand: Rand): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/** Số thập phân một chữ số sau dấu phẩy, lưu dạng "phần mười" để tránh sai số. */
const tenths = (n: number) => (n % 10 === 0 ? String(n / 10) : `${Math.floor(n / 10)},${n % 10}`);
const fmt = (n: number) => n.toLocaleString('vi-VN');

type Gen = (rand: Rand) => { prompt: string; answer: number | string; explanation: string; topic: string; unit?: string };

const NAMES = ['Lan', 'Nam', 'Mai', 'Minh', 'Hoa', 'An', 'Bình', 'Linh'];
const THINGS = ['cái kẹo', 'quyển vở', 'bông hoa', 'viên bi', 'quả táo', 'cái bút'];

const GENS: Record<Grade, Gen[]> = {
  2: [
    (r) => {
      const a = int(r, 15, 79), b = int(r, 6, 99 - a);
      return { topic: 'Cộng có nhớ', prompt: `Tính: ${a} + ${b} = ?`, answer: a + b, explanation: `${a} + ${b} = ${a + b}.` };
    },
    (r) => {
      const a = int(r, 31, 99), b = int(r, 6, a - 10);
      return { topic: 'Trừ có nhớ', prompt: `Tính: ${a} − ${b} = ?`, answer: a - b, explanation: `${a} − ${b} = ${a - b}.` };
    },
    (r) => {
      const x = pick(r, [2, 5]), y = int(r, 2, 10);
      return { topic: 'Bảng nhân 2, 5', prompt: `Tính: ${x} × ${y} = ?`, answer: x * y, explanation: `Bảng nhân ${x}: ${x} × ${y} = ${x * y}.` };
    },
    (r) => {
      const x = pick(r, [2, 5]), y = int(r, 2, 10);
      return { topic: 'Bảng chia 2, 5', prompt: `Tính: ${x * y} : ${x} = ?`, answer: y, explanation: `Vì ${x} × ${y} = ${x * y} nên ${x * y} : ${x} = ${y}.` };
    },
    (r) => {
      const n = pick(r, NAMES), t = pick(r, THINGS), a = int(r, 12, 48), b = int(r, 5, 35);
      return {
        topic: 'Giải toán có lời văn',
        prompt: `${n} có ${a} ${t}, mẹ cho ${n} thêm ${b} ${t}. Hỏi ${n} có tất cả bao nhiêu ${t}?`,
        answer: a + b,
        unit: t.split(' ')[0],
        explanation: `Có tất cả: ${a} + ${b} = ${a + b} (${t}).`,
      };
    },
    (r) => {
      const b = int(r, 5, 40), c = int(r, b + 10, 99);
      return { topic: 'Tìm số chưa biết', prompt: `Tìm số thích hợp: ? + ${b} = ${c}`, answer: c - b, explanation: `Số cần tìm = ${c} − ${b} = ${c - b}.` };
    },
    (r) => {
      const n = int(r, 19, 98);
      const after = r() < 0.5;
      return {
        topic: 'Số liền trước, liền sau',
        prompt: `Số liền ${after ? 'sau' : 'trước'} của ${n} là số nào?`,
        answer: after ? n + 1 : n - 1,
        explanation: `Số liền ${after ? 'sau hơn' : 'trước kém'} ${n} một đơn vị: ${after ? n + 1 : n - 1}.`,
      };
    },
  ],
  3: [
    (r) => {
      const x = int(r, 3, 9), y = int(r, 3, 10);
      return { topic: 'Bảng nhân', prompt: `Tính: ${x} × ${y} = ?`, answer: x * y, explanation: `${x} × ${y} = ${x * y}.` };
    },
    (r) => {
      const x = int(r, 3, 9), y = int(r, 3, 10);
      return { topic: 'Bảng chia', prompt: `Tính: ${x * y} : ${x} = ?`, answer: y, explanation: `Vì ${x} × ${y} = ${x * y} nên ${x * y} : ${x} = ${y}.` };
    },
    (r) => {
      const a = int(r, 150, 650), b = int(r, 120, 999 - a);
      return { topic: 'Cộng số có ba chữ số', prompt: `Tính: ${a} + ${b} = ?`, answer: a + b, explanation: `${a} + ${b} = ${a + b}.` };
    },
    (r) => {
      const a = int(r, 400, 999), b = int(r, 105, a - 50);
      return { topic: 'Trừ số có ba chữ số', prompt: `Tính: ${a} − ${b} = ?`, answer: a - b, explanation: `${a} − ${b} = ${a - b}.` };
    },
    (r) => {
      const b = int(r, 2, 6), a = int(r, 21, Math.floor(999 / b));
      return { topic: 'Nhân với số có một chữ số', prompt: `Tính: ${a} × ${b} = ?`, answer: a * b, explanation: `${a} × ${b} = ${a * b}.` };
    },
    (r) => {
      const a = int(r, 3, 9), x = int(r, 4, 12);
      return { topic: 'Tìm thừa số', prompt: `Tìm x: x × ${a} = ${a * x}`, answer: x, explanation: `x = ${a * x} : ${a} = ${x}.` };
    },
    (r) => {
      const a = int(r, 8, 25), b = int(r, 3, a - 1);
      return {
        topic: 'Chu vi hình chữ nhật',
        prompt: `Hình chữ nhật có chiều dài ${a} cm, chiều rộng ${b} cm. Chu vi hình chữ nhật là bao nhiêu xăng-ti-mét?`,
        answer: 2 * (a + b),
        unit: 'cm',
        explanation: `Chu vi = (dài + rộng) × 2 = (${a} + ${b}) × 2 = ${2 * (a + b)} (cm).`,
      };
    },
    (r) => {
      const per = int(r, 4, 9), boxes = int(r, 3, 9), t = pick(r, ['cái bút', 'quyển vở', 'cái bánh']);
      return {
        topic: 'Giải toán có lời văn',
        prompt: `Mỗi hộp có ${per} ${t}. Hỏi ${boxes} hộp như thế có bao nhiêu ${t}?`,
        answer: per * boxes,
        unit: t.split(' ')[0],
        explanation: `${boxes} hộp có: ${per} × ${boxes} = ${per * boxes} (${t}).`,
      };
    },
  ],
  4: [
    (r) => {
      const a = int(r, 12000, 68000), b = int(r, 3500, 30000);
      return { topic: 'Cộng số lớn', prompt: `Tính: ${fmt(a)} + ${fmt(b)} = ?`, answer: a + b, explanation: `${fmt(a)} + ${fmt(b)} = ${fmt(a + b)}.` };
    },
    (r) => {
      const a = int(r, 40000, 99000), b = int(r, 5000, a - 2000);
      return { topic: 'Trừ số lớn', prompt: `Tính: ${fmt(a)} − ${fmt(b)} = ?`, answer: a - b, explanation: `${fmt(a)} − ${fmt(b)} = ${fmt(a - b)}.` };
    },
    (r) => {
      const a = int(r, 112, 489), b = int(r, 12, 48);
      return { topic: 'Nhân với số có hai chữ số', prompt: `Tính: ${a} × ${b} = ?`, answer: a * b, explanation: `${a} × ${b} = ${fmt(a * b)}.` };
    },
    (r) => {
      const d = int(r, 3, 9), q = int(r, 215, 1100);
      return { topic: 'Chia cho số có một chữ số', prompt: `Tính: ${fmt(d * q)} : ${d} = ?`, answer: q, explanation: `${fmt(d * q)} : ${d} = ${q}.` };
    },
    (r) => {
      const avg = int(r, 20, 60), a = avg + int(r, 1, 9), b = avg - int(r, 1, 9), c = 3 * avg - a - b;
      return {
        topic: 'Trung bình cộng',
        prompt: `Tìm số trung bình cộng của ba số: ${a}; ${b}; ${c}.`,
        answer: avg,
        explanation: `(${a} + ${b} + ${c}) : 3 = ${a + b + c} : 3 = ${avg}.`,
      };
    },
    (r) => {
      const kind = int(r, 0, 2);
      if (kind === 0) {
        const h = int(r, 2, 6);
        return { topic: 'Đổi đơn vị', prompt: `${h} giờ = ? phút`, answer: h * 60, unit: 'phút', explanation: `1 giờ = 60 phút nên ${h} giờ = ${h} × 60 = ${h * 60} phút.` };
      }
      if (kind === 1) {
        const t = int(r, 2, 9);
        return { topic: 'Đổi đơn vị', prompt: `${t} tấn = ? kg`, answer: t * 1000, unit: 'kg', explanation: `1 tấn = 1000 kg nên ${t} tấn = ${t * 1000} kg.` };
      }
      const m = int(r, 2, 9), cm = int(r, 5, 95);
      return { topic: 'Đổi đơn vị', prompt: `${m} m ${cm} cm = ? cm`, answer: m * 100 + cm, unit: 'cm', explanation: `${m} m = ${m * 100} cm, cộng thêm ${cm} cm được ${m * 100 + cm} cm.` };
    },
    (r) => {
      const a = int(r, 9, 30), b = int(r, 4, a - 2);
      return {
        topic: 'Diện tích hình chữ nhật',
        prompt: `Một mảnh vườn hình chữ nhật có chiều dài ${a} m, chiều rộng ${b} m. Tính diện tích mảnh vườn (m²).`,
        answer: a * b,
        unit: 'm²',
        explanation: `Diện tích = dài × rộng = ${a} × ${b} = ${a * b} (m²).`,
      };
    },
  ],
  5: [
    (r) => {
      const a = int(r, 12, 480), b = int(r, 12, 480);
      return { topic: 'Cộng số thập phân', prompt: `Tính: ${tenths(a)} + ${tenths(b)} = ?`, answer: tenths(a + b), explanation: `${tenths(a)} + ${tenths(b)} = ${tenths(a + b)}.` };
    },
    (r) => {
      const a = int(r, 200, 900), b = int(r, 15, a - 20);
      return { topic: 'Trừ số thập phân', prompt: `Tính: ${tenths(a)} − ${tenths(b)} = ?`, answer: tenths(a - b), explanation: `${tenths(a)} − ${tenths(b)} = ${tenths(a - b)}.` };
    },
    (r) => {
      const a = int(r, 12, 95), b = int(r, 3, 9);
      return { topic: 'Nhân số thập phân', prompt: `Tính: ${tenths(a)} × ${b} = ?`, answer: tenths(a * b), explanation: `${tenths(a)} × ${b} = ${tenths(a * b)}.` };
    },
    (r) => {
      const p = pick(r, [10, 20, 25, 30, 40, 50, 75]), n = pick(r, [200, 300, 400, 500, 600, 800, 1200]);
      return {
        topic: 'Tỉ số phần trăm',
        prompt: `Tìm ${p}% của ${n}.`,
        answer: (n * p) / 100,
        explanation: `${p}% của ${n} = ${n} × ${p} : 100 = ${(n * p) / 100}.`,
      };
    },
    (r) => {
      const a = int(r, 6, 24), h = 2 * int(r, 3, 12);
      return {
        topic: 'Diện tích hình tam giác',
        prompt: `Hình tam giác có độ dài đáy ${a} cm, chiều cao ${h} cm. Tính diện tích hình tam giác (cm²).`,
        answer: (a * h) / 2,
        unit: 'cm²',
        explanation: `S = đáy × chiều cao : 2 = ${a} × ${h} : 2 = ${(a * h) / 2} (cm²).`,
      };
    },
    (r) => {
      const v = int(r, 30, 60), t = int(r, 2, 5);
      return {
        topic: 'Chuyển động đều',
        prompt: `Một ô tô đi với vận tốc ${v} km/giờ. Hỏi trong ${t} giờ ô tô đi được bao nhiêu ki-lô-mét?`,
        answer: v * t,
        unit: 'km',
        explanation: `Quãng đường = vận tốc × thời gian = ${v} × ${t} = ${v * t} (km).`,
      };
    },
    (r) => {
      const m = int(r, 1, 9), d = int(r, 1, 9);
      return {
        topic: 'Đổi đơn vị',
        prompt: `${m},${d} m = ? cm`,
        answer: m * 100 + d * 10,
        unit: 'cm',
        explanation: `1 m = 100 cm nên ${m},${d} m = ${m * 100 + d * 10} cm.`,
      };
    },
    (r) => {
      const a = int(r, 3, 12), b = int(r, 3, 12), c = int(r, 2, 10);
      return {
        topic: 'Thể tích hình hộp chữ nhật',
        prompt: `Hình hộp chữ nhật có chiều dài ${a} cm, chiều rộng ${b} cm, chiều cao ${c} cm. Tính thể tích (cm³).`,
        answer: a * b * c,
        unit: 'cm³',
        explanation: `V = dài × rộng × cao = ${a} × ${b} × ${c} = ${a * b * c} (cm³).`,
      };
    },
  ],
};

function buildMath(grade: Grade, seed: number, rand: Rand): Question[] {
  const gens = GENS[grade];
  const order = [...shuffle(gens, rand), ...shuffle(gens, rand)].slice(0, 10);
  return order.map((gen, i) => {
    const g = gen(rand);
    const answer = String(g.answer);
    return {
      id: `qm${grade}-${seed}-${i}`,
      type: 'fill',
      prompt: g.prompt,
      correctAnswer: answer,
      acceptedAnswers: answer.includes(',') ? [answer.replace(',', '.')] : undefined,
      unitHint: g.unit,
      explanation: g.explanation,
      points: 1,
      level: 'Thông hiểu',
      topicTag: g.topic,
    } satisfies Question;
  });
}

function buildEnglish(grade: Grade, seed: number, rand: Rand, source: ExamPaper[]): Question[] {
  const pool = source
    .filter((e) => e.track === 'english' && (e.grade === grade || e.grade === grade - 1))
    .flatMap((e) => e.questions);
  const own = shuffle(pool.filter((q) => q.id.startsWith(`en${grade}`)), rand);
  const lower = shuffle(pool.filter((q) => !q.id.startsWith(`en${grade}`)), rand);
  // Ưu tiên câu của đúng lớp (7 câu), thêm 3 câu ôn lớp dưới.
  const picked = [...own.slice(0, lower.length ? 7 : 10), ...lower.slice(0, 3)];
  return shuffle(picked, rand).map((q, i) => ({ ...q, id: `qe${grade}-${seed}-${i}-${q.id}`, points: 1 }));
}

export function buildQuickPractice(
  subject: QuickSubject,
  grade: Grade,
  seed: number,
  source: ExamPaper[]
): ExamPaper | null {
  const rand = mulberry32(seed * 7919 + grade * 31 + { math: 1, en: 2, vi: 3 }[subject]);
  const questions =
    subject === 'math'
      ? buildMath(grade, seed, rand)
      : subject === 'vi'
      ? buildVietnamese(grade, seed, rand)
      : buildEnglish(grade, seed, rand, source);
  if (questions.length === 0) return null;
  return {
    id: makeQuickId(subject, grade, seed),
    title: `Luyện nhanh ${QUICK_NAMES[subject]} lớp ${grade} • #${seed}`,
    subtitle: '10 câu • chấm điểm ngay từng câu',
    grade,
    track: ({ math: 'moet-math', vi: 'moet-vietnamese', en: 'english' } as const)[subject],
    term: 'practice',
    textbooks: ['kntt', 'ctst', 'cd'],
    durationMinutes: 15,
    totalPoints: 10,
    yearTag: 'Luyện nhanh',
    isBilingual: subject === 'en',
    isQuickPractice: true,
    curriculumNote:
      subject === 'math'
        ? `Đề 10 câu sinh tự động theo các mạch kiến thức Toán lớp ${grade}. Bấm "Tạo đề mới" để luyện tiếp không giới hạn.`
        : subject === 'vi'
        ? `Đề 10 câu chính tả, từ loại, nghĩa của từ và thành ngữ cho lớp ${grade}.`
        : `Đề 10 câu rút ngẫu nhiên từ ngân hàng Tiếng Anh lớp ${grade}${grade > 2 ? ` (kèm 3 câu ôn lớp ${grade - 1})` : ''}.`,
    questions,
  };
}
