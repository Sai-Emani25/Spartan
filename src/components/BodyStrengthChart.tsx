import React from 'react';
import type { BodyMuscleStat } from '../types/spartan';

interface BodyStrengthChartProps {
  stats: BodyMuscleStat[];
  bodyScore: number;
}

export const BodyStrengthChart: React.FC<BodyStrengthChartProps> = ({
  stats,
  bodyScore,
}) => {
  const trainedGroups = stats.filter((s) => s.completions > 0).length;
  const totalBodyCompletions = stats.reduce((acc, s) => acc + s.completions, 0);

  return (
    <section
      aria-labelledby="body-chart-heading"
      className="rounded-xl border border-[#DFD9CE] bg-white p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#EFECE4] pb-4">
        <div>
          <h2
            id="body-chart-heading"
            className="font-display text-2xl font-bold tracking-tight text-[#191714]"
          >
            Body Strength · Head-to-Toe Chart
          </h2>
          <p className="mt-0.5 text-xs text-[#5C564E]">
            Every daily or weekly Body Strength habit builds the targeted muscle region and powers the Body axis of your datagram.
          </p>
        </div>
        <div className="font-mono-tabular text-xs font-semibold text-[#8A5A19]">
          Body Score: {bodyScore}/100 · {trainedGroups}/10 regions · {totalBodyCompletions} sets logged
        </div>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        {stats.map((item) => (
          <div
            key={item.muscleGroup}
            className="rounded-lg border border-[#EFECE4] bg-[#FAF8F4] px-3.5 py-2.5"
          >
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-[#191714]">{item.muscleGroup}</span>
              <span className="font-mono-tabular text-[#5C564E]">
                {item.completions} done · {item.strengthScore}%
              </span>
            </div>
            <div
              className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#E8E3D9]"
              role="progressbar"
              aria-valuenow={item.strengthScore}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={`${item.muscleGroup} strength`}
            >
              <div
                className={`h-full rounded-full transition-all duration-200 ${
                  item.strengthScore >= 70
                    ? 'bg-[#1F6E43]'
                    : item.strengthScore > 0
                      ? 'bg-[#9E2A2B]'
                      : 'bg-transparent'
                }`}
                style={{ width: `${item.strengthScore}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
