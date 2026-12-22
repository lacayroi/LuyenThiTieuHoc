import { Mascot } from '../Mascot';
import { Icon } from '../../art/Icons';
import { useEffect, useMemo, useState } from 'react';
import { Mic, RefreshCw, Volume2 } from 'lucide-react';
import type { VocabWord } from '../../data/englishVocab';
import { speakEnglish } from '../../utils/score';
import { playDing, playOops, playWin } from '../../utils/sound';
import { canRecognizeSpeech, listenOnce, speechScore } from '../../utils/speech';

const shuffle = <T,>(arr: T[]): T[] => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

function Finished({ score, total, onAgain, onExit }: { score: number; total: number; onAgain: () => void; onExit: () => void }) {
  useEffect(() => {
    playWin();
  }, []);
  return (
    <div className="text-center py-6 space-y-3 animate-pop">
      <Mascot size={120} mood={score >= total / 2 ? 'cheer' : 'happy'} />
      <h3 className="font-display font-extrabold text-2xl text-fuchsia-600">
        Đúng {score}/{total}!
      </h3>
      <div className="flex justify-center gap-2">
        <button type="button" onClick={onAgain} className="px-5 py-2.5 rounded-2xl bg-fuchsia-500 text-white font-extrabold cursor-pointer">
          Chơi lại
        </button>
        <button type="button" onClick={onExit} className="px-5 py-2.5 rounded-2xl bg-slate-100 text-slate-600 font-extrabold cursor-pointer">
          Xong
        </button>
      </div>
    </div>
  );
}

// ==================== Nghe & chọn hình ====================

