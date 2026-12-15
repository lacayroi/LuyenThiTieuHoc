/**
 * "Em có biết?" — thẻ khám phá khơi gợi trí tò mò, gắn với các mạch Tự nhiên và Xã hội (lớp 2–3),
 * Khoa học và Lịch sử & Địa lý (lớp 4–5) của chương trình GDPT 2018.
 * Mỗi thẻ: một câu hỏi "Vì sao?", lời giải thích ngắn, thí nghiệm nhỏ làm ở nhà, 1 từ tiếng Anh
 * và 1 câu đố kiểm tra.
 */

export interface CuriosityCard {
  id: string;
  emoji: string;
  subject: 'Tự nhiên' | 'Cơ thể' | 'Vũ trụ' | 'Động vật' | 'Thực vật' | 'Việt Nam' | 'Khoa học';
  minGrade: 2 | 3 | 4 | 5;
  question: string;
  answer: string;
  tryIt?: string;
  word: { en: string; vi: string };
  quiz: { q: string; options: string[]; correct: number };
}

export const CURIOSITY_CARDS: CuriosityCard[] = [
  {
    id: 'sky-blue', emoji: '🌤️', subject: 'Tự nhiên', minGrade: 2,
    question: 'Vì sao bầu trời có màu xanh?',
    answer: 'Ánh sáng Mặt Trời trông trắng nhưng thật ra gồm nhiều màu. Khi đi qua không khí, ánh sáng màu xanh bị các hạt khí nhỏ xíu làm bật đi khắp nơi nhiều hơn các màu khác, nên nhìn đâu ta cũng thấy xanh. Lúc hoàng hôn, ánh sáng phải đi qua lớp không khí dày hơn, màu xanh bị bật đi gần hết, chỉ còn đỏ và cam.',
    word: { en: 'sky', vi: 'bầu trời' },
    quiz: { q: 'Lúc hoàng hôn, bầu trời thường có màu gì?', options: ['Đỏ, cam', 'Xanh lá', 'Đen'], correct: 0 },
  },
  {
    id: 'leaf-green', emoji: '🍃', subject: 'Thực vật', minGrade: 2,
    question: 'Vì sao lá cây có màu xanh?',
    answer: 'Trong lá có chất diệp lục màu xanh. Diệp lục giúp cây dùng ánh sáng Mặt Trời, nước và không khí để tự làm ra thức ăn — gọi là quang hợp. Khi làm thức ăn, cây còn nhả ra khí ô-xi giúp chúng ta thở.',
    tryIt: 'Úp một cái cốc giấy che kín một phần lá cây trong chậu khoảng một tuần, rồi mở ra xem: phần lá bị che có nhạt màu hơn không?',
    word: { en: 'leaf', vi: 'chiếc lá' },
    quiz: { q: 'Cây cần gì để tự làm ra thức ăn?', options: ['Ánh sáng, nước, không khí', 'Kẹo và bánh', 'Chỉ cần đất'], correct: 0 },
  },
  {
    id: 'day-night', emoji: '🌗', subject: 'Vũ trụ', minGrade: 2,
    question: 'Vì sao có ngày và đêm?',
    answer: 'Trái Đất giống như quả bóng luôn tự quay. Phía nào quay về phía Mặt Trời thì là ban ngày, phía quay đi chỗ khác thì là ban đêm. Trái Đất quay hết một vòng mất khoảng 24 giờ — đó chính là một ngày đêm.',
    tryIt: 'Trong phòng tối, chiếu đèn pin vào quả cam và từ từ xoay quả cam. Phần được chiếu sáng là "ban ngày"!',
    word: { en: 'Earth', vi: 'Trái Đất' },
    quiz: { q: 'Trái Đất tự quay một vòng hết khoảng bao lâu?', options: ['24 giờ', '1 tuần', '1 năm'], correct: 0 },
  },
  {
    id: 'rainbow', emoji: '🌈', subject: 'Tự nhiên', minGrade: 2,
    question: 'Cầu vồng từ đâu mà có?',
    answer: 'Sau cơn mưa, trong không khí còn rất nhiều giọt nước li ti. Ánh sáng Mặt Trời đi qua các giọt nước bị tách ra thành nhiều màu: đỏ, cam, vàng, lục, lam, chàm, tím. Muốn thấy cầu vồng, con phải đứng quay lưng về phía Mặt Trời.',
    tryIt: 'Ngày nắng, đứng quay lưng về phía Mặt Trời và phun sương từ bình xịt nước — con sẽ thấy cầu vồng nhỏ của riêng mình!',
    word: { en: 'rainbow', vi: 'cầu vồng' },
    quiz: { q: 'Cầu vồng thường có mấy màu chính?', options: ['7 màu', '3 màu', '10 màu'], correct: 0 },
  },
  {
    id: 'moon-light', emoji: '🌕', subject: 'Vũ trụ', minGrade: 2,
    question: 'Mặt Trăng có tự phát sáng không?',
    answer: 'Không! Mặt Trăng không tự phát sáng. Ánh trăng ta thấy là ánh sáng Mặt Trời chiếu vào Mặt Trăng rồi phản chiếu về Trái Đất, giống như tấm gương. Vì vậy trăng có lúc tròn, lúc khuyết tuỳ phần được chiếu sáng mà ta nhìn thấy.',
    word: { en: 'moon', vi: 'Mặt Trăng' },
    quiz: { q: 'Ánh sáng của Mặt Trăng thật ra là của ai?', options: ['Mặt Trời', 'Các ngôi sao', 'Đèn đường'], correct: 0 },
  },
  {
    id: 'heart', emoji: '❤️', subject: 'Cơ thể', minGrade: 2,
    question: 'Trái tim của con đập để làm gì?',
    answer: 'Trái tim là một cái máy bơm đặc biệt, to bằng nắm tay của con. Mỗi nhịp đập, tim bơm máu đi khắp cơ thể để mang ô-xi và chất dinh dưỡng đến từng bộ phận. Khi con chạy nhảy, tim đập nhanh hơn để bơm nhiều máu hơn.',
    tryIt: 'Đặt hai ngón tay lên cổ tay, đếm số nhịp đập trong 15 giây rồi nhân 4. Sau đó nhảy tại chỗ 30 lần và đếm lại — nhịp tim thay đổi thế nào?',
    word: { en: 'heart', vi: 'trái tim' },
    quiz: { q: 'Nhiệm vụ của trái tim là gì?', options: ['Bơm máu đi khắp cơ thể', 'Tiêu hoá thức ăn', 'Giúp ta nhìn'], correct: 0 },
  },
  {
    id: 'sleep', emoji: '😴', subject: 'Cơ thể', minGrade: 2,
    question: 'Vì sao trẻ em cần ngủ đủ giấc?',
    answer: 'Khi con ngủ, bộ não sắp xếp lại những điều đã học trong ngày để nhớ lâu hơn, còn cơ thể thì nghỉ ngơi và lớn lên. Trẻ từ 6 đến 12 tuổi nên ngủ khoảng 9 đến 12 tiếng mỗi đêm. Ngủ đủ giấc giúp con học tốt và ít ốm hơn.',
    word: { en: 'sleep', vi: 'ngủ' },
    quiz: { q: 'Khi ngủ, bộ não làm gì?', options: ['Sắp xếp những điều đã học', 'Tắt hẳn đi', 'Quên hết mọi thứ'], correct: 0 },
  },
  {
    id: 'wash-hands', emoji: '🧼', subject: 'Cơ thể', minGrade: 2,
    question: 'Vì sao phải rửa tay bằng xà phòng?',
    answer: 'Trên tay có rất nhiều vi khuẩn nhỏ đến mức mắt không nhìn thấy. Nước thường khó cuốn trôi chúng, nhưng xà phòng giúp gỡ vi khuẩn và bụi bẩn ra khỏi da để nước rửa sạch đi. Hãy xoa tay với xà phòng ít nhất 20 giây — bằng thời gian hát hai lần bài "Happy Birthday".',
    word: { en: 'soap', vi: 'xà phòng' },
    quiz: { q: 'Nên xoa tay với xà phòng ít nhất bao lâu?', options: ['20 giây', '2 giây', '10 phút'], correct: 0 },
  },
  {
    id: 'cat-land', emoji: '🐱', subject: 'Động vật', minGrade: 2,
    question: 'Vì sao mèo ngã thường tiếp đất bằng bốn chân?',
    answer: 'Mèo có một phản xạ đặc biệt: khi bị rơi, nó xoay đầu trước, rồi xoay thân theo nhờ xương sống rất dẻo, để bốn chân hướng xuống đất. Bàn chân có đệm mềm giúp giảm va chạm. Nhưng mèo vẫn có thể bị thương nếu rơi từ nơi cao, nên đừng bao giờ thả mèo để thử nhé!',
    word: { en: 'cat', vi: 'con mèo' },
    quiz: { q: 'Bộ phận nào giúp mèo xoay người linh hoạt khi rơi?', options: ['Xương sống dẻo', 'Bộ râu', 'Cái đuôi ngắn'], correct: 0 },
  },
  {
    id: 'bees', emoji: '🐝', subject: 'Động vật', minGrade: 2,
    question: 'Ong làm mật như thế nào?',
    answer: 'Ong hút mật hoa, mang về tổ rồi cùng nhau quạt cánh cho nước bay bớt đi, mật hoa dần đặc lại thành mật ong. Khi bay từ hoa này sang hoa khác, ong còn mang theo phấn hoa giúp cây kết trái — nhờ ong mà chúng ta có nhiều trái cây.',
    word: { en: 'bee', vi: 'con ong' },
    quiz: { q: 'Ong giúp cây điều gì khi bay giữa các bông hoa?', options: ['Mang phấn hoa giúp cây kết trái', 'Tưới nước cho cây', 'Ăn sâu hại'], correct: 0 },
  },
  {
    id: 'ice-float', emoji: '🧊', subject: 'Khoa học', minGrade: 3,
    question: 'Vì sao đá lạnh lại nổi trên nước?',
    answer: 'Khi nước đông thành đá, nó nở ra một chút, nên cùng một lượng nước thì cục đá chiếm chỗ nhiều hơn — tức là đá "nhẹ" hơn nước cùng thể tích. Vì vậy đá nổi. Nhờ thế mà mùa đông, mặt hồ đóng băng còn cá vẫn sống được ở lớp nước bên dưới.',
    tryIt: 'Thả vài viên đá vào cốc nước và quan sát. Thử đổ đầy nước vào hộp nhựa có nắp lỏng rồi để ngăn đá: sáng hôm sau mặt đá có phồng lên không?',
    word: { en: 'ice', vi: 'nước đá' },
    quiz: { q: 'Khi nước đông thành đá thì…', options: ['Nở ra một chút', 'Co lại rất nhiều', 'Biến mất'], correct: 0 },
  },
  {
    id: 'salty-sea', emoji: '🌊', subject: 'Tự nhiên', minGrade: 3,
    question: 'Vì sao nước biển lại mặn?',
    answer: 'Nước mưa chảy qua đất đá, hoà tan một ít muối khoáng rồi theo sông đổ ra biển. Ở biển, nước bốc hơi dưới nắng nhưng muối thì ở lại. Hàng triệu năm như vậy, muối tích lại làm nước biển mặn. Nghề làm muối ở Việt Nam cũng dựa vào điều này: phơi nước biển cho bốc hơi để lấy muối.',
    tryIt: 'Pha một thìa muối vào nửa cốc nước, đổ ra đĩa và để ngoài nắng vài ngày. Nước đi đâu, còn lại gì?',
    word: { en: 'sea', vi: 'biển' },
    quiz: { q: 'Khi nước biển bốc hơi, thứ gì ở lại?', options: ['Muối', 'Đường', 'Cát'], correct: 0 },
  },
  {
    id: 'thunder', emoji: '⛈️', subject: 'Tự nhiên', minGrade: 3,
    question: 'Vì sao ta thấy chớp trước rồi mới nghe tiếng sấm?',
    answer: 'Tia chớp và tiếng sấm xảy ra cùng lúc. Nhưng ánh sáng đi cực kỳ nhanh, còn âm thanh đi chậm hơn nhiều (khoảng 340 mét mỗi giây). Vì vậy ta thấy chớp gần như ngay lập tức, còn tiếng sấm phải một lúc sau mới tới tai.',
    tryIt: 'Lần tới có giông, đếm số giây từ lúc thấy chớp đến lúc nghe sấm rồi chia cho 3: đó gần đúng là số ki-lô-mét từ chỗ con đến tia chớp. (Nhớ ở trong nhà nhé!)',
    word: { en: 'lightning', vi: 'tia chớp' },
    quiz: { q: 'Cái nào đi nhanh hơn?', options: ['Ánh sáng', 'Âm thanh', 'Bằng nhau'], correct: 0 },
  },
  {
    id: 'blue-whale', emoji: '🐋', subject: 'Động vật', minGrade: 3,
    question: 'Con vật nào lớn nhất từng sống trên Trái Đất?',
    answer: 'Đó là cá voi xanh! Nó có thể dài khoảng 30 mét — bằng 3 chiếc xe buýt nối nhau — và nặng hơn cả những con khủng long lớn nhất. Dù tên là "cá" voi, nó là động vật có vú: thở bằng phổi và nuôi con bằng sữa.',
    word: { en: 'whale', vi: 'cá voi' },
    quiz: { q: 'Cá voi xanh thuộc nhóm động vật nào?', options: ['Động vật có vú', 'Cá', 'Bò sát'], correct: 0 },
  },
  {
    id: 'octopus', emoji: '🐙', subject: 'Động vật', minGrade: 3,
    question: 'Bạch tuộc có bao nhiêu trái tim?',
    answer: 'Bạch tuộc có tới 3 trái tim: 2 tim nhỏ bơm máu qua mang để lấy ô-xi, 1 tim lớn bơm máu đi khắp cơ thể. Máu bạch tuộc còn có màu xanh lam chứ không đỏ như máu người!',
    word: { en: 'octopus', vi: 'bạch tuộc' },
    quiz: { q: 'Máu bạch tuộc có màu gì?', options: ['Xanh lam', 'Đỏ', 'Vàng'], correct: 0 },
  },
  {
    id: 'cactus', emoji: '🌵', subject: 'Thực vật', minGrade: 3,
    question: 'Vì sao cây xương rồng có gai?',
    answer: 'Xương rồng sống ở nơi rất khô. Lá của nó biến thành gai nhọn để hơi nước ít thoát ra ngoài, lại giúp chống các con vật ăn cây. Thân xương rồng dày, mọng nước, giống như một bình chứa nước dự trữ.',
    word: { en: 'cactus', vi: 'cây xương rồng' },
    quiz: { q: 'Gai của xương rồng thật ra là bộ phận nào biến đổi thành?', options: ['Lá', 'Rễ', 'Hoa'], correct: 0 },
  },
  {
    id: 'camel', emoji: '🐫', subject: 'Động vật', minGrade: 3,
    question: 'Cái bướu của lạc đà chứa nước phải không?',
    answer: 'Không phải đâu! Bướu lạc đà chứa mỡ — kho năng lượng dự trữ để đi nhiều ngày trong sa mạc mà không cần ăn. Lạc đà có thể uống rất nhiều nước một lần, còn hàng lông mi dài giúp chắn cát bay vào mắt.',
    word: { en: 'camel', vi: 'lạc đà' },
    quiz: { q: 'Bướu của lạc đà chứa gì?', options: ['Mỡ', 'Nước', 'Cát'], correct: 0 },
  },
  {
    id: 'magnet', emoji: '🧲', subject: 'Khoa học', minGrade: 3,
    question: 'Nam châm hút được những thứ gì?',
    answer: 'Nam châm hút những đồ vật làm bằng sắt, thép (và một số kim loại như niken). Nó không hút gỗ, nhựa, giấy hay nhôm. Mỗi nam châm có hai cực Bắc và Nam: hai cực khác tên thì hút nhau, hai cực cùng tên thì đẩy nhau.',
    tryIt: 'Dùng một cục nam châm tủ lạnh thử hút: cái thìa, đồng xu, kẹp giấy, bút chì, lon nước ngọt. Đoán trước rồi kiểm tra — con đoán đúng mấy cái?',
    word: { en: 'magnet', vi: 'nam châm' },
    quiz: { q: 'Nam châm hút được vật nào?', options: ['Cái kẹp giấy bằng thép', 'Cái thước nhựa', 'Tờ giấy'], correct: 0 },
  },
  {
    id: 'planets', emoji: '🪐', subject: 'Vũ trụ', minGrade: 4,
    question: 'Hệ Mặt Trời có mấy hành tinh?',
    answer: 'Có 8 hành tinh quay quanh Mặt Trời: Sao Thuỷ, Sao Kim, Trái Đất, Sao Hoả, Sao Mộc, Sao Thổ, Sao Thiên Vương và Sao Hải Vương. Sao Mộc là hành tinh lớn nhất, còn Sao Thổ nổi tiếng với những vành đai tuyệt đẹp.',
    word: { en: 'planet', vi: 'hành tinh' },
    quiz: { q: 'Hành tinh nào lớn nhất Hệ Mặt Trời?', options: ['Sao Mộc', 'Trái Đất', 'Sao Hoả'], correct: 0 },
  },
  {
    id: 'airplane', emoji: '✈️', subject: 'Khoa học', minGrade: 4,
    question: 'Máy bay nặng như vậy sao bay được?',
    answer: 'Cánh máy bay có hình dạng đặc biệt. Khi máy bay chạy rất nhanh, không khí lướt qua cánh tạo ra một lực đẩy cánh lên gọi là lực nâng. Động cơ giúp máy bay lao về phía trước đủ nhanh để lực nâng lớn hơn sức nặng của nó.',
    tryIt: 'Cầm một dải giấy dài ngay dưới môi dưới rồi thổi mạnh qua mặt trên tờ giấy. Tờ giấy bay lên hay rủ xuống?',
    word: { en: 'airplane', vi: 'máy bay' },
    quiz: { q: 'Lực giúp máy bay bay lên gọi là gì?', options: ['Lực nâng', 'Lực hút nam châm', 'Lực đẩy của nước'], correct: 0 },
  },
  {
    id: 'echo', emoji: '🗣️', subject: 'Khoa học', minGrade: 4,
    question: 'Vì sao hét to trong hang lại nghe tiếng vọng lại?',
    answer: 'Âm thanh truyền đi trong không khí. Khi gặp vách đá cứng, nó bị dội ngược trở lại tai ta — gọi là tiếng vang (tiếng vọng). Loài dơi còn dùng tiếng vang để "nhìn" đường bay trong đêm tối!',
    word: { en: 'echo', vi: 'tiếng vang' },
    quiz: { q: 'Loài vật nào dùng tiếng vang để định hướng?', options: ['Con dơi', 'Con mèo', 'Con gà'], correct: 0 },
  },
  {
    id: 'ha-long', emoji: '🏝️', subject: 'Việt Nam', minGrade: 4,
    question: 'Vì sao Vịnh Hạ Long nổi tiếng khắp thế giới?',
    answer: 'Vịnh Hạ Long ở tỉnh Quảng Ninh có gần 2 000 hòn đảo đá vôi với đủ hình dáng kỳ thú, cùng nhiều hang động đẹp. Năm 1994, UNESCO công nhận Vịnh Hạ Long là Di sản thiên nhiên thế giới.',
    word: { en: 'bay', vi: 'vịnh' },
    quiz: { q: 'Vịnh Hạ Long thuộc tỉnh nào?', options: ['Quảng Ninh', 'Khánh Hoà', 'Lào Cai'], correct: 0 },
  },
  {
    id: 'fansipan', emoji: '🏔️', subject: 'Việt Nam', minGrade: 4,
    question: 'Đỉnh núi cao nhất Việt Nam là đỉnh nào?',
    answer: 'Đó là đỉnh Phan-xi-păng (Fansipan) thuộc dãy Hoàng Liên Sơn, cao khoảng 3 143 mét, được gọi là "Nóc nhà Đông Dương". Dãy Hoàng Liên Sơn nằm ở vùng Trung du và miền núi Bắc Bộ — con sẽ học trong môn Lịch sử và Địa lý.',
    word: { en: 'mountain', vi: 'ngọn núi' },
    quiz: { q: 'Đỉnh Phan-xi-păng thuộc dãy núi nào?', options: ['Hoàng Liên Sơn', 'Trường Sơn', 'Bạch Mã'], correct: 0 },
  },
  {
    id: 'dong-son', emoji: '🥁', subject: 'Việt Nam', minGrade: 4,
    question: 'Trống đồng Đông Sơn kể cho ta điều gì?',
    answer: 'Trống đồng là báu vật của người Việt cổ thời Văn Lang – Âu Lạc, cách đây hơn 2 000 năm. Mặt trống có hình ngôi sao (Mặt Trời) ở giữa, xung quanh là chim Lạc, người giã gạo, nhảy múa, chèo thuyền… như một cuốn "sách bằng hình" kể về cuộc sống của tổ tiên ta.',
    word: { en: 'drum', vi: 'cái trống' },
    quiz: { q: 'Ở chính giữa mặt trống đồng thường là hình gì?', options: ['Ngôi sao (Mặt Trời)', 'Con rồng', 'Bông sen'], correct: 0 },
  },
];

export function cardOfTheDay(grade: number, seed: number): CuriosityCard {
  const pool = CURIOSITY_CARDS.filter((c) => c.minGrade <= grade);
  return pool[seed % pool.length];
}
