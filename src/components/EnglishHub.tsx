import { useMemo, useState } from 'react';
import { ArrowLeft, ChevronRight, Mic, Volume2 } from 'lucide-react';
import type { Grade } from '../types/exam';
import type { RecordActivity, VocabCard } from '../types/learner';
import { DAILY_PHRASES, topicsForGrade, type VocabTopic, type VocabWord } from '../data/englishVocab';
import { daySeed, isDue, todayCount } from '../utils/learner';
import type { LearnerState } from '../types/learner';
import { speakEnglish } from '../utils/score';
import { Icon, type IconName } from '../art/Icons';
import { Flashcards } from './english/Flashcards';
import { ListenPick, SpeakPractice, SpellingBee } from './english/WordGames';

interface EnglishHubProps {
  grade: Grade;
  learner: LearnerState;
  onReviewWord: (wordId: string, remembered: boolean) => void;
  record: RecordActivity;
  onQuickPractice: () => void;
  onBrowseExams: () => void;
}

type Mode = 'cards' | 'listen' | 'spell' | 'speak';

const MODES: { key: Mode; icon: IconName; title: string; desc: string; color: string }[] = [
  { key: 'cards', icon: 'cards', title: 'Thẻ từ vựng', desc: 'Lật thẻ, nghe, ôn đúng lúc sắp quên', color: '#3d63dd' },
  { key: 'listen', icon: 'ear', title: 'Nghe & chọn hình', desc: 'Luyện tai nghe từ mới', color: '#0e8fa3' },
  { key: 'spell', icon: 'bee', title: 'Ong đánh vần', desc: 'Ghép chữ cái thành từ', color: '#d48a06' },
  { key: 'speak', icon: 'speech', title: 'Luyện nói', desc: 'Nói câu mẫu, máy chấm phát âm', color: '#e5484d' },
];

/** Due cards first (oldest box first), then brand-new words of the chosen topics. */
function buildSmartDeck(topics: VocabTopic[], vocab: Record<string, VocabCard>, size = 10): VocabWord[] {
  const words = topics.flatMap((t) => t.words);
  const due = words.filter((w) => vocab[w.id] && isDue(vocab[w.id])).sort((a, b) => vocab[a.id].box - vocab[b.id].box);
  const fresh = words.filter((w) => !vocab[w.id]);
  return [...due, ...fresh].slice(0, size);
}

