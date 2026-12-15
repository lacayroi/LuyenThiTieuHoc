import type { Grade } from '../types/exam';

/**
 * Từ vựng Tiếng Anh tiểu học theo chủ đề quen thuộc của chương trình GDPT 2018
 * (các chủ đề xuất hiện trong SGK Tiếng Anh 2–5 hiện hành: màu sắc, con vật, đồ dùng học tập,
 * nghề nghiệp, thời tiết, phương tiện, sức khoẻ...). Mỗi từ có hình emoji, nghĩa và câu mẫu
 * để luyện nghe – nói.
 */

export interface VocabWord {
  id: string;
  en: string;
  vi: string;
  emoji: string;
  example: string;
}

export interface VocabTopic {
  id: string;
  grade: Grade;
  emoji: string;
  title: string;
  titleVi: string;
  words: VocabWord[];
}

type Raw = [en: string, vi: string, emoji: string, example?: string];

const article = (w: string) => (/^[aeiou]/i.test(w) ? `an ${w}` : `a ${w}`);

function topic(grade: Grade, id: string, emoji: string, title: string, titleVi: string, pattern: string, raw: Raw[]): VocabTopic {
  return {
    id: `${grade}-${id}`,
    grade,
    emoji,
    title,
    titleVi,
    words: raw.map(([en, vi, e, ex]) => ({
      id: `${grade}-${id}-${en.toLowerCase().replace(/[^a-z]+/g, '-')}`,
      en,
      vi,
      emoji: e,
      example: ex ?? pattern.replace('{a}', article(en)).replace('{w}', en),
    })),
  };
}

