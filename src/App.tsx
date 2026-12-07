import { useEffect, useMemo, useState } from 'react';
import { ChevronRight, Search, SlidersHorizontal } from 'lucide-react';
import { ALL_EXAMS } from './data/examRegistry';
import { parseQuickId } from './data/quickPracticeBuilder';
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
import { MockExamHub } from './components/MockExamHub';
import { QuickPracticeHub, newQuickExam } from './components/QuickPracticeHub';
import { percentOf, starsFor } from './utils/score';

const STORAGE_PROFILE_KEY = 'timo_edu_profile_v1';
const STORAGE_ATTEMPTS_KEY = 'timo_edu_attempts_v1';

const DEFAULT_PROFILE: StudentProfile = {
  name: 'Vũ Đức Gia Khang',
  grade: 2,
  textbook: 'kntt',
};

type Tab = 'exams' | 'quick' | 'docs';

const SUBJECT_TILES: { key: ExamTrack | 'all'; emoji: string; label: string; tile: string; active: string }[] = [
  { key: 'all', emoji: '🌈', label: 'Tất cả', tile: 'bg-white border-slate-200', active: 'bg-slate-800 border-slate-800 text-white' },
  { key: 'moet-math', emoji: '🔢', label: 'Toán', tile: 'bg-orange-50 border-orange-200', active: 'bg-orange-500 border-orange-500 text-white' },
  { key: 'moet-vietnamese', emoji: '📖', label: 'Tiếng Việt', tile: 'bg-rose-50 border-rose-200', active: 'bg-rose-500 border-rose-500 text-white' },
  { key: 'english', emoji: '🔤', label: 'Tiếng Anh', tile: 'bg-fuchsia-50 border-fuchsia-200', active: 'bg-fuchsia-500 border-fuchsia-500 text-white' },
  { key: 'timo', emoji: '🌏', label: 'Toán TIMO', tile: 'bg-sky-50 border-sky-200', active: 'bg-sky-500 border-sky-500 text-white' },
  { key: 'archimedes', emoji: '🧠', label: 'Tư duy', tile: 'bg-violet-50 border-violet-200', active: 'bg-violet-500 border-violet-500 text-white' },
];

