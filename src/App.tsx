import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BookOpenText, ChevronRight, Languages, Puzzle, Search, SlidersHorizontal, Sun, Telescope } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { ALL_EXAMS, generateQuickPractice } from './data/examRegistry';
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
import { ExamCard, TRACK_COLOR } from './components/ExamCard';
import { DocumentViewer } from './components/DocumentViewer';
import { ProfileModal } from './components/ProfileModal';
import { ExamRunner } from './components/ExamRunner';
import { MockExamHub } from './components/MockExamHub';
import { QuickPracticeHub, newQuickExam } from './components/QuickPracticeHub';
import { EMPTY_LEARNER, type ActivityKind, type LearnerState } from './types/learner';
import { applyActivity, currentStreak, dateKey, reviewCard, starsByPaper, xpForAttempt } from './utils/learner';
import { analyzeAttempts, buildReviewPaper, fixedMistakeKeys, isReviewPaper } from './utils/mistakes';
import { buildBrainChallenge, parseBrainId } from './data/brainBuilder';
import { TodayHub, type HubTab } from './components/TodayHub';
import { ThinkingHub } from './components/ThinkingHub';
import { EnglishHub } from './components/EnglishHub';
import { ExploreHub } from './components/ExploreHub';
import { Mascot, MascotSays, PetContext } from './components/Mascot';
import { Icon, SubjectGlyph } from './art/Icons';
import { activePet } from './data/pets';

const STORAGE_PROFILE_KEY = 'timo_edu_profile_v1';
const STORAGE_ATTEMPTS_KEY = 'timo_edu_attempts_v1';
const STORAGE_LEARNER_KEY = 'timo_edu_learner_v1';

const DEFAULT_PROFILE: StudentProfile = {
  name: 'Vũ Đức Gia Khang',
  grade: 2,
  textbook: 'kntt',
};

type Tab = HubTab;

/** Five sections, each with its own colour identity (like real kids' apps do). */
const NAV: { key: Tab; tabs: Tab[]; Icon: LucideIcon; label: string; color: string; tint: string }[] = [
  { key: 'today', tabs: ['today'], Icon: Sun, label: 'Hôm nay', color: 'var(--color-sun-dark)', tint: '#fff4d6' },
  { key: 'exams', tabs: ['exams', 'quick', 'docs'], Icon: BookOpenText, label: 'Học bài', color: 'var(--color-pen)', tint: '#fde4e4' },
  { key: 'thinking', tabs: ['thinking'], Icon: Puzzle, label: 'Tư duy', color: 'var(--color-chalk)', tint: '#dcebe3' },
  { key: 'english', tabs: ['english'], Icon: Languages, label: 'Tiếng Anh', color: 'var(--color-sky)', tint: '#e0e7fb' },
  { key: 'explore', tabs: ['explore'], Icon: Telescope, label: 'Khám phá', color: 'var(--color-ink-purple)', tint: '#ebe4fa' },
];

const LEARN_TABS: [Tab, string][] = [
  ['exams', 'Đề theo SGK'],
  ['quick', 'Luyện nhanh'],
  ['docs', 'Tài liệu'],
];

