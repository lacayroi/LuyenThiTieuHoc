import { useMemo, useState } from 'react';
import { ChevronRight } from 'lucide-react';
import type { ExamAttempt, ExamPaper, StudentProfile } from '../types/exam';
import { TEXTBOOK_LABELS, TERM_LABELS } from '../types/exam';
import type { LearnerState } from '../types/learner';
import { ALL_EXAMS } from '../data/examRegistry';
import { buildBrainChallenge, makeBrainId } from '../data/brainBuilder';
import { computeBadges, currentStreak, daySeed, lastDays, todayCount } from '../utils/learner';
import type { TopicStat } from '../utils/mistakes';
import { WonderList } from './ExploreHub';
import { PetShelf } from './PetShelf';
import { Icon, type IconName } from '../art/Icons';

export type HubTab = 'today' | 'exams' | 'quick' | 'thinking' | 'english' | 'explore' | 'docs';

interface TodayHubProps {
  profile: StudentProfile;
  attempts: Record<string, ExamAttempt>;
  learner: LearnerState;
  mistakeCount: number;
  topics: TopicStat[];
  onStart: (exam: ExamPaper) => void;
  onStartReview: () => void;
  goTab: (tab: HubTab) => void;
  onAnswerWonder: (id: string, answer: string) => void;
  onSetGoal: (xp: number) => void;
  stars: number;
  petId: string;
  onChoosePet: (id: string) => void;
  /** Paper left half-way, offered first */
  unfinished: { exam: ExamPaper; answered: number } | null;
  /** Papers already finished at least once */
  paperStars: Record<string, number>;
}

