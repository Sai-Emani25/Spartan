import React, { useEffect, useState } from 'react';
import { Clock, Flame, ShieldAlert, Skull, Sun, Zap } from 'lucide-react';
import type { AdversityMode, SpartanState } from '../types/spartan';
import {
  ADVERSITY_MODES,
  isEmotionalBoostActive,
  isEmotionalCooldownActive,
  isHabitCompletedForDate,
  isTwilightWindow,
} from '../utils/spartanLogic';

interface TacticalModesBarProps {
  state: SpartanState;
  todayStr?: string;
  restraintRate: number;
  onTriggerEmotionalStrike: () => void;
  onSelectAdversityMode: (mode: AdversityMode) => void;
  onApplySpiritualPenalty: () => void;
  onApplyChainsHabitPenalty?: (habitId: string) => void;
}

const MODE_ORDER: AdversityMode[] = ['normal', 'sick', 'travelling', 'exam', 'fight'];

function formatDuration(ms: number): string {
  const safe = Math.max(0, ms);
  const totalMinutes = Math.ceil(safe / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  return `${hours}h ${String(mins).padStart(2, '0')}m`;
}

export const TacticalModesBar: React.FC<TacticalModesBarProps> = ({
  state,
  todayStr,
  restraintRate,
  onTriggerEmotionalStrike,
  onSelectAdversityMode,
  onApplySpiritualPenalty,
  onApplyChainsHabitPenalty,
}) => {
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 30000);
    return () => window.clearInterval(id);
  }, []);

  const boostActive = isEmotionalBoostActive(state, nowMs);
  const cooldownActive = isEmotionalCooldownActive(state, nowMs);
  const twilightActive = isTwilightWindow(nowMs);

  const boostRemaining =
    boostActive && state.emotionalStrikeActiveUntil
      ? formatDuration(state.emotionalStrikeActiveUntil - nowMs)
      : null;

  const cooldownRemaining =
    cooldownActive && state.emotionalStrikeCooldownUntil
      ? formatDuration(state.emotionalStrikeCooldownUntil - nowMs)
      : null;

  const currentModeCfg = ADVERSITY_MODES[state.adversityMode];
  const firstUncompletedToday = todayStr
    ? state.habits.find(
        (h) =>
          !h.archived &&
          h.createdDate <= todayStr &&
          !isHabitCompletedForDate(h, state.completions, todayStr)
      )
    : undefined;

  return (
    <section
      aria-label="Spartan Readiness & Modes"
      className="divide-y divide-[#EFECE4] rounded-xl border border-[#DFD9CE] bg-white p-5"
    >
      {/* Active Challenge Status Strip (Hard Mode / Chains of Hades) */}
      {(state.hardMode || state.chainsOfHadesActive) && (
        <div className="pb-4 space-y-1.5">
          {state.hardMode && (
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#9E2A2B]">
                <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                Pandora&rsquo;s Hard Mode
              </span>
              <span className="font-mono-tabular text-[11px] font-semibold text-[#9E2A2B]">
                0.35x XP · 0.5x Time
              </span>
            </div>
          )}
          {state.chainsOfHadesActive && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#6B21A8]">
                  <Skull className="h-3.5 w-3.5" aria-hidden="true" />
                  Chains of Hades
                </span>
                <span className="font-mono-tabular text-[11px] font-semibold text-[#6B21A8]">
                  Missed habits: -XP
                </span>
              </div>
              {firstUncompletedToday && onApplyChainsHabitPenalty && (
                <button
                  type="button"
                  onClick={() => onApplyChainsHabitPenalty(firstUncompletedToday.id)}
                  data-testid="chains-daily-miss-btn"
                  className="text-[11px] font-semibold text-[#9E2A2B] hover:underline cursor-pointer"
                >
                  Log Missed Duty: &ldquo;{firstUncompletedToday.title}&rdquo; (-XP)
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* 1. 4 PM - 8 PM Forge Window */}
      <div className={state.hardMode || state.chainsOfHadesActive ? 'py-4' : 'pb-4'}>
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#191714]">
            <Clock className="h-3.5 w-3.5 text-[#9E2A2B]" aria-hidden="true" />
            4–8 PM Forge Window
          </span>
          <span
            className={`font-mono-tabular text-[11px] font-semibold ${
              twilightActive ? 'text-[#1F6E43]' : 'text-[#5C564E]'
            }`}
          >
            {twilightActive ? 'Active (+25% XP)' : '4:00 PM – 8:00 PM'}
          </span>
        </div>
        <p className="mt-1 text-xs text-[#5C564E]">
          {twilightActive
            ? 'Evening Forge Window is live: all completions earn 1.25x XP until 8:00 PM.'
            : 'Auto-activates daily from 4:00 PM to 8:00 PM for +25% XP on all habits.'}
        </p>
      </div>

      {/* 2. Emotional Strength */}
      <div className="py-4">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#191714]">
            <Zap className="h-3.5 w-3.5 text-[#9E2A2B]" aria-hidden="true" />
            Emotional Strength
          </span>
          <span className="font-mono-tabular text-[11px] font-semibold text-[#8A5A19]">
            Restraint {restraintRate}% · {state.emotionalStrikeCount}x
          </span>
        </div>
        <p className="mt-1 text-xs text-[#5C564E]">
          {boostActive
            ? `1.5x XP Surge active (${boostRemaining} left).`
            : cooldownActive
              ? `48h cooldown (${cooldownRemaining} left).`
              : '8h +50% XP boost when struck (48h cooldown).'}
        </p>
        <button
          type="button"
          onClick={onTriggerEmotionalStrike}
          disabled={cooldownActive}
          className={`mt-2.5 inline-flex min-h-[38px] w-full items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
            boostActive
              ? 'border border-[#D49A45] bg-[#191714] text-[#D49A45]'
              : cooldownActive
                ? 'cursor-not-allowed border border-[#E2DDD2] bg-[#F5F2EB] text-[#8C857B]'
                : 'cursor-pointer border border-[#9E2A2B] bg-[#FDF2F2] text-[#9E2A2B] hover:bg-[#9E2A2B] hover:text-white'
          }`}
        >
          <Flame className="h-3.5 w-3.5" aria-hidden="true" />
          <span>
            {boostActive
              ? `XP Surge Active (${boostRemaining})`
              : cooldownActive
                ? `Cooldown (${cooldownRemaining})`
                : 'Emotionally Striked'}
          </span>
        </button>
      </div>

      {/* 3. Mental Strength Mode */}
      <div className="py-4">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#191714]">
            <ShieldAlert className="h-3.5 w-3.5 text-[#9E2A2B]" aria-hidden="true" />
            Mental Mode
          </span>
          <span className="font-mono-tabular text-[11px] font-semibold text-[#8A5A19]">
            {currentModeCfg.bonusPct > 0
              ? `+${currentModeCfg.bonusPct}% XP`
              : 'Standard'}
          </span>
        </div>

        <div
          className="mt-2.5 flex flex-wrap gap-1.5"
          role="group"
          aria-label="Select Mental Adversity Mode"
        >
          {MODE_ORDER.map((mode) => {
            const active = state.adversityMode === mode;
            const cfg = ADVERSITY_MODES[mode];
            return (
              <button
                key={mode}
                type="button"
                onClick={() => onSelectAdversityMode(mode)}
                aria-pressed={active}
                className={`min-h-[32px] rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#191714] text-white'
                    : 'bg-[#F3EFE6] text-[#4F4A42] hover:text-[#191714]'
                }`}
              >
                {cfg.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 4. Spiritual Strength Meter */}
      <div className="pt-4">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#191714]">
            <Sun className="h-3.5 w-3.5 text-[#B47B2B]" aria-hidden="true" />
            Spiritual Strength
          </span>
          <span className="font-mono-tabular text-[11px] font-semibold text-[#191714]">
            {state.spiritualMeter}% / 100%
          </span>
        </div>
        <div
          className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#EFECE4]"
          role="progressbar"
          aria-valuenow={state.spiritualMeter}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Spiritual Strength progress toward 100 percent"
        >
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#B47B2B] to-[#1F6E43] transition-all duration-200"
            style={{ width: `${state.spiritualMeter}%` }}
          />
        </div>
        <div className="mt-2 flex items-center justify-between text-[11px]">
          <span className="text-[#736C62]">Auto-decays on missed days</span>
          <button
            type="button"
            onClick={onApplySpiritualPenalty}
            disabled={state.spiritualMeter === 0}
            className="font-semibold text-[#9E2A2B] hover:underline disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
          >
            Log Slip (-10%)
          </button>
        </div>
      </div>
    </section>
  );
};
