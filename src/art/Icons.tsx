import type { ReactNode } from 'react';
import type { ExamTrack } from '../types/exam';

/** Flat two-tone icon set (24×24) used instead of emoji, so every device shows the same artwork. */
const ICONS = {
  star: <><path d="m12 1.8 3.1 6.5 7.1.9-5.2 4.9 1.3 7.1L12 17.8l-6.3 3.4 1.3-7.100L1.8 9.200l7.1-.9Z" fill="#ffc22e" /><path d="M12 1.800v16l-6.3 3.4 1.3-7.100L1.8 9.200l7.1-.9Z" fill="#ffd668" /></>,
  coin: <><circle cx="12" cy="12" r="10" fill="#d99a06" /><circle cx="12" cy="11.2" r="9.2" fill="#ffc93c" /><path d="m12 5.5 1.7 3.6 4 .5-2.9 2.7.7 3.900L12 14.300l-3.5 1.9.7-3.9-2.9-2.7 4-.5Z" fill="#b97f00" /></>,
  flame: <><path d="M13 1.500c1 4.5 7 6.5 7 13A8 8 0 0 1 4 14.500c0-3 1.5-5 3-6.5.3 1.8 1 2.7 2 3.200C8.8 7.5 10 4 13 1.500Z" fill="#f26a2e" /><path d="M12.3 11c.5 2.5 3.2 3.3 3.2 6.200a3.6 3.6 0 0 1-7.2 0c0-2.7 2.6-3.5 4-6.200Z" fill="#ffd04f" /></>,
  gift: <><path d="M3 10h18v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z" fill="#e23d3d" /><rect x="1.8" y="6.5" width="20.4" height="5" rx="1.5" fill="#f0605a" /><path d="M10 6.500h4V22h-4Z" fill="#ffd04f" /><path d="M12 6.500C9 1 4.5 1.5 5 4.500c.3 2 4 2 7 2Zm0 0c3-5.5 7.5-5 7-2-.3 2-4 2-7 2Z" fill="none" stroke="#e8ad14" strokeWidth="1.8" /></>,
  notebook: <><rect x="4" y="2" width="16.5" height="20" rx="2" fill="#e8701a" /><path d="M8 2h10.500a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H8Z" fill="#ff9a4d" /><rect x="10.5" y="5.5" width="7.5" height="5" rx="1" fill="#fff" /><path d="M2.5 6h4M2.5 10h4M2.5 14h4M2.5 18h4" stroke="#6b7b93" strokeWidth="1.6" strokeLinecap="round" /></>,
  rocket: <><path d="M12 1c4 3 5.5 7 5 13H7C6.5 8 8 4 12 1Z" fill="#eef2f8" /><path d="M12 1c4 3 5.5 7 5 13h-5Z" fill="#d3dcea" /><path d="M7 10c-3 2-4 5-3.5 8L7 15.500ZM17 10c3 2 4 5 3.5 8L17 15.500Z" fill="#e23d3d" /><circle cx="12" cy="8.5" r="2.3" fill="#2f7fd8" /><path d="M9 15h6c0 3-1.5 5-3 8-1.5-3-3-5-3-8Z" fill="#ffb52e" /></>,
  cards: <><rect x="2" y="5" width="12" height="16" rx="2" fill="#2b843d" transform="rotate(-10 8 13)" /><rect x="9" y="3.5" width="12.5" height="16.5" rx="2" fill="#fff" stroke="#c9d3e2" transform="rotate(7 15 12)" /><path d="m12.5 15.5 2.7-8 3.7 7.600M13.3 12.800l4.4.500" fill="none" stroke="#2b843d" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></>,
  home: <><path d="M4 11h16v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2Z" fill="#ffd668" /><path d="M12 1.5 1.5 11.200c-.7.8 0 1.8 1 1.800h19c1 0 1.7-1 1-1.800Z" fill="#e23d3d" /><path d="M9.5 15.500a2.5 2.5 0 0 1 5 0V22h-5Z" fill="#8b5a3a" /></>,
  paper: <><path d="M4 3.500A1.5 1.5 0 0 1 5.5 2H15l5 5v13.500a1.5 1.5 0 0 1-1.5 1.500h-13A1.5 1.5 0 0 1 4 20.500Z" fill="#dbe7f8" /><path d="m15 2 5 5h-5Z" fill="#9dbce8" /><path d="M7 10h7M7 13.500h10M7 17h6" stroke="#1f62c7" strokeWidth="1.7" strokeLinecap="round" /></>,
  pencil: <><path d="m3 21 1.5-6L16 3.500l4.5 4.500L9 19.500Z" fill="#ffc93c" /><path d="m3 21 1.5-6L9 19.500Z" fill="#f5dcb5" /><path d="m3 21 .7-2.7 2 2Z" fill="#1d2b44" /><path d="m14 5.5 2.5-2.500a2 2 0 0 1 2.8 0l1.7 1.700a2 2 0 0 1 0 2.800L18.5 10Z" fill="#f0605a" /></>,
  books: <><rect x="2.5" y="4" width="5.5" height="17" rx="1" fill="#1f62c7" /><rect x="8.5" y="2.5" width="5" height="18.5" rx="1" fill="#e8701a" /><rect x="15" y="4.5" width="5" height="17" rx="1" fill="#2b843d" transform="rotate(-9 17.5 13)" /><path d="M4 8h2.500M10 7h2" stroke="#fff" strokeWidth="1.5" /></>,
  check: <path d="m4.5 12.5 5 5 10-11" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />,
  target: <><circle cx="12" cy="12" r="10" fill="#e23d3d" /><circle cx="12" cy="12" r="6.8" fill="#fff" /><circle cx="12" cy="12" r="3.6" fill="#e23d3d" /></>,
  sun: <><path d="M12 1v3.500M12 19.500V23M1 12h3.500M19.5 12H23M4.2 4.200l2.5 2.500M17.3 17.300l2.5 2.500M19.8 4.200l-2.5 2.500M6.7 17.300l-2.5 2.5" stroke="#f5a81c" strokeWidth="2.4" strokeLinecap="round" /><circle cx="12" cy="12" r="6" fill="#ffc93c" /></>,
  gem: <><path d="M6 3h12l5 6.500L12 22 1 9.500Z" fill="#58b8e0" /><path d="M6 3 8 9.5 12 22 1 9.500ZM18 3l-2 6.500h7Z" fill="#8fd4ef" /></>,
  medal: <><path d="M6 1h5l3 8H9ZM18 1h-5l-3 8h5Z" fill="#1f62c7" /><circle cx="12" cy="15" r="7.5" fill="#ffc93c" /><circle cx="12" cy="15" r="5" fill="#ffde86" /></>,
  bolt: <path d="M14 1 4 13.500h6L8.500 23 20 9.500h-7Z" fill="#ffc22e" stroke="#d99a06" strokeWidth="1.2" strokeLinejoin="round" />,
  puzzle: <><path d="M3 7h5.200a2.600 2.600 0 1 1 4.600 0H18v5.200a2.600 2.600 0 1 1 0 4.600V22H3Z" fill="#3f9b6b" /><path d="M3 7h5.200a2.600 2.600 0 0 1 2.300-4V22H3Z" fill="#5cb886" /></>,
  telescope: <><path d="m9 14-4 8M12 14l4 8M10.500 14v8" stroke="#8b5a3a" strokeWidth="2" strokeLinecap="round" /><path d="m4 11 13-7 3.500 6.500-13 6Z" fill="#6a46c8" /><path d="m16 2.500 2.500-1 4.500 8.500-2.500 1Z" fill="#9b7de8" /><path d="m2 12 2.200-1.200 2.600 5L4.600 17Z" fill="#ffc93c" /></>,
  speech: <><path d="M3 3h18a1.500 1.500 0 0 1 1.500 1.500v11A1.500 1.500 0 0 1 21 17H12l-5.500 5v-5H3a1.500 1.500 0 0 1-1.500-1.500v-11A1.500 1.500 0 0 1 3 3Z" fill="#e5484d" /><path d="M6 8h12M6 12h8" stroke="#fff" strokeWidth="2" strokeLinecap="round" /></>,
  bee: <><ellipse cx="9" cy="6.500" rx="4" ry="5" fill="#cfe4fb" transform="rotate(-20 9 6.500)" /><ellipse cx="15" cy="6.500" rx="4" ry="5" fill="#e3f0ff" transform="rotate(20 15 6.500)" /><ellipse cx="12" cy="15" rx="9.500" ry="6.500" fill="#ffc93c" /><path d="M10 8.700v12.600M15 9v12" stroke="#272a3f" strokeWidth="2.600" /><circle cx="6" cy="13.500" r="1.200" fill="#272a3f" /></>,
  ear: <><path d="M5 10a7 7 0 0 1 14 0c0 5-4.500 5.500-4.500 9A3.500 3.500 0 0 1 8 20.500" fill="#fbd0b0" stroke="#d98f5f" strokeWidth="2" strokeLinecap="round" /><path d="M8.500 10a3.500 3.500 0 0 1 7 0c0 2-2.500 2.500-2.500 4.500" fill="none" stroke="#d98f5f" strokeWidth="2" strokeLinecap="round" /></>,
  trophy: <><path d="M6 4H2.500c0 5 1.500 7 5 7.500M18 4h3.500c0 5-1.500 7-5 7.500" fill="none" stroke="#d99a06" strokeWidth="2" /><path d="M6 2h12v7a6 6 0 0 1-12 0Z" fill="#ffc93c" /><path d="M6 2h5v12.900A6 6 0 0 1 6 9Z" fill="#ffde86" /><path d="M10.500 14h3v4h-3Z" fill="#d99a06" /><rect x="6.500" y="18" width="11" height="4" rx="1" fill="#8b5a3a" /></>,
  lens: <><path d="m15 15 7 7" stroke="#8b5a3a" strokeWidth="3.600" strokeLinecap="round" /><circle cx="10" cy="10" r="7.500" fill="#d8ebfb" stroke="#3d63dd" strokeWidth="2.600" /><path d="M6.500 9a4 4 0 0 1 3-3" fill="none" stroke="#fff" strokeWidth="1.800" strokeLinecap="round" /></>,
  eye: <><path d="M1 12c3-5 7-7.500 11-7.500S20 7 23 12c-3 5-7 7.500-11 7.500S4 17 1 12Z" fill="#fff" stroke="#272a3f" strokeWidth="1.800" /><circle cx="12" cy="12" r="4.600" fill="#3d63dd" /><circle cx="12" cy="12" r="2.200" fill="#272a3f" /><circle cx="13.500" cy="10.500" r="1.100" fill="#fff" /></>,
  bulb: <><path d="M12 1.500a7.500 7.500 0 0 1 4.500 13.500c-1 .8-1.500 1.600-1.500 3H9c0-1.400-.5-2.200-1.500-3A7.500 7.500 0 0 1 12 1.500Z" fill="#ffd04f" /><path d="M9 18.500h6V21a1.500 1.500 0 0 1-1.500 1.500h-3A1.500 1.500 0 0 1 9 21Z" fill="#8a93a8" /><path d="M8 9a4 4 0 0 1 3-3.500" fill="none" stroke="#fff" strokeWidth="1.800" strokeLinecap="round" /></>,
  sprout: <><path d="M12 21v-9" stroke="#1f7a4f" strokeWidth="2.400" strokeLinecap="round" /><path d="M12 13C11 7 7 4.500 2 5c0 5 4 8.500 10 8Z" fill="#3fae6e" /><path d="M12 11c0-5 4-8 10-7.500C22 9 18 12 12 11Z" fill="#6bcf92" /><path d="M5 21.500h14" stroke="#8b5a3a" strokeWidth="3" strokeLinecap="round" /></>,
  comet: <><path d="M22 2 8 9.500l6.500 6.500Z" fill="#ffd04f" /><path d="m20 4-10 8 2 2Z" fill="#fff2c2" /><circle cx="8.500" cy="15.500" r="6.500" fill="#f26a2e" /><circle cx="7" cy="14" r="2" fill="#ff9a4d" /></>,
  crown: <><path d="m2 6 5.500 5L12 3l4.500 8L22 6l-2.500 13h-15Z" fill="#ffc93c" /><path d="M4.200 17h15.600l-.6 4H4.800Z" fill="#d99a06" /><circle cx="12" cy="13.500" r="1.800" fill="#e5484d" /></>,
  perfect: <><circle cx="12" cy="12" r="10.500" fill="#fff" stroke="#e5484d" strokeWidth="2" /><text x="12" y="16.500" textAnchor="middle" fontSize="12.500" fill="#e5484d" style={{ fontFamily: "'Patrick Hand'" }}>10</text></>,
  sudoku: <><rect x="2" y="2" width="20" height="20" rx="2.500" fill="#fff" stroke="#2d5a47" strokeWidth="2" /><path d="M2 2h10v10H2ZM12 12h10v10H12Z" fill="#bfe0cd" /><path d="M12 2v20M2 12h20" stroke="#2d5a47" strokeWidth="1.800" /><path d="M7 5v4.500M14.500 6h5M5 15h4l-2.500 4.500M17 14.800a2.200 2.200 0 1 0 .1 0" fill="none" stroke="#272a3f" strokeWidth="1.600" strokeLinecap="round" /></>,
  headphones: <><path d="M3.500 15v-3a8.500 8.500 0 0 1 17 0v3" fill="none" stroke="#272a3f" strokeWidth="2.400" /><rect x="1.500" y="13" width="6" height="9" rx="2.500" fill="#3d63dd" /><rect x="16.500" y="13" width="6" height="9" rx="2.500" fill="#3d63dd" /></>,
  flask: <><path d="M9 2h6v6l6 11a2 2 0 0 1-2 3H5a2 2 0 0 1-2-3L9 8Z" fill="#dff1ff" stroke="#0e8fa3" strokeWidth="1.600" /><path d="M6.500 14.500h11L21 20a1.500 1.500 0 0 1-1.500 2h-15A1.500 1.500 0 0 1 3 20Z" fill="#35b8c9" /><circle cx="10" cy="17.500" r="1.200" fill="#fff" /><circle cx="14" cy="19" r="1" fill="#fff" /></>,
} satisfies Record<string, ReactNode>;

