import type { ReactNode } from 'react';

/**
 * The twelve companions, drawn as one family: same body, same red school scarf
 * (khăn quàng đỏ); each animal only adds its own ears, face and colours.
 */

export type Mood = 'happy' | 'cheer' | 'think';

interface Look {
  main: string;
  /** Arms and feet */
  limb: string;
  belly: string;
  behind?: ReactNode;
  face?: ReactNode;
  front?: ReactNode;
  /** Eye centres; most animals share the default */
  eyes?: [number, number, number];
  mouth?: 'beak' | 'smile' | 'none';
}

const DARK = '#23273a';

const LOOKS: Record<string, Look> = {
  owl: {
    main: '#6a46c8', limb: '#4d2f9c', belly: '#fff1d6', mouth: 'beak', eyes: [44, 76, 50],
    behind: <path d="M26 38 22 10 46 22ZM94 38 98 10 74 22Z" fill="#4d2f9c" />,
    face: <><circle cx="44" cy="50" r="18" fill="#fff" /><circle cx="76" cy="50" r="18" fill="#fff" /></>,
  },
  chick: {
    main: '#ffd045', limb: '#efb320', belly: '#ffe690', mouth: 'beak',
    behind: <path d="M58 20C50 10 52 4 56 3c0 5 3 7 5 9 0-5 4-9 8-9-2 5-3 11-7 17Z" fill="#efb320" />,
    face: <><circle cx="33" cy="60" r="6" fill="#ffae6b" /><circle cx="87" cy="60" r="6" fill="#ffae6b" /></>,
  },
  rabbit: {
    main: '#e9e4ee', limb: '#d3cbdc', belly: '#fff',
    behind: <><ellipse cx="42" cy="14" rx="10" ry="25" fill="#e9e4ee" transform="rotate(-10 42 14)" /><ellipse cx="42" cy="15" rx="5" ry="17" fill="#f6a9b5" transform="rotate(-10 42 15)" /><ellipse cx="80" cy="14" rx="10" ry="25" fill="#e9e4ee" transform="rotate(14 80 14)" /><ellipse cx="80" cy="15" rx="5" ry="17" fill="#f6a9b5" transform="rotate(14 80 15)" /></>,
    face: <><circle cx="34" cy="62" r="6" fill="#f9c3cb" /><circle cx="86" cy="62" r="6" fill="#f9c3cb" /></>,
  },
  cat: {
    main: '#4d5670', limb: '#3b4359', belly: '#8d97b3',
    behind: <><path d="M25 42 24 8 52 24ZM95 42 96 8 68 24Z" fill="#4d5670" /><path d="M31 32 30 17 43 25ZM89 32 90 17 77 25Z" fill="#f0a0a8" /><path d="M86 112c22 2 22-22 14-30" fill="none" stroke="#3b4359" strokeWidth="9" strokeLinecap="round" /></>,
    face: <path d="M14 56h13M15 66l12-3M106 56H93M105 66l-12-3" stroke="#aeb7cf" strokeWidth="2.5" strokeLinecap="round" />,
  },
  dog: {
    main: '#efbb68', limb: '#d99c42', belly: '#fff0d6',
    face: <ellipse cx="60" cy="63" rx="19" ry="14" fill="#fff0d6" />,
    front: <><path d="M31 24C14 22 8 44 14 64c8 6 16-2 17-14ZM89 24c17-2 23 20 17 40-8 6-16-2-17-14Z" fill="#8f5a2b" /></>,
  },
  panda: {
    main: '#f3f4f7', limb: '#2f3448', belly: '#f3f4f7',
    behind: <><circle cx="29" cy="23" r="13" fill="#2f3448" /><circle cx="91" cy="23" r="13" fill="#2f3448" /></>,
    face: <><ellipse cx="44" cy="51" rx="12" ry="14" fill="#2f3448" transform="rotate(18 44 51)" /><ellipse cx="76" cy="51" rx="12" ry="14" fill="#2f3448" transform="rotate(-18 76 51)" /></>,
  },
  fox: {
    main: '#ee7a33', limb: '#a8481a', belly: '#fff1e2',
    behind: <><path d="M88 116c30 4 32-26 20-38-4 12-14 14-22 20Z" fill="#ee7a33" /><path d="M108 78c8 8 8 18 4 26l-10-13c4-3 6-8 6-13Z" fill="#fff1e2" /><path d="M24 44 20 6 54 24ZM96 44l4-38-34 18Z" fill="#ee7a33" /><path d="M22 23 20 6l15 8ZM98 23l2-17-15 8Z" fill="#5a2a14" /></>,
    face: <path d="M22 54c12-2 26 4 38 16 12-12 26-18 38-16-2 18-18 30-38 30S24 72 22 54Z" fill="#fff1e2" />,
  },
  penguin: {
    main: '#31486b', limb: '#243653', belly: '#fff', mouth: 'beak',
    face: <path d="M60 40c-6-10-28-9-30 9-1 18 14 31 30 31s31-13 30-31c-2-18-24-19-30-9Z" fill="#fff" />,
  },
  dolphin: {
    main: '#58a8dc', limb: '#3b86ba', belly: '#e7f5fd', mouth: 'none',
    behind: <path d="M52 22C52 8 62 2 76 2c-5 7-5 13-2 22Z" fill="#3b86ba" />,
    face: <><ellipse cx="60" cy="68" rx="25" ry="13" fill="#e7f5fd" /><path d="M42 67c9 9 27 9 36 0" fill="none" stroke={DARK} strokeWidth="3" strokeLinecap="round" /></>,
  },
  lion: {
    main: '#f6be4b', limb: '#dd9c26', belly: '#fde7b0',
    behind: <g fill="#b85c22">{Array.from({ length: 12 }, (_, i) => <circle key={i} cx={60 + 37 * Math.cos((i * Math.PI) / 6)} cy={50 + 34 * Math.sin((i * Math.PI) / 6)} r="14" />)}</g>,
    face: <ellipse cx="60" cy="64" rx="16" ry="11" fill="#fde7b0" />,
  },
  unicorn: {
    main: '#f4effa', limb: '#cfc0e4', belly: '#fff', mouth: 'smile',
    behind: <><path d="M28 36 24 12 46 24ZM92 36l4-24-22 12Z" fill="#f4effa" /><path d="M84 24c24 6 26 34 18 58-6 2-14-2-16-10Z" fill="#ef7fa5" /><path d="M96 34c12 12 14 34 6 50" fill="none" stroke="#57b9b4" strokeWidth="7" strokeLinecap="round" /></>,
    face: <ellipse cx="60" cy="67" rx="21" ry="13" fill="#f9cfdb" />,
    front: <><path d="m53 22 7-24 7 24Z" fill="#ffc93c" /><path d="M55 14l9-4M54 20l12-5" stroke="#d99a06" strokeWidth="2.5" /><path d="M46 26c-3-12 24-14 32-2-10-2-18 4-32 2Z" fill="#ef7fa5" /></>,
  },
  dragon: {
    main: '#4aa765', limb: '#35804b', belly: '#fbe6a2', mouth: 'smile',
    behind: <><path d="M32 92C10 70 2 84 2 100c10-4 14 0 18 6ZM88 92c22-22 30-8 30 8-10-4-14 0-18 6Z" fill="#e2703a" /><path d="M36 26C28 18 28 8 32 2c4 8 10 12 16 18ZM84 26c8-8 8-18 4-24-4 8-10 12-16 18Z" fill="#fbe6a2" /></>,
    face: <><ellipse cx="60" cy="67" rx="23" ry="13" fill="#7cc88f" /><circle cx="52" cy="62" r="2" fill="#24613a" /><circle cx="68" cy="62" r="2" fill="#24613a" /></>,
    front: <path d="m50 20 5-9 5 7 5-7 5 9Z" fill="#e2703a" />,
  },
};

