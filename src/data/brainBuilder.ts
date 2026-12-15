import type { ExamPaper, Grade, Question } from '../types/exam';
import { int, mulberry32, pick, shuffle, type Rand } from './quickPracticeBuilder';

/**
 * "Thử thách tư duy mỗi ngày": 5 câu đố sinh theo ngày (cùng ngày, cùng lớp → cùng đề),
 * mỗi câu có gợi ý từng bước để con tự suy luận thay vì xem ngay đáp án.
 * Dạng bài bám các chuyên đề Toán tư duy tiểu học: quy luật dãy số, suy luận, giả thiết tạm,
 * hiệu số tuổi không đổi, trồng cây – cưa gỗ, đếm tổ hợp, lịch – thứ ngày.
 */

const BRAIN_ID_RE = /^brain-p([2-5])-(\d{8})$/;

export function makeBrainId(grade: Grade, day: number): string {
  return `brain-p${grade}-${day}`;
}

export function parseBrainId(id: string): { grade: Grade; day: number } | null {
  const m = id.match(BRAIN_ID_RE);
  return m ? { grade: Number(m[1]) as Grade, day: Number(m[2]) } : null;
}

interface Puzzle {
  topic: string;
  prompt: string;
  answer: string;
  options?: string[];
  unit?: string;
  hints: string[];
  explanation: string;
}

type PuzzleGen = (r: Rand, g: Grade) => Puzzle;

const NAMES = ['An', 'Bình', 'Chi', 'Dũng', 'Hà', 'Khang', 'Linh', 'Minh', 'Nga', 'Phúc', 'Quân', 'Thảo'];
const WEEKDAYS = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'];

function mcq(correct: string, distractors: string[], r: Rand): { options: string[]; answer: string } {
  const options = shuffle([correct, ...distractors.filter((d) => d !== correct)].slice(0, 4), r);
  return { options, answer: String(options.indexOf(correct)) };
}

const sequence: PuzzleGen = (r, g) => {
  const kinds = g <= 3 ? ['add', 'alt', 'sub'] : ['alt', 'grow', 'double', 'square'];
  const kind = pick(r, kinds);
  let terms: number[] = [];
  let next = 0;
  let hints: string[] = [];
  let rule = '';
  if (kind === 'add' || kind === 'sub') {
    const d = int(r, 2, g === 2 ? 5 : 9);
    const s = kind === 'add' ? int(r, 1, 20) : int(r, 60, 99);
    const step = kind === 'add' ? d : -d;
    terms = Array.from({ length: 5 }, (_, i) => s + i * step);
    next = s + 5 * step;
    rule = `mỗi số ${kind === 'add' ? 'hơn' : 'kém'} số đứng trước ${d} đơn vị`;
    hints = ['So sánh hai số đứng liền nhau: số sau hơn hay kém số trước bao nhiêu?', `Đúng rồi: ${rule}.`];
  } else if (kind === 'alt') {
    const a = int(r, 1, 6);
    let b = int(r, 2, 9);
    if (b === a) b++;
    const s = int(r, 1, 15);
    terms = [s];
    for (let i = 0; i < 4; i++) terms.push(terms[i] + (i % 2 === 0 ? a : b));
    next = terms[4] + a;
    rule = `xen kẽ cộng ${a}, cộng ${b}`;
    hints = ['Tính hiệu giữa từng cặp số liền nhau. Các hiệu có giống nhau không?', `Các hiệu lần lượt là ${a}, ${b}, ${a}, ${b}... Vậy bước tiếp theo là cộng mấy?`];
  } else if (kind === 'grow') {
    const d = int(r, 1, 4);
    const s = int(r, 1, 12);
    terms = [s];
    for (let i = 0; i < 4; i++) terms.push(terms[i] + d + i);
    next = terms[4] + d + 4;
    rule = `khoảng cách tăng dần: +${d}, +${d + 1}, +${d + 2}, +${d + 3}, +${d + 4}`;
    hints = ['Viết hiệu giữa các số liền nhau ra giấy nháp.', 'Các hiệu không bằng nhau mà tăng dần đều — mỗi lần tăng thêm 1.'];
  } else if (kind === 'double') {
    const s = int(r, 1, 5);
    terms = Array.from({ length: 5 }, (_, i) => s * 2 ** i);
    next = s * 32;
    rule = 'mỗi số gấp đôi số đứng trước';
    hints = ['Các số tăng rất nhanh — thử xem số sau GẤP mấy lần số trước.', `${terms[1]} : ${terms[0]} = 2, ${terms[2]} : ${terms[1]} = 2...`];
  } else {
    const k = int(r, 1, 5);
    terms = Array.from({ length: 5 }, (_, i) => (k + i) ** 2);
    next = (k + 5) ** 2;
    rule = `đó là các số ${k} × ${k}, ${k + 1} × ${k + 1}, ... (số chính phương)`;
    hints = ['Thử viết mỗi số thành tích của hai số GIỐNG NHAU, ví dụ 9 = 3 × 3.', `${terms[0]} = ${k} × ${k}, ${terms[1]} = ${k + 1} × ${k + 1}...`];
  }
  return {
    topic: 'Quy luật dãy số',
    prompt: `Tìm số tiếp theo của dãy số:\n${terms.join(', ')}, ?`,
    answer: String(next),
    hints,
    explanation: `Quy luật: ${rule}. Số tiếp theo là ${next}.`,
  };
};

