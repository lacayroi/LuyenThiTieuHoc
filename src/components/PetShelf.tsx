import { useState } from 'react';
import { Character } from '../art/Character';
import { Icon } from '../art/Icons';
import { PETS } from '../data/pets';

interface PetShelfProps {
  stars: number;
  activeId: string;
  onChoose: (id: string) => void;
}

/** Companions the child unlocks with stars; the chosen one appears everywhere in the app. */
export function PetShelf({ stars, activeId, onChoose }: PetShelfProps) {
  const [showAll, setShowAll] = useState(false);
  const next = PETS.find((p) => p.stars > stars);
  const nextIndex = next ? PETS.indexOf(next) : PETS.length;
  const visible = showAll ? PETS : PETS.slice(0, Math.max(6, nextIndex + 1));
  const from = PETS[nextIndex - 1].stars;

  return (
    <section>
      <div className="flex items-end justify-between mb-2.5 px-1">
        <h2 className="font-display font-extrabold text-2xl text-ink">
          <span className="marker">Bạn đồng hành</span>
        </h2>
        <span className="font-hand text-xl text-slate-500">
          {nextIndex}/{PETS.length} bạn
        </span>
      </div>
      <div className="sheet p-4">
        {next && (
          <div className="mb-4">
            <p className="flex items-center gap-1.5 font-display font-bold text-slate-700">
              <Icon name="star" className="w-5 h-5" />
              Còn {next.stars - stars} sao nữa là gặp bạn mới!
            </p>
            <div className="mt-1.5 h-3 rounded-full bg-slate-100 overflow-hidden">
              <div className="h-full rounded-full bg-sun" style={{ width: `${((stars - from) / (next.stars - from)) * 100}%` }} />
            </div>
          </div>
        )}
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
          {visible.map((p) => {
            const locked = p.stars > stars;
            const on = p.id === activeId;
            return (
              <button
                key={p.id}
                type="button"
                disabled={locked}
                aria-pressed={on}
                aria-label={locked ? `Bạn bí mật, cần ${p.stars} sao` : p.name}
                onClick={() => onChoose(p.id)}
                className={`rounded-2xl border-2 pt-2 pb-1.5 flex flex-col items-center transition ${
                  on ? 'border-leaf bg-[#e6f5ee] shadow-[0_3px_0_0_var(--color-leaf)]' : locked ? 'border-dashed border-line' : 'border-line bg-white cursor-pointer hover:border-leaf'
                }`}
              >
                <Character id={p.id} locked={locked} mood={on ? 'cheer' : 'happy'} className="w-16 h-[76px]" />
                <span className={`mt-1 text-sm font-display font-bold ${on ? 'text-leaf-dark' : 'text-slate-600'}`}>
                  {locked ? (
                    <span className="inline-flex items-center gap-1">
                      <Icon name="star" className="w-3.5 h-3.5" /> {p.stars}
                    </span>
                  ) : (
                    p.name
                  )}
                </span>
              </button>
            );
          })}
        </div>
        {visible.length < PETS.length && (
          <button type="button" onClick={() => setShowAll(true)} className="mt-3 w-full py-2 font-display font-bold text-sm text-slate-500 cursor-pointer">
            Xem tất cả {PETS.length} bạn
          </button>
        )}
      </div>
    </section>
  );
}
