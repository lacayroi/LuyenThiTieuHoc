import { useMemo, useState } from 'react';
import {
  Award,
  CalendarClock,
  CheckCircle2,
  ExternalLink,
  History,
  MapPin,
  Play,
  Shuffle,
} from 'lucide-react';
import { ALL_EXAMS, generateMockExam } from '../data/examRegistry';
import { parseMockExamId } from '../data/mockExamBuilder';
import type { ExamAttempt, ExamPaper, Grade, StudentProfile } from '../types/exam';

interface MockExamHubProps {
  profile: StudentProfile;
  attempts: Record<string, ExamAttempt>;
  onStart: (exam: ExamPaper) => void;
}

const GRADES: Grade[] = [2, 3, 4, 5];

/** The 2026 round was on 06/12/2026; its schedule is only useful until that day is over. */
const EXAM_DAY_OVER = Date.now() >= new Date(2026, 11, 7).getTime();

/** Public study sites that collect TIMO papers of earlier years (third-party, opened in a new tab). */
const PAST_PAPER_LINKS: Record<Grade, { label: string; url: string }[]> = {
  2: [
    { label: 'Hoatieu • Đề thi Toán TIMO lớp 2 (có đáp án vòng quốc gia 2025)', url: 'https://hoatieu.vn/de-thi-toan-timo-lop-2-230058' },
    { label: 'VietJack • Tổng hợp đề ôn thi TIMO lớp 2', url: 'https://vietjack.com/tai-lieu-tieu-hoc/tong-hop-cac-de-thi-on-thi-toan-timo-lop-2.jsp' },
  ],
  3: [{ label: 'Hoatieu • Kho đề thi TIMO các khối', url: 'https://hoatieu.vn/de-thi?p=118' }],
  4: [{ label: 'Hoatieu • Kho đề thi TIMO các khối', url: 'https://hoatieu.vn/de-thi?p=118' }],
  5: [
    { label: 'Hoatieu • Đề thi Toán quốc tế TIMO lớp 5', url: 'https://hoatieu.vn/de-thi-toan-quoc-te-timo-lop-5-229844' },
  ],
};

function scoreText(attempt?: ExamAttempt): string {
  if (!attempt) return 'Chưa làm';
  if (attempt.status === 'in-progress') {
    const n = Object.values(attempt.answers).filter((v) => v.trim() !== '').length;
    return `Đang làm (${n} câu)`;
  }
  return `${attempt.score}/${attempt.maxAutoScore}đ`;
}

function statusClass(attempt?: ExamAttempt): string {
  if (attempt?.status === 'completed') return 'bg-emerald-100 text-emerald-700';
  if (attempt) return 'bg-amber-100 text-amber-800';
  return 'bg-slate-100 text-slate-600';
}