const balance: PuzzleGen = (r, g) => {
  const A = pick(r, ['🍉', '🍍', '🎃']);
  const B = pick(r, ['🍎', '🍐', '🍊']);
  const C = pick(r, ['🍒', '🍓', '🥜']);
  const a = int(r, 2, g <= 2 ? 3 : 4);
  const b = int(r, 2, g <= 2 ? 3 : 5);
  const k = g <= 2 ? 1 : int(r, 2, 3);
  return {
    topic: 'Cân thăng bằng',
    prompt: `Trên chiếc cân thăng bằng:\n• 1 ${A} nặng bằng ${a} ${B}\n• 1 ${B} nặng bằng ${b} ${C}\nHỏi ${k} ${A} nặng bằng bao nhiêu ${C}?`,
    answer: String(k * a * b),
    unit: C,
    hints: [
      `Đổi ${A} ra ${B} trước: 1 ${A} = ${a} ${B}.`,
      `Mỗi ${B} lại bằng ${b} ${C}. Vậy 1 ${A} = ${a} × ${b} = ${a * b} ${C}.`,
    ],
    explanation: `1 ${A} = ${a} ${B} = ${a} × ${b} = ${a * b} ${C}. Vậy ${k} ${A} = ${k} × ${a * b} = ${k * a * b} ${C}.`,
  };
};

const legs: PuzzleGen = (r, g) => {
  if (g === 2) {
    const c = int(r, 2, 6), d = int(r, 1, 5);
    return {
      topic: 'Đếm chân con vật',
      prompt: `Trong sân có ${c} con gà 🐔 và ${d} con chó 🐶. Hỏi có tất cả bao nhiêu cái chân?`,
      answer: String(2 * c + 4 * d),
      unit: 'chân',
      hints: ['Mỗi con gà có 2 chân, mỗi con chó có 4 chân.', `Chân gà: ${c} × 2 = ${2 * c}. Giờ tính chân chó rồi cộng lại nhé.`],
      explanation: `Chân gà: ${c} × 2 = ${2 * c}. Chân chó: ${d} × 4 = ${4 * d}. Tổng: ${2 * c + 4 * d} chân.`,
    };
  }
  const c = int(r, 3, 12), d = int(r, 2, 10), n = c + d, L = 2 * c + 4 * d;
  return {
    topic: 'Giả thiết tạm',
    prompt: `Vừa gà 🐔 vừa chó 🐶 có tất cả ${n} con và ${L} cái chân. Hỏi có bao nhiêu con chó?`,
    answer: String(d),
    unit: 'con',
    hints: [
      `Thử tưởng tượng: nếu tất cả ${n} con đều là gà thì có bao nhiêu chân?`,
      `Tất cả là gà thì có ${n} × 2 = ${2 * n} chân, còn thiếu ${L} − ${2 * n} = ${L - 2 * n} chân. Mỗi con chó nhiều hơn con gà 2 chân...`,
    ],
    explanation: `Giả sử toàn là gà: ${n} × 2 = ${2 * n} chân, thiếu ${L - 2 * n} chân. Mỗi lần thay 1 gà bằng 1 chó tăng 2 chân, nên số chó = ${L - 2 * n} : 2 = ${d} con.`,
  };
};