function Eyes({ look, mood, id }: { look: Look; mood: Mood; id: string }) {
  const [lx, rx, y] = look.eyes ?? [45, 75, 51];
  const light = id === 'panda';
  if (mood === 'cheer') {
    return (
      <g fill="none" stroke={light ? '#fff' : DARK} strokeWidth="4" strokeLinecap="round">
        <path d={`M${lx - 7} ${y + 2}q7-9 14 0`} />
        <path d={`M${rx - 7} ${y + 2}q7-9 14 0`} />
      </g>
    );
  }
  const dy = mood === 'think' ? 2 : 0;
  return (
    <>
      {[lx, rx].map((x) => (
        <g key={x}>
          {(light || id === 'cat') && <circle cx={x} cy={y} r="7.5" fill="#fff" />}
          <ellipse cx={x} cy={y + dy} rx="5" ry="6" fill={DARK} />
          <circle cx={x + 1.8} cy={y - 2.2 + dy} r="1.9" fill="#fff" />
        </g>
      ))}
      {mood === 'think' && !light && (
        <path d={`M${lx - 7} ${y - 12}l11-3M${rx + 7} ${y - 12}l-11-3`} stroke={DARK} strokeWidth="3" strokeLinecap="round" />
      )}
    </>
  );
}

function Mouth({ look, mood }: { look: Look; mood: Mood }) {
  if (look.mouth === 'none') return null;
  if (look.mouth === 'beak') {
    return (
      <>
        {mood === 'cheer' && <path d="M53 63h14l-7 14Z" fill="#a83a1e" />}
        <path d="M51 58q9-7 18 0l-9 11Z" fill="#f08a24" />
      </>
    );
  }
  return (
    <>
      {look.mouth !== 'smile' && <path d="M54 58h12l-6 6Z" fill={DARK} strokeLinejoin="round" />}
      {mood === 'cheer' ? (
        <path d="M50 67h20c0 14-20 14-20 0Z" fill="#a8323a" />
      ) : mood === 'think' ? (
        <path d="M54 72q6-4 12 0" fill="none" stroke={DARK} strokeWidth="3" strokeLinecap="round" />
      ) : (
        <path d="M51 67q9 8 18 0" fill="none" stroke={DARK} strokeWidth="3" strokeLinecap="round" />
      )}
    </>
  );
}

