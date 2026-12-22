import { Icon } from '../art/Icons';
import { useMemo, useState } from 'react';
import { ArrowLeft, Send, Volume2 } from 'lucide-react';
import type { Grade } from '../types/exam';
import type { LearnerState, RecordActivity, Wonder } from '../types/learner';
import { CURIOSITY_CARDS, cardOfTheDay, type CuriosityCard } from '../data/curiosity';
import { daySeed } from '../utils/learner';
import { speakEnglish } from '../utils/score';
import { playDing, playOops } from '../utils/sound';

interface ExploreHubProps {
  grade: Grade;
  learner: LearnerState;
  onExplored: (cardId: string) => void;
  record: RecordActivity;
  onAddWonder: (text: string) => void;
}

function CardDetail({ card, explored, onDone, onBack }: { card: CuriosityCard; explored: boolean; onDone: (quizRight: boolean) => void; onBack: () => void }) {
  const [picked, setPicked] = useState<number | null>(null);
  // Options are stored with the right one first: shuffle once per card for display.
  const order = useMemo(() => [...card.quiz.options.keys()].sort(() => Math.random() - 0.5), [card]);

  const choose = (i: number) => {
    if (picked !== null) return;
    setPicked(i);
    const right = i === card.quiz.correct;
    if (right) playDing();
    else playOops();
    if (!explored) onDone(right);
  };

  return (
    <section className="sheet p-5 sm:p-6  space-y-4 animate-pop">
      <button type="button" onClick={onBack} className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-500 hover:text-slate-800 cursor-pointer">
        <ArrowLeft className="w-4 h-4" /> Tất cả điều thú vị
      </button>
      <div className="flex items-start gap-3">
        <span className="text-6xl leading-none">{card.emoji}</span>
        <div>
          <span className="text-xs font-extrabold uppercase tracking-wider text-teal-600">{card.subject}</span>
          <h2 className="font-display font-extrabold text-2xl text-slate-800 leading-tight">{card.question}</h2>
        </div>
      </div>
      <p className="text-base leading-relaxed text-slate-700">{card.answer}</p>

      {card.tryIt && (
        <div className="p-4 rounded-2xl bg-teal-50 border-2 border-dashed border-teal-300">
          <div className="font-display font-extrabold text-teal-800"><Icon name="flask" className="w-5 h-5 mr-1.5 -mt-1" />Thử ngay ở nhà</div>
          <p className="text-sm text-teal-900 mt-1">{card.tryIt}</p>
          <p className="text-xs text-teal-700 mt-1.5">Nhớ làm cùng bố mẹ nhé!</p>
        </div>
      )}

      <button
        type="button"
        onClick={() => speakEnglish(card.word.en)}
        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-fuchsia-50 border border-fuchsia-200 text-sm cursor-pointer"
      >
        <Volume2 className="w-4 h-4 text-fuchsia-600" />
        <span className="font-extrabold text-fuchsia-700">Tiếng Anh: {card.word.en}</span>
        <span className="text-slate-500">= {card.word.vi}</span>
      </button>

      <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 space-y-2">
        <div className="font-display font-extrabold text-amber-900">Đố con: {card.quiz.q}</div>
        <div className="grid gap-2">
          {order.map((i) => {
            const state =
              picked === null ? 'bg-white border-amber-200 hover:border-amber-400' : i === card.quiz.correct ? 'bg-emerald-100 border-emerald-500' : i === picked ? 'bg-rose-100 border-rose-400' : 'bg-white border-slate-100 opacity-50';
            return (
              <button key={i} type="button" onClick={() => choose(i)} className={`text-left px-4 py-2.5 rounded-xl border-2 font-bold text-slate-700 cursor-pointer ${state}`}>
                {card.quiz.options[i]}
              </button>
            );
          })}
        </div>
        {picked !== null && (
          <p className="text-sm font-extrabold text-amber-900">
            {picked === card.quiz.correct ? 'Đúng rồi!' : 'Chưa đúng — đọc lại đoạn trên nhé!'} {!explored && `+${picked === card.quiz.correct ? 15 : 5} XP`}
          </p>
        )}
      </div>
    </section>
  );
}