const age: PuzzleGen = (r, g) => {
  if (g <= 3) {
    if (r() < 0.5) {
      const [A, B] = shuffle(NAMES, r);
      const x = int(r, 2, 7), y = int(r, 3, 10);
      return {
        topic: 'Hiệu số tuổi không đổi',
        prompt: `Năm nay anh ${A} hơn em ${B} ${x} tuổi. Hỏi ${y} năm nữa anh ${A} hơn em ${B} bao nhiêu tuổi?`,
        answer: String(x),
        unit: 'tuổi',
        hints: ['Mỗi năm trôi qua, anh thêm mấy tuổi? Em thêm mấy tuổi?', 'Cả hai cùng thêm tuổi như nhau, vậy khoảng cách tuổi có thay đổi không?'],
        explanation: `Mỗi năm cả hai đều thêm 1 tuổi, nên anh luôn hơn em ${x} tuổi — bao nhiêu năm nữa cũng vậy. Câu này "bẫy" ở số ${y}!`,
      };
    }
    const c = int(r, 5, 9), m = c + int(r, 22, 30), k = int(r, 3, 8);
    return {
      topic: 'Hiệu số tuổi không đổi',
      prompt: `Năm nay con ${c} tuổi, mẹ ${m} tuổi. Hỏi khi con ${c + k} tuổi thì mẹ bao nhiêu tuổi?`,
      answer: String(m + k),
      unit: 'tuổi',
      hints: [`Từ ${c} tuổi đến ${c + k} tuổi là thêm bao nhiêu năm?`, `Sau ${k} năm, mẹ cũng thêm ${k} tuổi.`],
      explanation: `Con thêm ${k} tuổi thì mẹ cũng thêm ${k} tuổi: ${m} + ${k} = ${m + k} tuổi.`,
    };
  }
  const k = pick(r, [3, 4]);
  const F = k === 3 ? int(r, 10, 16) : int(r, 9, 12);
  const D = (k - 1) * F, y = int(r, 2, 6), C = F - y, M = C + D;
  return {
    topic: 'Bài toán tuổi',
    prompt: `Năm nay mẹ ${M} tuổi, con ${C} tuổi. Hỏi sau bao nhiêu năm nữa tuổi mẹ gấp ${k} lần tuổi con?`,
    answer: String(y),
    unit: 'năm',
    hints: [
      `Mẹ hơn con ${M} − ${C} = ${D} tuổi, và hiệu này không bao giờ thay đổi.`,
      `Khi tuổi mẹ gấp ${k} lần tuổi con, mẹ hơn con ${k} − 1 = ${k - 1} lần tuổi con. Vậy tuổi con lúc đó = ${D} : ${k - 1}.`,
    ],
    explanation: `Hiệu số tuổi luôn là ${D}. Lúc tuổi mẹ gấp ${k} lần thì tuổi con = ${D} : (${k} − 1) = ${F} tuổi. Cần thêm ${F} − ${C} = ${y} năm.`,
  };
};

