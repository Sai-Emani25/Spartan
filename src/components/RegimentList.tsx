import React, { useState } from 'react';
import { Archive, Check, ShieldCheck, Trash2 } from 'lucide-react';
import type { SpartanState } from '../types/spartan';
import {
  computeHabitStreak,
  DIFFICULTY_CONFIG,
  formatShortDateLabel,
  FULL_SWEEP_XP,
  getActiveXpMultiplier,
  getLastNDays,
  isHabitCompletedForDate,
  shiftDate,
} from '../utils/spartanLogic';

export type RegimentFilter = 'all' | 'remaining' | 'completed';

interface RegimentListProps {
  todayStr: string;
  selectedDate: string;
  onSelectDate: (dateStr: string) => void;
  state: SpartanState;
  onToggleHabit: (habitId: string, dateStr: string) => void;
  onArchiveHabit: (habitId: string) => void;
  onDeleteHabit: (habitId: string) => void;
}

export const RegimentList: React.FC<RegimentListProps> = ({
  todayStr,
  selectedDate,
  onSelectDate,
  state,
  onToggleHabit,
  onArchiveHabit,
  onDeleteHabit,
}) => {
  const [filter, setFilter] = useState<RegimentFilter>('all');
  const weekDays = getLastNDays(todayStr, 7);

  const activeForSelectedDate = state.habits.filter(
    (h) => !h.archived && h.createdDate <= selectedDate
  );
  const completedCount = activeForSelectedDate.filter((h) =>
    isHabitCompletedForDate(h, state.completions, selectedDate)
  ).length;
  const totalCount = activeForSelectedDate.length;
  const progressPct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
  const isFullSweep = totalCount > 0 && completedCount === totalCount;

  const visibleHabits = activeForSelectedDate.filter((h) => {
    const done = isHabitCompletedForDate(h, state.completions, selectedDate);
    if (filter === 'remaining') return !done;
    if (filter === 'completed') return done;
    return true;
  });

  return (
    <section
      aria-labelledby="regiment-heading"
      className="rounded-xl border border-[#DFD9CE] bg-white p-5 sm:p-6"
    >
      {/* Header + 7-Day Date Strip */}
      <div className="flex flex-col gap-4 border-b border-[#EFECE4] pb-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2
              id="regiment-heading"
              className="font-display text-2xl font-bold tracking-tight text-[#191714]"
            >
              Daily Regiment
            </h2>
            <p className="mt-0.5 text-xs text-[#5C564E]">
              {selectedDate === todayStr
                ? 'Complete every active habit today to earn the Full Phalanx bonus.'
                : `Reviewing regiment for ${selectedDate}`}
            </p>
          </div>

          <div className="flex items-center gap-1 rounded-lg bg-[#F3EFE6] p-1">
            {(['all', 'remaining', 'completed'] as RegimentFilter[]).map((tab) => {
              const active = filter === tab;
              const label =
                tab === 'all' ? 'All' : tab === 'remaining' ? 'Remaining' : 'Done';
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setFilter(tab)}
                  aria-pressed={active}
                  className={`min-h-[34px] rounded-md px-3 py-1 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-white text-[#191714] shadow-xs'
                      : 'text-[#5C564E] hover:text-[#191714]'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        {/* 7-Day Scroller */}
        <div
          role="group"
          aria-label="Select campaign day"
          className="grid grid-cols-7 gap-1.5"
        >
          {weekDays.map((d) => {
            const { weekday, dayNum } = formatShortDateLabel(d);
            const isSelected = d === selectedDate;
            const isToday = d === todayStr;
            const dayActive = state.habits.filter((h) => !h.archived && h.createdDate <= d);
            const daySwept =
              dayActive.length > 0 &&
              dayActive.every((h) => isHabitCompletedForDate(h, state.completions, d));

            return (
              <button
                key={d}
                type="button"
                onClick={() => onSelectDate(d)}
                aria-pressed={isSelected}
                aria-label={`${weekday} ${dayNum}${isToday ? ' (Today)' : ''}${daySwept ? ', all habits complete' : ''}`}
                className={`flex min-h-[54px] flex-col items-center justify-center rounded-lg border px-1 py-1.5 transition-colors cursor-pointer ${
                  isSelected
                    ? 'border-[#191714] bg-[#191714] text-white'
                    : daySwept
                      ? 'border-[#C4DBC4] bg-[#F1F7F1] text-[#191714] hover:border-[#1F6E43]'
                      : 'border-[#E8E3D9] bg-[#FAF8F4] text-[#3D3933] hover:border-[#B47B2B]'
                }`}
              >
                <span className="text-[11px] font-medium opacity-80">
                  {isToday ? 'Today' : weekday}
                </span>
                <span className="font-mono-tabular mt-0.5 text-sm font-semibold">
                  {dayNum}
                </span>
              </button>
            );
          })}
        </div>

        {/* Daily Progress Bar */}
        <div>
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-[#191714]">
              {isFullSweep ? (
                <span className="inline-flex items-center gap-1.5 text-[#1F6E43]">
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  Full Phalanx Complete (+{FULL_SWEEP_XP} XP Bonus)
                </span>
              ) : (
                `Daily Sweep Progress · +${FULL_SWEEP_XP} XP on 100%`
              )}
            </span>
            <span className="font-mono-tabular font-semibold text-[#4F4A42]">
              {completedCount}/{totalCount} ({progressPct}%)
            </span>
          </div>
          <div
            className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#EFECE4]"
            role="progressbar"
            aria-valuenow={progressPct}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Daily habit completion progress"
          >
            <div
              className={`h-full rounded-full transition-all duration-200 ${
                isFullSweep ? 'bg-[#1F6E43]' : 'bg-[#9E2A2B]'
              }`}
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Habits List */}
      {totalCount === 0 ? (
        <div className="py-10 text-center">
          <p className="text-sm font-semibold text-[#191714]">
            No active habits for this day yet
          </p>
          <p className="mt-1 text-xs text-[#5C564E]">
            Use the Daily Habit Prompt above to forge your first habit and begin earning XP.
          </p>
        </div>
      ) : visibleHabits.length === 0 ? (
        <div className="py-8 text-center">
          <p className="text-sm font-medium text-[#5C564E]">
            No habits match the &ldquo;{filter}&rdquo; filter.
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-[#EFECE4]" data-testid="habit-regiment-list">
          {visibleHabits.map((habit) => {
            const isCheckedOnDay = (state.completions[selectedDate] || []).includes(habit.id);
            const isDoneThisPeriod = isHabitCompletedForDate(
              habit,
              state.completions,
              selectedDate
            );
            const streak = computeHabitStreak(habit.id, state.completions, selectedDate);
            const priorStreak = computeHabitStreak(
              habit.id,
              state.completions,
              shiftDate(selectedDate, -1)
            );
            const mult = getActiveXpMultiplier(state, priorStreak);
            const baseXp = DIFFICULTY_CONFIG[habit.difficulty].baseXp;
            const potentialXp = Math.round(baseXp * mult);
            const isNewToday = habit.createdDate === selectedDate;
            const isWeeklyBody = habit.category === 'Body' && habit.cadence === 'weekly';

            return (
              <li
                key={habit.id}
                className="group flex items-center justify-between gap-3 py-3.5 transition-colors"
              >
                <div className="flex min-w-0 flex-1 items-center gap-3.5">
                  <button
                    type="button"
                    onClick={() => onToggleHabit(habit.id, selectedDate)}
                    aria-pressed={isCheckedOnDay}
                    aria-label={
                      isCheckedOnDay
                        ? `Mark "${habit.title}" incomplete`
                        : `Complete "${habit.title}"`
                    }
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border transition-all duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9E2A2B] ${
                      isDoneThisPeriod
                        ? 'border-[#1F6E43] bg-[#1F6E43] text-white'
                        : 'border-[#CFC8BA] bg-[#FAF8F4] text-transparent hover:border-[#9E2A2B]'
                    }`}
                  >
                    <Check className="h-5 w-5 stroke-[2.5]" aria-hidden="true" />
                  </button>

                  <div className="min-w-0 flex-1">
                    <button
                      type="button"
                      onClick={() => onToggleHabit(habit.id, selectedDate)}
                      className="block w-full text-left cursor-pointer"
                    >
                      <span
                        className={`block truncate text-sm font-semibold transition-colors sm:text-[15px] ${
                          isDoneThisPeriod ? 'text-[#736C62] line-through' : 'text-[#191714]'
                        }`}
                      >
                        {habit.title}
                      </span>
                    </button>

                    {/* Zero-pill clean unboxed metadata */}
                    <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#5C564E]">
                      <span>
                        {habit.category}
                        {habit.category === 'Body' && habit.muscleGroup
                          ? ` (${habit.cadence === 'weekly' ? 'Weekly' : 'Daily'} · ${habit.muscleGroup})`
                          : ''}
                        {' · '}
                        {DIFFICULTY_CONFIG[habit.difficulty].label}
                      </span>
                      <span className="font-mono-tabular font-semibold text-[#8A5A19]">
                        +{potentialXp} XP{mult > 1 ? ` (${mult}x)` : ''}
                      </span>
                      {!isWeeklyBody && (
                        <span className="font-mono-tabular">{streak}d streak</span>
                      )}
                      {isWeeklyBody && isDoneThisPeriod && !isCheckedOnDay && (
                        <span className="font-semibold text-[#1F6E43]">Done this week</span>
                      )}
                      {isNewToday && (
                        <span className="font-semibold text-[#9E2A2B]">Forged today</span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Action buttons */}
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => onArchiveHabit(habit.id)}
                    aria-label={`Retire "${habit.title}"`}
                    title="Retire habit"
                    className="flex h-10 w-10 items-center justify-center rounded-lg text-[#736C62] transition-colors hover:bg-[#F3EFE6] hover:text-[#191714] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9E2A2B]"
                  >
                    <Archive className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteHabit(habit.id)}
                    aria-label={`Delete "${habit.title}"`}
                    title="Delete habit"
                    className="flex h-10 w-10 items-center justify-center rounded-lg text-[#736C62] transition-colors hover:bg-[#FDF1F1] hover:text-[#9E2A2B] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9E2A2B]"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
};