export const VOCAB_TOPICS: VocabTopic[] = [
  // ---------- Lớp 2 ----------
  topic(2, 'colours', '🎨', 'Colours', 'Màu sắc', 'My ball is {w}.', [
    ['red', 'màu đỏ', '🔴'], ['blue', 'màu xanh dương', '🔵'], ['green', 'màu xanh lá', '🟢'], ['yellow', 'màu vàng', '🟡'],
    ['orange', 'màu cam', '🟠'], ['purple', 'màu tím', '🟣'], ['black', 'màu đen', '⚫'], ['white', 'màu trắng', '⚪'],
  ]),
  topic(2, 'animals', '🐾', 'Animals', 'Con vật', 'It is {a}.', [
    ['cat', 'con mèo', '🐱'], ['dog', 'con chó', '🐶'], ['fish', 'con cá', '🐟'], ['bird', 'con chim', '🐦'],
    ['duck', 'con vịt', '🦆'], ['rabbit', 'con thỏ', '🐰'], ['horse', 'con ngựa', '🐴'], ['cow', 'con bò', '🐮'],
  ]),
  topic(2, 'food', '🍎', 'Food & drinks', 'Đồ ăn, thức uống', 'I like {w}.', [
    ['apple', 'quả táo', '🍎', 'I like apples.'], ['banana', 'quả chuối', '🍌', 'I like bananas.'], ['cake', 'bánh ngọt', '🍰'],
    ['milk', 'sữa', '🥛'], ['egg', 'quả trứng', '🥚', 'I have an egg.'], ['bread', 'bánh mì', '🍞'], ['rice', 'cơm', '🍚'], ['juice', 'nước ép', '🧃'],
  ]),
  topic(2, 'toys', '🧸', 'Toys', 'Đồ chơi', 'I have {a}.', [
    ['ball', 'quả bóng', '⚽'], ['kite', 'cái diều', '🪁'], ['car', 'ô tô đồ chơi', '🚗'], ['robot', 'người máy', '🤖'],
    ['teddy bear', 'gấu bông', '🧸'], ['bike', 'xe đạp', '🚲'], ['balloon', 'bóng bay', '🎈'], ['yo-yo', 'con quay yo-yo', '🪀'],
  ]),
  topic(2, 'family', '👪', 'Family', 'Gia đình', 'This is my {w}.', [
    ['mother', 'mẹ', '👩'], ['father', 'bố', '👨'], ['sister', 'chị / em gái', '👧'], ['brother', 'anh / em trai', '👦'],
    ['grandma', 'bà', '👵'], ['grandpa', 'ông', '👴'], ['baby', 'em bé', '👶'], ['friend', 'bạn', '🧒'],
  ]),

  // ---------- Lớp 3 ----------
  topic(3, 'school', '🎒', 'School things', 'Đồ dùng học tập', 'This is my {w}.', [
    ['pen', 'bút mực', '🖊️'], ['pencil', 'bút chì', '✏️'], ['book', 'quyển sách', '📕'], ['ruler', 'thước kẻ', '📏'],
    ['school bag', 'cặp sách', '🎒'], ['notebook', 'quyển vở', '📓'], ['crayon', 'bút sáp màu', '🖍️'], ['scissors', 'cái kéo', '✂️', 'These are my scissors.'],
  ]),
  topic(3, 'body', '🖐️', 'My body', 'Cơ thể', 'Touch your {w}.', [
    ['eye', 'mắt', '👁️'], ['ear', 'tai', '👂'], ['nose', 'mũi', '👃'], ['mouth', 'miệng', '👄'],
    ['hand', 'bàn tay', '✋'], ['foot', 'bàn chân', '🦶'], ['leg', 'chân', '🦵'], ['hair', 'tóc', '💇'],
  ]),
  topic(3, 'hobbies', '🎨', 'Hobbies', 'Sở thích', 'I like {w}.', [
    ['swimming', 'bơi lội', '🏊'], ['singing', 'ca hát', '🎤'], ['dancing', 'nhảy múa', '💃'], ['drawing', 'vẽ', '🎨'],
    ['reading', 'đọc sách', '📖'], ['cooking', 'nấu ăn', '🍳'], ['running', 'chạy bộ', '🏃'], ['skipping', 'nhảy dây', '🪢'],
  ]),
  topic(3, 'house', '🏠', 'My house', 'Ngôi nhà', 'There is {a} in my house.', [
    ['bedroom', 'phòng ngủ', '🛏️'], ['kitchen', 'nhà bếp', '🍽️'], ['bathroom', 'phòng tắm', '🛁'], ['living room', 'phòng khách', '🛋️'],
    ['garden', 'khu vườn', '🌷'], ['window', 'cửa sổ', '🪟'], ['door', 'cửa ra vào', '🚪'], ['lamp', 'cái đèn', '💡'],
  ]),
  topic(3, 'clothes', '👕', 'Clothes', 'Quần áo', 'I like this {w}.', [
    ['T-shirt', 'áo phông', '👕'], ['dress', 'váy liền', '👗'], ['hat', 'mũ', '👒'], ['shoes', 'đôi giày', '👟', 'I like these shoes.'],
    ['socks', 'đôi tất', '🧦', 'My socks are white.'], ['jacket', 'áo khoác', '🧥'], ['jeans', 'quần bò', '👖', 'I like these jeans.'], ['scarf', 'khăn quàng', '🧣'],
  ]),

  // ---------- Lớp 4 ----------
  topic(4, 'jobs', '🧑‍⚕️', 'Jobs', 'Nghề nghiệp', 'She is {a}.', [
    ['doctor', 'bác sĩ', '🧑‍⚕️'], ['teacher', 'giáo viên', '🧑‍🏫'], ['farmer', 'nông dân', '🧑‍🌾'], ['cook', 'đầu bếp', '🧑‍🍳'],
    ['pilot', 'phi công', '🧑‍✈️'], ['police officer', 'cảnh sát', '👮'], ['firefighter', 'lính cứu hoả', '🧑‍🚒'], ['singer', 'ca sĩ', '🧑‍🎤'],
  ]),
  topic(4, 'places', '🏙️', 'Places', 'Địa điểm', "Let's go to the {w}.", [
    ['school', 'trường học', '🏫'], ['hospital', 'bệnh viện', '🏥'], ['park', 'công viên', '🏞️'], ['zoo', 'sở thú', '🦒'],
    ['supermarket', 'siêu thị', '🛒'], ['cinema', 'rạp chiếu phim', '🎬'], ['library', 'thư viện', '📚'], ['bakery', 'tiệm bánh', '🥐'],
  ]),
  topic(4, 'weather', '☀️', 'Weather', 'Thời tiết', "It's {w} today.", [
    ['sunny', 'nắng', '☀️'], ['rainy', 'mưa', '🌧️'], ['cloudy', 'nhiều mây', '☁️'], ['windy', 'có gió', '🌬️'],
    ['snowy', 'có tuyết', '❄️'], ['hot', 'nóng', '🥵'], ['cold', 'lạnh', '🥶'], ['stormy', 'có bão', '⛈️'],
  ]),
  topic(4, 'sports', '⚽', 'Sports', 'Thể thao', 'I can play {w}.', [
    ['football', 'bóng đá', '⚽'], ['basketball', 'bóng rổ', '🏀'], ['badminton', 'cầu lông', '🏸'], ['volleyball', 'bóng chuyền', '🏐'],
    ['table tennis', 'bóng bàn', '🏓'], ['chess', 'cờ vua', '♟️'], ['skating', 'trượt băng', '⛸️', 'I like skating.'], ['cycling', 'đạp xe', '🚴', 'I like cycling.'],
  ]),
  topic(4, 'routine', '⏰', 'Daily routine', 'Hoạt động hằng ngày', 'I {w} every day.', [
    ['get up', 'thức dậy', '⏰', 'I get up at six o’clock.'], ['brush my teeth', 'đánh răng', '🪥'], ['have breakfast', 'ăn sáng', '🥣'],
    ['go to school', 'đi học', '🚸'], ['do homework', 'làm bài tập', '📝', 'I do my homework every day.'], ['watch TV', 'xem ti vi', '📺'],
    ['take a shower', 'tắm vòi sen', '🚿'], ['go to bed', 'đi ngủ', '🛌', 'I go to bed at nine o’clock.'],
  ]),

  // ---------- Lớp 5 ----------
  topic(5, 'transport', '🚌', 'Transport', 'Phương tiện', 'I go to school by {w}.', [
    ['bus', 'xe buýt', '🚌'], ['train', 'tàu hoả', '🚆'], ['plane', 'máy bay', '✈️'], ['motorbike', 'xe máy', '🏍️'],
    ['taxi', 'xe taxi', '🚕'], ['boat', 'thuyền', '⛵'], ['underground', 'tàu điện ngầm', '🚇', 'I travel by underground.'], ['bicycle', 'xe đạp', '🚲'],
  ]),
  topic(5, 'health', '🤒', 'Health', 'Sức khoẻ', 'I have {a}.', [
    ['headache', 'đau đầu', '🤕'], ['fever', 'sốt', '🤒'], ['toothache', 'đau răng', '🦷'], ['cold', 'cảm lạnh', '🤧'],
    ['stomach ache', 'đau bụng', '🤢'], ['cough', 'ho', '😷'], ['medicine', 'thuốc', '💊', 'Take this medicine.'], ['exercise', 'tập thể dục', '🏋️', 'You should do exercise.'],
  ]),
  topic(5, 'wildlife', '🦁', 'Wild animals', 'Động vật hoang dã', 'I want to see {a}.', [
    ['tiger', 'con hổ', '🐯'], ['elephant', 'con voi', '🐘'], ['monkey', 'con khỉ', '🐒'], ['giraffe', 'hươu cao cổ', '🦒'],
    ['crocodile', 'cá sấu', '🐊'], ['kangaroo', 'chuột túi', '🦘'], ['panda', 'gấu trúc', '🐼'], ['zebra', 'ngựa vằn', '🦓'],
  ]),
  topic(5, 'festivals', '🎉', 'Festivals', 'Lễ hội', 'I love {w}.', [
    ['Tet', 'Tết Nguyên đán', '🧧'], ['Christmas', 'Giáng sinh', '🎄'], ['birthday', 'sinh nhật', '🎂', 'Happy birthday to you!'], ['mooncake', 'bánh trung thu', '🥮'],
    ['lantern', 'đèn lồng', '🏮'], ['fireworks', 'pháo hoa', '🎆'], ['gift', 'món quà', '🎁', 'This gift is for you.'], ['Halloween', 'lễ hội Halloween', '🎃'],
  ]),
  topic(5, 'nature', '🌍', 'Our planet', 'Thiên nhiên & môi trường', 'Look at the {w}!', [
    ['tree', 'cái cây', '🌳'], ['river', 'dòng sông', '🏞️'], ['ocean', 'đại dương', '🌊'], ['mountain', 'ngọn núi', '⛰️'],
    ['forest', 'khu rừng', '🌲'], ['planet', 'hành tinh', '🌍'], ['rubbish', 'rác', '🗑️', "Don't drop rubbish."], ['recycle', 'tái chế', '♻️', 'We should recycle bottles.'],
  ]),
];