const counting: PuzzleGen = (r, g) => {
  if (g === 2) {
    if (r() < 0.5) {
      const n = int(r, 3, 9);
      return {
        topic: 'Cưa gỗ',
        prompt: `Bác thợ mộc cưa một khúc gỗ thành ${n} đoạn. Hỏi bác phải cưa mấy lần?`,
        answer: String(n - 1),
        unit: 'lần',
        hints: ['Thử với số nhỏ: cưa thành 2 đoạn thì cần mấy nhát cưa?', 'Số lần cưa luôn ít hơn số đoạn 1 lần.'],
        explanation: `Mỗi nhát cưa tạo thêm 1 đoạn. Từ 1 khúc thành ${n} đoạn cần ${n} − 1 = ${n - 1} lần cưa.`,
      };
    }
    const n = int(r, 8, 20), p = int(r, 2, n - 2);
    const name = pick(r, NAMES);
    return {
      topic: 'Xếp hàng',
      prompt: `Lớp xếp một hàng dọc có ${n} bạn. ${name} đứng thứ ${p} tính từ đầu hàng. Hỏi ${name} đứng thứ mấy tính từ cuối hàng?`,
      answer: String(n - p + 1),
      hints: [`Phía trước ${name} có ${p - 1} bạn. Vậy phía sau ${name} có bao nhiêu bạn?`, `Phía sau có ${n} − ${p} = ${n - p} bạn, cộng thêm chính ${name} nữa.`],
      explanation: `Sau ${name} có ${n - p} bạn, nên tính từ cuối ${name} đứng thứ ${n - p} + 1 = ${n - p + 1}.`,
    };
  }
  if (g === 3) {
    const d = pick(r, [2, 3, 4, 5]), k = int(r, 5, 15);
    return {
      topic: 'Trồng cây',
      prompt: `Người ta trồng cây 🌳 một bên đường dài ${d * k} m, cứ ${d} m trồng một cây, hai đầu đường đều có cây. Hỏi trồng tất cả bao nhiêu cây?`,
      answer: String(k + 1),
      unit: 'cây',
      hints: [`Đường dài ${d * k} m chia thành bao nhiêu khoảng ${d} m?`, 'Vẽ thử đường có 2 khoảng: có mấy cây? Số cây = số khoảng + 1 (vì hai đầu đều có cây).'],
      explanation: `Số khoảng: ${d * k} : ${d} = ${k}. Hai đầu đều trồng nên số cây = ${k} + 1 = ${k + 1} cây.`,
    };
  }
  const n = int(r, 5, 10);
  return {
    topic: 'Đếm bắt tay',
    prompt: `Có ${n} bạn gặp nhau, mỗi bạn đều bắt tay mỗi bạn khác đúng 1 lần. Hỏi có tất cả bao nhiêu cái bắt tay?`,
    answer: String((n * (n - 1)) / 2),
    hints: [`Mỗi bạn bắt tay với ${n - 1} bạn còn lại. ${n} bạn thì đếm được ${n} × ${n - 1} = ${n * (n - 1)} lượt.`, 'Nhưng cái bắt tay giữa A và B bị đếm 2 lần (A–B và B–A)!'],
    explanation: `${n} × ${n - 1} = ${n * (n - 1)} lượt, mỗi cái bắt tay bị đếm 2 lần: ${n * (n - 1)} : 2 = ${(n * (n - 1)) / 2} cái.`,
  };
};

const RELATIONS = [
  { more: 'cao hơn', less: 'thấp hơn', most: 'cao nhất', least: 'thấp nhất', order: 'từ cao đến thấp' },
  { more: 'nặng hơn', less: 'nhẹ hơn', most: 'nặng nhất', least: 'nhẹ nhất', order: 'từ nặng đến nhẹ' },
  { more: 'chạy nhanh hơn', less: 'chạy chậm hơn', most: 'chạy nhanh nhất', least: 'chạy chậm nhất', order: 'từ nhanh đến chậm' },
];

