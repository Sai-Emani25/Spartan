import React from 'react';
import { ArchiveRestore, Trash2 } from 'lucide-react';
import type {
  BodyMuscleStat,
  Habit,
  SixFormScores,
  SpartanRank,
  SpartanState,
} from '../types/spartan';
import {
  computeHabitStreak,
  DIFFICULTY_CONFIG,
  formatXpNumber,
  getTotalCompletionsCount,
} from '../utils/spartanLogic';
import { SixFormDatagram } from './SixFormDatagram';
import { BodyStrengthChart } from './BodyStrengthChart';
import { CampaignHeatmap } from './CampaignHeatmap';

interface CampaignViewProps {
  todayStr: string;
  state: SpartanState;
  rank: SpartanRank;
  campaignStreak: number;
  sixForms: SixFormScores;
  bodyChart: BodyMuscleStat[];
  onArchiveHabit: (habitId: string) => void;
  onDeleteHabit: (habitId: string) => void;
}

export const CampaignView: React.FC<CampaignViewProps> = ({
  todayStr,
  state,
  rank,
  campaignStreak,
  sixForms,
  bodyChart,
  onArchiveHabit,
  onDeleteHabit,
}) => {
  const activeHabits = state.habits.filter((h) => !h.archived);
  const archivedHabits = state.habits.filter((h) => h.archived);
  const totalCompletions = getTotalCompletionsCount(state);

  const countHabitCompletions = (habit: Habit) =>
    Object.values(state.completions).reduce(
      (acc, ids) => acc + (ids.includes(habit.id) ? 1 : 0),
      0
    );

  return (
    <div className="space-y-6">
      {/* Campaign Progress Header Strip */}
      <section
        aria-labelledby="campaign-progress-heading"
        className="rounded-xl border border-[#2D2A26] bg-[#191714] p-5 text-[#F6F3EC] sm:p-6"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-4">
          <div>
            <p className="font-mono-tabular text-xs font-medium text-[#D49A45]">
              Tier {rank.level} of {rank.totalTiers} · {formatXpNumber(state.xp)} XP
            </p>
            <h1
              id="campaign-progress-heading"
              className="font-display mt-0.5 text-3xl font-bold tracking-tight text-white"
            >
              {rank.title} Campaign Progress
            </h1>
            <p className="mt-0.5 text-xs text-[#C2BAB0]">{rank.subtitle}</p>
          </div>
          <div className="font-mono-tabular text-xs text-[#D49A45]">
            {rank.nextTitle
              ? `${formatXpNumber(rank.xpForNextRank)} XP to ${rank.nextTitle}`
              : 'Max Rank Achieved'}
          </div>
        </div>

        <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-[#2E2A25]">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#9E2A2B] to-[#D49A45] transition-all duration-200"
            style={{ width: `${rank.progressPercent}%` }}
          />
        </div>

        <div className="mt-5 grid grid-cols-2 divide-y divide-[#2E2A25] border-t border-[#2E2A25] pt-4 sm:grid-cols-4 sm:divide-x sm:divide-y-0">
          <div className="py-2 sm:px-3 sm:py-0">
            <p className="font-mono-tabular text-xl font-semibold text-white">
              {sixForms.overall}/100
            </p>
            <p className="text-xs text-[#B5AEA4]">6-Form Index</p>
          </div>
          <div className="py-2 sm:px-3 sm:py-0">
            <p className="font-mono-tabular text-xl font-semibold text-white">
              {campaignStreak}d
            </p>
            <p className="text-xs text-[#B5AEA4]">Phalanx Streak</p>
          </div>
          <div className="py-2 sm:px-3 sm:py-0">
            <p className="font-mono-tabular text-xl font-semibold text-white">
              {totalCompletions}
            </p>
            <p className="text-xs text-[#B5AEA4]">Lifetime Check-ins</p>
          </div>
          <div className="py-2 sm:px-3 sm:py-0">
            <p className="font-mono-tabular text-xl font-semibold text-white">
              {state.forgedDates.length}
            </p>
            <p className="text-xs text-[#B5AEA4]">Forged Days</p>
          </div>
        </div>
      </section>

      {/* 6-Form Spartan Datagram */}
      <SixFormDatagram
        scores={sixForms}
        emotionalStrikeCount={state.emotionalStrikeCount}
        hardshipCompletions={state.hardshipCompletions}
      />

      {/* Body Strength Head-to-Toe Chart + 28-Day Heatmap */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <BodyStrengthChart stats={bodyChart} bodyScore={sixForms.body} />
        </div>
        <div className="lg:col-span-5">
          <CampaignHeatmap
            todayStr={todayStr}
            habits={state.habits}
            completions={state.completions}
            forgedDates={state.forgedDates}
          />
        </div>
      </div>

      {/* Forged Habits Roster */}
      <section
        aria-labelledby="roster-table-heading"
        className="rounded-xl border border-[#DFD9CE] bg-white p-5 sm:p-6"
      >
        <h2
          id="roster-table-heading"
          className="font-display text-2xl font-bold text-[#191714]"
        >
          Forged Habits ({activeHabits.length} Active / {archivedHabits.length} Retired)
        </h2>

        {state.habits.length === 0 ? (
          <div className="py-10 text-center">
            <p className="text-sm font-semibold text-[#191714]">No habits recorded yet</p>
            <p className="mt-1 text-xs text-[#5C564E]">
              Head to Today to forge your first habit, or import an existing Spartan JSON file.
            </p>
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#E2DDD2] text-xs font-semibold text-[#5C564E]">
                  <th className="py-2.5 pr-4">Habit</th>
                  <th className="px-3 py-2.5">Strength Form</th>
                  <th className="px-3 py-2.5">Tier</th>
                  <th className="px-3 py-2.5">Forged On</th>
                  <th className="px-3 py-2.5 text-right">Streak</th>
                  <th className="px-3 py-2.5 text-right">Check-ins</th>
                  <th className="py-2.5 pl-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFECE4]">
                {state.habits.map((habit) => {
                  const streak = computeHabitStreak(habit.id, state.completions, todayStr);
                  const count = countHabitCompletions(habit);
                  return (
                    <tr
                      key={habit.id}
                      className={habit.archived ? 'bg-[#FAF8F4] text-[#736C62]' : ''}
                    >
                      <td className="py-3 pr-4 font-semibold text-[#191714]">
                        {habit.title}
                        {habit.archived && (
                          <span className="ml-2 text-xs font-normal text-[#736C62]">
                            (Retired)
                          </span>
                        )}
                      </td>
                      <td className="px-3 py-3 text-xs text-[#4F4A42]">
                        {habit.category}
                        {habit.category === 'Body' && habit.muscleGroup
                          ? ` · ${habit.cadence === 'weekly' ? 'Weekly' : 'Daily'} (${habit.muscleGroup})`
                          : ''}
                      </td>
                      <td className="px-3 py-3 text-xs text-[#4F4A42]">
                        {DIFFICULTY_CONFIG[habit.difficulty].label}
                      </td>
                      <td className="font-mono-tabular px-3 py-3 text-xs text-[#5C564E]">
                        {habit.createdDate}
                      </td>
                      <td className="font-mono-tabular px-3 py-3 text-right text-xs font-semibold">
                        {streak}d
                      </td>
                      <td className="font-mono-tabular px-3 py-3 text-right text-xs font-semibold">
                        {count}
                      </td>
                      <td className="py-3 pl-3 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => onArchiveHabit(habit.id)}
                            aria-label={
                              habit.archived
                                ? `Restore "${habit.title}"`
                                : `Retire "${habit.title}"`
                            }
                            className="inline-flex min-h-[34px] items-center gap-1 rounded-md border border-[#DFD9CE] px-2.5 py-1 text-xs font-medium text-[#191714] hover:border-[#9E2A2B] cursor-pointer"
                          >
                            {habit.archived ? (
                              <>
                                <ArchiveRestore className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Restore</span>
                              </>
                            ) : (
                              <span>Retire</span>
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteHabit(habit.id)}
                            aria-label={`Delete "${habit.title}"`}
                            className="flex h-8 w-8 items-center justify-center rounded-md text-[#736C62] hover:bg-[#FDF1F1] hover:text-[#9E2A2B] cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