export type IconName = keyof typeof ICONS;

export function Icon({ name, className = 'w-6 h-6' }: { name: IconName; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={`inline-block shrink-0 ${className}`} aria-hidden="true">
      {ICONS[name]}
    </svg>
  );
}

export function Stars({ count, className = 'w-5 h-5' }: { count: number; className?: string }) {
  return (
    <span className="inline-flex whitespace-nowrap" role="img" aria-label={`${count} trên 3 sao`}>
      {[0, 1, 2].map((i) => (
        <span key={i} className={i < count ? '' : 'grayscale opacity-25'}>
          <Icon name="star" className={className} />
        </span>
      ))}
    </span>
  );
}

/** What each subject looks like on a page of its own exercise book. */
export function SubjectGlyph({ track, className = '' }: { track: ExamTrack; className?: string }) {
  const text = { 'moet-math': '1+2', 'moet-vietnamese': 'ăâ', english: 'Abc' }[track as string];
  return (
    <svg viewBox="0 0 48 48" className={`inline-block shrink-0 ${className}`} aria-hidden="true">
      {text ? (
        <text x="24" y="33" textAnchor="middle" fontSize={text.length === 2 ? 30 : 24} fontWeight="800" fill="currentColor" style={{ fontFamily: "'Baloo 2'" }}>
          {text}
        </text>
      ) : track === 'timo' ? (
        <g fill="none" stroke="currentColor" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round">
          <path d="M8 38 24 9l16 29ZM16 24h16M24 9v29" />
        </g>
      ) : (
        <g strokeLinejoin="round" stroke="currentColor" strokeWidth="3.5">
          <path d="m24 7 15 8.500v17L24 41 9 32.500v-17Z" fill="none" />
          <path d="m9 15.5 15 8.5 15-8.500M24 24v17" fill="none" />
        </g>
      )}
    </svg>
  );
}
