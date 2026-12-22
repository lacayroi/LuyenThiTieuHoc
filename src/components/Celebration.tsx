import { useMemo } from 'react';
import { BookOpenCheck, Home, RotateCcw, Shuffle } from 'lucide-react';
import { Icon } from '../art/Icons';
import { Mascot } from './Mascot';
import { cheerFor, starsFor } from '../utils/score';

interface CelebrationProps {
  pct: number;
  scoreText: string;
  correctCount: number;
  totalCount: number;
  wrongCount: number;
  hasEssay: boolean;
  onReview: () => void;
  onRetryWrong?: () => void;
  onNextQuick?: () => void;
  onExit: () => void;
}

const CONFETTI_COLORS = ['#e5484d', '#ffb020', '#1f9d6b', '#3d63dd', '#6a46c8', '#ffe066'];

/** Result pop-up shown right after submitting: score, stars, cheer and next steps. */
export function Celebration({
  pct,
  scoreText,
  correctCount,
  totalCount,
  wrongCount,
  hasEssay,
  onReview,
  onRetryWrong,
  onNextQuick,
  onExit,
}: CelebrationProps) {
  const stars = starsFor(pct);
  const cheer = cheerFor(pct);
  const pieces = useMemo(
    () =>
      Array.from({ length: pct >= 50 ? 70 : 0 }, (_, i) => ({
        left: Math.random() * 100,
        delay: Math.random() * 1.2,
        duration: 2.2 + Math.random() * 1.8,
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        size: 6 + Math.random() * 7,
        round: i % 3 === 0,
      })),
    [pct]
  );

  return (
    <div className="fixed inset-0 z-[60] bg-slate-900/60 flex items-center justify-center p-4 overflow-hidden">
      {pieces.map((p, i) => (
        <span
          key={i}
          className="confetti-piece"
          style={{
            left: `${p.left}%`,
            width: p.size,
            height: p.round ? p.size : p.size * 1.6,
            borderRadius: p.round ? '9999px' : '2px',
            background: p.color,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`,
          }}
        />
      ))}

      <div className="relative sheet max-w-sm w-full max-h-[92dvh] overflow-y-auto p-5 sm:p-6 text-center animate-pop">
        <Mascot size={120} bust={false} mood={pct >= 50 ? 'cheer' : 'happy'} className={pct >= 50 ? 'animate-bounce-slow' : ''} />
        <h2 className="font-display font-extrabold text-3xl text-ink mt-1">
          <span className="marker">{cheer.title}</span>
        </h2>

        <div className="mt-3 flex justify-center gap-2 text-4xl">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className={i < stars ? 'animate-star' : 'opacity-20 grayscale'}
              style={{ animationDelay: `${0.25 + i * 0.25}s` }}
            >
              <Icon name="star" className="w-12 h-12" />
            </span>
          ))}
        </div>

        <div className="mt-4 rounded-2xl lined-paper border-2 border-line py-3">
          <div className="font-hand text-6xl leading-none text-pen -rotate-3">{scoreText}</div>
          <div className="text-sm font-bold text-slate-600 mt-1">
            Đúng {correctCount}/{totalCount} câu ({pct}%)
          </div>
        </div>

        <p className="mt-3 text-sm text-slate-600">{cheer.message}</p>
        {hasEssay && (
          <p className="mt-2 text-xs text-sky-700 bg-sky-50 rounded-xl px-3 py-2">
            Bài viết (tự luận) không tự chấm được — xem tiêu chí & bài mẫu ở phần lời giải nhé.
          </p>
        )}

        <div className="mt-5 grid gap-3">
          <button
            type="button"
            onClick={onReview}
            className={`btn3d ${onNextQuick ? 'btn3d-white' : ''} inline-flex items-center justify-center gap-2 py-3 font-display font-bold`}
          >
            <BookOpenCheck className="w-5 h-5" />
            Xem lời giải chi tiết
          </button>
          {onRetryWrong && wrongCount > 0 && (
            <button
              type="button"
              onClick={onRetryWrong}
              className="btn3d btn3d-sun inline-flex items-center justify-center gap-2 py-3 font-display font-bold"
            >
              <RotateCcw className="w-4 h-4" />
              Làm lại {wrongCount} câu sai
            </button>
          )}
          {onNextQuick && (
            <button
              type="button"
              onClick={onNextQuick}
              className="btn3d inline-flex items-center justify-center gap-2 py-3 font-display font-bold"
            >
              <Shuffle className="w-4 h-4" />
              Làm đề mới
            </button>
          )}
          <button
            type="button"
            onClick={onExit}
            className="inline-flex items-center justify-center gap-2 py-2 rounded-2xl text-slate-500 hover:bg-slate-100 font-bold text-sm cursor-pointer"
          >
            <Home className="w-4 h-4" />
            Về trang chủ
          </button>
        </div>
      </div>
    </div>
  );
}
