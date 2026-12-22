import { Delete } from 'lucide-react';

interface NumberPadProps {
  value: string;
  onChange: (next: string) => void;
  /** Extra key for the answer: "/" for fractions, "," for decimals */
  extraKey: '/' | ',';
}

/** Big on-screen keys for touch devices, so the system keyboard does not hide the question. */
export function NumberPad({ value, onChange, extraKey }: NumberPadProps) {
  const keyClass = 'btn3d btn3d-white h-13 font-display font-extrabold text-2xl select-none';
  return (
    <div className="grid grid-cols-3 gap-2.5 max-w-md" role="group" aria-label="Bàn phím số">
      {['1', '2', '3', '4', '5', '6', '7', '8', '9', extraKey, '0'].map((k) => (
        <button key={k} type="button" className={keyClass} onClick={() => onChange(value + k)}>
          {k}
        </button>
      ))}
      <button type="button" aria-label="Xoá một chữ số" className={`${keyClass} flex items-center justify-center`} onClick={() => onChange(value.slice(0, -1))}>
        <Delete className="w-6 h-6 text-pen" />
      </button>
    </div>
  );
}
