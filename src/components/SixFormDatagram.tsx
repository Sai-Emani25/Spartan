import React from 'react';
import type { SixFormScores } from '../types/spartan';

interface SixFormDatagramProps {
  scores: SixFormScores;
  emotionalStrikeCount: number;
  hardshipCompletions: number;
}

interface AxisSpec {
  key: keyof Pick<SixFormScores, 'body' | 'mental' | 'will' | 'spiritual' | 'emotional' | 'spartan'>;
  label: string;
  angleDeg: number;
  detail: (s: SixFormScores, strikes: number, hardship: number) => string;
}

const AXES: AxisSpec[] = [
  {
    key: 'body',
    label: 'Body',
    angleDeg: -90,
    detail: (s) => `${s.body}/100 · Head-to-toe muscle training`,
  },
  {
    key: 'mental',
    label: 'Mental',
    angleDeg: -30,
    detail: (s, _st, hardship) =>
      `${s.mental}/100 · ${hardship} hardship mode check-ins`,
  },
  {
    key: 'will',
    label: 'Will Power',
    angleDeg: 30,
    detail: (s) => `${s.will}/100 · ${s.willConsistencyRate}% full-sweep consistency`,
  },
  {
    key: 'spiritual',
    label: 'Spiritual',
    angleDeg: 90,
    detail: (s) => `${s.spiritual}% · Devotion meter (caps at 100%)`,
  },
  {
    key: 'emotional',
    label: 'Emotional',
    angleDeg: 150,
    detail: (s, strikes) =>
      `${s.emotional}/100 · ${s.restraintRate}% restraint (${strikes} strikes used)`,
  },
  {
    key: 'spartan',
    label: 'Spartan',
    angleDeg: 210,
    detail: (s) => `${s.spartan}/100 · ${s.spartanTaskCount} loyalty & people tasks`,
  },
];

function polarPoint(cx: number, cy: number, radius: number, angleDeg: number): [number, number] {
  const rad = (angleDeg * Math.PI) / 180;
  return [cx + radius * Math.cos(rad), cy + radius * Math.sin(rad)];
}

export const SixFormDatagram: React.FC<SixFormDatagramProps> = ({
  scores,
  emotionalStrikeCount,
  hardshipCompletions,
}) => {
  const cx = 180;
  const cy = 165;
  const maxR = 104;
  const rings = [25, 50, 75, 100];

  const valuePoints = AXES.map((axis) => {
    const val = Math.max(4, scores[axis.key]); // minimum 4px visibility dot at center
    const r = (val / 100) * maxR;
    return polarPoint(cx, cy, r, axis.angleDeg);
  });

  const polygonPoints = valuePoints.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');

  return (
    <section
      aria-labelledby="six-form-datagram-heading"
      className="rounded-xl border border-[#DFD9CE] bg-white p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#EFECE4] pb-4">
        <div>
          <h2
            id="six-form-datagram-heading"
            className="font-display text-2xl font-bold tracking-tight text-[#191714]"
          >
            6-Form Spartan Datagram
          </h2>
          <p className="mt-0.5 text-xs text-[#5C564E]">
            Balanced strength profile across Body, Mental, Will Power, Spiritual, Emotional, and Spartan brotherhood.
          </p>
        </div>
        <div className="font-mono-tabular text-sm font-semibold text-[#9E2A2B]">
          Index: {scores.overall} / 100
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
        {/* Hexagonal SVG Radar */}
        <div className="flex justify-center lg:col-span-6">
          <svg
            viewBox="0 0 360 330"
            className="w-full max-w-[360px]"
            role="img"
            aria-label={`Hexagonal 6-Form Spartan Datagram: Body ${scores.body}, Mental ${scores.mental}, Will Power ${scores.will}, Spiritual ${scores.spiritual}, Emotional ${scores.emotional}, Spartan ${scores.spartan}`}
          >
            {/* Concentric Hex Rings */}
            {rings.map((pct) => {
              const r = (pct / 100) * maxR;
              const pts = AXES.map((a) => polarPoint(cx, cy, r, a.angleDeg))
                .map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`)
                .join(' ');
              return (
                <polygon
                  key={pct}
                  points={pts}
                  fill={pct === 100 ? '#FAF8F4' : 'none'}
                  stroke="#E2DDD2"
                  strokeWidth={pct === 100 ? 1.5 : 1}
                />
              );
            })}

            {/* Axis Spokes */}
            {AXES.map((axis) => {
              const [x2, y2] = polarPoint(cx, cy, maxR, axis.angleDeg);
              return (
                <line
                  key={axis.key}
                  x1={cx}
                  y1={cy}
                  x2={x2}
                  y2={y2}
                  stroke="#E2DDD2"
                  strokeWidth={1}
                />
              );
            })}

            {/* Data Polygon */}
            <polygon
              points={polygonPoints}
              fill="rgba(158, 42, 43, 0.18)"
              stroke="#9E2A2B"
              strokeWidth={2.2}
              strokeLinejoin="round"
            />

            {/* Vertex Nodes */}
            {valuePoints.map(([x, y], idx) => (
              <circle
                key={AXES[idx].key}
                cx={x}
                cy={y}
                r={4}
                fill="#191714"
                stroke="#D49A45"
                strokeWidth={1.8}
              />
            ))}

            {/* Axis Labels */}
            {AXES.map((axis) => {
              const labelR = maxR + 26;
              const [lx, ly] = polarPoint(cx, cy, labelR, axis.angleDeg);
              const val = scores[axis.key];
              const anchor =
                Math.abs(lx - cx) < 12 ? 'middle' : lx > cx ? 'start' : 'end';
              return (
                <g key={`lbl_${axis.key}`}>
                  <text
                    x={lx}
                    y={ly - 3}
                    textAnchor={anchor}
                    className="fill-[#191714] text-[11px] font-semibold"
                    style={{ fontFamily: 'var(--font-sans)' }}
                  >
                    {axis.label}
                  </text>
                  <text
                    x={lx}
                    y={ly + 11}
                    textAnchor={anchor}
                    className="fill-[#8A5A19] text-[10px] font-semibold"
                    style={{ fontFamily: 'var(--font-mono)' }}
                  >
                    {val}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* 6-Form Breakdown List */}
        <div className="divide-y divide-[#EFECE4] lg:col-span-6">
          {AXES.map((axis) => {
            const val = scores[axis.key];
            return (
              <div key={axis.key} className="py-3 first:pt-0 last:pb-0">
                <div className="flex items-center justify-between gap-2 text-sm">
                  <span className="font-semibold text-[#191714]">{axis.label}</span>
                  <span className="font-mono-tabular text-xs font-semibold text-[#191714]">
                    {val}%
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-[#5C564E]">
                  {axis.detail(scores, emotionalStrikeCount, hardshipCompletions)}
                </p>
                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#EFECE4]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#9E2A2B] to-[#D49A45] transition-all duration-200"
                    style={{ width: `${val}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