const GREETINGS = ['Hôm nay mình học gì nào?', 'Sẵn sàng chinh phục đề mới chưa?', 'Mỗi ngày một đề, giỏi lên từng ngày!'];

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

  const [activeTab, setActiveTab] = useState<Tab>('exams');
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
  const [greeting] = useState(() => GREETINGS[Math.floor(Math.random() * GREETINGS.length)]);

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

      // Textbook filter applies to MOET Toán/Tiếng Việt; other tracks fit every textbook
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
    const isMoet = (e: ExamPaper) => e.track === 'moet-math' || e.track === 'moet-vietnamese';
    return [
      {
        id: 'hk1',
        emoji: '🍂',
        title: 'Đề thi Học kỳ I',
        subtitle: 'Giữa kỳ I & Cuối kỳ I môn Toán, Tiếng Việt theo đúng bộ sách đang học',
        items: filteredExams.filter((e) => isMoet(e) && (e.term === 'gk1' || e.term === 'hk1')),
      },
      {
        id: 'hk2',
        emoji: '🌸',
        title: 'Đề thi Học kỳ II',
        subtitle: 'Giữa kỳ II & Cuối kỳ II môn Toán, Tiếng Việt theo chuẩn GDPT 2018',
        items: filteredExams.filter((e) => isMoet(e) && (e.term === 'gk2' || e.term === 'hk2')),
      },
      {
        id: 'english',
        emoji: '🔤',
        title: 'Tiếng Anh tiểu học',
        subtitle: 'Nghe 🎧 • Từ vựng • Ngữ pháp • Đọc hiểu — đề cuối kỳ I & II lớp 2–5',
        items: filteredExams.filter((e) => e.track === 'english'),
      },
      {
        id: 'timo',
        emoji: '🌏',
        title: 'Toán Tư Duy Tiếng Anh • TIMO',
        subtitle: 'Logical Thinking, Arithmetic, Number Theory, Geometry, Combinatorics',
        items: filteredExams.filter((e) => e.track === 'timo'),
      },
      {
        id: 'archimedes',
        emoji: '🧠',
        title: 'Toán Tư Duy Nâng Cao • Archimedes',
        subtitle: 'Bồi dưỡng học sinh giỏi & ôn thi vào lớp 6 chất lượng cao',
        items: filteredExams.filter((e) => e.track === 'archimedes'),
      },
    ].filter((s) => s.items.length > 0);
  }, [filteredExams]);

  const stats = useMemo(() => {
    const completed = Object.values(attempts).filter((a) => a.status === 'completed');
    const stars = completed.reduce((sum, a) => sum + starsFor(percentOf(a.score, a.maxAutoScore)), 0);
    const quickDone = completed.filter((a) => parseQuickId(a.examId)).length;
    const examsDone = ALL_EXAMS.filter((e) => attempts[e.id]?.status === 'completed').length;
    return { stars, quickDone, examsDone, totalExams: ALL_EXAMS.length };
  }, [attempts]);

  const startNextQuick = () => {
    if (!activeExam) return;
    const parsed = parseQuickId(activeExam.id);
    if (!parsed) return;
    const next = newQuickExam(parsed.subject, parsed.grade, attempts);
    if (next) setActiveExam(next);
  };

  if (activeExam) {
    return (
      <ExamRunner
        key={activeExam.id}
        exam={activeExam}
        existingAttempt={attempts[activeExam.id]}
        onSaveAttempt={handleSaveAttempt}
        onExit={() => setActiveExam(null)}
        onNextQuick={activeExam.isQuickPractice ? startNextQuick : undefined}
      />
    );
  }

  const resetFilters = () => {
    setSelectedGrade('all');
    setSelectedTrack('all');
    setSelectedTextbook('all');
    setStatusFilter('all');
    setSearchQuery('');
  };

  const showTextbookFilter =
    selectedTrack === 'all' || selectedTrack === 'moet-math' || selectedTrack === 'moet-vietnamese';

  return (
    <div className="min-h-screen kid-bg pb-16">
      {/* Hero header */}
      <header className="relative overflow-hidden bg-gradient-to-br from-sky-500 via-violet-500 to-fuchsia-500 text-white pt-safe">
        <div className="absolute -right-6 -top-6 text-[9rem] opacity-15 select-none pointer-events-none leading-none">⭐</div>
        <div className="relative max-w-4xl mx-auto px-4 pt-5 pb-10">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-16 h-16 shrink-0 rounded-3xl bg-white/90 flex items-center justify-center shadow-lg">
                <span className="text-4xl leading-none animate-float">🦉</span>
              </div>
              <div>
                <p className="text-sm font-semibold text-white/85">Luyện Thi Tiểu Học</p>
                <h1 className="font-display font-black text-2xl sm:text-3xl leading-tight">
                  Chào {profile.name.split(' ').slice(-1)[0]}! 👋
                </h1>
                <p className="text-sm text-white/90 font-semibold">{greeting}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowProfileModal(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white/20 hover:bg-white/30 border border-white/30 text-sm font-bold transition cursor-pointer"
            >
              <span>🎒 Lớp {profile.grade} • {TEXTBOOK_LABELS[profile.textbook].short}</span>
              <SlidersHorizontal className="w-4 h-4 opacity-80" />
            </button>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-2.5">
            {[
              { emoji: '⭐', value: stats.stars, label: 'Ngôi sao' },
              { emoji: '🏅', value: `${stats.examsDone}/${stats.totalExams}`, label: 'Đề đã làm' },
              { emoji: '⚡', value: stats.quickDone, label: 'Đề luyện nhanh' },
            ].map((it) => (
              <div
                key={it.label}
                className="rounded-2xl bg-white/20 border border-white/25 px-2 sm:px-3 py-2 flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-2.5 text-center sm:text-left"
              >
                <span className="text-xl sm:text-2xl leading-none shrink-0">{it.emoji}</span>
                <span className="min-w-0">
                  <span className="block font-display font-black text-base sm:text-lg leading-tight">{it.value}</span>
                  <span className="block text-[10px] sm:text-[11px] font-bold text-white/85 leading-tight">{it.label}</span>
                </span>
              </div>
            ))}
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 -mt-6 space-y-5 relative">
        {/* Main tabs */}
        <nav className="bg-white rounded-3xl p-1.5 shadow-md border border-slate-100 grid grid-cols-3 gap-1.5">
          {(
            [
              ['exams', '📝', 'Đề thi'],
              ['quick', '⚡', 'Luyện nhanh'],
              ['docs', '📚', 'Tài liệu'],
            ] as const
          ).map(([key, emoji, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setActiveTab(key)}
              className={`py-2 sm:py-3 rounded-2xl text-xs sm:text-base font-display font-black whitespace-nowrap transition cursor-pointer inline-flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1.5 ${
                activeTab === key
                  ? 'bg-gradient-to-r from-emerald-400 to-teal-500 text-white shadow-md'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              <span className="text-lg">{emoji}</span>
              {label}
            </button>
          ))}
        </nav>

        {activeTab === 'docs' && <DocumentViewer />}

        {activeTab === 'quick' && (
          <QuickPracticeHub
            defaultGrade={profile.grade}
            attempts={attempts}
            onStart={setActiveExam}
          />
        )}

        {activeTab === 'exams' && (
          <>
            {/* Grade + subject pickers */}
            <section className="bg-white rounded-3xl p-4 sm:p-5 shadow-sm border border-slate-100 space-y-4">
              <div>
                <h2 className="font-display font-extrabold text-sm text-slate-500 mb-2">Con học lớp mấy?</h2>
                <div className="grid grid-cols-5 gap-1.5 sm:flex sm:flex-wrap sm:gap-2">
                  {([2, 3, 4, 5] as Grade[]).map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setSelectedGrade(g)}
                      className={`sm:min-w-16 px-1 sm:px-4 h-12 rounded-2xl font-display font-black text-sm sm:text-base whitespace-nowrap border-2 transition cursor-pointer ${
                        selectedGrade === g
                          ? 'bg-emerald-500 border-emerald-500 text-white shadow-md scale-105'
                          : 'bg-white border-slate-200 text-slate-700 hover:border-emerald-300'
                      }`}
                    >
                      Lớp {g}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setSelectedGrade('all')}
                    className={`px-1 sm:px-4 h-12 rounded-2xl font-bold text-xs sm:text-sm whitespace-nowrap border-2 transition cursor-pointer ${
                      selectedGrade === 'all'
                        ? 'bg-slate-800 border-slate-800 text-white'
                        : 'bg-white border-slate-200 text-slate-500 hover:border-slate-300'
                    }`}
                  >
                    <span className="sm:hidden">Tất cả</span>
                    <span className="hidden sm:inline">Tất cả lớp</span>
                  </button>
                </div>
              </div>

              <div>
                <h2 className="font-display font-extrabold text-sm text-slate-500 mb-2">Chọn môn học</h2>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                  {SUBJECT_TILES.map((t) => (
                    <button
                      key={t.key}
                      type="button"
                      onClick={() => setSelectedTrack(t.key)}
                      className={`rounded-2xl border-2 py-3 px-1 flex flex-col items-center gap-1 transition cursor-pointer hover:-translate-y-0.5 ${
                        selectedTrack === t.key ? `${t.active} shadow-md` : `${t.tile} text-slate-700`
                      }`}
                    >
                      <span className="text-3xl leading-none">{t.emoji}</span>
                      <span className="text-xs sm:text-sm font-extrabold">{t.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 space-y-2.5">
                {showTextbookFilter && (
                  <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2">
                    <span className="sm:w-24 shrink-0 whitespace-nowrap text-xs font-bold text-slate-500">📚 Bộ sách</span>
                    <div className="flex flex-wrap gap-1.5">
                      {(['all', 'kntt', 'ctst', 'cd'] as const).map((tb) => (
                        <button
                          key={tb}
                          type="button"
                          onClick={() => setSelectedTextbook(tb)}
                          className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                            selectedTextbook === tb
                              ? 'bg-emerald-500 text-white border-emerald-500'
                              : 'bg-white text-slate-600 border-slate-200 hover:border-emerald-300'
                          }`}
                        >
                          {tb === 'all' ? 'Tất cả' : TEXTBOOK_LABELS[tb].short}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2">
                    <span className="sm:w-24 shrink-0 whitespace-nowrap text-xs font-bold text-slate-500">✅ Trạng thái</span>
                    <div className="grid grid-cols-3 sm:inline-flex p-1 rounded-xl bg-slate-100">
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
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition cursor-pointer ${
                            statusFilter === k ? 'bg-white text-amber-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                          }`}
                        >
                          {lbl}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="relative sm:ml-auto sm:w-60">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Tìm đề thi..."
                      className="w-full pl-9 pr-3 py-2 rounded-xl border-2 border-slate-200 focus:border-emerald-500 focus:outline-none text-base sm:text-sm"
                    />
                  </div>
                </div>
              </div>
            </section>

            {selectedTrack === 'timo' && (
              <MockExamHub profile={profile} attempts={attempts} onStart={setActiveExam} />
            )}

            {/* Shortcut banners */}
            {selectedTrack !== 'timo' && (
              <div className={`grid gap-3 ${selectedTrack === 'all' ? 'sm:grid-cols-2' : ''}`}>
                <button
                  type="button"
                  onClick={() => setActiveTab('quick')}
                  className="text-left rounded-3xl px-4 py-3 bg-gradient-to-r from-yellow-300 to-amber-300 border-2 border-yellow-400 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition flex items-center gap-3 cursor-pointer"
                >
                  <span className="w-11 h-11 shrink-0 rounded-2xl bg-white/60 flex items-center justify-center text-2xl">⚡</span>
                  <span className="flex-1 min-w-0">
                    <span className="block font-display font-black text-base text-amber-950 leading-tight">Luyện nhanh 10 câu</span>
                    <span className="block text-xs text-amber-900">Toán & Tiếng Anh • biết kết quả ngay</span>
                  </span>
                  <ChevronRight className="w-5 h-5 shrink-0 text-amber-900" />
                </button>

                {selectedTrack === 'all' && (
                  <button
                    type="button"
                    onClick={() => setSelectedTrack('timo')}
                    className="text-left rounded-3xl px-4 py-3 bg-white border-2 border-sky-200 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition flex items-center gap-3 cursor-pointer"
                  >
                    <span className="w-11 h-11 shrink-0 rounded-2xl bg-sky-100 flex items-center justify-center text-2xl">🏆</span>
                    <span className="flex-1 min-w-0">
                      <span className="block font-display font-black text-base text-sky-900 leading-tight">Thi thử TIMO Vòng Quốc gia</span>
                      <span className="block text-xs text-slate-500">Đề chuẩn, đề ghép ngẫu nhiên & các năm trước</span>
                    </span>
                    <ChevronRight className="w-5 h-5 shrink-0 text-sky-600" />
                  </button>
                )}
              </div>
            )}

            {sections.length === 0 ? (
              <div className="bg-white rounded-3xl p-10 text-center border border-slate-100 shadow-sm space-y-3">
                <div className="text-5xl">🔍</div>
                <p className="font-bold text-slate-700">Chưa có đề phù hợp với lựa chọn này.</p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="px-5 py-2.5 rounded-2xl text-sm font-extrabold bg-emerald-500 text-white cursor-pointer"
                >
                  Xem tất cả đề thi
                </button>
              </div>
            ) : (
              <div className="space-y-7">
                {sections.map((sec) => {
                  const isExpanded = Boolean(expandedSections[sec.id]);
                  const visibleItems = isExpanded ? sec.items : sec.items.slice(0, 4);
                  const hasMore = sec.items.length > 4;
                  const done = sec.items.filter((e) => attempts[e.id]?.status === 'completed').length;

                  return (
                    <section key={sec.id} className="space-y-3">
                      <div className="px-1 flex items-end justify-between gap-2">
                        <div>
                          <h2 className="font-display font-black text-lg sm:text-xl text-slate-800">
                            <span className="mr-1.5">{sec.emoji}</span>
                            {sec.title}
                          </h2>
                          <p className="text-xs sm:text-sm text-slate-500">{sec.subtitle}</p>
                        </div>
                        <span className="shrink-0 text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full">
                          {done}/{sec.items.length} đề
                        </span>
                      </div>

                      <div className="space-y-3">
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
                          className="w-full py-3 rounded-2xl bg-white border-2 border-emerald-400 text-emerald-700 hover:bg-emerald-50 font-extrabold text-sm inline-flex items-center justify-center gap-1.5 transition cursor-pointer"
                        >
                          <span>
                            {isExpanded ? 'Thu gọn danh sách' : `Xem tất cả • ${sec.items.length} đề`}
                          </span>
                          <ChevronRight
                            className={`w-4 h-4 transition-transform ${isExpanded ? 'rotate-90' : ''}`}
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
