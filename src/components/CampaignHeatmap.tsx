import React from 'react';
import type { Habit } from '../types/spartan';
import { getActiveHabitsForDate, getLastNDays } from '../utils/spartanLogic';

interface CampaignHeatmapProps {
  todayStr: string;
  habits: Habit[];
  completions: Record<string, string[]>;
  forgedDates: string[];
  onSelectDate?: (dateStr: string) => void;
}

export const CampaignHeatmap: React.FC<CampaignHeatmapProps> = ({
  todayStr,
  habits,
  completions,
  forgedDates,
  onSelectDate,
}) => {
  const days = getLastNDays(todayStr, 28);

  return (
    <section
      aria-labelledby="heatmap-heading"
      className="rounded-xl border border-[#DFD9CE] bg-white p-5"
    >
      <div className="flex items-baseline justify-between gap-2">
        <h2
          id="heatmap-heading"
          className="font-display text-xl font-bold tracking-tight text-[#191714]"
        >
          28-Day Phalanx Log
        </h2>
        <span className="font-mono-tabular text-xs text-[#5C564E]">Last 4 weeks</span>
      </div>

      <div className="mt-4 grid grid-cols-7 gap-2" role="grid" aria-label="28-day habit completion grid">
        {days.map((d) => {
          const active = getActiveHabitsForDate(habits, d);
          const done = completions[d] || [];
          const completedCount = active.filter((h) => done.includes(h.id)).length;
          const totalCount = active.length;
          const ratio = totalCount > 0 ? completedCount / totalCount : 0;
          const isToday = d === todayStr;
          const forged = forgedDates.includes(d) || habits.some((h) => h.createdDate === d);

          let cellStyle = 'border-[#E6E1D6] bg-[#F5F2EB] text-[#736C62]';
          let stateLabel = 'No completions';

          if (totalCount > 0 && ratio === 1) {
            cellStyle = 'border-[#1F6E43] bg-[#1F6E43] text-white';
            stateLabel = 'Full sweep';
          } else if (ratio >= 0.5) {
            cellStyle = 'border-[#B47B2B] bg-[#D49A45] text-[#191714]';
            stateLabel = 'Partial sweep';
          } else if (completedCount > 0) {
            cellStyle = 'border-[#D9A7A7] bg-[#F4D9D9] text-[#6B1D1E]';
            stateLabel = 'Started';
          }

          return (
            <button
              key={d}
              type="button"
              onClick={() => onSelectDate?.(d)}
              title={`${d}: ${completedCount}/${totalCount} completed${forged ? ' (New habit forged)' : ''}`}
              aria-label={`${d}: ${stateLabel}, ${completedCount} of ${totalCount} habits`}
              className={`relative flex aspect-square items-center justify-center rounded-md border font-mono-tabular text-[11px] font-semibold transition-transform hover:scale-105 cursor-pointer ${cellStyle} ${
                isToday ? 'ring-2 ring-[#9E2A2B] ring-offset-1' : ''
              }`}
            >
              {Number(d.slice(-2))}
            </button>
          );
        })}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#EFECE4] pt-3 text-[11px] text-[#5C564E]">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 rounded-xs border border-[#E6E1D6] bg-[#F5F2EB]" aria-hidden="true" />
            Rest
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 rounded-xs bg-[#D49A45]" aria-hidden="true" />
            Partial
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 rounded-xs bg-[#1F6E43]" aria-hidden="true" />
            Full Sweep
          </span>
        </div>
        <span className="font-medium text-[#9E2A2B]">Crimson outline = Today</span>
      </div>
    </section>
  );
};