const logicOrder: PuzzleGen = (r, g) => {
  const n = g <= 3 ? 3 : 4;
  const people = shuffle(NAMES, r).slice(0, n); // index 0 = "most"
  const rel = pick(r, RELATIONS);
  const facts = shuffle(
    people.slice(0, -1).map((p, i) =>
      r() < 0.5 ? `${p} ${rel.more} ${people[i + 1]}.` : `${people[i + 1]} ${rel.less} ${p}.`
    ),
    r
  );
  let askIdx = 0;
  let askText = rel.most;
  if (n === 4) {
    const choice = int(r, 0, 2);
    askIdx = [0, 1, 3][choice];
    askText = [rel.most, `${rel.most.replace(' nhất', '')} thứ hai`, rel.least][choice];
  } else if (r() < 0.5) {
    askIdx = n - 1;
    askText = rel.least;
  }
  const { options, answer } = mcq(people[askIdx], shuffle(people, r), r);
  return {
    topic: 'Suy luận logic',
    prompt: `${facts.join('\n')}\nHỏi bạn nào ${askText}?`,
    answer,
    options,
    hints: [`Hãy viết tên các bạn thành một hàng ${rel.order} ra giấy nháp.`, `Gợi ý: ${people[0]} đứng đầu hàng. Nối dần các câu còn lại vào.`],
    explanation: `Xếp ${rel.order}: ${people.join(' → ')}. Vậy bạn ${askText} là ${people[askIdx]}.`,
  };
};

const symbols: PuzzleGen = (r, g) => {
  const [X, Y, Z] = shuffle(['⭐', '🌙', '☀️', '🍎', '🐟', '🎈'], r);
  const a = int(r, 2, 9), b = int(r, 1, 9), c = int(r, 2, 9);
  if (g === 2) {
    return {
      topic: 'Tìm số ẩn',
      prompt: `Mỗi hình là một số:\n${X} + ${X} = ${2 * a}\n${X} + ${Y} = ${a + b}\nHỏi ${Y} = ?`,
      answer: String(b),
      hints: [`Bắt đầu từ dòng chỉ có MỘT loại hình: ${X} + ${X} = ${2 * a}.`, `${X} = ${a}. Thay vào dòng hai: ${a} + ${Y} = ${a + b}.`],
      explanation: `${X} = ${2 * a} : 2 = ${a}; ${Y} = ${a + b} − ${a} = ${b}.`,
    };
  }
  if (g === 3) {
    return {
      topic: 'Tìm số ẩn',
      prompt: `Mỗi hình là một số:\n${X} + ${X} + ${X} = ${3 * a}\n${X} + ${Y} = ${a + b}\n${Y} + ${Z} = ${b + c}\nHỏi ${Z} = ?`,
      answer: String(c),
      hints: [`Dòng đầu chỉ có ${X}: ba ${X} bằng ${3 * a}, vậy một ${X} bằng bao nhiêu?`, `${X} = ${a}, nên ${Y} = ${a + b} − ${a} = ${b}. Giờ dùng dòng ba nhé.`],
      explanation: `${X} = ${3 * a} : 3 = ${a}; ${Y} = ${a + b} − ${a} = ${b}; ${Z} = ${b + c} − ${b} = ${c}.`,
    };
  }
  const b2 = b + 1;
  return {
    topic: 'Tìm số ẩn',
    prompt: `Mỗi hình là một số:\n${X} × ${X} = ${a * a}\n${X} + ${Y} = ${a + b2}\n${Y} × ${Z} = ${b2 * c}\nHỏi ${Z} = ?`,
    answer: String(c),
    hints: [`Số nào nhân với chính nó được ${a * a}?`, `${X} = ${a}, nên ${Y} = ${a + b2} − ${a} = ${b2}. Dòng ba: ${b2} × ${Z} = ${b2 * c}.`],
    explanation: `${X} = ${a} (vì ${a} × ${a} = ${a * a}); ${Y} = ${b2}; ${Z} = ${b2 * c} : ${b2} = ${c}.`,
  };
};

