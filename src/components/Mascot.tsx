// "Cú Tí" — the app's mascot: a little owl in a red Young Pioneer scarf (khăn quàng đỏ),
// drawn as flat shapes so it stays crisp at any size and works offline.

type Mood = 'happy' | 'think' | 'wow';

export function Mascot({ size = 56, mood = 'happy', className = '' }: { size?: number; mood?: Mood; className?: string }) {
  const pupilY = mood === 'think' ? 27 : 30;
  const pupilDx = mood === 'think' ? 2 : 0;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      className={className}
      role="img"
      aria-label="Cú Tí"
    >
      {/* ear tufts */}
      <path d="M14 14 L19 4 L25 13 Z" fill="#4d2f9c" />
      <path d="M50 14 L45 4 L39 13 Z" fill="#4d2f9c" />
      {/* body */}
      <ellipse cx="32" cy="36" rx="22" ry="24" fill="#6a46c8" />
      {/* belly */}
      <ellipse cx="32" cy="44" rx="13" ry="13" fill="#fff1d6" />
      <path d="M26 42 q3 2 6 0 q3 2 6 0 M27 48 q2.5 2 5 0 q2.5 2 5 0" stroke="#e7c48d" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      {/* eye discs */}
      <circle cx="23" cy="28" r="9" fill="#fff" />
      <circle cx="41" cy="28" r="9" fill="#fff" />
      {mood === 'wow' ? (
        <>
          <circle cx="23" cy="28" r="5" fill="#272a3f" />
          <circle cx="41" cy="28" r="5" fill="#272a3f" />
          <circle cx="24.5" cy="26.5" r="1.6" fill="#fff" />
          <circle cx="42.5" cy="26.5" r="1.6" fill="#fff" />
        </>
      ) : (
        <>
          <circle cx={23 + pupilDx} cy={pupilY} r="3.6" fill="#272a3f" />
          <circle cx={41 + pupilDx} cy={pupilY} r="3.6" fill="#272a3f" />
          <circle cx={24 + pupilDx} cy={pupilY - 1.2} r="1.2" fill="#fff" />
          <circle cx={42 + pupilDx} cy={pupilY - 1.2} r="1.2" fill="#fff" />
        </>
      )}
      {mood === 'happy' && (
        <>
          <path d="M15 21 q8 -5 15 1" stroke="#4d2f9c" strokeWidth="2" fill="none" strokeLinecap="round" />
          <path d="M49 21 q-8 -5 -15 1" stroke="#4d2f9c" strokeWidth="2" fill="none" strokeLinecap="round" />
        </>
      )}
      {/* beak */}
      <path d="M29 33 L35 33 L32 38 Z" fill="#ffb020" />
      {/* red scarf */}
      <path d="M13 40 Q32 50 51 40 L51 45 Q32 55 13 45 Z" fill="#e5484d" />
      <path d="M38 47 L46 60 L40 59 L36 50 Z" fill="#c8373c" />
      <path d="M36 47 L33 60 L38 58 L40 49 Z" fill="#e5484d" />
      {/* feet */}
      <path d="M24 59 h6 M34 59 h6" stroke="#ffb020" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

/** Mascot with a hand-written speech bubble. */
export function MascotSays({
  children,
  mood = 'happy',
  size = 56,
}: {
  children: React.ReactNode;
  mood?: Mood;
  size?: number;
}) {
  return (
    <div className="flex items-end gap-2">
      <Mascot size={size} mood={mood} className="shrink-0" />
      <div className="relative mb-3 sheet px-3.5 py-2 font-hand text-lg leading-snug text-ink">
        <span className="absolute -left-[9px] bottom-3 w-4 h-4 bg-white border-l-2 border-b-2 border-line rotate-45" />
        <span className="relative">{children}</span>
      </div>
    </div>
  );
}
