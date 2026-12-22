import { createContext, useContext, type ReactNode } from 'react';
import { Character, type Mood } from '../art/Character';

/** The companion the child has chosen; "owl" is Cú Tí, the app's own mascot. */
export const PetContext = createContext('owl');

export function Mascot({ size = 56, mood = 'happy', bust = true, id, className = '' }: { size?: number; mood?: Mood; bust?: boolean; id?: string; className?: string }) {
  const pet = useContext(PetContext);
  return (
    <span className={`inline-block shrink-0 ${className}`} style={{ width: size, height: bust ? size : size * 1.19 }}>
      <Character id={id ?? pet} mood={mood} bust={bust} className="w-full h-full" />
    </span>
  );
}

/** Mascot with a hand-written speech bubble. */
export function MascotSays({ children, mood = 'happy', size = 56 }: { children: ReactNode; mood?: Mood; size?: number }) {
  return (
    <div className="flex items-end gap-2.5">
      <Mascot size={size} mood={mood} bust={false} />
      <div className="relative mb-4 sheet px-4 py-2.5 font-hand text-xl leading-snug text-ink">
        <span className="absolute -left-[9px] bottom-3 w-4 h-4 bg-white border-l-2 border-b-2 border-line rotate-45" />
        <span className="relative">{children}</span>
      </div>
    </div>
  );
}
