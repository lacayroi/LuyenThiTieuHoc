import type { Grade, Question } from '../types/exam';

/** Ngân hàng nhỏ để sinh câu Luyện nhanh Tiếng Việt: chính tả, từ loại, từ trái/cùng nghĩa, thành ngữ. */

type Band = 'low' | 'high';

/** [viết đúng, viết sai] */
const SPELLING: Record<Band, [string, string][]> = {
  low: [
    ['cây tre', 'cây che'], ['con trâu', 'con châu'], ['chăm chỉ', 'trăm chỉ'], ['quả chanh', 'quả tranh'],
    ['ngôi sao', 'ngôi xao'], ['hoa sen', 'hoa xen'], ['xe đạp', 'se đạp'], ['quyển sách', 'quyển xách'],
    ['dòng sông', 'dòng xông'], ['màu xanh', 'màu sanh'], ['làng quê', 'nàng quê'], ['quả na', 'quả la'],
    ['hoa lan', 'hoa nan'], ['mùa nắng', 'mùa lắng'], ['cái kéo', 'cái céo'], ['con kiến', 'con ciến'],
    ['nghỉ ngơi', 'ngỉ ngơi'], ['bắp ngô', 'bắp nghô'], ['gia đình', 'da đình'], ['đôi giày', 'đôi dày'],
    ['suy nghĩ', 'suy ngĩ'], ['ghế đá', 'gế đá'], ['nhà ga', 'nhà gha'], ['chim sẻ', 'chim xẻ'],
  ],
  high: [
    ['xuất sắc', 'suất sắc'], ['sơ suất', 'sơ xuất'], ['bổ sung', 'bổ xung'], ['chỉn chu', 'chỉnh chu'],
    ['trau chuốt', 'chau chuốt'], ['chân thành', 'trân thành'], ['trân trọng', 'chân trọng'],
    ['giấu giếm', 'dấu diếm'], ['dành dụm', 'giành dụm'], ['rành mạch', 'dành mạch'], ['lãng mạn', 'lãng mạng'],
    ['sum họp', 'xum họp'], ['xúc động', 'súc động'], ['sản xuất', 'sản suất'], ['nền nếp', 'lền lếp'],
    ['chẩn đoán', 'chuẩn đoán'], ['trí tuệ', 'chí tuệ'], ['xán lạn', 'sáng lạng'], ['truyền thống', 'chuyền thống'],
  ],
};

const ANTONYMS: Record<Band, [string, string][]> = {
  low: [
    ['cao', 'thấp'], ['nhanh', 'chậm'], ['vui', 'buồn'], ['ngày', 'đêm'], ['nóng', 'lạnh'], ['dài', 'ngắn'],
    ['sạch', 'bẩn'], ['già', 'trẻ'], ['chăm chỉ', 'lười biếng'], ['đóng', 'mở'], ['trong', 'ngoài'], ['trắng', 'đen'],
    ['rộng', 'hẹp'], ['khỏe', 'yếu'], ['mới', 'cũ'], ['ướt', 'khô'],
  ],
  high: [
    ['đoàn kết', 'chia rẽ'], ['dũng cảm', 'hèn nhát'], ['thật thà', 'dối trá'], ['tiết kiệm', 'lãng phí'],
    ['khiêm tốn', 'kiêu ngạo'], ['hòa bình', 'chiến tranh'], ['lạc quan', 'bi quan'], ['cẩn thận', 'cẩu thả'],
    ['thắng lợi', 'thất bại'], ['tập trung', 'phân tán'], ['rộng rãi', 'chật hẹp'], ['yên tĩnh', 'ồn ào'],
  ],
};

