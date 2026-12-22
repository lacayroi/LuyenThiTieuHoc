import type { IconName } from '../art/Icons';
import type { ExamAttempt } from '../types/exam';
import type { ActivityKind, LearnerState, VocabCard } from '../types/learner';
import { percentOf, starsFor } from './score';

/** Local calendar date as yyyy-mm-dd (not UTC, so "today" matches the child's clock). */
export function dateKey(d: Date = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function addDays(key: string, days: number): string {
  const [y, m, d] = key.split('-').map(Number);
  return dateKey(new Date(y, m - 1, d + days));
}

/** Seed derived from the date so everyone gets the same "puzzle of the day". */
export function daySeed(key: string = dateKey()): number {
  return Number(key.replace(/-/g, ''));
}

export function applyActivity(state: LearnerState, kind: ActivityKind, xp: number, n = 1): LearnerState {
  const today = dateKey();
  const day = state.activity[today] ?? { xp: 0, counts: {} };
  return {
    ...state,
    activity: {
      ...state.activity,
      [today]: { xp: day.xp + xp, counts: { ...day.counts, [kind]: (day.counts[kind] ?? 0) + n } },
    },
    counters: { ...state.counters, [kind]: (state.counters[kind] ?? 0) + n },
  };
}

const active = (state: LearnerState, key: string) => (state.activity[key]?.xp ?? 0) > 0;

/** Consecutive learning days. Today not done yet still keeps yesterday's streak alive. */
export function currentStreak(state: LearnerState): { days: number; doneToday: boolean } {
  const today = dateKey();
  const doneToday = active(state, today);
  let key = doneToday ? today : addDays(today, -1);
  let days = 0;
  while (active(state, key)) {
    days++;
    key = addDays(key, -1);
  }
  return { days, doneToday };
}

export function bestStreak(state: LearnerState): number {
  const keys = Object.keys(state.activity).filter((k) => active(state, k)).sort();
  let best = 0;
  let run = 0;
  let prev = '';
  for (const k of keys) {
    run = prev && addDays(prev, 1) === k ? run + 1 : 1;
    best = Math.max(best, run);
    prev = k;
  }
  return best;
}

export function lastDays(state: LearnerState, n = 7): { key: string; label: string; xp: number }[] {
  const today = dateKey();
  const names = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
  return Array.from({ length: n }, (_, i) => {
    const key = addDays(today, i - n + 1);
    const [y, m, d] = key.split('-').map(Number);
    return { key, label: i === n - 1 ? 'Nay' : names[new Date(y, m - 1, d).getDay()], xp: state.activity[key]?.xp ?? 0 };
  });
}

export function todayCount(state: LearnerState, kind: ActivityKind): number {
  return state.activity[dateKey()]?.counts[kind] ?? 0;
}

/** Stars per finished paper: the best ever earned, also while the paper is being redone. */
export function starsByPaper(state: LearnerState, attempts: Record<string, ExamAttempt>): Record<string, number> {
  const stars = { ...state.bestStars };
  for (const a of Object.values(attempts)) {
    if (a.status === 'completed') {
      stars[a.examId] = Math.max(stars[a.examId] ?? 0, starsFor(percentOf(a.score, a.maxAutoScore)));
    }
  }
  return stars;
}

/** XP for finishing a paper: 10 per right answer + 10 for finishing. */
export function xpForAttempt(correctCount: number): number {
  return correctCount * 10 + 10;
}

// ---------- Spaced repetition (Leitner boxes) ----------

const BOX_INTERVAL = [0, 1, 2, 4, 7, 15];

export function reviewCard(card: VocabCard | undefined, remembered: boolean): VocabCard {
  const box = remembered ? Math.min(5, (card?.box ?? 0) + 1) : 1;
  return { box, due: addDays(dateKey(), BOX_INTERVAL[box]), seen: (card?.seen ?? 0) + 1 };
}

export function isDue(card: VocabCard | undefined): boolean {
  return !card || card.due <= dateKey();
}

// ---------- Badges ----------

export interface Badge {
  id: string;
  icon: IconName;
  title: string;
  desc: string;
  earned: boolean;
  progress: string;
}

export function computeBadges(state: LearnerState, attempts: Record<string, ExamAttempt>): Badge[] {
  const completed = Object.values(attempts).filter((a) => a.status === 'completed');
  const perfect = completed.some((a) => a.maxAutoScore > 0 && percentOf(a.score, a.maxAutoScore) === 100);
  const best = Math.max(bestStreak(state), currentStreak(state).days);
  const c = (k: ActivityKind) => state.counters[k] ?? 0;
  const brainDone = completed.filter((a) => a.examId.startsWith('brain-')).length;
  const remembered = Object.values(state.vocab).filter((v) => v.box >= 3).length;

  const mk = (id: string, icon: IconName, title: string, desc: string, value: number, goal: number): Badge => ({
    id,
    icon,
    title,
    desc,
    earned: value >= goal,
    progress: `${Math.min(value, goal)}/${goal}`,
  });

  return [
    mk('first', 'sprout', 'Khởi đầu', 'Hoàn thành bài đầu tiên', completed.length, 1),
    mk('streak3', 'flame', 'Lửa nhỏ', 'Học 3 ngày liên tiếp', best, 3),
    mk('streak7', 'comet', 'Bền bỉ', 'Học 7 ngày liên tiếp', best, 7),
    mk('streak30', 'crown', 'Nhà vô địch', 'Học 30 ngày liên tiếp', best, 30),
    mk('perfect', 'perfect', 'Tuyệt đối', 'Đạt điểm tối đa một bài', perfect ? 1 : 0, 1),
    mk('brain', 'bulb', 'Nhà tư duy', 'Làm 7 thử thách tư duy mỗi ngày', brainDone, 7),
    mk('sudoku', 'sudoku', 'Vua Sudoku', 'Giải 10 bảng Sudoku', c('sudoku'), 10),
    mk('target', 'target', 'Thần tính nhẩm', 'Giải 15 câu Tìm đích số', c('target'), 15),
    mk('words', 'books', 'Mọt từ vựng', 'Nhớ chắc 50 từ tiếng Anh', remembered, 50),
    mk('speak', 'speech', 'Phát âm chuẩn', '20 lần nói đúng tiếng Anh', c('speak'), 20),
    mk('spell', 'bee', 'Ong đánh vần', 'Đánh vần đúng 30 từ', c('spell'), 30),
    mk('explore', 'telescope', 'Nhà thám hiểm', 'Khám phá 15 điều thú vị', state.explored.length, 15),
  ];
}
