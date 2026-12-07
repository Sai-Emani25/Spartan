import React, { useState } from 'react';
import { Award, Shield, Volume2, VolumeX } from 'lucide-react';
import type { SpartanBadge, SpartanRank } from '../types/spartan';
import { formatXpNumber } from '../utils/spartanLogic';

interface RankCrestCardProps {
  rank: SpartanRank;
  xp: number;
  spartanName?: string;
  campaignStreak: number;
  activeHabitCount: number;
  badges: SpartanBadge[];
  pinnedBadges?: SpartanBadge[];
  soundEnabled: boolean;
  onToggleSound: () => void;
}

const CREST_IMAGE_PATH = '/src/assets/images/spartan_crest_emblem_1796622612808.jpg';

export const RankCrestCard: React.FC<RankCrestCardProps> = ({
  rank,
  xp,
  spartanName,
  campaignStreak,
  activeHabitCount,
  badges,
  pinnedBadges = [],
  soundEnabled,
  onToggleSound,
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const unlockedCount = badges.filter((b) => b.unlocked).length;

  return (
    <section
      aria-labelledby="rank-crest-heading"
      className="rounded-xl border border-[#2D2A26] bg-[#191714] p-5 text-[#F6F3EC]"
    >
      <div className="flex items-start gap-4">
        <div className="relative h-18 w-18 shrink-0 overflow-hidden rounded-xl border border-[#3B3630] bg-[#24211D]">
          {!imgFailed ? (
            <img
              src={CREST_IMAGE_PATH}
              alt="Spartan bronze and crimson shield crest"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#2B2621] to-[#191714]">
              <Shield className="h-8 w-8 text-[#D49A45]" aria-hidden="true" />
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <p className="font-mono-tabular text-xs font-medium text-[#D49A45]">
              Tier {rank.level} of {rank.totalTiers} · {formatXpNumber(xp)} XP
            </p>
            <button
              type="button"
              onClick={onToggleSound}
              aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
              title={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#B5AEA4] transition-colors hover:bg-[#2E2A25] hover:text-white cursor-pointer"
            >
              {soundEnabled ? (
                <Volume2 className="h-4 w-4" aria-hidden="true" />
              ) : (
                <VolumeX className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
          <h2
            id="rank-crest-heading"
            className="font-display truncate text-3xl font-bold tracking-tight text-white"
          >
            {spartanName ? `${spartanName} · ${rank.title}` : rank.title}
          </h2>
          <p className="mt-0.5 truncate text-xs text-[#C2BAB0]">{rank.subtitle}</p>
          <p className="mt-0.5 text-[11px] text-[#9E968B]">
            {rank.nextTitle
              ? `${formatXpNumber(rank.xpForNextRank)} XP to ${rank.nextTitle}`
              : 'Maximum Spartan rank achieved'}
          </p>
        </div>
      </div>

      {/* XP Progress Bar */}
      <div className="mt-4">
        <div className="flex items-center justify-between text-xs text-[#C2BAB0]">
          <span>Rank Progression</span>
          <span className="font-mono-tabular font-semibold text-white">
            {rank.progressPercent}%
          </span>
        </div>
        <div
          className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#2E2A25]"
          role="progressbar"
          aria-valuenow={rank.progressPercent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Progress toward next Spartan rank"
        >
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#9E2A2B] to-[#D49A45] transition-all duration-200"
            style={{ width: `${rank.progressPercent}%` }}
          />
        </div>
      </div>

      {/* 3-Metric Hairline Strip */}
      <div className="mt-5 grid grid-cols-3 divide-x divide-[#2E2A25] border-t border-[#2E2A25] pt-4 text-center">
        <div className="px-2">
          <p className="font-mono-tabular text-lg font-semibold text-white">
            {campaignStreak}d
          </p>
          <p className="mt-0.5 text-[11px] text-[#B5AEA4]">Phalanx Streak</p>
        </div>
        <div className="px-2">
          <p className="font-mono-tabular text-lg font-semibold text-white">
            {activeHabitCount}
          </p>
          <p className="mt-0.5 text-[11px] text-[#B5AEA4]">Active Habits</p>
        </div>
        <div className="px-2">
          <p className="font-mono-tabular text-lg font-semibold text-white">
            {unlockedCount}/{badges.length}
          </p>
          <p className="mt-0.5 text-[11px] text-[#B5AEA4]">Honors</p>
        </div>
      </div>

      {/* Pinned Profile Honors */}
      {pinnedBadges.length > 0 && (
        <div className="mt-4 border-t border-[#2E2A25] pt-3">
          <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#ABA49B]">
            Pinned Honors
          </p>
          <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1">
            {pinnedBadges.map((b) => (
              <span
                key={b.id}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#F3D5A5]"
              >
                <Award className="h-3.5 w-3.5 text-[#D49A45]" aria-hidden="true" />
                <span>{b.title}</span>
              </span>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};
