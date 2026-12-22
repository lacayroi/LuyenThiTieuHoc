import { Mascot } from '../Mascot';
import { useEffect, useState } from 'react';
import { Volume2 } from 'lucide-react';
import type { VocabWord } from '../../data/englishVocab';
import { speakEnglish } from '../../utils/score';
import { playDing } from '../../utils/sound';

interface FlashcardsProps {
  words: VocabWord[];
  onReview: (word: VocabWord, remembered: boolean) => void;
  onFinish: () => void;
}

/** Flip cards with Leitner review: "Nhớ rồi" moves the card up a box, "Chưa nhớ" back to box 1. */
export function Flashcards({ words, onReview, onFinish }: FlashcardsProps) {
  const [queue, setQueue] = useState(words);
  const [flipped, setFlipped] = useState(false);
  const [known, setKnown] = useState(0);
  const [again, setAgain] = useState(0);
  const card = queue[0];

  useEffect(() => {
    if (card) speakEnglish(card.en);
  }, [card]);

  if (!card) {
    return (
      <div className="text-center py-6 space-y-3 animate-pop">
        <Mascot size={120} mood="cheer" />
        <h3 className="font-display font-extrabold text-2xl text-emerald-600">Xong lượt ôn!</h3>
        <p className="text-slate-600">
          Nhớ ngay: <b className="text-emerald-600">{known}</b> thẻ • Cần ôn thêm: <b className="text-amber-600">{again}</b> lần
        </p>
        <p className="text-xs text-slate-400 max-w-sm mx-auto">
          Thẻ con đã nhớ sẽ quay lại sau 1, 2, 4, 7 rồi 15 ngày — đúng lúc con sắp quên, giúp nhớ thật lâu.
        </p>
        <button type="button" onClick={onFinish} className="px-6 py-3 rounded-2xl bg-fuchsia-500 text-white font-extrabold cursor-pointer">
          Hoàn thành
        </button>
      </div>
    );
  }

  const answer = (remembered: boolean) => {
    onReview(card, remembered);
    if (remembered) {
      playDing();
      setKnown((k) => k + 1);
      setQueue((q) => q.slice(1));
    } else {
      setAgain((a) => a + 1);
      // show it again a bit later in this same session
      setQueue((q) => {
        const rest = q.slice(1);
        const at = Math.min(rest.length, 3);
        return [...rest.slice(0, at), card, ...rest.slice(at)];
      });
    }
    setFlipped(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-xs font-bold text-slate-500">
        <span>Còn {queue.length} thẻ</span>
        <span>Nhớ {known} • Ôn lại {again}</span>
      </div>

      <button
        type="button"
        onClick={() => setFlipped((f) => !f)}
        className={`w-full min-h-64 rounded-[2rem] border-4 shadow-md p-6 flex flex-col items-center justify-center gap-2 transition cursor-pointer ${
          flipped ? 'bg-fuchsia-50 border-fuchsia-300' : 'bg-white border-fuchsia-200 hover:-translate-y-0.5'
        }`}
      >
        <span className="text-7xl leading-none">{card.emoji}</span>
        <span className="font-display font-extrabold text-4xl text-slate-800">{card.en}</span>
        {flipped ? (
          <span className="animate-pop text-center">
            <span className="block text-xl font-extrabold text-fuchsia-700">{card.vi}</span>
            <span className="block mt-2 text-base text-slate-600 italic">“{card.example}”</span>
          </span>
        ) : (
          <span className="text-xs font-bold text-slate-400">Chạm để lật thẻ xem nghĩa</span>
        )}
      </button>

      <div className="flex justify-center gap-2">
        <button
          type="button"
          onClick={() => speakEnglish(card.en)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-fuchsia-100 text-fuchsia-700 font-extrabold text-sm cursor-pointer"
        >
          <Volume2 className="w-4 h-4" /> Từ
        </button>
        <button
          type="button"
          onClick={() => speakEnglish(card.example)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-violet-100 text-violet-700 font-extrabold text-sm cursor-pointer"
        >
          <Volume2 className="w-4 h-4" /> Câu mẫu
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => answer(false)}
          className="py-4 rounded-2xl bg-amber-100 border-2 border-amber-300 text-amber-900 font-display font-extrabold text-lg cursor-pointer active:scale-95 transition"
        >
          Chưa nhớ
        </button>
        <button
          type="button"
          onClick={() => answer(true)}
          className="py-4 rounded-2xl bg-emerald-500 border-2 border-emerald-600 text-white font-display font-extrabold text-lg cursor-pointer active:scale-95 transition"
        >
          Nhớ rồi
        </button>
      </div>
    </div>
  );
}