const SYNONYMS: Record<Band, [string, string][]> = {
  low: [
    ['siêng năng', 'chăm chỉ'], ['to', 'lớn'], ['xinh', 'đẹp'], ['mẹ', 'má'], ['bố', 'ba'], ['nhìn', 'ngó'],
    ['vui vẻ', 'vui mừng'], ['tặng', 'biếu'], ['lợn', 'heo'], ['bát', 'chén'], ['ngô', 'bắp'], ['dứa', 'thơm'],
  ],
  high: [
    ['Tổ quốc', 'đất nước'], ['nhân hậu', 'hiền từ'], ['can đảm', 'gan dạ'], ['trẻ em', 'thiếu nhi'],
    ['mênh mông', 'bao la'], ['trung thực', 'thật thà'], ['thông minh', 'sáng dạ'], ['chăm chỉ', 'cần cù'],
    ['giúp đỡ', 'hỗ trợ'], ['kiến thiết', 'xây dựng'],
  ],
};

const NOUNS = ['bác sĩ', 'cái bàn', 'con mèo', 'dòng sông', 'ngôi nhà', 'học sinh', 'quyển vở', 'bông hoa', 'cây cầu', 'đám mây'];
const VERBS = ['chạy', 'viết', 'hát', 'nhảy', 'đọc', 'bơi', 'nấu', 'quét', 'trồng', 'vẽ'];
const ADJECTIVES = ['xanh', 'cao', 'ngọt', 'đẹp', 'dài', 'thơm', 'mềm', 'tròn', 'nhanh', 'hiền'];

const WORD_CLASSES: Record<Band, { ask: string; words: string[]; name: string }[]> = {
  low: [
    { ask: 'từ chỉ sự vật', name: 'chỉ sự vật (người, đồ vật, con vật, cây cối...)', words: NOUNS },
    { ask: 'từ chỉ hoạt động', name: 'chỉ hoạt động', words: VERBS },
    { ask: 'từ chỉ đặc điểm', name: 'chỉ đặc điểm (màu sắc, hình dáng, tính chất...)', words: ADJECTIVES },
  ],
  high: [
    { ask: 'danh từ', name: 'danh từ (từ chỉ sự vật)', words: NOUNS },
    { ask: 'động từ', name: 'động từ (từ chỉ hoạt động, trạng thái)', words: VERBS },
    { ask: 'tính từ', name: 'tính từ (từ chỉ đặc điểm, tính chất)', words: ADJECTIVES },
  ],
};

/** [phần đầu, phần còn thiếu, ý nghĩa] */
const PROVERBS: Record<Band, [string, string, string][]> = {
  low: [
    ['Có công mài sắt, có ngày', 'nên kim', 'Kiên trì thì việc khó cũng thành công.'],
    ['Ăn quả nhớ kẻ', 'trồng cây', 'Biết ơn người đã giúp mình.'],
    ['Gần mực thì đen, gần đèn thì', 'sáng', 'Ở gần người tốt sẽ học được điều tốt.'],
    ['Đói cho sạch, rách cho', 'thơm', 'Dù nghèo khó vẫn giữ mình trong sạch.'],
    ['Đi một ngày đàng, học một', 'sàng khôn', 'Đi nhiều sẽ học được nhiều điều hay.'],
    ['Công cha như núi', 'Thái Sơn', 'Công ơn cha to lớn như núi cao.'],
  ],
  high: [
    ['Uống nước nhớ', 'nguồn', 'Biết ơn những người đi trước.'],
    ['Lá lành đùm', 'lá rách', 'Người đủ đầy giúp đỡ người khó khăn.'],
    ['Một con ngựa đau, cả tàu', 'bỏ cỏ', 'Biết thương yêu, chia sẻ với nhau.'],
    ['Tốt gỗ hơn tốt', 'nước sơn', 'Phẩm chất quý hơn vẻ bề ngoài.'],
    ['Thất bại là mẹ', 'thành công', 'Thất bại cho ta bài học để thành công.'],
    ['Một cây làm chẳng nên non, ba cây chụm lại nên', 'hòn núi cao', 'Đoàn kết tạo nên sức mạnh.'],
  ],
};