export function ListenPick({ words, onCorrect, onExit }: { words: VocabWord[]; onCorrect: () => void; onExit: () => void }) {
  const [round, setRound] = useState(0);
  const [order, setOrder] = useState(() => shuffle(words));
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const total = Math.min(8, order.length);
  const word = order[round];

  const options = useMemo(() => {
    if (!word) return [];
    const others = shuffle(words.filter((w) => w.id !== word.id && w.emoji !== word.emoji)).slice(0, 3);
    return shuffle([word, ...others]);
  }, [word, words]);

  useEffect(() => {
    if (word) speakEnglish(word.en);
  }, [word]);

  if (round >= total) {
    return (
      <Finished
        score={score}
        total={total}
        onAgain={() => {
          setOrder(shuffle(words));
          setRound(0);
          setScore(0);
          setPicked(null);
        }}
        onExit={onExit}
      />
    );
  }

  const choose = (w: VocabWord) => {
    if (picked) return;
    setPicked(w.id);
    if (w.id === word.id) {
      playDing();
      setScore((s) => s + 1);
      onCorrect();
    } else {
      playOops();
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-xs font-bold text-slate-500">
        <span>
          Câu {round + 1}/{total}
        </span>
        <span className="inline-flex items-center gap-1"><Icon name="star" className="w-4 h-4" /> {score}</span>
      </div>
      <div className="flex flex-col items-center gap-2">
        <button
          type="button"
          onClick={() => speakEnglish(word.en)}
          className="w-24 h-24 rounded-full bg-sky text-white shadow-[0_6px_0_0_var(--color-sky-dark)] flex items-center justify-center active:scale-95 transition cursor-pointer"
        >
          <Volume2 className="w-10 h-10" />
        </button>
        <p className="text-sm font-bold text-slate-500">Nghe và chọn hình đúng</p>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {options.map((o) => {
          const state = !picked ? '' : o.id === word.id ? 'bg-emerald-100 border-emerald-500' : o.id === picked ? 'bg-rose-100 border-rose-400 animate-shake' : 'opacity-40';
          return (
            <button
              key={o.id}
              type="button"
              onClick={() => choose(o)}
              className={`aspect-[4/3] rounded-3xl border-4 bg-white border-slate-100 text-6xl flex flex-col items-center justify-center gap-1 transition cursor-pointer hover:border-fuchsia-300 ${state}`}
            >
              {o.emoji}
              {picked && <span className="text-sm font-extrabold text-slate-700">{o.en}</span>}
            </button>
          );
        })}
      </div>
      {picked && (
        <div className="text-center">
          <button
            type="button"
            onClick={() => {
              setPicked(null);
              setRound((r) => r + 1);
            }}
            className="px-6 py-3 rounded-2xl bg-sky-500 text-white font-extrabold cursor-pointer"
          >
            {round + 1 >= total ? 'Xem kết quả' : 'Tiếp theo →'}
          </button>
        </div>
      )}
    </div>
  );
}

// ==================== Ong đánh vần ====================

export function SpellingBee({ words, withDecoys, onCorrect, onExit }: { words: VocabWord[]; withDecoys: boolean; onCorrect: () => void; onExit: () => void }) {
  const pool = useMemo(() => words.filter((w) => /^[a-zA-Z]+$/.test(w.en) && w.en.length <= 10), [words]);
  const [order, setOrder] = useState(() => shuffle(pool));
  const [round, setRound] = useState(0);
  const [built, setBuilt] = useState<number[]>([]);
  const [tries, setTries] = useState(0);
  const [result, setResult] = useState<'right' | 'wrong' | 'reveal' | null>(null);
  const [score, setScore] = useState(0);
  const total = Math.min(6, order.length);
  const word = order[round];
  const target = word?.en.toLowerCase() ?? '';

  const tiles = useMemo(() => {
    if (!word) return [];
    const letters = target.split('');
    if (withDecoys) {
      const abc = 'abcdefghijklmnopqrstuvwxyz';
      for (let i = 0; i < 2; i++) letters.push(abc[Math.floor(Math.random() * 26)]);
    }
    return shuffle(letters);
  }, [word, target, withDecoys]);

  useEffect(() => {
    if (word) speakEnglish(word.en);
  }, [word]);

  if (pool.length === 0) return <p className="text-sm text-slate-500">Chủ đề này chưa có từ phù hợp để đánh vần.</p>;

  if (round >= total) {
    return (
      <Finished
        score={score}
        total={total}
        onAgain={() => {
          setOrder(shuffle(pool));
          setRound(0);
          setScore(0);
          setBuilt([]);
          setResult(null);
          setTries(0);
        }}
        onExit={onExit}
      />
    );
  }

  const typed = built.map((i) => tiles[i]).join('');

  const tap = (i: number) => {
    if (result === 'right' || result === 'reveal' || built.includes(i)) return;
    const next = [...built, i];
    setBuilt(next);
    setResult(null);
    if (next.length === target.length) {
      const attempt = next.map((k) => tiles[k]).join('');
      if (attempt === target) {
        playDing();
        setResult('right');
        setScore((s) => s + 1);
        onCorrect();
      } else {
        playOops();
        const t = tries + 1;
        setTries(t);
        setResult(t >= 2 ? 'reveal' : 'wrong');
        if (t < 2) window.setTimeout(() => setBuilt([]), 700);
      }
    }
  };

  const next = () => {
    setRound((r) => r + 1);
    setBuilt([]);
    setResult(null);
    setTries(0);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-xs font-bold text-slate-500">
        <span>
          Từ {round + 1}/{total}
        </span>
        <span className="inline-flex items-center gap-1"><Icon name="bee" className="w-5 h-5" /> {score}</span>
      </div>
      <div className="text-center space-y-1">
        <div className="text-7xl">{word.emoji}</div>
        <div className="text-lg font-extrabold text-fuchsia-700">{word.vi}</div>
        <button type="button" onClick={() => speakEnglish(word.en)} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-fuchsia-100 text-fuchsia-700 font-extrabold text-sm cursor-pointer">
          <Volume2 className="w-4 h-4" /> Nghe lại
        </button>
      </div>

      <div className={`flex justify-center gap-1.5 flex-wrap ${result === 'wrong' ? 'animate-shake' : ''}`}>
        {target.split('').map((_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => result !== 'right' && result !== 'reveal' && setBuilt((b) => b.slice(0, i))}
            className={`w-11 h-12 rounded-xl border-b-4 text-2xl font-display font-extrabold flex items-center justify-center ${
              result === 'right'
                ? 'bg-emerald-100 border-emerald-500 text-emerald-700'
                : result === 'reveal'
                ? 'bg-amber-50 border-amber-400 text-amber-700'
                : 'bg-slate-50 border-slate-300 text-slate-800'
            }`}
          >
            {result === 'reveal' ? target[i] : typed[i] ?? ''}
          </button>
        ))}
      </div>

      {result !== 'right' && result !== 'reveal' && (
        <div className="flex justify-center gap-2 flex-wrap">
          {tiles.map((ch, i) => (
            <button
              key={i}
              type="button"
              disabled={built.includes(i)}
              onClick={() => tap(i)}
              className="w-12 h-12 rounded-2xl bg-yellow-300 border-b-4 border-yellow-500 text-2xl font-display font-extrabold text-yellow-950 disabled:opacity-20 active:scale-90 transition cursor-pointer"
            >
              {ch}
            </button>
          ))}
        </div>
      )}

      {result === 'wrong' && <p className="text-center text-sm font-bold text-rose-600">Chưa đúng — nghe lại và thử lần nữa nhé!</p>}
      {(result === 'right' || result === 'reveal') && (
        <div className="text-center space-y-2">
          <p className={`font-display font-extrabold text-lg ${result === 'right' ? 'text-emerald-600' : 'text-amber-600'}`}>
            {result === 'right' ? 'Chính xác!' : `Từ đúng là: ${word.en}`}
          </p>
          <button type="button" onClick={next} className="px-6 py-3 rounded-2xl bg-sky-500 text-white font-extrabold cursor-pointer">
            {round + 1 >= total ? 'Xem kết quả' : 'Từ tiếp theo →'}
          </button>
        </div>
      )}
    </div>
  );
}

