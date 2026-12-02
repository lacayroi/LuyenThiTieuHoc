import React from 'react';
import type { DiagramSpec } from '../types/exam';

interface DiagramRendererProps {
  spec: DiagramSpec;
}

export const DiagramRenderer: React.FC<DiagramRendererProps> = ({ spec }) => {
  switch (spec.kind) {
    case 'triangle-count': {
      if (spec.variant === 'split-4') {
        // Large triangle with 3 internal segments from top vertex -> 4 base segments => 1+2+3+4 = 10 triangles
        return (
          <div className="my-3 flex justify-center">
            <svg viewBox="0 0 260 155" className="w-60 h-36 rounded-xl bg-sky-50/70 border border-sky-100 p-2">
              <polygon points="130,15 25,138 235,138" fill="#ffffff" stroke="#0284c7" strokeWidth="2.5" />
              <line x1="130" y1="15" x2="77.5" y2="138" stroke="#0284c7" strokeWidth="2" />
              <line x1="130" y1="15" x2="130" y2="138" stroke="#0284c7" strokeWidth="2" />
              <line x1="130" y1="15" x2="182.5" y2="138" stroke="#0284c7" strokeWidth="2" />
              <circle cx="130" cy="15" r="3" fill="#0369a1" />
            </svg>
          </div>
        );
      }
      if (spec.variant === 'nested-3') {
        // Triangle split into 2 rows x 3 columns = 2 * (1+2+3) = 12 triangles
        return (
          <div className="my-3 flex justify-center">
            <svg viewBox="0 0 260 155" className="w-60 h-36 rounded-xl bg-sky-50/70 border border-sky-100 p-2">
              <polygon points="130,15 25,138 235,138" fill="#ffffff" stroke="#0284c7" strokeWidth="2.5" />
              <line x1="77.5" y1="76.5" x2="182.5" y2="76.5" stroke="#0284c7" strokeWidth="2" />
              <line x1="130" y1="15" x2="95" y2="138" stroke="#0284c7" strokeWidth="2" />
              <line x1="130" y1="15" x2="165" y2="138" stroke="#0284c7" strokeWidth="2" />
            </svg>
          </div>
        );
      }
      // star-grid: triangle with 2 rays from apex -> 1+2+3 = 6 triangles
      return (
        <div className="my-3 flex justify-center">
          <svg viewBox="0 0 260 155" className="w-60 h-36 rounded-xl bg-sky-50/70 border border-sky-100 p-2">
            <polygon points="130,15 25,138 235,138" fill="#ffffff" stroke="#0284c7" strokeWidth="2.5" />
            <line x1="130" y1="15" x2="95" y2="138" stroke="#0284c7" strokeWidth="2" />
            <line x1="130" y1="15" x2="165" y2="138" stroke="#0284c7" strokeWidth="2" />
          </svg>
        </div>
      );
    }

    case 'rectangle-dim':
      return (
        <div className="my-3 flex justify-center">
          <svg viewBox="0 0 280 150" className="w-68 h-36 rounded-xl bg-emerald-50/60 border border-emerald-100 p-2">
            <rect x="45" y="25" width="180" height="90" rx="2" fill="#ffffff" stroke="#059669" strokeWidth="2.5" />
            {spec.splitNote && (
              <line x1="135" y1="25" x2="135" y2="115" stroke="#059669" strokeWidth="1.5" strokeDasharray="5 4" />
            )}
            <text x="135" y="136" textAnchor="middle" className="fill-emerald-800 text-[13px] font-bold">
              {spec.widthLabel}
            </text>
            <text x="242" y="75" textAnchor="middle" className="fill-emerald-800 text-[13px] font-bold">
              {spec.heightLabel}
            </text>
          </svg>
        </div>
      );

    case 'square-grid': {
      const cellSize = 30;
      const w = spec.cols * cellSize + 20;
      const h = spec.rows * cellSize + 20;
      const cells: React.ReactNode[] = [];
      let count = 0;
      for (let r = 0; r < spec.rows; r++) {
        for (let c = 0; c < spec.cols; c++) {
          count++;
          const isShaded = spec.shaded !== undefined && count <= spec.shaded;
          cells.push(
            <rect
              key={`${r}-${c}`}
              x={10 + c * cellSize}
              y={10 + r * cellSize}
              width={cellSize}
              height={cellSize}
              fill={isShaded ? '#38bdf8' : '#ffffff'}
              stroke="#0284c7"
              strokeWidth="2"
            />
          );
        }
      }
      return (
        <div className="my-3 flex justify-center">
          <svg viewBox={`0 0 ${w} ${h}`} className="max-w-[240px] max-h-40 rounded-xl bg-sky-50/70 border border-sky-100 p-2">
            {cells}
          </svg>
        </div>
      );
    }

    case 'clock': {
      const minuteAngle = (spec.minute / 60) * 360 - 90;
      const hourAngle = ((spec.hour % 12) + spec.minute / 60) * 30 - 90;
      const hx = 70 + 28 * Math.cos((hourAngle * Math.PI) / 180);
      const hy = 70 + 28 * Math.sin((hourAngle * Math.PI) / 180);
      const mx = 70 + 40 * Math.cos((minuteAngle * Math.PI) / 180);
      const my = 70 + 40 * Math.sin((minuteAngle * Math.PI) / 180);
      return (
        <div className="my-3 flex justify-center">
          <svg viewBox="0 0 140 140" className="w-36 h-36 rounded-xl bg-amber-50/70 border border-amber-100 p-1">
            <circle cx="70" cy="70" r="56" fill="#ffffff" stroke="#d97706" strokeWidth="3" />
            {[12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((num, idx) => {
              const ang = ((idx * 30 - 90) * Math.PI) / 180;
              const tx = 70 + 44 * Math.cos(ang);
              const ty = 74 + 44 * Math.sin(ang);
              return (
                <text key={num} x={tx} y={ty} textAnchor="middle" className="fill-slate-700 text-[11px] font-bold">
                  {num}
                </text>
              );
            })}
            <line x1="70" y1="70" x2={hx} y2={hy} stroke="#1e293b" strokeWidth="4" strokeLinecap="round" />
            <line x1="70" y1="70" x2={mx} y2={my} stroke="#0284c7" strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="70" cy="70" r="4" fill="#d97706" />
          </svg>
        </div>
      );
    }

    case 'fraction-bar': {
      const barW = 240;
      const segW = barW / spec.total;
      return (
        <div className="my-3 flex flex-col items-center gap-1">
          <svg viewBox="0 0 260 54" className="w-64 h-14 rounded-xl bg-indigo-50/60 border border-indigo-100 p-1">
            {Array.from({ length: spec.total }).map((_, i) => (
              <rect
                key={i}
                x={10 + i * segW}
                y={10}
                width={segW}
                height={34}
                fill={i < spec.shaded ? '#6366f1' : '#ffffff'}
                stroke="#4338ca"
                strokeWidth="2"
              />
            ))}
          </svg>
          {spec.label && <span className="text-xs font-medium text-slate-500">{spec.label}</span>}
        </div>
      );
    }

    case 'triangle-ratio':
      return (
        <div className="my-3 flex justify-center">
          <svg viewBox="0 0 260 165" className="w-64 h-40 rounded-xl bg-violet-50/60 border border-violet-100 p-2">
            <polygon points="120,20 35,140 225,140" fill="#ffffff" stroke="#7c3aed" strokeWidth="2.5" />
            <polygon points="120,20 92,60 146,50" fill="#ddd6fe" stroke="#7c3aed" strokeWidth="1.8" />
            <line x1="92" y1="60" x2="225" y2="140" stroke="#a78bfa" strokeWidth="1.5" strokeDasharray="4 4" />
            <text x="120" y="14" textAnchor="middle" className="fill-violet-900 text-[12px] font-bold">A</text>
            <text x="23" y="146" textAnchor="middle" className="fill-violet-900 text-[12px] font-bold">B</text>
            <text x="236" y="146" textAnchor="middle" className="fill-violet-900 text-[12px] font-bold">C</text>
            <text x="76" y="58" textAnchor="middle" className="fill-violet-800 text-[11px] font-bold">M ({spec.amRatio})</text>
            <text x="172" y="48" textAnchor="middle" className="fill-violet-800 text-[11px] font-bold">N ({spec.anRatio})</text>
          </svg>
        </div>
      );

    case 'path-grid': {
      const cell = 36;
      const w = spec.cols * cell + 50;
      const h = spec.rows * cell + 50;
      const lines: React.ReactNode[] = [];
      for (let r = 0; r <= spec.rows; r++) {
        lines.push(
          <line
            key={`r-${r}`}
            x1={25}
            y1={25 + r * cell}
            x2={25 + spec.cols * cell}
            y2={25 + r * cell}
            stroke="#0284c7"
            strokeWidth="2"
          />
        );
      }
      for (let c = 0; c <= spec.cols; c++) {
        lines.push(
          <line
            key={`c-${c}`}
            x1={25 + c * cell}
            y1={25}
            x2={25 + c * cell}
            y2={25 + spec.rows * cell}
            stroke="#0284c7"
            strokeWidth="2"
          />
        );
      }
      return (
        <div className="my-3 flex justify-center">
          <svg viewBox={`0 0 ${w} ${h}`} className="max-w-[260px] max-h-44 rounded-xl bg-sky-50/70 border border-sky-100 p-2">
            {lines}
            <circle cx={25} cy={25 + spec.rows * cell} r="5" fill="#16a34a" />
            <text x={14} y={29 + spec.rows * cell} className="fill-green-700 text-[12px] font-extrabold">A</text>
            <circle cx={25 + spec.cols * cell} cy={25} r="5" fill="#e11d48" />
            <text x={33 + spec.cols * cell} y={29} className="fill-rose-600 text-[12px] font-extrabold">B</text>
          </svg>
        </div>
      );
    }

    case 'balance-scale':
      return (
        <div className="my-3 flex justify-center">
          <svg viewBox="0 0 280 110" className="w-72 h-28 rounded-xl bg-amber-50/60 border border-amber-100 p-2">
            <line x1="140" y1="22" x2="140" y2="95" stroke="#92400e" strokeWidth="3" />
            <line x1="100" y1="95" x2="180" y2="95" stroke="#92400e" strokeWidth="4" strokeLinecap="round" />
            <line x1="50" y1="30" x2="230" y2="30" stroke="#b45309" strokeWidth="3" strokeLinecap="round" />
            <rect x="20" y="38" width="90" height="32" rx="8" fill="#ffffff" stroke="#d97706" strokeWidth="2" />
            <rect x="170" y="38" width="90" height="32" rx="8" fill="#ffffff" stroke="#d97706" strokeWidth="2" />
            <text x="65" y="58" textAnchor="middle" className="fill-amber-900 text-[12px] font-bold">{spec.left}</text>
            <text x="215" y="58" textAnchor="middle" className="fill-amber-900 text-[12px] font-bold">{spec.right}</text>
          </svg>
        </div>
      );
  }
};
