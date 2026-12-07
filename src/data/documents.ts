import type { StudyDocument } from '../types/exam';

export const STUDY_DOCUMENTS: StudyDocument[] = [
  {
    id: 'doc-moet-matrix',
    title: 'Khung Ma trận Đề kiểm tra Định kỳ Chuẩn Bộ GD&ĐT (GDPT 2018)',
    category: 'matrix',
    gradeScope: 'Lớp 2, 3, 4, 5',
    badge: 'Thông tư 27/BGDĐT',
    summary:
      'Cấu trúc tỉ lệ mức độ nhận thức (Nhận biết, Thông hiểu, Vận dụng), phân bổ điểm Trắc nghiệm / Tự luận cho môn Toán và Tiếng Việt tiểu học.',
    sections: [
      {
        heading: '1. Phân bổ 3–4 mức độ nhận thức chuẩn Bộ GD&ĐT',
        table: {
          headers: ['Mức độ', 'Tỉ lệ điểm', 'Yêu cầu năng lực'],
          rows: [
            ['Mức 1 (Nhận biết)', '35% - 40%', 'Nhắc lại, nhận diện kiến thức trực tiếp; thực hiện phép tính cơ bản, tìm chi tiết trong bài đọc.'],
            ['Mức 2 (Thông hiểu)', '30% - 35%', 'Kết nối kiến thức, giải thích ý nghĩa văn bản, giải bài toán quen thuộc có 1–2 bước tính.'],
            ['Mức 3 & 4 (Vận dụng)', '25% - 30%', 'Giải quyết vấn đề thực tiễn, bài toán nhiều bước, viết đoạn/bài văn sáng tạo, tư duy logic.'],
          ],
        },
      },
      {
        heading: '2. Cấu trúc đề môn Tiếng Việt (Đọc 10đ + Viết 10đ)',
        bullets: [
          'Đọc thành tiếng (3–4 điểm): Đọc trôi chảy đoạn văn/thơ tốc độ chuẩn từng lớp và trả lời 1 câu hỏi ngắn.',
          'Đọc hiểu + Kiến thức Tiếng Việt (6–7 điểm): Đọc văn bản ngoài SGK kết hợp hỏi từ loại, biện pháp tu từ (so sánh, nhân hóa, điệp ngữ), câu đơn/câu ghép, dấu câu.',
          'Kiểm tra viết (10 điểm): Chính tả (2–4 điểm) + Tập làm văn / Viết đoạn văn (6–8 điểm) theo chủ đề lớp 2–5.',
        ],
      },
      {
        heading: '3. Trọng tâm môn Toán theo từng khối lớp',
        bullets: [
          'Lớp 2: Số đến 1000, cộng trừ có nhớ phạm vi 100/1000, bảng nhân chia 2 & 5, kg, lít, dm/m/km, xem giờ, hình tứ giác.',
          'Lớp 3: Bảng nhân chia 2–9, số đến 100.000, chữ số La Mã, biểu thức có 2 dấu phép tính, chu vi & diện tích hình chữ nhật/hình vuông.',
          'Lớp 4: Số đến lớp triệu, phân số và 4 phép tính phân số, hình bình hành, hình thoi, toán Tổng-Hiệu, Tổng-Tỷ, Hiệu-Tỷ.',
          'Lớp 5: Số thập phân và 4 phép tính, tỉ số phần trăm, diện tích tam giác/hình thang/hình tròn, thể tích hình hộp/lập phương, chuyển động đều.',
        ],
      },
    ],
  },
  {
    id: 'doc-3-textbooks',
    title: 'So sánh 3 Bộ Sách Giáo Khoa: Kết nối tri thức • Chân trời sáng tạo • Cánh diều',
    category: 'textbook-guide',
    gradeScope: 'Lớp 2, 3, 4, 5',
    badge: 'Định hướng GDPT 2018',
    summary:
      'Giúp phụ huynh nắm rõ sự khác biệt về thứ tự chủ đề và phong cách ra đề giữa 3 bộ sách phổ biến nhất hiện nay.',
    sections: [
      {
        heading: 'Bảng đối chiếu phong cách & lộ trình 3 bộ sách',
        table: {
          headers: ['Bộ sách', 'Triết lý biên soạn', 'Điểm lưu ý khi ôn thi'],
          rows: [
            [
              'Kết nối tri thức với cuộc sống',
              'Đưa thực tế đời sống vào từng bài học, bố cục chia tiết rõ ràng.',
              'Đề thi hay gắn tình huống đời sống (mua sắm, đo đạc thực tế, lịch trình). Mật độ kiến thức lớp 4–5 khá dày.',
            ],
            [
              'Chân trời sáng tạo',
              'Giàu tính trực quan, hình ảnh sinh động, lồng ghép trò chơi & trải nghiệm.',
              'Nhiều câu hỏi sử dụng hình minh họa (tia số, băng giấy phân số, biểu đồ tranh, trò chơi xác suất).',
            ],
            [
              'Cánh diều',
              'Logic toán học chặt chẽ, tường minh, định nghĩa và quy tắc đóng khung rõ.',
              'Chú trọng kỹ năng đặt tính, quy tắc tính giá trị biểu thức, thuật ngữ chuẩn xác và bài toán lời văn mẫu mực.',
            ],
          ],
        },
      },
    ],
  },
  {
    id: 'doc-timo-vocab',
    title: 'Từ điển Từ vựng Toán Tiếng Anh TIMO (5 Chuyên đề trọng tâm)',
    category: 'timo-vocab',
    gradeScope: 'Primary 2 – 5',
    badge: 'TIMO Olympiad',
    summary:
      'Tổng hợp các thuật ngữ tiếng Anh xuất hiện thường xuyên nhất trong đề thi TIMO, HKIMO, SASMO từ lớp 2 đến lớp 5.',
    sections: [
      {
        heading: '1. Arithmetic & Number Theory (Số học & Lý thuyết số)',
        table: {
          headers: ['Thuật ngữ tiếng Anh', 'Nghĩa tiếng Việt', 'Ví dụ thường gặp'],
          rows: [
            ['Sum / Difference / Product / Quotient', 'Tổng / Hiệu / Tích / Thương', 'Find the sum of all prime numbers.'],
            ['Even / Odd / Consecutive', 'Chẵn / Lẻ / Liên tiếp', 'Two consecutive even numbers.'],
            ['Divisible by / Remainder / Divisor', 'Chia hết cho / Số dư / Ước số', 'Remainder when divided by 9.'],
            ['Unit digit / Trailing zeros', 'Chữ số tận cùng / Chữ số 0 tận cùng', 'Find the unit digit of 3^100.'],
            ['Prime number / Distinct digits', 'Số nguyên tố / Chữ số khác nhau', '2-digit number with distinct digits.'],
          ],
        },
      },
      {
        heading: '2. Geometry, Logic & Combinatorics (Hình học, Logic & Tổ hợp)',
        table: {
          headers: ['Thuật ngữ tiếng Anh', 'Nghĩa tiếng Việt', 'Ví dụ thường gặp'],
          rows: [
            ['Perimeter / Area / Surface area / Volume', 'Chu vi / Diện tích / DT toàn phần / Thể tích', 'Find the perimeter of the square.'],
            ['Vertex (Vertices) / Edge / Face', 'Đỉnh / Cạnh / Mặt (hình khối)', 'A prism has 1014 vertices.'],
            ['At least / Guarantee / Without repetition', 'Ít nhất / Chắc chắn / Không lặp lại', 'At least how many balls to guarantee...'],
            ['Handshake / Shortest path / Grid', 'Bắt tay / Đường đi ngắn nhất / Lưới ô vuông', 'How many shortest paths from A to B?'],
          ],
        },
      },
    ],
  },
  {
    id: 'doc-archimedes-tips',
    title: 'Bí kíp Giải nhanh Toán Tư Duy (Archimedes & TIMO)',
    category: 'archimedes-tips',
    gradeScope: 'Lớp 2, 3, 4, 5',
    badge: 'Công thức vàng',
    summary:
      'Các công thức cốt lõi giúp trẻ làm nhanh các bài toán dãy số, đếm hình, nguyên lý Dirichlet và tỉ lệ diện tích.',
    sections: [
      {
        heading: '1. Công thức Dãy số cách đều (Lớp 3–5)',
        bullets: [
          'Số số hạng = (Số cuối - Số đầu) : Khoảng cách + 1',
          'Tìm số hạng thứ n = Số đầu + (n - 1) × Khoảng cách',
          'Tổng dãy số = (Số đầu + Số cuối) × Số số hạng : 2',
        ],
      },
      {
        heading: '2. Công thức Đếm hình & Tổ hợp',
        bullets: [
          'Đếm tam giác chung đỉnh với n đoạn đáy: 1 + 2 + ... + n',
          'Đếm hình vuông trong lưới n × n: 1² + 2² + ... + n²',
          'Số cái bắt tay / trận đấu vòng tròn của n người: n × (n - 1) : 2',
          'Nguyên lý trường hợp xấu nhất (Dirichlet): Lấy hết các màu chưa đạt yêu cầu rồi cộng thêm 1.',
        ],
      },
      {
        heading: '3. Công thức Tỉ lệ Diện tích Tam giác (Lớp 5 CLC)',
        bullets: [
          'Hai tam giác chung chiều cao: Tỉ số diện tích bằng tỉ số hai cạnh đáy.',
          'Góc chung A, M trên AB, N trên AC: S(AMN) / S(ABC) = (AM / AB) × (AN / AC).',
        ],
      },
    ],
  },
  {
    id: 'doc-english-primary',
    title: 'Sổ tay Tiếng Anh tiểu học: Từ vựng & Mẫu câu trọng tâm lớp 2–5',
    category: 'english-vocab',
    gradeScope: 'Lớp 2 – 5',
    badge: 'Tiếng Anh',
    summary:
      'Từ vựng theo chủ đề và các mẫu câu hỏi – đáp hay gặp trong đề kiểm tra cuối kỳ Tiếng Anh tiểu học (chương trình GDPT 2018).',
    sections: [
      {
        heading: '1. Từ vựng theo chủ đề',
        table: {
          headers: ['Chủ đề', 'Từ vựng', 'Lớp'],
          rows: [
            ['Colours (màu sắc)', 'red, blue, yellow, green, black, white, pink, orange', '2 – 3'],
            ['Family (gia đình)', 'father, mother, brother, sister, grandfather, grandmother', '2 – 3'],
            ['School things (đồ dùng)', 'pen, pencil, ruler, rubber, book, school bag, pencil case', '3'],
            ['Jobs (nghề nghiệp)', 'teacher, doctor, nurse, farmer, driver, pilot, worker', '3 – 5'],
            ['Days & Months', 'Monday … Sunday; January … December (viết hoa chữ cái đầu)', '4'],
            ['Weather & Seasons', 'sunny, rainy, windy, cloudy, hot, cold; spring, summer, autumn, winter', '4 – 5'],
            ['Health (sức khỏe)', 'headache, toothache, fever, cold; dentist, doctor', '5'],
          ],
        },
      },
      {
        heading: '2. Mẫu câu hỏi – đáp thường gặp',
        table: {
          headers: ['Câu hỏi', 'Câu trả lời mẫu', 'Ý nghĩa'],
          rows: [
            ["What's your name?", 'My name is Mai.', 'Hỏi tên'],
            ['How old are you?', "I'm eight years old.", 'Hỏi tuổi'],
            ['Where are you from?', "I'm from Viet Nam.", 'Hỏi quê quán / quốc gia'],
            ['Can you swim?', "Yes, I can. / No, I can't.", 'Hỏi khả năng'],
            ["When's your birthday?", "It's on the fifth of May.", 'Hỏi ngày sinh nhật'],
            ['What would you like to be?', "I'd like to be a doctor.", 'Hỏi ước mơ nghề nghiệp'],
            ["What's the matter with you?", 'I have a headache.', 'Hỏi tình trạng sức khỏe'],
            ['What did you do last weekend?', 'I visited my grandparents.', 'Hỏi việc đã làm (quá khứ)'],
          ],
        },
      },
      {
        heading: '3. Mẹo ngữ pháp nhỏ',
        bullets: [
          'He / She / It + động từ thêm -s/-es ở hiện tại đơn: She goes, He watches.',
          'Đang làm gì: am / is / are + V-ing → I am reading.',
          'Quá khứ: thêm -ed (play → played) hoặc học thuộc động từ bất quy tắc (go → went, see → saw, buy → bought).',
          'So sánh hơn với tính từ ngắn: thêm -er (tall → taller, big → bigger).',
          "Lời khuyên: You should / shouldn't + động từ nguyên mẫu.",
          'Câu nghe: bấm nghe 2 lần — lần 1 nắm ý chính, lần 2 chú ý tên riêng, con số.',
        ],
      },
    ],
  },
];