const REDUPLICATIVES = ['lung linh', 'long lanh', 'xinh xắn', 'rì rào', 'lấp lánh', 'thoang thoảng', 'khanh khách', 'mập mạp'];
const COMPOUNDS = ['xe đạp', 'bút chì', 'bánh mì', 'cây bàng', 'quần áo', 'sách vở', 'nhà cửa', 'máy bay'];

function shuffle<T>(items: readonly T[], rand: () => number): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

interface Draft {
  topic: string;
  prompt: string;
  right: string;
  wrong: string[];
  explanation: string;
}

export function buildVietnamese(grade: Grade, seed: number, rand: () => number): Question[] {
  const band: Band = grade <= 3 ? 'low' : 'high';
  const drafts: Draft[] = [];

  const spelling = shuffle(SPELLING[band], rand);
  for (let i = 0; i < 3; i++) {
    const [right, bad] = spelling[i];
    drafts.push({
      topic: 'Chính tả',
      prompt: 'Từ nào viết ĐÚNG chính tả?',
      right,
      wrong: [bad, ...spelling.slice(3 + i * 2, 5 + i * 2).map((p) => p[1])],
      explanation: `Viết đúng là "${right}", không viết "${bad}".`,
    });
  }

  const pairs = (list: [string, string][], count: number, topic: string, ask: string, verb: string) => {
    const picked = shuffle(list, rand);
    for (let i = 0; i < count; i++) {
      const [word, right] = picked[i];
      drafts.push({
        topic,
        prompt: `Từ nào ${ask} với từ "${word}"?`,
        right,
        wrong: picked.slice(count + i * 3, count + i * 3 + 3).map((p) => p[1]),
        explanation: `"${word}" ${verb} với "${right}".`,
      });
    }
  };
  pairs(ANTONYMS[band], 2, 'Từ trái nghĩa', 'trái nghĩa', 'trái nghĩa');
  pairs(SYNONYMS[band], 1, 'Từ cùng nghĩa', 'có nghĩa giống hoặc gần giống', 'có nghĩa giống hoặc gần giống');

  const classes = shuffle(WORD_CLASSES[band], rand);
  const classCount = band === 'low' ? 3 : 2;
  for (let i = 0; i < classCount; i++) {
    const cls = classes[i];
    const right = shuffle(cls.words, rand)[0];
    const others = shuffle(WORD_CLASSES[band].filter((c) => c !== cls).flatMap((c) => c.words), rand);
    drafts.push({
      topic: 'Từ loại',
      prompt: `Từ nào là ${cls.ask}?`,
      right,
      wrong: others.slice(0, 3),
      explanation: `"${right}" là từ ${cls.name}.`,
    });
  }

  const proverbs = shuffle(PROVERBS[band], rand);
  drafts.push({
    topic: 'Thành ngữ, tục ngữ',
    prompt: `Điền tiếp vào chỗ trống: "${proverbs[0][0]} ..."`,
    right: proverbs[0][1],
    wrong: proverbs.slice(1, 4).map((p) => p[1]),
    explanation: `"${proverbs[0][0]} ${proverbs[0][1]}". ${proverbs[0][2]}`,
  });

  if (band === 'high') {
    const right = shuffle(REDUPLICATIVES, rand)[0];
    drafts.push({
      topic: 'Từ láy, từ ghép',
      prompt: 'Từ nào là từ láy?',
      right,
      wrong: shuffle(COMPOUNDS, rand).slice(0, 3),
      explanation: `"${right}" là từ láy vì các tiếng lặp lại âm đầu hoặc vần. Các từ còn lại là từ ghép.`,
    });
  }

  return shuffle(drafts, rand).map((d, i) => {
    const options = shuffle([d.right, ...d.wrong], rand);
    return {
      id: `qv${grade}-${seed}-${i}`,
      type: 'mcq',
      prompt: d.prompt,
      options,
      correctAnswer: String(options.indexOf(d.right)),
      explanation: d.explanation,
      points: 1,
      level: 'Thông hiểu',
      topicTag: d.topic,
    } satisfies Question;
  });
}
