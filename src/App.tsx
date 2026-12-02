import { useEffect, useMemo, useState } from 'react';
import {
  Award,
  BookOpenCheck,
  CalendarClock,
  CheckCircle2,
  ChevronRight,
  GraduationCap,
  MapPin,
  Play,
  Search,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import { ALL_EXAMS, getExamById } from './data/examRegistry';
import type {
  ExamAttempt,
  ExamPaper,
  ExamTrack,
  Grade,
  StudentProfile,
  TextbookSeries,
} from './types/exam';
import { TEXTBOOK_LABELS } from './types/exam';
import { ExamCard } from './components/ExamCard';
import { DocumentViewer } from './components/DocumentViewer';
import { ProfileModal } from './components/ProfileModal';
import { ExamRunner } from './components/ExamRunner';

const STORAGE_PROFILE_KEY = 'timo_edu_profile_v1';
const STORAGE_ATTEMPTS_KEY = 'timo_edu_attempts_v1';

const DEFAULT_PROFILE: StudentProfile = {
  name: 'Vũ Đức Gia Khang',
  grade: 2,
  textbook: 'kntt',
};

export function App() {
  const [profile, setProfile] = useState<StudentProfile>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_PROFILE_KEY);
      return saved ? (JSON.parse(saved) as StudentProfile) : DEFAULT_PROFILE;
    } catch {
      return DEFAULT_PROFILE;
    }
  });

  const [attempts, setAttempts] = useState<Record<string, ExamAttempt>>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_ATTEMPTS_KEY);
      return saved ? (JSON.parse(saved) as Record<string, ExamAttempt>) : {};
    } catch {
      return {};
    }
  });

  const [activeTab, setActiveTab] = useState<'exams' | 'docs'>('exams');
  const [selectedGrade, setSelectedGrade] = useState<Grade | 'all'>(profile.grade);
  const [selectedTrack, setSelectedTrack] = useState<ExamTrack | 'all'>('all');
  const [selectedTextbook, setSelectedTextbook] = useState<TextbookSeries | 'all'>(
    profile.textbook
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'todo' | 'done'>('all');

  const [activeExam, setActiveExam] = useState<ExamPaper | null>(null);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({});

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PROFILE_KEY, JSON.stringify(profile));
    } catch {
      // ignore storage quota errors
    }
  }, [profile]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_ATTEMPTS_KEY, JSON.stringify(attempts));
    } catch {
      // ignore storage quota errors
    }
  }, [attempts]);

  const handleSaveProfile = (next: StudentProfile) => {
    setProfile(next);
    setSelectedGrade(next.grade);
    setSelectedTextbook(next.textbook);
  };

  const handleSaveAttempt = (attempt: ExamAttempt) => {
    setAttempts((prev) => ({
      ...prev,
      [attempt.examId]: attempt,
    }));
  };

  const handleClearProgress = () => {
    setAttempts({});
    localStorage.removeItem(STORAGE_ATTEMPTS_KEY);
  };

  const filteredExams = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ALL_EXAMS.filter((exam) => {
      if (selectedGrade !== 'all' && exam.grade !== selectedGrade) return false;
      if (selectedTrack !== 'all' && exam.track !== selectedTrack) return false;

      // Textbook filter applies to MOET exams; TIMO & Archimedes are universal across all textbooks
      if (
        selectedTextbook !== 'all' &&
        (exam.track === 'moet-math' || exam.track === 'moet-vietnamese')
      ) {
        if (!exam.textbooks?.includes(selectedTextbook)) return false;
      }

      if (statusFilter === 'todo') {
        if (attempts[exam.id]?.status === 'completed') return false;
      } else if (statusFilter === 'done') {
        if (attempts[exam.id]?.status !== 'completed') return false;
      }

      if (q) {
        const hay = `${exam.title} ${exam.subtitle} ${exam.curriculumNote}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }

      return true;
    });
  }, [selectedGrade, selectedTrack, selectedTextbook, statusFilter, searchQuery, attempts]);

  const sections = useMemo(() => {
    const hk1 = filteredExams.filter(
      (e) => (e.track === 'moet-math' || e.track === 'moet-vietnamese') && (e.term === 'gk1' || e.term === 'hk1')
    );
    const hk2 = filteredExams.filter(
      (e) => (e.track === 'moet-math' || e.track === 'moet-vietnamese') && (e.term === 'gk2' || e.term === 'hk2')
    );
    const timo = filteredExams.filter((e) => e.track === 'timo');
    const archimedes = filteredExams.filter((e) => e.track === 'archimedes');

    return [
      {
        id: 'hk1',
        title: 'Đề thi • Học kỳ I (Chuẩn Bộ GD&ĐT)',
        subtitle: 'Giữa kỳ I & Cuối kỳ I môn Toán, Tiếng Việt theo đúng bộ sách đang học',
        items: hk1,
      },
      {
        id: 'hk2',
        title: 'Đề thi • Học kỳ II (Chuẩn Bộ GD&ĐT)',
        subtitle: 'Giữa kỳ II & Cuối kỳ II môn Toán, Tiếng Việt theo chuẩn GDPT 2018',
        items: hk2,
      },
      {
        id: 'timo',
        title: 'Toán Tư Duy Tiếng Anh • TIMO Olympiad',
        subtitle: '5 chuyên đề chuẩn quốc tế: Logical Thinking, Arithmetic, Number Theory, Geometry, Combinatorics',
        items: timo,
      },
      {
        id: 'archimedes',
        title: 'Toán Tư Duy Nâng Cao • Luyện Archimedes',
        subtitle: 'Bồi dưỡng học sinh giỏi & ôn thi vào lớp 6 chất lượng cao',
        items: archimedes,
      },
    ].filter((s) => s.items.length > 0);
  }, [filteredExams]);

  const stats = useMemo(() => {
    const totalQuestions = ALL_EXAMS.reduce((sum, e) => sum + e.questions.length, 0);
    const completedCount = Object.values(attempts).filter((a) => a.status === 'completed').length;
    return {
      totalExams: ALL_EXAMS.length,
      totalQuestions,
      completedCount,
    };
  }, [attempts]);

  if (activeExam) {
    return (
      <ExamRunner
        exam={activeExam}
        existingAttempt={attempts[activeExam.id]}
        onSaveAttempt={handleSaveAttempt}
        onExit={() => setActiveExam(null)}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#E6F4FE] via-[#F2F7FB] to-[#F7FAFC] pb-16">
      {/* Top Hero Header */}
      <header className="bg-gradient-to-r from-sky-600 via-emerald-600 to-teal-600 text-white shadow-sm">
        <div className="max-w-4xl mx-auto px-4 pt-5 pb-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-white/20 backdrop-blur-xs flex items-center justify-center border border-white/25">
                <GraduationCap className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="font-extrabold text-lg sm:text-xl tracking-tight">
                  Kho Đề Thi Tiểu Học (Lớp 2 – 5)
                </h1>
                <p className="text-xs text-sky-50/90">
                  Toán & Tiếng Việt chuẩn Bộ GD&ĐT • Toán Tiếng Anh TIMO • Tư duy Archimedes
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowProfileModal(true)}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-white/15 hover:bg-white/25 border border-white/25 text-xs font-bold transition cursor-pointer"
            >
              <BookOpenCheck className="w-4 h-4 text-amber-200" />
              <span>
                {profile.name} • Lớp {profile.grade} • {TEXTBOOK_LABELS[profile.textbook].short}
              </span>
              <SlidersHorizontal className="w-3.5 h-3.5 opacity-80" />
            </button>
          </div>

          {/* Quick Stats Pills */}
          <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 border border-white/20 font-semibold">
              <Sparkles className="w-3.5 h-3.5 text-amber-200" />
              {stats.totalExams} bộ đề ({stats.totalQuestions}+ câu hỏi có lời giải)
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 border border-white/20 font-semibold">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-200" />
              Đã hoàn thành: {stats.completedCount}/{stats.totalExams} đề
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 border border-white/20 font-semibold">
              <Award className="w-3.5 h-3.5 text-yellow-200" />
              3 bộ sách GDPT 2018 & TIMO Song ngữ
            </span>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 -mt-3 space-y-5">
        {/* Segmented Control matching the screenshot: Đề thi | Tài liệu */}
        <div className="bg-white rounded-2xl p-1.5 shadow-sm border border-slate-100 grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={() => setActiveTab('exams')}
            className={`py-2.5 rounded-xl text-sm font-extrabold transition cursor-pointer ${
              activeTab === 'exams'
                ? 'bg-[#5CB82F] text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            Đề thi
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('docs')}
            className={`py-2.5 rounded-xl text-sm font-extrabold transition inline-flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === 'docs'
                ? 'bg-[#5CB82F] text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <span>Tài liệu</span>
            <span
              className={`w-2 h-2 rounded-full ${
                activeTab === 'docs' ? 'bg-amber-200' : 'bg-orange-400'
              }`}
            />
          </button>
        </div>

        {activeTab === 'docs' ? (
          <DocumentViewer />
        ) : (
          <>
            {/* Dedicated TIMO 2026-2027 National Round Simulation Card */}
            <section className="bg-gradient-to-br from-amber-50 via-white to-sky-50 rounded-3xl p-4 sm:p-5 shadow-xs border-2 border-amber-200/90 space-y-3.5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[11px] font-extrabold border border-amber-300">
                    <Award className="w-3.5 h-3.5 text-amber-600" />
                    THI MÔ PHỎNG VÒNG QUỐC GIA TIMO 2026–2027 • KHỐI 2
                  </div>
                  <h2 className="font-extrabold text-base sm:text-lg text-slate-800">
                    Thí sinh: Vũ Đức Gia Khang • SBD: <span className="text-sky-700">T907057</span>
                  </h2>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
                    <span className="inline-flex items-center gap-1 font-semibold">
                      <CalendarClock className="w-3.5 h-3.5 text-emerald-600" />
                      Chủ Nhật 06/12/2026 (13h30 có mặt • 14h30–16h00 thi 90 phút)
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-rose-500" />
                      Phòng 14 • Hệ Thống GD Alpha (Geleximco, Lê Trọng Tấn, Tây Mỗ, HN)
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 shrink-0">
                  {(['timo-vn-nat-p2-01', 'timo-vn-nat-p2-02'] as const).map((simId, idx) => {
                    const simExam = getExamById(simId);
                    if (!simExam) return null;
                    const simAttempt = attempts[simId];
                    return (
                      <button
                        key={simId}
                        type="button"
                        onClick={() => setActiveExam(simExam)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-2xl text-xs font-extrabold bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs transition cursor-pointer"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                        <span>
                          Thi Đề Chuẩn 0{idx + 1}
                          {simAttempt?.status === 'completed'
                            ? ` (${simAttempt.score}/100đ)`
                            : ' (25 câu)'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 border-t border-amber-200/70 text-[11px] sm:text-xs text-slate-700">
                <div className="bg-white/80 rounded-xl p-2.5 border border-amber-100">
                  <strong className="text-amber-900 block mb-0.5">Quy chế điền Phiếu trả lời (Fermat):</strong>
                  • 25 câu điền đáp án (5 phần × 5 câu), 4đ/câu, sai không trừ điểm.<br />
                  • Số chỉ ghi số (không ghi đơn vị); Thứ/Tháng/Chẵn-Lẻ viết tiếng Anh đầy đủ (Monday, even...); Điền dấu phải viết cả phép tính.
                </div>
                <div className="bg-white/80 rounded-xl p-2.5 border border-sky-100">
                  <strong className="text-sky-900 block mb-0.5">Chuẩn bị ngày thi 06/12/2026:</strong>
                  • Mang: Bản in Thẻ dự thi, bút bi/mực/chì, thước kẻ, compa, tẩy.<br />
                  • Tuyệt đối KHÔNG mang điện thoại, máy tính cầm tay (Casio/Vinacal).
                </div>
              </div>
            </section>

            {/* Filter Controls Card */}
            <section className="bg-white rounded-2xl p-4 shadow-xs border border-slate-100 space-y-3.5">
              {/* Grade & Search Row */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setSelectedGrade('all')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                      selectedGrade === 'all'
                        ? 'bg-slate-800 text-white border-slate-800'
                        : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    Tất cả lớp
                  </button>
                  {([2, 3, 4, 5] as Grade[]).map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setSelectedGrade(g)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                        selectedGrade === g
                          ? 'bg-[#5CB82F] text-white border-[#5CB82F]'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-emerald-300'
                      }`}
                    >
                      Lớp {g}
                    </button>
                  ))}
                </div>

                <div className="relative flex-1 sm:max-w-xs">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Tìm đề thi, chủ đề..."
                    className="w-full pl-9 pr-3 py-1.5 rounded-xl border border-slate-200 focus:border-emerald-500 focus:outline-none text-xs sm:text-sm"
                  />
                </div>
              </div>

              {/* Track Filter */}
              <div className="flex flex-wrap items-center gap-1.5">
                {[
                  { key: 'all', label: 'Tất cả môn' },
                  { key: 'moet-math', label: 'Toán • Bộ GD&ĐT' },
                  { key: 'moet-vietnamese', label: 'Tiếng Việt (Ngữ văn)' },
                  { key: 'timo', label: 'Toán TIMO (English)' },
                  { key: 'archimedes', label: 'Tư duy Archimedes' },
                ].map((t) => (
                  <button
                    key={t.key}
                    type="button"
                    onClick={() => setSelectedTrack(t.key as ExamTrack | 'all')}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer ${
                      selectedTrack === t.key
                        ? 'bg-sky-600 text-white border-sky-600'
                        : 'bg-white text-slate-600 border-slate-200 hover:border-sky-300'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              {/* Textbook Series & Status Row */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] font-bold text-slate-400 uppercase mr-1">
                    Bộ sách:
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedTextbook('all')}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer ${
                      selectedTextbook === 'all'
                        ? 'bg-slate-700 text-white border-slate-700'
                        : 'bg-slate-50 text-slate-600 border-slate-200'
                    }`}
                  >
                    Tất cả
                  </button>
                  {(['kntt', 'ctst', 'cd'] as TextbookSeries[]).map((tb) => (
                    <button
                      key={tb}
                      type="button"
                      onClick={() => setSelectedTextbook(tb)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer ${
                        selectedTextbook === tb
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : 'bg-white text-slate-600 border-slate-200 hover:border-emerald-300'
                      }`}
                    >
                      {TEXTBOOK_LABELS[tb].short}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-1">
                  {(
                    [
                      ['all', 'Tất cả'],
                      ['todo', 'Chưa làm'],
                      ['done', 'Đã làm'],
                    ] as const
                  ).map(([k, lbl]) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() => setStatusFilter(k)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                        statusFilter === k
                          ? 'bg-amber-100 text-amber-800'
                          : 'text-slate-500 hover:bg-slate-100'
                      }`}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
              </div>
            </section>

            {/* Sections List */}
            {sections.length === 0 ? (
              <div className="bg-white rounded-3xl p-10 text-center border border-slate-100 shadow-xs space-y-3">
                <p className="font-bold text-slate-700">
                  Không tìm thấy đề thi phù hợp với bộ lọc hiện tại.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedGrade('all');
                    setSelectedTrack('all');
                    setSelectedTextbook('all');
                    setStatusFilter('all');
                    setSearchQuery('');
                  }}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 text-white cursor-pointer"
                >
                  Hiển thị tất cả đề thi
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                {sections.map((sec) => {
                  const isExpanded = Boolean(expandedSections[sec.id]);
                  const visibleItems = isExpanded ? sec.items : sec.items.slice(0, 4);
                  const hasMore = sec.items.length > 4;

                  return (
                    <section key={sec.id} className="space-y-3">
                      <div className="px-1">
                        <h2 className="font-extrabold text-base sm:text-lg text-slate-800">
                          {sec.title}
                        </h2>
                        <p className="text-xs text-slate-500">{sec.subtitle}</p>
                      </div>

                      <div className="space-y-2.5">
                        {visibleItems.map((exam) => (
                          <ExamCard
                            key={exam.id}
                            exam={exam}
                            attempt={attempts[exam.id]}
                            onStart={(ex) => setActiveExam(ex)}
                          />
                        ))}
                      </div>

                      {hasMore && (
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedSections((prev) => ({
                              ...prev,
                              [sec.id]: !isExpanded,
                            }))
                          }
                          className="w-full py-2.5 rounded-2xl bg-white border border-emerald-500 text-emerald-700 hover:bg-emerald-50 font-bold text-sm inline-flex items-center justify-center gap-1.5 transition cursor-pointer"
                        >
                          <span>
                            {isExpanded
                              ? 'Thu gọn danh sách'
                              : `Xem tất cả • ${sec.items.length} đề`}
                          </span>
                          <ChevronRight
                            className={`w-4 h-4 transition-transform ${
                              isExpanded ? 'rotate-90' : ''
                            }`}
                          />
                        </button>
                      )}
                    </section>
                  );
                })}
              </div>
            )}
          </>
        )}
      </main>

      {showProfileModal && (
        <ProfileModal
          profile={profile}
          onSave={handleSaveProfile}
          onClose={() => setShowProfileModal(false)}
          onClearProgress={handleClearProgress}
        />
      )}
    </div>
  );
}

export default App;