const SUBJECT_TILES: { key: ExamTrack | 'all'; label: string; tile: string; active: string }[] = [
  { key: 'all', label: 'Tất cả', tile: 'bg-white border-slate-200', active: 'bg-ink border-ink text-white' },
  { key: 'moet-math', label: 'Toán', tile: 'bg-orange-50 border-orange-200', active: 'bg-[#f2711c] border-[#c95a12] text-white' },
  { key: 'moet-vietnamese', label: 'Tiếng Việt', tile: 'bg-rose-50 border-rose-200', active: 'bg-pen border-pen-dark text-white' },
  { key: 'english', label: 'Tiếng Anh', tile: 'bg-blue-50 border-blue-200', active: 'bg-sky border-sky-dark text-white' },
  { key: 'timo', label: 'Toán TIMO', tile: 'bg-teal-50 border-teal-200', active: 'bg-[#0e8fa3] border-[#0b6f7f] text-white' },
  { key: 'archimedes', label: 'Tư duy', tile: 'bg-emerald-50 border-emerald-200', active: 'bg-chalk border-chalk-dark text-white' },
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

  const [learner, setLearner] = useState<LearnerState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_LEARNER_KEY);
      return saved ? { ...EMPTY_LEARNER, ...(JSON.parse(saved) as Partial<LearnerState>) } : EMPTY_LEARNER;
    } catch {
      return EMPTY_LEARNER;
    }
  });

  const [activeTab, setActiveTab] = useState<Tab>('today');
  const [selectedGrade, setSelectedGrade] = useState<Grade | 'all'>(profile.grade);
  const [selectedTrack, setSelectedTrack] = useState<ExamTrack | 'all'>('all');
  const [selectedTextbook, setSelectedTextbook] = useState<TextbookSeries | 'all'>(
    profile.textbook
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'todo' | 'done'>('all');

  const [activeExam, setActiveExam] = useState<ExamPaper | null>(null);
  const [showFilters, setShowFilters] = useState(false);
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

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_LEARNER_KEY, JSON.stringify(learner));
    } catch {
      // ignore storage quota errors
    }
  }, [learner]);

  const record = useCallback((kind: ActivityKind, xp: number, n = 1) => {
    setLearner((prev) => applyActivity(prev, kind, xp, n));
  }, []);

  // Mirror of attempts so a save can tell whether a paper has just been finished.
  const attemptsRef = useRef(attempts);
  attemptsRef.current = attempts;

  const handleSaveProfile = (next: StudentProfile) => {
    setProfile(next);
    setSelectedGrade(next.grade);
    setSelectedTextbook(next.textbook);
  };

  const handleSaveAttempt = (attempt: ExamAttempt) => {
    const previous = attemptsRef.current[attempt.examId];
    const wasCompleted = previous?.status === 'completed';
    if (previous && wasCompleted) {
      // About to be overwritten (redo): remember the stars it had.
      setLearner((prev) => ({ ...prev, bestStars: starsByPaper(prev, { [attempt.examId]: previous }) }));
    }
    if (attempt.status === 'completed' && !wasCompleted) {
      record(parseBrainId(attempt.examId) ? 'brain' : 'practice', xpForAttempt(attempt.correctCount));
      if (activeExam && isReviewPaper(attempt.examId)) {
        const fixed = fixedMistakeKeys(activeExam, attempt);
        if (fixed.length) {
          setLearner((prev) => ({ ...prev, resolvedMistakes: [...new Set([...prev.resolvedMistakes, ...fixed])] }));
        }
      }
    }
    attemptsRef.current = { ...attemptsRef.current, [attempt.examId]: attempt };
    setAttempts((prev) => ({
      ...prev,
      [attempt.examId]: attempt,
    }));
  };

  const handleClearProgress = () => {
    setAttempts({});
    localStorage.removeItem(STORAGE_ATTEMPTS_KEY);
    setLearner((prev) => ({ ...prev, resolvedMistakes: [], bestStars: {} }));
  };

  const analysis = useMemo(() => analyzeAttempts(attempts, learner.resolvedMistakes), [attempts, learner.resolvedMistakes]);

  const startReview = () => {
    if (analysis.mistakes.length) setActiveExam(buildReviewPaper(analysis.mistakes, profile.grade));
  };

  const browseTrack = (track: ExamTrack) => {
    setSelectedTrack(track);
    setSelectedGrade(profile.grade);
    setActiveTab('exams');
    window.scrollTo({ top: 0 });
  };

  const goTab = (tab: Tab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0 });
  };

  const paperStars = useMemo(() => starsByPaper(learner, attempts), [learner.bestStars, attempts]);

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
        if (exam.id in paperStars) return false;
      } else if (statusFilter === 'done') {
        if (!(exam.id in paperStars)) return false;
      }

      if (q) {
        const hay = `${exam.title} ${exam.subtitle} ${exam.curriculumNote}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }

      return true;
    });
  }, [selectedGrade, selectedTrack, selectedTextbook, statusFilter, searchQuery, paperStars]);

  const sections = useMemo(() => {
    const isMoet = (e: ExamPaper) => e.track === 'moet-math' || e.track === 'moet-vietnamese';
    return [
      {
        id: 'hk1',
        title: 'Đề thi Học kỳ I',
        subtitle: 'Giữa kỳ I & Cuối kỳ I môn Toán, Tiếng Việt theo đúng bộ sách đang học',
        items: filteredExams.filter((e) => isMoet(e) && (e.term === 'gk1' || e.term === 'hk1')),
      },
      {
        id: 'hk2',
        title: 'Đề thi Học kỳ II',
        subtitle: 'Giữa kỳ II & Cuối kỳ II môn Toán, Tiếng Việt theo chuẩn GDPT 2018',
        items: filteredExams.filter((e) => isMoet(e) && (e.term === 'gk2' || e.term === 'hk2')),
      },
      {
        id: 'english',
        title: 'Tiếng Anh tiểu học',
        subtitle: 'Nghe • Từ vựng • Ngữ pháp • Đọc hiểu — đề cuối kỳ I & II lớp 2–5',
        items: filteredExams.filter((e) => e.track === 'english'),
      },
      {
        id: 'timo',
        title: 'Toán Tư Duy Tiếng Anh • TIMO',
        subtitle: 'Logical Thinking, Arithmetic, Number Theory, Geometry, Combinatorics',
        items: filteredExams.filter((e) => e.track === 'timo'),
      },
      {
        id: 'archimedes',
        title: 'Toán Tư Duy Nâng Cao • Archimedes',
        subtitle: 'Bồi dưỡng học sinh giỏi & ôn thi vào lớp 6 chất lượng cao',
        items: filteredExams.filter((e) => e.track === 'archimedes'),
      },
    ].filter((s) => s.items.length > 0);
  }, [filteredExams]);

  const totalStars = Object.values(paperStars).reduce((sum, n) => sum + n, 0);
  const pet = activePet(learner.pet, totalStars);
  const streak = currentStreak(learner);

  // The paper the child left unfinished most recently, if it can still be opened.
  const unfinished = useMemo(() => {
    const open = Object.values(attempts)
      .filter((a) => a.status === 'in-progress' && Object.values(a.answers).some((v) => v.trim() !== ''))
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    for (const a of open) {
      const quick = parseQuickId(a.examId);
      const brain = parseBrainId(a.examId);
      const exam = quick
        ? generateQuickPractice(quick.subject, quick.grade, quick.seed)
        : brain
        ? buildBrainChallenge(brain.grade, brain.day)
        : ALL_EXAMS.find((e) => e.id === a.examId);
      if (exam) return { exam, answered: Object.values(a.answers).filter((v) => v.trim() !== '').length };
    }
    return null;
  }, [attempts]);
  const todayXp = learner.activity[dateKey()]?.xp ?? 0;
  const firstName = profile.name.trim().split(/\s+/).slice(-1)[0] || 'con';

  const startNextQuick = () => {
    if (!activeExam) return;
    const parsed = parseQuickId(activeExam.id);
    if (!parsed) return;
    const next = newQuickExam(parsed.subject, parsed.grade, attempts);
    if (next) setActiveExam(next);
  };

  if (activeExam) {
    return (
      <PetContext.Provider value={pet.id}>
        <ExamRunner
          key={activeExam.id}
          exam={activeExam}
          existingAttempt={attempts[activeExam.id]}
          onSaveAttempt={handleSaveAttempt}
          onExit={() => setActiveExam(null)}
          onNextQuick={parseQuickId(activeExam.id) ? startNextQuick : undefined}
        />
      </PetContext.Provider>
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
    <PetContext.Provider value={pet.id}>
    <div className="min-h-screen kid-bg lg:pl-60">
      {/* Desktop / iPad landscape: left rail like Duolingo web */}
      <aside className="hidden lg:flex fixed inset-y-0 left-0 z-30 w-60 flex-col gap-1 border-r-2 border-line bg-paper px-3 py-5">
        <div className="flex items-center gap-2 px-2 mb-5">
          <Mascot size={52} id="owl" />
          <div className="leading-none">
            <div className="font-display font-extrabold text-xl text-ink">Cú Tí học bài</div>
            <div className="font-hand text-base text-slate-500">vở ô li của {firstName}</div>
          </div>
        </div>
        {NAV.map(({ key, tabs, Icon, label, color, tint }) => {
          const on = tabs.includes(activeTab);
          return (
            <button
              key={key}
              type="button"
              onClick={() => setActiveTab(key)}
              className={`flex items-center gap-3 rounded-2xl px-3 py-2.5 border-2 font-display font-bold text-[17px] transition cursor-pointer ${
                on ? '' : 'border-transparent text-slate-600 hover:bg-slate-100'
              }`}
              style={on ? { background: tint, borderColor: color, color } : undefined}
            >
              <Icon className="w-6 h-6" strokeWidth={2.4} />
              {label}
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => setShowProfileModal(true)}
          className="mt-auto flex items-center gap-2 rounded-2xl px-3 py-2.5 border-2 border-line bg-white text-sm font-bold text-slate-600 hover:border-slate-300 cursor-pointer"
        >
          <SlidersHorizontal className="w-4 h-4" />
          Lớp {profile.grade} • {TEXTBOOK_LABELS[profile.textbook].short}
        </button>
      </aside>

      {/* Top status bar */}
      <header className="sticky top-0 z-20 bg-paper/95 backdrop-blur-sm border-b-2 border-line pt-safe">
        <div className="max-w-4xl mx-auto px-4 h-14 flex items-center gap-2">
          <Mascot size={42} className="lg:hidden" />
          <button
            type="button"
            onClick={() => setShowProfileModal(true)}
            className="lg:hidden inline-flex items-center gap-1.5 h-9 px-3 rounded-xl border-2 border-line bg-white text-sm font-display font-bold text-slate-600 whitespace-nowrap cursor-pointer"
          >
            Lớp {profile.grade}
            <span className="hidden sm:inline">• {TEXTBOOK_LABELS[profile.textbook].short}</span>
            <SlidersHorizontal className="w-3.5 h-3.5" />
          </button>
          <div className="hidden lg:block font-display font-bold text-lg text-ink">
            {NAV.find((n) => n.tabs.includes(activeTab))?.label}
          </div>
          <div className="ml-auto flex items-center gap-0.5 sm:gap-3 font-display font-extrabold text-base whitespace-nowrap">
            <span className="flex items-center gap-1 px-1.5" title="Ngày học liên tiếp" style={{ color: streak.doneToday ? '#f2711c' : 'var(--color-slate-400)' }}>
              <Icon name="flame" className={`w-6 h-6 ${streak.doneToday ? '' : 'grayscale opacity-60'}`} />
              {streak.days}
            </span>
            <span className="flex items-center gap-1 px-1.5 text-sun-dark" title="Ngôi sao">
              <Icon name="star" className="w-6 h-6" /> {totalStars}
            </span>
            <span className="flex items-center gap-1 px-1.5 text-sky" title="XP hôm nay">
              <Icon name="bolt" className="w-6 h-6" /> {todayXp}
            </span>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 pt-5 pb-28 lg:pb-14 space-y-5 relative">
        {activeTab === 'today' && (
          <MascotSays size={92} mood="cheer">
            Chào {firstName}! {greeting}
          </MascotSays>
        )}

        {(activeTab === 'exams' || activeTab === 'quick' || activeTab === 'docs') && (
          <div className="flex items-end justify-between gap-3 flex-wrap">
            <h1 className="font-display font-extrabold text-3xl text-ink">
              <span className="squiggle">Học bài</span>
            </h1>
            <div className="inline-flex p-1 rounded-2xl bg-slate-100 border-2 border-line">
              {LEARN_TABS.map(([k, lbl]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setActiveTab(k)}
                  className={`px-3 sm:px-4 py-1.5 rounded-xl text-sm font-display font-bold whitespace-nowrap transition cursor-pointer ${
                    activeTab === k ? 'bg-white text-pen shadow-sm' : 'text-slate-500 hover:text-slate-700'
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'today' && (
          <TodayHub
            profile={profile}
            attempts={attempts}
            learner={learner}
            mistakeCount={analysis.mistakes.length}
            topics={analysis.topics}
            onStart={setActiveExam}
            onStartReview={startReview}
            goTab={goTab}
            stars={totalStars}
            petId={pet.id}
            onChoosePet={(id) => setLearner((prev) => ({ ...prev, pet: id }))}
            unfinished={unfinished}
            paperStars={paperStars}
            onAnswerWonder={(id, answer) =>
              setLearner((prev) => ({ ...prev, wonders: prev.wonders.map((w) => (w.id === id ? { ...w, answer } : w)) }))
            }
            onSetGoal={(xp) => setLearner((prev) => ({ ...prev, dailyGoal: xp }))}
          />
        )}

        {activeTab === 'thinking' && (
          <ThinkingHub grade={profile.grade} attempts={attempts} onStart={setActiveExam} onBrowseTrack={browseTrack} record={record}
            rushBest={learner.gameBest[`rush-${profile.grade}`] ?? 0}
            onRushFinish={(score) => {
              if (score > 0) record('rush', Math.min(30, score));
              const key = `rush-${profile.grade}`;
              setLearner((prev) => ({ ...prev, gameBest: { ...prev.gameBest, [key]: Math.max(prev.gameBest[key] ?? 0, score) } }));
            }}
          />
        )}

        {activeTab === 'english' && (
          <EnglishHub
            grade={profile.grade}
            learner={learner}
            onReviewWord={(id, ok) =>
              setLearner((prev) => ({ ...prev, vocab: { ...prev.vocab, [id]: reviewCard(prev.vocab[id], ok) } }))
            }
            record={record}
            onQuickPractice={() => {
              const exam = newQuickExam('en', profile.grade, attempts);
              if (exam) setActiveExam(exam);
            }}
            onBrowseExams={() => browseTrack('english')}
          />
        )}

        {activeTab === 'explore' && (
          <ExploreHub
            grade={profile.grade}
            learner={learner}
            onExplored={(id) => setLearner((prev) => (prev.explored.includes(id) ? prev : { ...prev, explored: [...prev.explored, id] }))}
            record={record}
            onAddWonder={(text) =>
              setLearner((prev) => ({
                ...prev,
                wonders: [...prev.wonders, { id: String(Date.now()), text, date: dateKey() }],
              }))
            }
          />
        )}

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
            <section className="sheet p-4 sm:p-5 space-y-4">
              <div>
                <h2 className="font-hand text-xl text-slate-500 mb-1.5">Con học lớp mấy?</h2>
                <div className="grid grid-cols-5 gap-1.5 sm:flex sm:flex-wrap sm:gap-2">
                  {([2, 3, 4, 5] as Grade[]).map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setSelectedGrade(g)}
                      className={`sm:min-w-16 px-1 sm:px-4 h-12 rounded-2xl font-display font-extrabold text-sm sm:text-base whitespace-nowrap border-2 transition cursor-pointer ${
                        selectedGrade === g
                          ? 'bg-pen border-pen-dark text-white shadow-[0_3px_0_0_var(--color-pen-dark)]'
                          : 'bg-white border-slate-200 text-slate-700 hover:border-pen/50'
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
                <h2 className="font-hand text-xl text-slate-500 mb-1.5">Chọn môn học</h2>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                  {SUBJECT_TILES.map((t) => (
                    <button
                      key={t.key}
                      type="button"
                      onClick={() => setSelectedTrack(t.key)}
                      className={`rounded-2xl border-2 py-3 px-1 flex flex-col items-center gap-1 transition cursor-pointer active:translate-y-0.5 ${
                        selectedTrack === t.key ? `${t.active} shadow-[0_3px_0_0_rgb(0_0_0/0.18)]` : `${t.tile} text-slate-700 shadow-sm`
                      }`}
                    >
                      {t.key === 'all' ? (
                        <Icon name="books" className="w-9 h-9" />
                      ) : (
                        <span style={selectedTrack === t.key ? undefined : { color: TRACK_COLOR[t.key] }}>
                          <SubjectGlyph track={t.key} className="w-9 h-9" />
                        </span>
                      )}
                      <span className="text-sm font-display font-bold">{t.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowFilters((v) => !v)}
                aria-expanded={showFilters}
                className="sm:hidden inline-flex items-center gap-1.5 text-sm font-display font-bold text-slate-600 cursor-pointer"
              >
                <SlidersHorizontal className="w-4 h-4" /> {showFilters ? 'Ẩn bớt' : 'Lọc thêm, tìm đề'}
              </button>

              <div className={`${showFilters ? '' : 'hidden sm:block'} pt-3 border-t border-slate-100 space-y-2.5`}>
                {showTextbookFilter && (
                  <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2">
                    <span className="sm:w-24 shrink-0 whitespace-nowrap text-xs font-bold text-slate-500">Bộ sách</span>
                    <div className="flex flex-wrap gap-1.5">
                      {(['all', 'kntt', 'ctst', 'cd'] as const).map((tb) => (
                        <button
                          key={tb}
                          type="button"
                          onClick={() => setSelectedTextbook(tb)}
                          className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                            selectedTextbook === tb
                              ? 'bg-ink text-white border-ink'
                              : 'bg-white text-slate-600 border-slate-200 hover:border-pen/50'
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
                    <span className="sm:w-24 shrink-0 whitespace-nowrap text-xs font-bold text-slate-500">Trạng thái</span>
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
                            statusFilter === k ? 'bg-white text-pen shadow-sm' : 'text-slate-500 hover:text-slate-700'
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
                      className="w-full pl-9 pr-3 py-2 rounded-xl border-2 border-slate-200 focus:border-pen focus:outline-none text-base sm:text-sm"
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
                  className="btn3d btn3d-sun text-left px-4 py-3 flex items-center gap-3"
                >
                  <span className="w-11 h-11 shrink-0 rounded-xl bg-white/50 flex items-center justify-center "><Icon name="bolt" className="w-7 h-7" /></span>
                  <span className="flex-1 min-w-0">
                    <span className="block font-display font-extrabold text-base text-amber-950 leading-tight">Luyện nhanh 10 câu</span>
                    <span className="block text-xs text-amber-900">Toán, Tiếng Việt, Tiếng Anh • biết kết quả ngay</span>
                  </span>
                  <ChevronRight className="w-5 h-5 shrink-0 text-amber-900" />
                </button>

                {selectedTrack === 'all' && (
                  <button
                    type="button"
                    onClick={() => setSelectedTrack('timo')}
                    className="btn3d btn3d-white text-left px-4 py-3 flex items-center gap-3"
                  >
                    <span className="w-11 h-11 shrink-0 rounded-2xl bg-sky-100 flex items-center justify-center "><Icon name="trophy" className="w-7 h-7" /></span>
                    <span className="flex-1 min-w-0">
                      <span className="block font-display font-extrabold text-base text-sky-900 leading-tight">Thi thử TIMO Vòng Quốc gia</span>
                      <span className="block text-xs text-slate-500">Đề chuẩn, đề ghép ngẫu nhiên & các năm trước</span>
                    </span>
                    <ChevronRight className="w-5 h-5 shrink-0 text-sky-600" />
                  </button>
                )}
              </div>
            )}

            {sections.length === 0 ? (
              <div className="sheet p-10 text-center space-y-3">
                <Mascot size={110} mood="think" />
                <p className="font-bold text-slate-700">Chưa có đề phù hợp với lựa chọn này.</p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="btn3d px-5 py-2.5 text-sm font-extrabold"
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
                  const done = sec.items.filter((e) => e.id in paperStars).length;

                  return (
                    <section key={sec.id} className="space-y-3">
                      <div className="px-1 flex items-end justify-between gap-2">
                        <div>
                          <h2 className="font-display font-extrabold text-xl sm:text-2xl text-ink">
                            {sec.title}
                          </h2>
                          <p className="text-xs sm:text-sm text-slate-500">{sec.subtitle}</p>
                        </div>
                        <span className="shrink-0 font-hand text-lg text-pen -rotate-2">
                          {done}/{sec.items.length} đề
                        </span>
                      </div>

                      <div className="space-y-3">
                        {visibleItems.map((exam) => (
                          <ExamCard
                            key={exam.id}
                            exam={exam}
                            attempt={attempts[exam.id]}
                            bestStars={paperStars[exam.id]}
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
                          className="btn3d btn3d-white w-full py-3 font-extrabold text-sm inline-flex items-center justify-center gap-1.5"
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

      {/* Phone / iPad portrait: bottom tab bar */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t-2 border-line pb-safe">
        <div className="max-w-xl mx-auto grid grid-cols-5">
          {NAV.map(({ key, tabs, Icon, label, color, tint }) => {
            const on = tabs.includes(activeTab);
            return (
              <button
                key={key}
                type="button"
                onClick={() => setActiveTab(key)}
                className="relative flex flex-col items-center gap-0.5 pt-2 pb-1.5 font-display font-bold text-xs cursor-pointer"
                style={{ color: on ? color : 'var(--color-slate-400)' }}
              >
                <span
                  className="w-11 h-8 rounded-xl flex items-center justify-center transition"
                  style={on ? { background: tint } : undefined}
                >
                  <Icon className="w-[22px] h-[22px]" strokeWidth={on ? 2.6 : 2.2} />
                </span>
                {label}
              </button>
            );
          })}
        </div>
      </nav>

      {showProfileModal && (
        <ProfileModal
          profile={profile}
          onSave={handleSaveProfile}
          onClose={() => setShowProfileModal(false)}
          onClearProgress={handleClearProgress}
        />
      )}
    </div>
    </PetContext.Provider>
  );
}

export default App;