function ExamRow({
  exam,
  attempt,
  label,
  onStart,
}: {
  exam: ExamPaper;
  attempt?: ExamAttempt;
  label: string;
  onStart: (exam: ExamPaper) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-2 bg-white/90 border border-amber-100 rounded-xl px-3 py-2">
      <div className="min-w-0">
        <p className="text-xs sm:text-sm font-bold text-slate-800 truncate">{label}</p>
        <p className="text-[11px] text-slate-500">
          {exam.questions.length} câu • {exam.durationMinutes} phút • {exam.yearTag}
        </p>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${statusClass(attempt)}`}>
          {scoreText(attempt)}
        </span>
        <button
          type="button"
          onClick={() => onStart(exam)}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-extrabold bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer"
        >
          <Play className="w-3 h-3 fill-current" />
          {attempt?.status === 'completed' ? 'Thi lại' : attempt ? 'Làm tiếp' : 'Thi'}
        </button>
      </div>
    </div>
  );
}

export function MockExamHub({ profile, attempts, onStart }: MockExamHubProps) {
  const [grade, setGrade] = useState<Grade>(profile.grade);

  const standard = useMemo(
    () => ALL_EXAMS.filter((e) => e.isNationalSimulation && e.grade === grade),
    [grade]
  );
  const pastYears = useMemo(
    () => ALL_EXAMS.filter((e) => e.track === 'timo' && !e.isNationalSimulation && e.grade === grade),
    [grade]
  );
  const generated = useMemo(
    () =>
      Object.keys(attempts)
        .map((id) => ({ id, parsed: parseMockExamId(id) }))
        .filter((x) => x.parsed?.grade === grade)
        .sort((a, b) => (attempts[b.id].updatedAt ?? '').localeCompare(attempts[a.id].updatedAt ?? '')),
    [attempts, grade]
  );

  const doneCount = [...standard, ...pastYears].filter((e) => attempts[e.id]?.status === 'completed').length
    + generated.filter((g) => attempts[g.id].status === 'completed').length;

  const startNewRandom = () => {
    // Pick a seed that has not been used yet so every click gives a fresh paper.
    let seed = 0;
    do {
      seed = 1000 + Math.floor(Math.random() * 9000);
    } while (attempts[`timo-gen-p${grade}-${seed}`]);
    const exam = generateMockExam(grade, seed);
    if (exam) onStart(exam);
  };

  return (
    <section className="sheet p-4 sm:p-5 space-y-3.5">
      <div className="space-y-1">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[11px] font-extrabold border border-amber-300">
          <Award className="w-3.5 h-3.5 text-amber-600" />
          THI MÔ PHỎNG VÒNG QUỐC GIA TIMO 2026–2027
        </div>
        <h2 className="font-extrabold text-base sm:text-lg text-slate-800">
          Thí sinh: {profile.name}
          {!EXAM_DAY_OVER && <> • SBD: <span className="text-sky-700">T907057</span></>}
        </h2>
        {!EXAM_DAY_OVER && <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
          <span className="inline-flex items-center gap-1 font-semibold">
            <CalendarClock className="w-3.5 h-3.5 text-emerald-600" />
            Chủ Nhật 06/12/2026 (13h30 có mặt • 14h30–16h00 thi 90 phút)
          </span>
          <span className="inline-flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5 text-rose-500" />
            Phòng 14 • Hệ Thống GD Alpha (Geleximco, Lê Trọng Tấn, Tây Mỗ, HN)
          </span>
        </div>}
      </div>

      {/* Grade tabs + progress */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          {GRADES.map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setGrade(g)}
              className={`px-3 py-1 rounded-xl text-xs font-bold border cursor-pointer ${
                grade === g
                  ? 'bg-amber-500 text-white border-amber-500'
                  : 'bg-white text-slate-600 border-slate-200 hover:border-amber-300'
              }`}
            >
              Khối {g}
            </button>
          ))}
        </div>
        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
          <CheckCircle2 className="w-3.5 h-3.5" />
          Đã thi xong {doneCount} đề khối {grade}
        </span>
      </div>

      {/* Standard papers */}
      <div className="space-y-1.5">
        <h3 className="text-xs font-extrabold text-amber-900 uppercase">Đề chuẩn mô phỏng</h3>
        {standard.map((exam, idx) => (
          <ExamRow
            key={exam.id}
            exam={exam}
            attempt={attempts[exam.id]}
            label={`Đề Chuẩn 0${idx + 1}`}
            onStart={onStart}
          />
        ))}
      </div>

      {/* Random papers */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-xs font-extrabold text-amber-900 uppercase">
            Đề ghép ngẫu nhiên (luyện không giới hạn)
          </h3>
          <button
            type="button"
            onClick={startNewRandom}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-extrabold bg-sky-600 hover:bg-sky-700 text-white cursor-pointer"
          >
            <Shuffle className="w-3.5 h-3.5" />
            Tạo đề mới & thi
          </button>
        </div>
        {generated.length === 0 ? (
          <p className="text-[11px] text-slate-500">
            Mỗi lần bấm sẽ ghép 25 câu mới (5 phần × 5 câu) từ ngân hàng đề của khối {grade}. Các đề đã thi
            được lưu lại ở đây để thi lại.
          </p>
        ) : (
          <>
            {generated.slice(0, 5).map(({ id, parsed }) => {
              const exam = getGenerated(id);
              return exam ? (
                <ExamRow
                  key={id}
                  exam={exam}
                  attempt={attempts[id]}
                  label={`Đề ghép #${parsed!.seed}`}
                  onStart={onStart}
                />
              ) : null;
            })}
            {generated.length > 5 && (
              <p className="text-[11px] text-slate-500 inline-flex items-center gap-1">
                <History className="w-3 h-3" /> và {generated.length - 5} đề ghép đã làm trước đó
              </p>
            )}
          </>
        )}
      </div>

      {/* Past years */}
      <div className="space-y-1.5">
        <h3 className="text-xs font-extrabold text-amber-900 uppercase">Đề các năm trước</h3>
        {pastYears.map((exam) => (
          <ExamRow
            key={exam.id}
            exam={exam}
            attempt={attempts[exam.id]}
            label={exam.title}
            onStart={onStart}
          />
        ))}
        <div className="flex flex-wrap gap-x-4 gap-y-1 pt-1">
          {PAST_PAPER_LINKS[grade].map((l) => (
            <a
              key={l.url}
              href={l.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-sky-700 hover:underline"
            >
              <ExternalLink className="w-3 h-3" />
              {l.label}
            </a>
          ))}
        </div>
        <p className="text-[10px] text-slate-400">
          Liên kết ngoài tới trang tổng hợp đề thi công khai; đề gốc thuộc bản quyền của Ban tổ chức TIMO.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 border-t border-amber-200/70 text-[11px] sm:text-xs text-slate-700">
        <div className="bg-white/80 rounded-xl p-2.5 border border-amber-100">
          <strong className="text-amber-900 block mb-0.5">Quy chế điền Phiếu trả lời (Fermat):</strong>
          • 25 câu điền đáp án (5 phần × 5 câu), 4đ/câu, sai không trừ điểm.<br />
          • Số chỉ ghi số (không ghi đơn vị); Thứ/Tháng/Chẵn-Lẻ viết tiếng Anh đầy đủ (Monday, even...); Điền dấu phải viết cả phép tính.
        </div>
        <div className="bg-white/80 rounded-xl p-2.5 border border-sky-100">
          <strong className="text-sky-900 block mb-0.5">Chuẩn bị ngày thi{EXAM_DAY_OVER ? '' : ' 06/12/2026'}:</strong>
          • Mang: Bản in Thẻ dự thi, bút bi/mực/chì, thước kẻ, compa, tẩy.<br />
          • Tuyệt đối KHÔNG mang điện thoại, máy tính cầm tay (Casio/Vinacal).
        </div>
      </div>
    </section>
  );
}

function getGenerated(id: string): ExamPaper | null {
  const p = parseMockExamId(id);
  return p ? generateMockExam(p.grade, p.seed) : null;
}