// ==================== Luyện nói ====================

export function SpeakPractice({ items, onGood, onExit }: { items: { text: string; vi: string; emoji?: string }[]; onGood: () => void; onExit: () => void }) {
  const supported = canRecognizeSpeech();
  const [round, setRound] = useState(0);
  const [listening, setListening] = useState(false);
  const [heard, setHeard] = useState<string | null>(null);
  const [score, setScore] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [good, setGood] = useState(0);
  const total = Math.min(6, items.length);
  const item = items[round];

  if (round >= total) {
    return (
      <Finished
        score={good}
        total={total}
        onAgain={() => {
          setRound(0);
          setGood(0);
          setHeard(null);
          setScore(null);
        }}
        onExit={onExit}
      />
    );
  }

  const speak = async () => {
    setError(null);
    setHeard(null);
    setScore(null);
    try {
      const { promise } = listenOnce(() => setListening(true));
      const text = await promise;
      setListening(false);
      if (!text) {
        setError('Chưa nghe thấy gì — con nói to và rõ hơn một chút nhé!');
        return;
      }
      const s = speechScore(item.text, text);
      setHeard(text);
      setScore(s);
      if (s >= 60) {
        playDing();
        setGood((g) => g + 1);
        onGood();
      } else {
        playOops();
      }
    } catch (e) {
      setListening(false);
      const msg = (e as Error).message;
      setError(
        msg === 'not-allowed' || msg === 'service-not-allowed'
          ? 'Cần cho phép dùng micro để luyện nói (bấm biểu tượng ổ khoá trên thanh địa chỉ).'
          : msg === 'network'
          ? 'Nhận giọng nói cần có mạng. Con vẫn có thể nghe mẫu và tự nói theo.'
          : 'Chưa nhận được giọng nói. Thử lại nhé!'
      );
    }
  };

  const stars = score === null ? 0 : score >= 90 ? 3 : score >= 60 ? 2 : score > 0 ? 1 : 0;
  const heardWords = new Set((heard ?? '').toLowerCase().replace(/[^a-z\s']/g, ' ').split(/\s+/));

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-xs font-bold text-slate-500">
        <span>
          Câu {round + 1}/{total}
        </span>
        <span className="inline-flex items-center gap-1"><Icon name="speech" className="w-4 h-4" /> {good}</span>
      </div>

      <div className="rounded-[2rem] bg-white border-4 border-fuchsia-200 p-6 text-center space-y-2">
        {item.emoji && <div className="text-6xl">{item.emoji}</div>}
        <p className="font-display font-extrabold text-2xl sm:text-3xl text-slate-800 leading-snug">
          {heard
            ? item.text.split(' ').map((w, i) => {
                const ok = heardWords.has(w.toLowerCase().replace(/[^a-z']/g, ''));
                return (
                  <span key={i} className={ok ? 'text-emerald-600' : 'text-rose-500 underline decoration-wavy'}>
                    {w}{' '}
                  </span>
                );
              })
            : item.text}
        </p>
        <p className="text-sm text-fuchsia-700 font-bold">{item.vi}</p>
      </div>

      <div className="flex justify-center items-center gap-3">
        <button
          type="button"
          onClick={() => speakEnglish(item.text)}
          className="inline-flex items-center gap-1.5 px-4 py-3 rounded-2xl bg-violet-100 text-violet-700 font-extrabold cursor-pointer"
        >
          <Volume2 className="w-5 h-5" /> Nghe mẫu
        </button>
        {supported ? (
          <button
            type="button"
            onClick={speak}
            disabled={listening}
            className={`w-20 h-20 rounded-full text-white shadow-lg flex items-center justify-center transition cursor-pointer ${
              listening ? 'bg-rose-500 animate-pulse scale-110' : 'bg-pen shadow-[0_6px_0_0_var(--color-pen-dark)] hover:brightness-105'
            }`}
            title="Bấm rồi nói"
          >
            <Mic className="w-9 h-9" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              playDing();
              setGood((g) => g + 1);
              onGood();
              setRound((r) => r + 1);
            }}
            className="px-4 py-3 rounded-2xl bg-emerald-500 text-white font-extrabold cursor-pointer"
          >
            ✓ Con đã nói theo
          </button>
        )}
      </div>

      {listening && <p className="text-center text-sm font-bold text-rose-600">Đang nghe… con nói đi!</p>}
      {!supported && (
        <p className="text-center text-xs text-slate-500">
          Trình duyệt này chưa hỗ trợ chấm phát âm. Con bấm "Nghe mẫu", nói to theo 3 lần rồi bấm "Con đã nói theo". (Chấm tự động chạy trên Chrome, Edge, Safari iOS.)
        </p>
      )}
      {error && <p className="text-center text-sm font-bold text-amber-700">{error}</p>}
      {supported && score === null && !listening && (
        <div className="text-center">
          <button
            type="button"
            onClick={() => {
              setRound((r) => r + 1);
              setError(null);
            }}
            className="text-xs font-bold text-slate-400 hover:text-slate-600 underline cursor-pointer"
          >
            Bỏ qua câu này
          </button>
        </div>
      )}

      {score !== null && (
        <div className="text-center space-y-2 animate-pop">
          <div className="text-3xl">
            {[0, 1, 2].map((i) => (
              <span key={i} className={i < stars ? '' : 'opacity-20 grayscale'}>
                ⭐
              </span>
            ))}
          </div>
          <p className="text-sm text-slate-600">
            Máy nghe được: <i>“{heard}”</i>
          </p>
          <p className="font-extrabold text-slate-700">
            {score >= 90 ? 'Phát âm rất chuẩn!' : score >= 60 ? 'Tốt lắm! Từ màu đỏ cần nói rõ hơn.' : 'Nghe mẫu thêm lần nữa rồi thử lại nhé!'}
          </p>
          <div className="flex justify-center gap-2">
            <button type="button" onClick={speak} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-100 text-slate-700 font-extrabold text-sm cursor-pointer">
              <RefreshCw className="w-4 h-4" /> Nói lại
            </button>
            <button
              type="button"
              onClick={() => {
                setRound((r) => r + 1);
                setHeard(null);
                setScore(null);
                setError(null);
              }}
              className="px-5 py-2 rounded-xl bg-sky-500 text-white font-extrabold text-sm cursor-pointer"
            >
              {round + 1 >= total ? 'Xem kết quả' : 'Câu tiếp →'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
