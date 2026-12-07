import React, { useState } from 'react';
import { Accessibility, CheckCircle2, Plus } from 'lucide-react';
import type {
  BodyCadence,
  Habit,
  HabitCategory,
  HabitDifficulty,
  MuscleGroup,
} from '../types/spartan';
import {
  CATEGORY_LIST,
  CATEGORY_META,
  DAILY_FORGE_XP,
  DIFFICULTY_CONFIG,
} from '../utils/spartanLogic';
import { BodyMuscleModal } from './BodyMuscleModal';

interface DailyForgeCardProps {
  hasForgedToday: boolean;
  todaysForgedHabits: Habit[];
  twilightActive: boolean;
  onAddHabit: (input: {
    title: string;
    category: HabitCategory;
    difficulty: HabitDifficulty;
    cadence?: BodyCadence;
    muscleGroup?: MuscleGroup;
  }) => void;
}

const DIFFICULTIES: HabitDifficulty[] = ['bronze', 'iron', 'spartan'];

export const DailyForgeCard: React.FC<DailyForgeCardProps> = ({
  hasForgedToday,
  todaysForgedHabits,
  twilightActive,
  onAddHabit,
}) => {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<HabitCategory>('Body');
  const [difficulty, setDifficulty] = useState<HabitDifficulty>('iron');
  const [cadence, setCadence] = useState<BodyCadence>('daily');
  const [muscleGroup, setMuscleGroup] = useState<MuscleGroup>('Chest');
  const [bodyModalOpen, setBodyModalOpen] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showExtraForm, setShowExtraForm] = useState(false);

  const isFormOpen = !hasForgedToday || showExtraForm;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) {
      setErrorMsg('Enter a clear habit you can complete today.');
      return;
    }
    onAddHabit({
      title: trimmed,
      category,
      difficulty,
      ...(category === 'Body' ? { cadence, muscleGroup } : {}),
    });
    setTitle('');
    setErrorMsg(null);
    setShowExtraForm(false);
  };

  if (!isFormOpen && hasForgedToday) {
    return (
      <section
        aria-label="Daily habit forged"
        className="rounded-xl border border-[#C9DEC9] bg-[#F2F7F2] px-5 py-4"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#1F6E43]" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-[#191714]">
                Today&apos;s new habit is forged
              </p>
              <p className="mt-0.5 text-xs text-[#4F4A42]">
                Added {todaysForgedHabits.map((h) => `"${h.title}"`).join(', ')} · +{DAILY_FORGE_XP} XP daily forge bonus claimed
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowExtraForm(true)}
            className="inline-flex min-h-[40px] items-center gap-1.5 self-start rounded-lg border border-[#C8C1B4] bg-white px-3.5 py-2 text-xs font-semibold text-[#191714] transition-colors hover:border-[#9E2A2B] hover:text-[#9E2A2B] whitespace-nowrap shrink-0 cursor-pointer sm:self-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9E2A2B]"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Add Extra Habit</span>
          </button>
        </div>
      </section>
    );
  }

  return (
    <>
      <section
        aria-labelledby="daily-forge-heading"
        className="rounded-xl border border-[#DFD9CE] bg-white p-5 sm:p-6"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#EFECE4] pb-4">
          <div>
            <p className="text-xs font-semibold text-[#9E2A2B]">
              {hasForgedToday ? 'Extra Habit' : 'Daily Habit Prompt'}
            </p>
            <h1
              id="daily-forge-heading"
              className="font-display mt-0.5 text-2xl font-bold tracking-tight text-[#191714] sm:text-3xl"
              style={{ textWrap: 'balance' }}
            >
              {hasForgedToday
                ? 'Add another habit to your regiment'
                : 'What new habit will you forge today?'}
            </h1>
          </div>
          <div className="font-mono-tabular text-xs font-semibold text-[#8A5A19]">
            {twilightActive && (
              <span className="mr-2 text-[#9E2A2B]">4–8 PM Active (+25% XP) ·</span>
            )}
            {hasForgedToday ? 'Bonus claimed today' : `+${DAILY_FORGE_XP} XP Daily Forge`}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4" noValidate>
          <div>
            <label
              htmlFor="new-habit-input"
              className="block text-xs font-semibold text-[#4F4A42]"
            >
              New habit commitment
            </label>
            <div className="mt-1.5 flex flex-col gap-2.5 sm:flex-row">
              <input
                id="new-habit-input"
                type="text"
                maxLength={80}
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (errorMsg) setErrorMsg(null);
                }}
                placeholder="e.g., 50 push-ups, call an ally, 15m prayer or meditation"
                aria-invalid={Boolean(errorMsg)}
                aria-describedby={errorMsg ? 'habit-form-error' : undefined}
                className="min-h-[44px] flex-1 rounded-lg border border-[#D4CEC2] bg-[#FAF8F4] px-3.5 py-2.5 text-sm text-[#191714] placeholder:text-[#8C857B] transition-colors focus:border-[#9E2A2B] focus:bg-white focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#9E2A2B] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#7E1F20] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9E2A2B]"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>{hasForgedToday ? 'Add Habit' : "Forge Today's Habit"}</span>
              </button>
            </div>
            {errorMsg && (
              <p id="habit-form-error" role="alert" className="mt-1.5 text-xs font-medium text-[#9E2A2B]">
                {errorMsg}
              </p>
            )}
          </div>

          {/* Strength Form Selector */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-1">
              <span className="text-xs font-semibold text-[#4F4A42]">
                Form of Spartan Strength
              </span>
              <span className="text-[11px] text-[#5C564E]">
                {CATEGORY_META[category].shortLabel}
              </span>
            </div>
            <div className="mt-1.5 grid grid-cols-3 gap-1 rounded-lg bg-[#F3EFE6] p-1 sm:grid-cols-6">
              {CATEGORY_LIST.map((cat) => {
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    aria-pressed={active}
                    className={`min-h-[36px] rounded-md px-2 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      active
                        ? 'bg-white text-[#191714] shadow-xs'
                        : 'text-[#5C564E] hover:text-[#191714]'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Difficulty + Optional Body Cadence & Visual Body Trigger */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
            <div className={category === 'Body' ? 'sm:col-span-6' : 'sm:col-span-12'}>
              <span className="block text-xs font-semibold text-[#4F4A42]">Difficulty</span>
              <div className="mt-1.5 grid grid-cols-3 gap-1 rounded-lg bg-[#F3EFE6] p-1">
                {DIFFICULTIES.map((diff) => {
                  const active = difficulty === diff;
                  const cfg = DIFFICULTY_CONFIG[diff];
                  return (
                    <button
                      key={diff}
                      type="button"
                      onClick={() => setDifficulty(diff)}
                      aria-pressed={active}
                      className={`min-h-[36px] rounded-md px-2 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                        active
                          ? 'bg-white text-[#191714] shadow-xs'
                          : 'text-[#5C564E] hover:text-[#191714]'
                      }`}
                    >
                      {cfg.label} · +{cfg.baseXp}
                    </button>
                  );
                })}
              </div>
            </div>

            {category === 'Body' && (
              <div className="grid grid-cols-2 gap-2.5 sm:col-span-6">
                <div>
                  <span className="block text-xs font-semibold text-[#4F4A42]">Cadence</span>
                  <div className="mt-1.5 grid grid-cols-2 gap-1 rounded-lg bg-[#F3EFE6] p-1">
                    <button
                      type="button"
                      onClick={() => setCadence('daily')}
                      aria-pressed={cadence === 'daily'}
                      className={`min-h-[36px] rounded-md px-2 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                        cadence === 'daily'
                          ? 'bg-white text-[#191714] shadow-xs'
                          : 'text-[#5C564E] hover:text-[#191714]'
                      }`}
                    >
                      Daily
                    </button>
                    <button
                      type="button"
                      onClick={() => setCadence('weekly')}
                      aria-pressed={cadence === 'weekly'}
                      className={`min-h-[36px] rounded-md px-2 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                        cadence === 'weekly'
                          ? 'bg-white text-[#191714] shadow-xs'
                          : 'text-[#5C564E] hover:text-[#191714]'
                      }`}
                    >
                      Weekly
                    </button>
                  </div>
                </div>

                <div>
                  <span className="block text-xs font-semibold text-[#4F4A42]">Muscle Target</span>
                  <button
                    type="button"
                    onClick={() => setBodyModalOpen(true)}
                    aria-label={`Select muscle target on visual body, currently ${muscleGroup}`}
                    className="mt-1.5 flex min-h-[44px] w-full items-center justify-between gap-2 rounded-lg border border-[#D4CEC2] bg-[#FAF8F4] px-3 py-2 text-xs font-semibold text-[#191714] transition-colors hover:border-[#9E2A2B] hover:bg-white cursor-pointer"
                  >
                    <span className="truncate">{muscleGroup}</span>
                    <Accessibility className="h-4 w-4 shrink-0 text-[#9E2A2B]" aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}
          </div>

          {hasForgedToday && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setShowExtraForm(false)}
                className="text-xs font-semibold text-[#6B645B] hover:text-[#191714] cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}
        </form>
      </section>

      <BodyMuscleModal
        open={bodyModalOpen}
        selectedMuscle={muscleGroup}
        onSelectMuscle={(m) => setMuscleGroup(m)}
        onClose={() => setBodyModalOpen(false)}
      />
    </>
  );
};