export function TodayHub({ profile, attempts, learner, mistakeCount, topics, onStart, onStartReview, goTab, onAnswerWonder, onSetGoal, stars, petId, onChoosePet, unfinished, paperStars }: TodayHubProps) {
  const [showParent, setShowParent] = useState(false);
  const today = lastDays(learner, 1)[0];
  const streak = currentStreak(learner);
  const goal = learner.dailyGoal;
  const goalPct = Math.min(100, Math.round((today.xp / goal) * 100));
  const brainId = makeBrainId(profile.grade, daySeed());
  const badges = useMemo(() => computeBadges(learner, attempts), [learner, attempts]);
  const earned = badges.filter((b) => b.earned).length;

  const vocabN = Math.min(10, todayCount(learner, 'vocab'));
  const exploreN = Math.min(1, todayCount(learner, 'explore'));
  const practiceN = Math.min(1, todayCount(learner, 'practice'));
  const brainDone = attempts[brainId]?.status === 'completed';

  // Each quest wears the colour of the section it sends the child to.
  const quests: { key: string; icon: IconName; title: string; sub: string; done: boolean; frac: number; progress: string; color: string; tint: string; go: () => void }[] = [
    {
      key: 'brain',
      icon: 'puzzle',
      title: 'Thử thách tư duy',
      sub: '5 câu đố có gợi ý',
      done: brainDone,
      frac: brainDone ? 1 : attempts[brainId] ? 0.5 : 0,
      progress: brainDone ? 'Xong' : attempts[brainId] ? 'Đang làm' : '0/1',
      color: 'var(--color-chalk)',
      tint: '#e3efe8',
      go: () => onStart(buildBrainChallenge(profile.grade, daySeed())),
    },
    {
      key: 'vocab',
      icon: 'cards',
      title: 'Ôn 10 thẻ từ',
      sub: 'Tiếng Anh • thẻ đến hạn',
      done: vocabN >= 10,
      frac: vocabN / 10,
      progress: `${vocabN}/10`,
      color: 'var(--color-sky)',
      tint: '#e6ecfc',
      go: () => goTab('english'),
    },
    {
      key: 'explore',
      icon: 'telescope',
      title: 'Khám phá 1 điều',
      sub: 'Em có biết? + câu đố',
      done: exploreN >= 1,
      frac: exploreN,
      progress: `${exploreN}/1`,
      color: 'var(--color-ink-purple)',
      tint: '#efe9fb',
      go: () => goTab('explore'),
    },
    {
      key: 'practice',
      icon: 'pencil',
      title: 'Làm 1 bài theo SGK',
      sub: 'Luyện nhanh hoặc đề',
      done: practiceN >= 1,
      frac: practiceN,
      progress: `${practiceN}/1`,
      color: 'var(--color-pen)',
      tint: '#fde8e8',
      go: () => goTab('quick'),
    },
  ];
  const questsDone = quests.filter((q) => q.done).length;
  const week = lastDays(learner, 7);

  // Next textbook exam the child hasn't finished (keeps the MOET textbook as the backbone).
  const nextExam = ALL_EXAMS.find(
    (e) =>
      e.grade === profile.grade &&
      (e.track === 'moet-math' || e.track === 'moet-vietnamese') &&
      e.textbooks?.includes(profile.textbook) &&
      !(e.id in paperStars)
  );

  // Like the first line of every page in a Vietnamese notebook: "Thứ ba, ngày 15 tháng 12 năm 2026"
  const now = new Date();
  const weekday = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'][now.getDay()];
  const dateLine = `${weekday}, ngày ${now.getDate()} tháng ${now.getMonth() + 1} năm ${now.getFullYear()}`;

  return (
    <div className="space-y-6">
      <p className="text-center font-hand text-xl text-slate-500 mb-2">{dateLine}</p>

      {/* Week strip + daily goal ring */}
      <section className="sheet p-4 flex items-center gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-baseline gap-2">
            <span className="font-display font-extrabold text-3xl leading-none" style={{ color: streak.doneToday ? '#f2711c' : 'var(--color-slate-400)' }}>
              {streak.days}
            </span>
            <span className="font-display font-bold text-slate-600">ngày liên tiếp</span>
          </div>
          <p className="font-hand text-lg text-slate-500 leading-tight">
            {streak.doneToday ? 'Hôm nay con đã giữ lửa rồi!' : streak.days > 0 ? 'Học 1 bài để giữ chuỗi nhé!' : 'Bắt đầu chuỗi ngày học đầu tiên!'}
          </p>
          <div className="mt-3 grid grid-cols-7 gap-1 max-w-sm">
            {week.map((d, i) => {
              const isToday = i === week.length - 1;
              const hit = d.xp > 0;
              return (
                <div key={d.key} className="flex flex-col items-center gap-1">
                  <span className={`text-xs font-bold ${isToday ? 'text-ink' : 'text-slate-400'}`}>{d.label}</span>
                  <span
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-sm border-2 ${
                      hit ? 'bg-[#ffe9d6] border-[#f2711c]' : isToday ? 'border-dashed border-slate-300 bg-white' : 'border-line bg-slate-50'
                    }`}
                  >
                    {hit && <Icon name="flame" className="w-5 h-5" />}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
        <GoalRing value={today.xp} goal={goal} pct={goalPct} />
      </section>

      {/* Daily quests */}
      <section>
        <div className="flex items-end justify-between mb-2.5 px-1">
          <h2 className="font-display font-extrabold text-2xl text-ink">
            <span className="marker">Nhiệm vụ hôm nay</span>
          </h2>
          <span className="font-hand text-xl text-slate-500">
            {questsDone}/{quests.length} việc
          </span>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {quests.map((q, i) => (
            <button
              key={q.key}
              type="button"
              onClick={q.go}
              className="relative text-left rounded-[1.25rem] border-2 p-3.5 pb-3 transition active:translate-y-[3px] cursor-pointer overflow-hidden"
              style={{ background: q.tint, borderColor: q.color, boxShadow: `0 4px 0 0 ${q.color}` }}
            >
              <span className="flex items-start justify-between">
                <span className="w-11 h-11 rounded-xl bg-white flex items-center justify-center border-2" style={{ borderColor: q.color }}>
                  <Icon name={q.icon} className="w-7 h-7" />
                </span>
                <span className="font-display font-extrabold text-sm" style={{ color: q.color }}>
                  {q.progress}
                </span>
              </span>
              <span className="block mt-2 font-display font-bold text-[17px] leading-tight text-ink">{q.title}</span>
              <span className="block text-xs text-slate-600">{q.sub}</span>
              <span className="mt-2.5 block h-2.5 rounded-full bg-white/80 overflow-hidden">
                <span className="block h-full rounded-full transition-all" style={{ width: `${q.frac * 100}%`, background: q.color }} />
              </span>
              {q.done && <Stamp rotate={i % 2 ? 8 : -10} />}
            </button>
          ))}
        </div>
        {questsDone === quests.length && (
          <p className="mt-3 text-center font-hand text-2xl text-pen animate-pop">Xong hết nhiệm vụ rồi! Con giỏi quá!</p>
        )}
      </section>

      {/* Smart suggestions */}
      <section className="grid sm:grid-cols-2 gap-4">
        {unfinished ? (
          <button
            type="button"
            onClick={() => onStart(unfinished.exam)}
            className="relative sheet text-left px-4 pt-5 pb-4 hover:-translate-y-0.5 transition cursor-pointer"
          >
            <span className="tape" />
            <span className="block font-hand text-lg text-sky leading-none">Bài đang làm dở</span>
            <span className="mt-1 block font-display font-bold text-lg text-ink leading-snug line-clamp-2">{unfinished.exam.title}</span>
            <span className="mt-2 flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">
                Đã làm {unfinished.answered}/{unfinished.exam.questions.length} câu
              </span>
              <span className="btn3d btn3d-sky px-4 py-1.5 text-sm font-display font-bold">Làm tiếp</span>
            </span>
          </button>
        ) : nextExam && (
          <button
            type="button"
            onClick={() => onStart(nextExam)}
            className="relative sheet text-left px-4 pt-5 pb-4 hover:-translate-y-0.5 transition cursor-pointer"
          >
            <span className="tape" />
            <span className="block font-hand text-lg text-sky leading-none">Bài tiếp theo — {TEXTBOOK_LABELS[profile.textbook].short}</span>
            <span className="mt-1 block font-display font-bold text-lg text-ink leading-snug line-clamp-2">{nextExam.title}</span>
            <span className="mt-2 flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">{TERM_LABELS[nextExam.term]}</span>
              <span className="btn3d btn3d-sky px-4 py-1.5 text-sm font-display font-bold">Làm bài</span>
            </span>
          </button>
        )}
        <button
          type="button"
          onClick={onStartReview}
          disabled={mistakeCount === 0}
          className="relative text-left px-4 pt-4 pb-4 rounded-[1.25rem] bg-white border-2 border-line shadow-[0_3px_0_0_var(--color-line)] hover:-translate-y-0.5 transition cursor-pointer disabled:cursor-default disabled:hover:translate-y-0 overflow-hidden"
        >
          {/* red margin line like a real notebook */}
          <span className="absolute inset-y-0 left-9 w-0.5 bg-pen/40" />
          <span className="relative block pl-8">
            <span className="block font-hand text-lg text-pen leading-none">Sổ lỗi sai</span>
            <span className="mt-1 block font-display font-bold text-lg text-ink leading-snug">
              {mistakeCount > 0 ? `Sửa lại ${Math.min(10, mistakeCount)} câu từng sai` : 'Chưa có câu sai nào'}
            </span>
            <span className="mt-2 flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-500">
                {mistakeCount > 0 ? `Còn ${mistakeCount} câu — làm đúng sẽ được gạch` : 'Làm bài xong, câu sai sẽ vào đây'}
              </span>
              {mistakeCount > 0 && <span className="btn3d btn3d-pen px-4 py-1.5 text-sm font-display font-bold shrink-0">Sửa bài</span>}
            </span>
          </span>
        </button>
      </section>

      <PetShelf stars={stars} activeId={petId} onChoose={onChoosePet} />

      {/* Badges as a sticker sheet */}
      <section>
        <div className="flex items-end justify-between mb-2.5 px-1">
          <h2 className="font-display font-extrabold text-2xl text-ink">
            <span className="marker">Tập nhãn dán</span>
          </h2>
          <span className="font-hand text-xl text-slate-500">
            {earned}/{badges.length} nhãn
          </span>
        </div>
        <div className="sheet p-4 grid grid-cols-3 sm:grid-cols-6 gap-x-2 gap-y-4">
          {badges.map((b, i) => (
            <div key={b.id} title={`${b.title}: ${b.desc}`} className="flex flex-col items-center text-center">
              <div
                className={`w-16 h-16 rounded-full flex items-center justify-center ${
                  b.earned ? 'bg-white border-[3px] border-white shadow-[0_0_0_2px_var(--color-sun),0_4px_0_2px_var(--color-sun-dark)]' : 'border-2 border-dashed border-slate-300 bg-slate-50'
                }`}
                style={b.earned ? { transform: `rotate(${[-8, 5, -3, 9, -6, 4][i % 6]}deg)` } : undefined}
              >
                <Icon name={b.icon} className={`w-9 h-9 ${b.earned ? '' : 'grayscale opacity-30'}`} />
              </div>
              <div className={`mt-2 text-xs font-display font-bold leading-tight ${b.earned ? 'text-ink' : 'text-slate-400'}`}>{b.title}</div>
              <div className="text-xs text-slate-400 leading-tight">{b.earned ? b.desc : b.progress}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Parent corner */}
      <section className="rounded-[1.25rem] bg-slate-100 border-2 border-line overflow-hidden">
        <button
          type="button"
          onClick={() => setShowParent((s) => !s)}
          className="w-full px-4 sm:px-5 py-4 flex items-center justify-between cursor-pointer hover:bg-slate-200/50"
        >
          <span className="text-left">
            <span className="block font-display font-bold text-lg text-ink">Góc phụ huynh</span>
            <span className="block text-xs text-slate-500">Tiến bộ trong tuần, điểm mạnh – điểm cần cố gắng, câu hỏi của con</span>
          </span>
          <ChevronRight className={`w-5 h-5 text-slate-400 transition-transform ${showParent ? 'rotate-90' : ''}`} />
        </button>
        {showParent && (
          <div className="bg-white">
            <ParentPanel learner={learner} attempts={attempts} topics={topics} onAnswerWonder={onAnswerWonder} onSetGoal={onSetGoal} />
          </div>
        )}
      </section>
    </div>
  );
}

/** Daily XP goal as a ring, filled in the "today" sun colour. */
function GoalRing({ value, goal, pct }: { value: number; goal: number; pct: number }) {
  const r = 34;
  const c = 2 * Math.PI * r;
  return (
    <div className="shrink-0 flex flex-col items-center">
      <div className="relative w-[88px] h-[88px]">
        <svg viewBox="0 0 80 80" className="w-full h-full -rotate-90">
          <circle cx="40" cy="40" r={r} fill="none" stroke="var(--color-slate-100)" strokeWidth="9" />
          <circle
            cx="40"
            cy="40"
            r={r}
            fill="none"
            stroke="var(--color-sun)"
            strokeWidth="9"
            strokeLinecap="round"
            strokeDasharray={c}
            strokeDashoffset={c * (1 - pct / 100)}
            className="transition-all duration-700"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center leading-none">
          <span className="font-display font-extrabold text-xl text-ink">{value}</span>
          <span className="text-xs font-bold text-slate-400">/ {goal} XP</span>
        </div>
      </div>
      <span className="mt-1 font-hand text-base text-slate-500">{pct >= 100 ? 'Đạt mục tiêu!' : 'mục tiêu ngày'}</span>
    </div>
  );
}

/** Teacher's red ink stamp, the way Vietnamese teachers mark good work. */
export function Stamp({ text = 'Đã xong', rotate = -10 }: { text?: string; rotate?: number }) {
  return (
    <span className="absolute right-2 bottom-7 pointer-events-none" style={{ transform: `rotate(${rotate}deg)` }}>
      <span className="block px-2 py-0.5 rounded-md border-[3px] border-pen text-pen font-display font-extrabold text-sm uppercase tracking-wide bg-white/70 animate-pop">
        {text}
      </span>
    </span>
  );
}

function ParentPanel({
  learner,
  attempts,
  topics,
  onAnswerWonder,
  onSetGoal,
}: {
  learner: LearnerState;
  attempts: Record<string, ExamAttempt>;
  topics: TopicStat[];
  onAnswerWonder: (id: string, answer: string) => void;
  onSetGoal: (xp: number) => void;
}) {
  const week = lastDays(learner, 7);
  const maxXp = Math.max(learner.dailyGoal, ...week.map((d) => d.xp));
  const weekXp = week.reduce((s, d) => s + d.xp, 0);
  const activeDays = week.filter((d) => d.xp > 0).length;
  const completed = Object.values(attempts).filter((a) => a.status === 'completed');
  const minutes = Math.round(completed.reduce((s, a) => s + a.timeSpentSeconds, 0) / 60);
  const ranked = topics.filter((t) => t.total >= 3);
  const weak = [...ranked].sort((a, b) => a.pct - b.pct).filter((t) => t.pct < 80).slice(0, 5);
  const strong = [...ranked].sort((a, b) => b.pct - a.pct).filter((t) => t.pct >= 80).slice(0, 4);
  const pending = learner.wonders.filter((w) => !w.answer).length;

  return (
    <div className="px-4 sm:px-5 pb-5 space-y-5 border-t border-slate-100 pt-4">
      <div className="grid grid-cols-3 gap-2 text-center">
        {[
          ['bolt', weekXp, 'XP tuần này'],
          ['sun', `${activeDays}/7`, 'ngày có học'],
          ['pencil', minutes, 'phút làm đề'],
        ].map(([e, v, l]) => (
          <div key={String(l)} className="rounded-2xl bg-slate-50 border border-slate-100 py-2">
            <Icon name={e as IconName} className="w-6 h-6" />
            <div className="font-display font-extrabold text-lg text-slate-800">{v}</div>
            <div className="text-xs font-bold text-slate-500">{l}</div>
          </div>
        ))}
      </div>

      <div>
        <h4 className="text-xs font-extrabold text-slate-500 mb-2">XP 7 ngày qua (vạch xanh nhạt = mục tiêu {learner.dailyGoal} XP)</h4>
        <div className="relative h-32 flex items-end gap-2 border-b border-slate-200">
          <div className="absolute inset-x-0 border-t-2 border-dashed border-emerald-200" style={{ bottom: `${(learner.dailyGoal / maxXp) * 100}%` }} />
          {week.map((d) => (
            <div key={d.key} className="flex-1 flex flex-col items-center justify-end h-full gap-1">
              <span className="text-xs font-bold text-slate-600">{d.xp || ''}</span>
              <div
                className={`w-full max-w-10 rounded-t-lg ${d.xp >= learner.dailyGoal ? 'bg-emerald-500' : 'bg-sky-400'}`}
                style={{ height: `${(d.xp / maxXp) * 85}%`, minHeight: d.xp ? 4 : 0 }}
              />
            </div>
          ))}
        </div>
        <div className="flex gap-2 mt-1">
          {week.map((d) => (
            <span key={d.key} className="flex-1 text-center text-xs font-bold text-slate-500">
              {d.label}
            </span>
          ))}
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <h4 className="text-xs font-extrabold text-rose-600 mb-2">Cần cố gắng thêm</h4>
          {weak.length === 0 ? (
            <p className="text-xs text-slate-500">Chưa đủ dữ liệu (mỗi chủ đề cần ≥ 3 câu đã làm) hoặc con làm tốt hết rồi!</p>
          ) : (
            <TopicBars items={weak} color="bg-rose-400" />
          )}
        </div>
        <div>
          <h4 className="text-xs font-extrabold text-emerald-600 mb-2">Điểm mạnh</h4>
          {strong.length === 0 ? <p className="text-xs text-slate-500">Làm thêm vài bài để thấy điểm mạnh của con.</p> : <TopicBars items={strong} color="bg-emerald-500" />}
        </div>
      </div>

      <div>
        <h4 className="text-xs font-extrabold text-slate-500 mb-2">Mục tiêu XP mỗi ngày</h4>
        <div className="flex gap-2">
          {[
            [30, 'Nhẹ nhàng ~10 phút'],
            [60, 'Vừa sức ~20 phút'],
            [100, 'Chăm chỉ ~30 phút'],
          ].map(([xp, label]) => (
            <button
              key={xp}
              type="button"
              onClick={() => onSetGoal(Number(xp))}
              className={`flex-1 rounded-2xl border-2 py-2 text-center cursor-pointer ${
                learner.dailyGoal === xp ? 'bg-emerald-500 border-emerald-500 text-white' : 'bg-white border-slate-200 text-slate-700'
              }`}
            >
              <div className="font-display font-extrabold">{xp} XP</div>
              <div className="text-xs font-bold opacity-80">{label}</div>
            </button>
          ))}
        </div>
      </div>

      <div>
        <h4 className="text-xs font-extrabold text-slate-500 mb-2">
          Câu hỏi "Vì sao?" của con {pending > 0 && <span className="text-amber-600">• {pending} câu chờ trả lời</span>}
        </h4>
        {learner.wonders.length === 0 ? (
          <p className="text-xs text-slate-500">Con chưa ghi câu hỏi nào. Khuyến khích con ghi lại thắc mắc trong mục Khám phá nhé.</p>
        ) : (
          <WonderList wonders={learner.wonders} onAnswer={onAnswerWonder} />
        )}
      </div>

      <div className="rounded-2xl bg-sky-50 border border-sky-100 p-3 text-xs text-sky-900 space-y-1">
        <div className="font-extrabold">Gợi ý đồng hành cùng con</div>
        <div>• Học đều 15–20 phút mỗi ngày hiệu quả hơn học dồn nhiều giờ một lần.</div>
        <div>• Khen sự cố gắng ("con đã kiên trì nghĩ"), không chỉ khen điểm số.</div>
        <div>• Với câu đố tư duy, hãy hỏi "Con nghĩ thế nào?" trước khi giảng.</div>
        <div>• Cùng con làm thí nghiệm nhỏ trong mục Khám phá vào cuối tuần.</div>
      </div>
    </div>
  );
}

function TopicBars({ items, color }: { items: TopicStat[]; color: string }) {
  return (
    <div className="space-y-1.5">
      {items.map((t) => (
        <div key={`${t.track}|${t.topic}`}>
          <div className="flex justify-between text-xs">
            <span className="font-bold text-slate-700 truncate pr-2">{t.topic}</span>
            <span className="font-extrabold text-slate-500 shrink-0">
              {t.right}/{t.total} • {t.pct}%
            </span>
          </div>
          <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
            <div className={`h-full rounded-full ${color}`} style={{ width: `${t.pct}%` }} />
          </div>
        </div>
      ))}
    </div>
  );
}
