/** Gamification & learning-habit state, stored on the device (localStorage). */

export interface DayActivity {
  xp: number;
  /** Per-day counters: vocab, explore, practice, speak, spell, listen, sudoku, target... */
  counts: Record<string, number>;
}

export interface VocabCard {
  /** Leitner box 1–5: higher = remembered better, reviewed less often */
  box: number;
  /** yyyy-mm-dd when the card is due again */
  due: string;
  seen: number;
}

export interface Wonder {
  id: string;
  text: string;
  date: string;
  answer?: string;
}

export interface LearnerState {
  activity: Record<string, DayActivity>;
  vocab: Record<string, VocabCard>;
  explored: string[];
  resolvedMistakes: string[];
  /** Lifetime counters for badges */
  counters: Record<string, number>;
  wonders: Wonder[];
  dailyGoal: number;
  /** Most stars ever earned per paper, so redoing a paper never takes stars away */
  bestStars: Record<string, number>;
  /** Best score per game and grade, e.g. "rush-2" */
  gameBest: Record<string, number>;
  /** Chosen companion (see data/pets.ts) */
  pet?: string;
}

export const EMPTY_LEARNER: LearnerState = {
  activity: {},
  vocab: {},
  explored: [],
  resolvedMistakes: [],
  counters: {},
  wonders: [],
  dailyGoal: 60,
  bestStars: {},
  gameBest: {},
};

export type ActivityKind =
  | 'vocab'
  | 'explore'
  | 'practice'
  | 'brain'
  | 'speak'
  | 'spell'
  | 'listen'
  | 'sudoku'
  | 'target'
  | 'rush';

/** Records one learning action: adds XP today, bumps daily + lifetime counters. */
export type RecordActivity = (kind: ActivityKind, xp: number, n?: number) => void;