export function EnglishHub({ grade, learner, onReviewWord, record, onQuickPractice, onBrowseExams }: EnglishHubProps) {
  const topics = useMemo(() => topicsForGrade(grade), [grade]);
  const [topicId, setTopicId] = useState<string | 'smart'>('smart');
  const [mode, setMode] = useState<Mode | null>(null);
  const [deckKey, setDeckKey] = useState(0);

  const phrase = DAILY_PHRASES[daySeed() % DAILY_PHRASES.length];
  const topic = topics.find((t) => t.id === topicId);
  const ownTopics = topics.filter((t) => t.grade === grade);

  const learned = (t: VocabTopic) => t.words.filter((w) => (learner.vocab[w.id]?.box ?? 0) >= 3).length;
  const totalRemembered = Object.values(learner.vocab).filter((v) => v.box >= 3).length;
  const dueCount = topics.flatMap((t) => t.words).filter((w) => learner.vocab[w.id] && isDue(learner.vocab[w.id])).length;
  const reviewedToday = todayCount(learner, 'vocab');

  // Built once per session (deckKey), so reviewing cards does not reshuffle the running deck.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const deck = useMemo(() => (topic ? topic.words : buildSmartDeck(topics, learner.vocab)), [topic, deckKey]);
  const gameWords = useMemo(() => {
    if (topic) return topic.words;
    // Smart mode: play with words the child has already met; fall back to this grade's topics.
    const seen = topics.flatMap((t) => t.words).filter((w) => learner.vocab[w.id]);
    return seen.length >= 6 ? seen : ownTopics.flatMap((t) => t.words).slice(0, 16);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [topic, deckKey, topics]);

  if (mode) {
    const exit = () => {
      setMode(null);
      setDeckKey((k) => k + 1);
    };
    return (
      <section className="sheet p-4 sm:p-6  space-y-4">
        <button type="button" onClick={exit} className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-500 hover:text-slate-800 cursor-pointer">
          <ArrowLeft className="w-4 h-4" /> Góc Tiếng Anh
        </button>
        <h2 className="font-display font-extrabold text-xl text-slate-800">
          {MODES.find((m) => m.key === mode)!.title} •{' '}
          <span className="text-fuchsia-600">{topic ? `${topic.title}` : 'Ôn thông minh'}</span>
        </h2>
        {mode === 'cards' &&
          (deck.length === 0 ? (
            <p className="text-slate-500 text-sm">Hôm nay con đã ôn hết thẻ đến hạn rồi! Chọn một chủ đề để học thêm nhé.</p>
          ) : (
            <Flashcards
              words={deck}
              onReview={(w, ok) => {
                onReviewWord(w.id, ok);
                record('vocab', 2);
              }}
              onFinish={exit}
            />
          ))}
        {mode === 'listen' && <ListenPick words={gameWords} onCorrect={() => record('listen', 3)} onExit={exit} />}
        {mode === 'spell' && <SpellingBee words={gameWords} withDecoys={grade >= 4} onCorrect={() => record('spell', 5)} onExit={exit} />}
        {mode === 'speak' && (
          <SpeakPractice
            items={[
              ...(topic ? [] : [{ text: phrase.en, vi: phrase.vi, emoji: '💬' }]),
              ...gameWords.map((w) => ({ text: w.example, vi: w.vi, emoji: w.emoji })),
            ]}
            onGood={() => record('speak', 5)}
            onExit={exit}
          />
        )}
      </section>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between flex-wrap gap-2">
        <h1 className="font-display font-extrabold text-3xl text-ink">
          <span className="squiggle">Góc Tiếng Anh</span>
        </h1>
        <p className="font-hand text-lg text-slate-500">
          nhớ chắc <b className="text-sky">{totalRemembered}</b> từ • <b className="text-sky">{dueCount}</b> thẻ đến hạn • hôm nay ôn{' '}
          <b className="text-sky">{reviewedToday}/10</b>
        </p>
      </div>

      {/* Phrase of the day — an airmail postcard */}
      <section className="airmail rounded-[1.25rem] p-[7px]">
        <div className="rounded-[0.85rem] bg-white p-5 sm:p-6 flex gap-4 items-start">
          <div className="flex-1 min-w-0">
            <p className="font-hand text-lg text-sky leading-none">Mẫu câu hôm nay</p>
            <p className="font-display font-extrabold text-2xl sm:text-3xl text-ink mt-1.5 leading-tight">“{phrase.en}”</p>
            <p className="text-sm text-slate-500 mt-0.5">{phrase.vi}</p>
            <div className="mt-4 flex gap-2.5">
              <button type="button" onClick={() => speakEnglish(phrase.en)} className="btn3d btn3d-sky inline-flex items-center gap-1.5 px-4 py-2 font-display font-bold">
                <Volume2 className="w-4 h-4" /> Nghe
              </button>
              <button
                type="button"
                onClick={() => {
                  setTopicId('smart');
                  setMode('speak');
                }}
                className="btn3d btn3d-white inline-flex items-center gap-1.5 px-4 py-2 font-display font-bold"
              >
                <Mic className="w-4 h-4" /> Luyện nói
              </button>
            </div>
          </div>
          {/* postage stamp */}
          <div className="hidden sm:flex shrink-0 w-20 h-24 rotate-3 border-[3px] border-dotted border-sky/60 bg-[#e6ecfc] flex-col items-center justify-center">
            <Icon name="speech" className="w-10 h-10" />
            <span className="font-hand text-sm text-sky">English</span>
          </div>
        </div>
      </section>

      {/* Topic picker */}
      <section className="space-y-2">
        <h2 className="font-hand text-xl text-slate-500 px-1">1. Chọn chủ đề</h2>
        <div className="flex gap-3 overflow-x-auto no-scrollbar pt-1 pb-2 px-1">
          <TopicChip
            on={topicId === 'smart'}
            onClick={() => setTopicId('smart')}
            title="Ôn thông minh"
            sub="Thẻ đến hạn + từ mới"
          />
          {topics.map((t) => (
            <TopicChip
              key={t.id}
              on={topicId === t.id}
              onClick={() => setTopicId(t.id)}
              emoji={t.emoji}
              title={t.title}
              sub={`${t.grade < grade ? `Ôn lớp ${t.grade} • ` : ''}${learned(t)}/${t.words.length} từ`}
            />
          ))}
        </div>

        <h2 className="font-hand text-xl text-slate-500 px-1 pt-2">2. Chọn cách học</h2>
        <div className="grid grid-cols-2 gap-3">
          {MODES.map((m) => (
            <button
              key={m.key}
              type="button"
              onClick={() => setMode(m.key)}
              className="text-left rounded-[1.25rem] bg-white border-2 p-3.5 transition active:translate-y-[3px] cursor-pointer flex flex-col sm:flex-row items-start sm:items-center gap-1.5 sm:gap-3"
              style={{ borderColor: m.color, boxShadow: `0 4px 0 0 ${m.color}` }}
            >
              <Icon name={m.icon} className="w-10 h-10" />
              <span className="min-w-0">
                <span className="block font-display font-bold text-[17px] text-ink leading-tight">{m.title}</span>
                <span className="block text-xs text-slate-500 leading-snug">{m.desc}</span>
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Words preview — index cards */}
      {topic && (
        <section>
          <h3 className="font-display font-extrabold text-xl text-ink mb-2.5 px-1">
            <span className="marker">
              {topic.title} — {topic.titleVi}
            </span>
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {topic.words.map((w) => {
              const box = learner.vocab[w.id]?.box ?? 0;
              return (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => speakEnglish(w.en)}
                  className="index-card rounded-xl border-2 border-line p-3 pt-2 text-left cursor-pointer hover:-rotate-1 transition"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-3xl">{w.emoji}</span>
                    <span className="flex gap-0.5" title="Mức độ nhớ">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <span key={n} className={`w-1.5 h-1.5 rounded-full ${n <= box ? 'bg-sky' : 'bg-slate-200'}`} />
                      ))}
                    </span>
                  </div>
                  <div className="font-display font-bold text-lg text-ink leading-tight mt-1">{w.en}</div>
                  <div className="font-hand text-base text-slate-500 leading-tight">{w.vi}</div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Links to existing English exams */}
      <section className="grid sm:grid-cols-2 gap-3">
        <button type="button" onClick={onQuickPractice} className="btn3d btn3d-white text-left px-4 py-3 flex items-center gap-3">
          <Icon name="bolt" className="w-9 h-9" />
          <span className="flex-1 min-w-0">
            <span className="block font-display font-bold text-base text-ink leading-tight">Luyện nhanh 10 câu Tiếng Anh</span>
            <span className="block text-xs text-slate-500">Nghe, từ vựng, ngữ pháp, đọc hiểu lớp {grade}</span>
          </span>
          <ChevronRight className="w-5 h-5 shrink-0 text-slate-400" />
        </button>
        <button type="button" onClick={onBrowseExams} className="btn3d btn3d-white text-left px-4 py-3 flex items-center gap-3">
          <Icon name="paper" className="w-9 h-9" />
          <span className="flex-1 min-w-0">
            <span className="block font-display font-bold text-base text-ink leading-tight">Đề kiểm tra cuối kỳ Tiếng Anh</span>
            <span className="block text-xs text-slate-500">Bám chương trình Bộ GD&ĐT lớp 2–5</span>
          </span>
          <ChevronRight className="w-5 h-5 shrink-0 text-slate-400" />
        </button>
      </section>
    </div>
  );
}

function TopicChip({ on, onClick, emoji, title, sub }: { on: boolean; onClick: () => void; emoji?: string; title: string; sub: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`shrink-0 w-32 rounded-2xl border-2 px-3 py-2.5 text-left cursor-pointer transition ${
        on ? 'bg-sky border-sky-dark text-white shadow-[0_4px_0_0_var(--color-sky-dark)] -translate-y-0.5' : 'bg-white border-line text-ink shadow-[0_3px_0_0_var(--color-line)]'
      }`}
    >
      <div className="text-2xl h-8 flex items-center">{emoji ?? <Icon name="cards" className="w-7 h-7" />}</div>
      <div className="font-display font-bold text-sm leading-tight mt-0.5 truncate">{title}</div>
      <div className={`text-xs truncate ${on ? 'text-white/80' : 'text-slate-500'}`}>{sub}</div>
    </button>
  );
}