export function ExploreHub({ grade, learner, onExplored, record, onAddWonder }: ExploreHubProps) {
  const [openId, setOpenId] = useState<string | null>(null);
  const [subject, setSubject] = useState<string>('all');
  const [draft, setDraft] = useState('');
  const daily = cardOfTheDay(grade, daySeed());
  const cards = CURIOSITY_CARDS.filter((c) => c.minGrade <= grade);
  const subjects = [...new Set(cards.map((c) => c.subject))];
  const visible = subject === 'all' ? cards : cards.filter((c) => c.subject === subject);
  const explored = new Set(learner.explored);

  const open = CURIOSITY_CARDS.find((c) => c.id === openId);
  if (open) {
    return (
      <CardDetail
        key={open.id}
        card={open}
        explored={explored.has(open.id)}
        onBack={() => setOpenId(null)}
        onDone={(right) => {
          onExplored(open.id);
          record('explore', right ? 15 : 5);
        }}
      />
    );
  }

  const submitWonder = () => {
    const text = draft.trim();
    if (!text) return;
    onAddWonder(text);
    record('explore', 5, 0);
    setDraft('');
  };

  const exploredCount = cards.filter((c) => explored.has(c.id)).length;

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between flex-wrap gap-2">
        <h1 className="font-display font-extrabold text-3xl text-ink">
          <span className="squiggle">Khám phá</span>
        </h1>
        <p className="font-hand text-lg text-slate-500">
          đã khám phá <b className="text-ink-purple">{exploredCount}/{cards.length}</b> điều thú vị
        </p>
      </div>

      {/* Card of the day — a pinned polaroid in a scrapbook */}
      <section className="relative sheet p-5 sm:p-6 pt-7 flex flex-col sm:flex-row gap-5 items-center">
        <span className="tape" />
        <div className="shrink-0 bg-white p-2 pb-6 border-2 border-line -rotate-3 shadow-md">
          <div className="w-32 h-28 bg-[#efe9fb] flex items-center justify-center text-7xl">{daily.emoji}</div>
          <p className="font-hand text-center text-base text-slate-500 mt-1">hôm nay</p>
        </div>
        <div className="flex-1 min-w-0 text-center sm:text-left">
          <p className="font-hand text-xl text-ink-purple leading-none">Em có biết?</p>
          <h2 className="font-display font-extrabold text-2xl sm:text-[28px] text-ink leading-tight mt-1">{daily.question}</h2>
          <button type="button" onClick={() => setOpenId(daily.id)} className="btn3d btn3d-purple mt-4 px-5 py-2.5 font-display font-bold text-lg">
            {explored.has(daily.id) ? 'Đọc lại' : 'Khám phá ngay'}
          </button>
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex gap-2 overflow-x-auto no-scrollbar px-1 pb-1">
          {['all', ...subjects].map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setSubject(s)}
              className={`shrink-0 px-3.5 py-1.5 rounded-full text-sm font-display font-bold border-2 cursor-pointer ${
                subject === s ? 'bg-ink-purple text-white border-ink-purple' : 'bg-white text-slate-600 border-line'
              }`}
            >
              {s === 'all' ? 'Tất cả' : s}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 px-1">
          {visible.map((c, i) => {
            const seen = explored.has(c.id);
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => setOpenId(c.id)}
                className="relative text-left bg-white border-2 border-line rounded-lg p-2 pb-3 shadow-[0_3px_0_0_var(--color-line)] transition hover:rotate-0 hover:-translate-y-1 cursor-pointer"
                style={{ transform: `rotate(${[-1.5, 1, -0.5, 1.5, -1, 0.5][i % 6]}deg)` }}
              >
                <div className={`h-20 rounded flex items-center justify-center text-5xl ${seen ? 'bg-[#efe9fb]' : 'bg-slate-50'}`}>{c.emoji}</div>
                <div className="font-display font-bold text-[15px] text-ink leading-snug mt-2 px-1">{c.question}</div>
                <div className="font-hand text-base text-ink-purple px-1">{c.subject}</div>
                {seen && (
                  <span className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-ink-purple text-white text-sm font-extrabold flex items-center justify-center border-2 border-white">
                    ✓
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* "Vì sao?" notebook: lined paper with a red margin */}
      <section className="lined-paper rounded-[1.25rem] border-2 border-line shadow-[0_3px_0_0_var(--color-line)] pl-12 pr-4 sm:pr-5 py-4 space-y-3 relative overflow-hidden">
        <span className="absolute inset-y-0 left-9 w-0.5 bg-pen/50" />
        <div>
          <h3 className="font-display font-extrabold text-xl text-ink">Sổ câu hỏi “Vì sao?” của con</h3>
          <p className="font-hand text-lg text-slate-500 leading-snug">
            Con thắc mắc điều gì? Ghi lại đây, bố mẹ sẽ cùng con tìm câu trả lời. Hỏi nhiều mới giỏi!
          </p>
        </div>
        <div className="flex gap-2">
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && submitWonder()}
            placeholder="Ví dụ: Vì sao con muỗi bay được?"
            className="flex-1 min-w-0 px-3 py-2 bg-transparent border-b-2 border-dashed border-slate-300 focus:border-ink-purple focus:outline-none font-hand text-xl"
          />
          <button type="button" onClick={submitWonder} disabled={!draft.trim()} className="btn3d btn3d-purple px-4">
            <Send className="w-4 h-4" />
          </button>
        </div>
        {learner.wonders.length > 0 && <WonderList wonders={learner.wonders} />}
      </section>
    </div>
  );
}

export function WonderList({ wonders, onAnswer }: { wonders: Wonder[]; onAnswer?: (id: string, answer: string) => void }) {
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  return (
    <ul className="space-y-2">
      {[...wonders].reverse().map((w) => (
        <li key={w.id} className="py-2 border-b border-dashed border-slate-200 last:border-0">
          <div className="font-hand text-xl text-ink leading-snug">{w.text}</div>
          <div className="text-xs text-slate-400">{w.date.split('-').reverse().join('/')}</div>
          {w.answer ? (
            <div className="mt-1 font-hand text-lg text-pen leading-snug">↳ {w.answer}</div>
          ) : onAnswer ? (
            <div className="mt-1.5 flex gap-2">
              <input
                type="text"
                value={drafts[w.id] ?? ''}
                onChange={(e) => setDrafts((d) => ({ ...d, [w.id]: e.target.value }))}
                placeholder="Bố mẹ trả lời con..."
                className="flex-1 min-w-0 px-3 py-2 rounded-xl border border-slate-200 text-base sm:text-sm focus:outline-none focus:border-emerald-400"
              />
              <button
                type="button"
                disabled={!drafts[w.id]?.trim()}
                onClick={() => onAnswer(w.id, drafts[w.id].trim())}
                className="btn3d px-3 text-xs font-extrabold"
              >
                Gửi
              </button>
            </div>
          ) : (
            <div className="mt-0.5 text-xs font-bold text-sun-dark">Chờ bố mẹ trả lời…</div>
          )}
        </li>
      ))}
    </ul>
  );
}