interface CharacterProps {
  id: string;
  mood?: Mood;
  /** Head only, for small sizes */
  bust?: boolean;
  /** Flat silhouette for companions not collected yet */
  locked?: boolean;
  className?: string;
}

export function Character({ id, mood = 'happy', bust = false, locked = false, className = '' }: CharacterProps) {
  const look = LOOKS[id] ?? LOOKS.owl;
  return (
    <svg
      viewBox={bust ? '6 -8 108 104' : '-4 -14 128 152'}
      className={className}
      style={locked ? { filter: 'brightness(0) opacity(0.16)' } : undefined}
      aria-hidden="true"
    >
      {look.behind}
      <ellipse cx="46" cy="130" rx="12" ry="6" fill={look.limb} />
      <ellipse cx="74" cy="130" rx="12" ry="6" fill={look.limb} />
      <path d="M32 104c0-22 12-32 28-32s28 10 28 32c0 18-12 26-28 26s-28-8-28-26Z" fill={id === 'panda' ? '#2f3448' : look.main} />
      <ellipse cx="60" cy="110" rx="18" ry="18" fill={look.belly} />
      <g fill="none" stroke={look.limb} strokeWidth="11" strokeLinecap="round">
        {mood === 'cheer' ? <path d="M36 98 17 80M84 98l19-18" /> : <path d="M36 98c-6 5-9 11-9 17M84 98c6 5 9 11 9 17" />}
      </g>
      <path d="M22 50c0-22 16-34 38-34s38 12 38 34-16 34-38 34-38-12-38-34Z" fill={look.main} />
      {look.face}
      {look.front}
      <Eyes look={look} mood={mood} id={id} />
      <Mouth look={look} mood={mood} />
      {/* Khăn quàng đỏ */}
      <path d="M35 80c14 9 36 9 50 0l3 8c-16 11-40 11-56 0Z" fill="#e23d3d" />
      <path d="m58 92-13 20 11-3 6-14ZM62 92l13 20-11-3-6-14Z" fill="#c42f2f" />
      <rect x="54" y="87" width="12" height="10" rx="3" fill="#e23d3d" />
    </svg>
  );
}
