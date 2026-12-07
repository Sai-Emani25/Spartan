import React, { useEffect, useState } from 'react';
import {
  Award,
  Flame,
  Lock,
  Pin,
  Shield,
  Skull,
  Sparkles,
  UserCheck,
  X,
} from 'lucide-react';
import type { SixFormScores, SpartanBadge, SpartanRank, SpartanState } from '../types/spartan';
import { formatXpNumber, MAX_PROFILE_PINS } from '../utils/spartanLogic';

interface ProfileViewProps {
  state: SpartanState;
  rank: SpartanRank;
  sixForms: SixFormScores;
  badges: SpartanBadge[];
  isPandoraEligible: boolean;
  onUpdateSpartanName: (name: string) => void;
  onPinBadge: (badgeId: string, slotIndex: number) => void;
  onClearPinSlot: (slotIndex: number) => void;
  onToggleChainsOfHades: () => void;
  onOpenPandorasBox: () => void;
  onToggleHardMode: () => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  state,
  rank,
  sixForms,
  badges,
  isPandoraEligible,
  onUpdateSpartanName,
  onPinBadge,
  onClearPinSlot,
  onToggleChainsOfHades,
  onOpenPandorasBox,
  onToggleHardMode,
}) => {
  const [nameDraft, setNameDraft] = useState(state.spartanName);
  const [activeSlot, setActiveSlot] = useState<number>(0);

  useEffect(() => {
    setNameDraft(state.spartanName);
  }, [state.spartanName]);

  const badgeMap = new Map(badges.map((b) => [b.id, b]));
  const unlockedBadges = badges.filter((b) => b.unlocked);

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateSpartanName(nameDraft);
  };

  return (
    <div className="space-y-6">
      {/* Identity & Standing Header */}
      <section className="rounded-xl border border-[#2D2A26] bg-[#191714] p-6 text-white">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#D49A45]">
              Spartan Profile &amp; Showcase
            </p>
            <h1 className="font-display mt-1 text-3xl font-bold tracking-tight text-white">
              {state.spartanName ? `${state.spartanName} · ${rank.title}` : `Unnamed ${rank.title}`}
            </h1>
            <p className="mt-1 text-xs text-[#C2BAB0]">
              Tier {rank.level} of {rank.totalTiers} · {formatXpNumber(state.xp)} XP · Overall 6-Form Mastery {sixForms.overall}%
            </p>
          </div>

          <form onSubmit={handleSaveName} className="flex flex-wrap items-end gap-2">
            <div>
              <label
                htmlFor="profile-spartan-name"
                className="block text-[11px] font-semibold text-[#C2BAB0]"
              >
                Warrior Name
              </label>
              <input
                id="profile-spartan-name"
                data-testid="profile-name-input"
                type="text"
                maxLength={32}
                value={nameDraft}
                onChange={(e) => setNameDraft(e.target.value)}
                placeholder="Enter your Spartan name..."
                className="mt-1 min-h-[40px] w-52 rounded-lg border border-[#3E3830] bg-[#24211D] px-3 py-1.5 text-sm font-medium text-white placeholder:text-[#8E877E] focus:border-[#D49A45] focus:outline-none sm:w-64"
              />
            </div>
            <button
              type="submit"
              data-testid="profile-save-name-btn"
              className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#9E2A2B] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#B23132] cursor-pointer"
            >
              <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Save Name</span>
            </button>
          </form>
        </div>

        <div className="mt-5 grid grid-cols-2 divide-y divide-[#2E2A25] border-t border-[#2E2A25] pt-4 sm:grid-cols-4 sm:divide-x sm:divide-y-0">
          <div className="py-2 sm:px-3 sm:py-0">
            <p className="font-mono-tabular text-lg font-bold text-[#F3D5A5]">
              {state.completedOlympusClimbs}
            </p>
            <p className="text-[11px] text-[#ABA49B]">Total Olympus Climbs</p>
          </div>
          <div className="py-2 sm:px-3 sm:py-0">
            <p className="font-mono-tabular text-lg font-bold text-white">
              {state.normalOlympusClimbs}
            </p>
            <p className="text-[11px] text-[#ABA49B]">Normal Mode Climbs</p>
          </div>
          <div className="py-2 sm:px-3 sm:py-0">
            <p className="font-mono-tabular text-lg font-bold text-[#C084FC]">
              {state.hardModeChainsClimbs}
            </p>
            <p className="text-[11px] text-[#ABA49B]">Hard + Chains Climbs</p>
          </div>
          <div className="py-2 sm:px-3 sm:py-0">
            <p className="font-mono-tabular text-lg font-bold text-[#F87171]">
              {state.chainsOfHadesDeathCount}
            </p>
            <p className="text-[11px] text-[#ABA49B]">Chains Deaths</p>
          </div>
        </div>
      </section>

      {/* 3-Slot Achievement Badge Customization */}
      <section className="rounded-xl border border-[#DFD9CE] bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#EFECE4] pb-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#191714]">
              Pinned Honors Showcase (3 Slots)
            </h2>
            <p className="mt-0.5 text-xs text-[#5C564E]">
              Select a slot below and choose any unlocked honor to pin on your Profile &amp; Rank Crest. Pinning your first badge unlocks <strong className="text-[#191714]">Mark Of Sparta</strong>.
            </p>
          </div>
          <span className="font-mono-tabular text-xs font-semibold text-[#8A5A19]">
            {state.pinnedBadgeIds.length}/{MAX_PROFILE_PINS} Pinned
          </span>
        </div>

        {/* 3 Slots */}
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[0, 1, 2].map((slotIdx) => {
            const pinnedId = state.pinnedBadgeIds[slotIdx];
            const badge = pinnedId ? badgeMap.get(pinnedId) : undefined;
            const isSelectedSlot = activeSlot === slotIdx;

            return (
              <div
                key={slotIdx}
                data-testid={`profile-pin-slot-${slotIdx}`}
                onClick={() => setActiveSlot(slotIdx)}
                className={`flex flex-col justify-between rounded-xl border p-4 transition-colors cursor-pointer ${
                  isSelectedSlot
                    ? 'border-[#9E2A2B] bg-[#FAF4EE]'
                    : badge
                      ? 'border-[#D49A45] bg-[#FFFCF6]'
                      : 'border-[#E2DDD2] bg-[#FAF8F4]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono-tabular text-[11px] font-bold uppercase tracking-[0.1em] text-[#8A5A19]">
                    Slot {slotIdx + 1} {isSelectedSlot ? '· Selected' : ''}
                  </span>
                  {badge && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onClearPinSlot(slotIdx);
                      }}
                      aria-label={`Remove pinned badge from slot ${slotIdx + 1}`}
                      className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[#736C62] hover:bg-[#FDF1F1] hover:text-[#9E2A2B] cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>

                {badge ? (
                  <div className="mt-3">
                    <div className="flex items-center gap-2">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#191714] text-[#D49A45]">
                        <Award className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <p className="font-display text-lg font-bold text-[#191714]">
                        {badge.title}
                      </p>
                    </div>
                    <p className="mt-1.5 text-xs text-[#5C564E]">{badge.description}</p>
                  </div>
                ) : (
                  <div className="mt-4 py-3 text-center">
                    <Pin className="mx-auto h-5 w-5 text-[#A59D90]" aria-hidden="true" />
                    <p className="mt-1.5 text-xs font-semibold text-[#5C564E]">
                      Empty Pin Slot
                    </p>
                    <p className="text-[11px] text-[#8A8276]">
                      Click an unlocked badge below
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Badge Picker */}
        <div className="mt-6">
          <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#5C564E]">
            Available Badges to Pin into Slot {activeSlot + 1}
          </p>
          {unlockedBadges.length === 0 ? (
            <div className="mt-3 rounded-lg border border-[#E6E1D6] bg-[#FAF8F4] p-4 text-center">
              <p className="text-xs font-semibold text-[#191714]">No badges unlocked yet</p>
              <p className="mt-0.5 text-[11px] text-[#5C564E]">
                Forge and complete your first daily habit to unlock First Oath &amp; The Agoge, then pin them here.
              </p>
            </div>
          ) : (
            <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {unlockedBadges.map((b) => {
                const isPinned = state.pinnedBadgeIds.includes(b.id);
                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => onPinBadge(b.id, activeSlot)}
                    data-testid={`pin-badge-${b.id}`}
                    className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2.5 text-left transition-colors cursor-pointer ${
                      isPinned
                        ? 'border-[#1F6E43] bg-[#F2FBF5]'
                        : 'border-[#DFD9CE] bg-[#FAF8F4] hover:border-[#9E2A2B]'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-[#191714]">{b.title}</p>
                      <p className="truncate text-[11px] text-[#5C564E]">{b.description}</p>
                    </div>
                    <span className="shrink-0 text-[11px] font-semibold text-[#9E2A2B]">
                      {isPinned ? 'Pinned' : `Pin #${activeSlot + 1}`}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Chains of Hades Oath & Pandora's Box Secret */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Chains of Hades Mode */}
        <section className="flex flex-col justify-between rounded-xl border border-[#3E3545] bg-[#18141C] p-5 text-white">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#C084FC]">
                <Skull className="h-4 w-4" aria-hidden="true" />
                Chains of Hades Mode
              </span>
              <span
                className={`font-mono-tabular text-xs font-bold ${
                  state.chainsOfHadesActive ? 'text-[#C084FC]' : 'text-[#9A9185]'
                }`}
              >
                {state.chainsOfHadesActive ? 'BOUND' : 'DORMANT'}
              </span>
            </div>
            <h2 className="font-display mt-2 text-2xl font-bold text-white">
              Unforgiving Underworld Oath
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-[#CFC6D6]">
              Applies across both Normal and Hard Mode. In God Slayer Mount Olympus climbs, missing even <strong className="text-white">1</strong> task deadline kills your Spartan, wipes your winning streak, and resets your account to Tier 1. In daily habits, missed duties inflict <strong className="text-white">negative XP penalties</strong> instead of a full account reset.
            </p>
          </div>

          <button
            type="button"
            onClick={onToggleChainsOfHades}
            data-testid="chains-of-hades-toggle"
            className={`mt-5 inline-flex min-h-[44px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-lg px-4 py-2.5 text-xs font-semibold transition-colors cursor-pointer ${
              state.chainsOfHadesActive
                ? 'border border-[#C084FC] bg-[#2B1F36] text-[#E9D5FF] hover:bg-[#3A2949]'
                : 'bg-[#6B21A8] text-white hover:bg-[#7E22CE]'
            }`}
          >
            <Skull className="h-4 w-4" aria-hidden="true" />
            <span>
              {state.chainsOfHadesActive
                ? 'Release Chains of Hades Oath'
                : 'Bind Chains of Hades Mode'}
            </span>
          </button>
        </section>

        {/* Hidden Secret: Pandora's Box & Hard Mode */}
        <section
          data-testid="pandoras-box-secret"
          className={`flex flex-col justify-between rounded-xl border p-5 ${
            state.pandoraOpened
              ? 'border-[#D49A45] bg-[#191714] text-white'
              : isPandoraEligible
                ? 'border-[#C6A052] bg-[#1F1A14] text-white'
                : 'border-[#DFD9CE] bg-[#F2EFE8] text-[#4F4A42]'
          }`}
        >
          {state.pandoraOpened ? (
            <>
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#D49A45]">
                    <Sparkles className="h-4 w-4" aria-hidden="true" />
                    Pandora&rsquo;s Box Unsealed
                  </span>
                  <span
                    className={`font-mono-tabular text-xs font-bold ${
                      state.hardMode ? 'text-[#F87171]' : 'text-[#86EFAC]'
                    }`}
                  >
                    {state.hardMode ? 'HARD MODE ACTIVE' : 'NORMAL MODE'}
                  </span>
                </div>
                <h2 className="font-display mt-2 text-2xl font-bold text-white">
                  Hope &amp; The Flame of War
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-[#D8D1C7]">
                  Hard Mode slashes XP gains (0.35x daily habits, 0.6x Olympus trials) and halves every Mount Olympus time window (0.5x duration). Required to earn <strong className="text-white">The God Of War</strong>.
                </p>
              </div>

              <button
                type="button"
                onClick={onToggleHardMode}
                data-testid="hard-mode-toggle"
                className={`mt-5 inline-flex min-h-[44px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-lg px-4 py-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                  state.hardMode
                    ? 'border border-[#F87171] bg-[#361719] text-[#FCA5A5] hover:bg-[#491F22]'
                    : 'bg-[#9E2A2B] text-white hover:bg-[#B23132]'
                }`}
              >
                <Flame className="h-4 w-4" aria-hidden="true" />
                <span>{state.hardMode ? 'Disable Hard Mode' : 'Enable Hard Mode'}</span>
              </button>
            </>
          ) : isPandoraEligible ? (
            <>
              <div>
                <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#FBBF24]">
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  Hidden Secret Awakened
                </div>
                <h2 className="font-display mt-2 text-2xl font-bold text-white">
                  Pandora&rsquo;s Box Awaits
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-[#E2D9CB]">
                  You have reached Kratos (Tier 26) and maxed every Spartan form to 100%. A hidden seal beneath Olympus now responds to your touch.
                </p>
              </div>

              <button
                type="button"
                onClick={onOpenPandorasBox}
                data-testid="open-pandoras-box-btn"
                className="mt-5 inline-flex min-h-[44px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-[#D49A45] px-4 py-2.5 text-xs font-bold text-[#191714] transition-colors hover:bg-[#E7B15E] cursor-pointer"
              >
                <Shield className="h-4 w-4" aria-hidden="true" />
                <span>Open Pandora&rsquo;s Box · Unlock Hard Mode</span>
              </button>
            </>
          ) : (
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#736C62]">
                  <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                  ? ? ? · Sealed Relic
                </span>
                <span className="font-mono-tabular text-[11px] font-semibold text-[#736C62]">
                  Tier {rank.level}/26 · {sixForms.overall}%
                </span>
              </div>
              <h2 className="font-display mt-2 text-2xl font-bold text-[#2D2A26]">
                A Secret Sleeps Beneath Olympus
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-[#5C564E]">
                Locked. Only a Spartan who reaches Kratos (Tier 26) and maxes all 6 Strengths to 100% can reveal the hidden button to unseal this relic.
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