export const ALL_WORDS: VocabWord[] = VOCAB_TOPICS.flatMap((t) => t.words);

/** Topics of the child's grade first, then lower grades as review. */
export function topicsForGrade(grade: Grade): VocabTopic[] {
  return VOCAB_TOPICS.filter((t) => t.grade <= grade).sort((a, b) => b.grade - a.grade);
}

/** Simple daily sentence patterns (Mẫu câu hôm nay) for speaking warm-up. */
export const DAILY_PHRASES: { en: string; vi: string }[] = [
  { en: 'Good morning! How are you?', vi: 'Chào buổi sáng! Bạn khoẻ không?' },
  { en: "I'm fine, thank you. And you?", vi: 'Mình khoẻ, cảm ơn. Còn bạn?' },
  { en: 'What is your name?', vi: 'Tên bạn là gì?' },
  { en: 'How old are you?', vi: 'Bạn bao nhiêu tuổi?' },
  { en: 'Can I borrow your pencil, please?', vi: 'Cho mình mượn bút chì được không?' },
  { en: 'What is your favourite colour?', vi: 'Màu yêu thích của bạn là gì?' },
  { en: 'What time is it?', vi: 'Mấy giờ rồi?' },
  { en: 'What do you do at break time?', vi: 'Giờ ra chơi bạn làm gì?' },
  { en: "Let's play together!", vi: 'Cùng chơi nhé!' },
  { en: 'Where do you live?', vi: 'Bạn sống ở đâu?' },
  { en: 'What would you like to eat?', vi: 'Bạn muốn ăn gì?' },
  { en: 'What is the weather like today?', vi: 'Hôm nay thời tiết thế nào?' },
  { en: 'I want to be a doctor.', vi: 'Mình muốn trở thành bác sĩ.' },
  { en: 'Thank you very much!', vi: 'Cảm ơn bạn rất nhiều!' },
];