const digits: PuzzleGen = (r, g) => {
  if (g <= 3) {
    const pool = shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8, 9], r).slice(0, 3);
    let count = 0;
    const list: number[] = [];
    for (const t of pool) for (const u of pool) if (t !== 0 && t !== u) { count++; list.push(t * 10 + u); }
    const hasZero = pool.includes(0);
    return {
      topic: 'Lập số',
      prompt: `Từ ba chữ số ${pool.join(', ')} có thể lập được bao nhiêu số có hai chữ số khác nhau?`,
      answer: String(count),
      unit: 'số',
      hints: [
        hasZero ? 'Chú ý: chữ số 0 KHÔNG được đứng ở hàng chục!' : 'Chọn chữ số hàng chục trước, rồi chọn hàng đơn vị khác chữ số đó.',
        'Viết ra hết các số theo thứ tự hàng chục từ bé đến lớn để không sót, không trùng.',
      ],
      explanation: `Các số lập được: ${list.sort((x, y) => x - y).join(', ')} — tất cả ${count} số.`,
    };
  }
  const S = int(r, 5, 15);
  const list: number[] = [];
  for (let t = 1; t <= 9; t++) for (let u = 0; u <= 9; u++) if (t + u === S) list.push(t * 10 + u);
  return {
    topic: 'Đếm số',
    prompt: `Có bao nhiêu số có hai chữ số mà tổng hai chữ số của nó bằng ${S}?`,
    answer: String(list.length),
    unit: 'số',
    hints: ['Gọi chữ số hàng chục là a (từ 1 đến 9), hàng đơn vị là b (từ 0 đến 9).', `Với mỗi a, b = ${S} − a. Chỉ nhận khi b nằm trong khoảng 0 đến 9.`],
    explanation: `Các số đó là: ${list.join(', ')} — có ${list.length} số.`,
  };
};

const calendar: PuzzleGen = (r, g) => {
  const start = int(r, 0, 6);
  let n: number;
  let prompt: string;
  if (g <= 3) {
    n = int(r, 8, 20);
    prompt = `Hôm nay là ${WEEKDAYS[start]}. Hỏi ${n} ngày nữa là thứ mấy?`;
  } else {
    const d = int(r, 15, 31);
    n = d - 1;
    prompt = `Ngày 1 tháng 5 năm nay là ${WEEKDAYS[start]}. Hỏi ngày ${d} tháng 5 cùng năm là thứ mấy?`;
  }
  const correct = WEEKDAYS[(start + n) % 7];
  const { options, answer } = mcq(correct, shuffle(WEEKDAYS, r).slice(0, 4), r);
  const q = Math.floor(n / 7), rem = n % 7;
  return {
    topic: 'Lịch – thứ ngày',
    prompt,
    answer,
    options,
    hints: ['Cứ đúng 7 ngày (1 tuần) thì lại quay về đúng thứ đó.', `${n} ngày = ${q} tuần và ${rem} ngày. Chỉ cần đếm thêm ${rem} ngày từ ${WEEKDAYS[start]}.`],
    explanation: `${n} = 7 × ${q} + ${rem}. Sau ${q} tuần vẫn là ${WEEKDAYS[start]}, đếm thêm ${rem} ngày được ${correct}.`,
  };
};

const GENERATORS: PuzzleGen[] = [sequence, balance, legs, age, counting, logicOrder, symbols, digits, calendar];

export function buildBrainChallenge(grade: Grade, day: number): ExamPaper {
  const rand = mulberry32(day * 13 + grade * 101);
  const gens = shuffle(GENERATORS, rand).slice(0, 5);
  const questions: Question[] = gens.map((gen, i) => {
    const p = gen(rand, grade);
    return {
      id: `br${grade}-${day}-${i}`,
      type: p.options ? 'mcq' : 'fill',
      prompt: p.prompt,
      options: p.options,
      correctAnswer: p.answer,
      unitHint: p.unit,
      hints: p.hints,
      explanation: p.explanation,
      points: 2,
      level: grade <= 3 ? 'Vận dụng' : 'Vận dụng cao',
      topicTag: p.topic,
    };
  });
  const s = String(day);
  return {
    id: makeBrainId(grade, day),
    title: `Thử thách tư duy ${s.slice(6)}/${s.slice(4, 6)} • Lớp ${grade}`,
    subtitle: '5 câu đố • có gợi ý từng bước',
    grade,
    track: 'archimedes',
    term: 'practice',
    durationMinutes: 20,
    totalPoints: 10,
    yearTag: 'Mỗi ngày',
    isQuickPractice: true,
    curriculumNote:
      'Mỗi ngày một bộ 5 câu đố tư duy mới. Hãy thử tự nghĩ trước — bí quá thì mở "Gợi ý" từng bước, đừng vội xem đáp án nhé!',
    questions,
  };
}
