export type Grade = 2 | 3 | 4 | 5;

export type TextbookSeries = 'kntt' | 'ctst' | 'cd';

export type ExamTrack = 'moet-math' | 'moet-vietnamese' | 'english' | 'timo' | 'archimedes';

export type ExamTerm = 'gk1' | 'hk1' | 'gk2' | 'hk2' | 'heat' | 'final' | 'practice';

export type QuestionType = 'mcq' | 'fill' | 'essay';

export type AnswerFormat = 'number' | 'english-word' | 'full-equation' | 'shape' | 'fraction';

export type CognitiveLevel =
  | 'Nhận biết'
  | 'Thông hiểu'
  | 'Vận dụng'
  | 'Vận dụng cao'
  | 'Olympiad';

export type TimoTopic =
  | 'Logical Thinking'
  | 'Arithmetic'
  | 'Number Theory'
  | 'Geometry'
  | 'Combinatorics';

export type DiagramSpec =
  | { kind: 'triangle-count'; variant: 'split-4' | 'star-grid' | 'nested-3' }
  | { kind: 'rectangle-dim'; widthLabel: string; heightLabel: string; splitNote?: string }
  | { kind: 'square-grid'; rows: number; cols: number; shaded?: number }
  | { kind: 'clock'; hour: number; minute: number }
  | { kind: 'fraction-bar'; total: number; shaded: number; label?: string }
  | { kind: 'triangle-ratio'; amRatio: string; anRatio: string }
  | { kind: 'balance-scale'; left: string; right: string }
  | { kind: 'path-grid'; rows: number; cols: number };

export interface Question {
  id: string;
  type: QuestionType;
  prompt: string;
  promptVi?: string;
  passageTitle?: string;
  passage?: string;
  /** English listening: text read aloud by the browser's speech engine (en-US) */
  audioText?: string;
  options?: string[];
  optionsVi?: string[];
  /** For mcq: '0' | '1' | '2' | '3'. For fill: canonical answer string. For essay: self-check key */
  correctAnswer: string;
  acceptedAnswers?: string[];
  unitHint?: string;
  /** Fermat TIMO National Round Answer Sheet format rule */
  answerFormat?: AnswerFormat;
  /** Bilingual math glossary terms shown directly beneath the English question like real Fermat papers */
  termsGlossary?: string;
  explanation: string;
  explanationVi?: string;
  /** Step-by-step Socratic hints, opened one at a time before answering */
  hints?: string[];
  points: number;
  level: CognitiveLevel;
  topicTag: string;
  diagram?: DiagramSpec;
  rubricChecklist?: string[];
  sampleAnswer?: string;
}

export interface ExamPaper {
  id: string;
  title: string;
  subtitle: string;
  grade: Grade;
  track: ExamTrack;
  term: ExamTerm;
  /** Applicable textbook series for MOET exams; omitted or empty for TIMO/Archimedes */
  textbooks?: TextbookSeries[];
  durationMinutes: number;
  totalPoints: number;
  yearTag: string;
  curriculumNote: string;
  isBilingual?: boolean;
  isNationalSimulation?: boolean;
  /** Auto-generated 10-question drill; answers are checked right after each question */
  isQuickPractice?: boolean;
  questions: Question[];
}

export interface StudyDocument {
  id: string;
  title: string;
  category: 'matrix' | 'textbook-guide' | 'timo-vocab' | 'archimedes-tips' | 'english-vocab';
  gradeScope: string;
  summary: string;
  badge: string;
  sections: {
    heading: string;
    bullets?: string[];
    table?: {
      headers: string[];
      rows: string[][];
    };
  }[];
}

export interface ExamAttempt {
  examId: string;
  status: 'in-progress' | 'completed';
  answers: Record<string, string>;
  flaggedIds: string[];
  score: number;
  maxAutoScore: number;
  correctCount: number;
  totalAutoCount: number;
  timeSpentSeconds: number;
  practiceNoTimer?: boolean;
  updatedAt: string;
}

export interface StudentProfile {
  name: string;
  grade: Grade;
  textbook: TextbookSeries;
}

export const TEXTBOOK_LABELS: Record<TextbookSeries, { name: string; short: string; color: string }> = {
  kntt: {
    name: 'Kết nối tri thức với cuộc sống',
    short: 'Kết nối tri thức',
    color: 'bg-sky-100 text-sky-800 border-sky-200',
  },
  ctst: {
    name: 'Chân trời sáng tạo',
    short: 'Chân trời sáng tạo',
    color: 'bg-amber-100 text-amber-800 border-amber-200',
  },
  cd: {
    name: 'Cánh diều',
    short: 'Cánh diều',
    color: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  },
};

export const TERM_LABELS: Record<ExamTerm, string> = {
  gk1: 'Giữa học kỳ I',
  hk1: 'Cuối học kỳ I',
  gk2: 'Giữa học kỳ II',
  hk2: 'Cuối học kỳ II',
  heat: 'Vòng loại (Heat Round)',
  final: 'Chung kết (Final Round)',
  practice: 'Luyện tư duy nâng cao',
};

export const TRACK_LABELS: Record<ExamTrack, string> = {
  'moet-math': 'Toán • Bộ GD&ĐT',
  'moet-vietnamese': 'Tiếng Việt (Ngữ văn) • Bộ GD&ĐT',
  english: 'Tiếng Anh • Bộ GD&ĐT',
  timo: 'Toán TIMO (Tiếng Anh)',
  archimedes: 'Toán Tư Duy Archimedes',
};
