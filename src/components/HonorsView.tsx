import React, { useEffect, useState } from 'react';
import { Award, ChevronLeft, ChevronRight, Flame, Lock, UserCheck } from 'lucide-react';
import type { SpartanBadge, SpartanRank } from '../types/spartan';
import { formatXpNumber, RANK_TIERS } from '../utils/spartanLogic';
import { Spartan3DViewer } from './Spartan3DViewer';

interface HonorsViewProps {
  badges: SpartanBadge[];
  currentRank: SpartanRank;
  xp: number;
  spartanName: string;
  onUpdateSpartanName: (name: string) => void;
}

export const HonorsView: React.FC<HonorsViewProps> = ({
  badges,
  currentRank,
  xp,
  spartanName,
  onUpdateSpartanName,
}) => {
  const [previewLevel, setPreviewLevel] = useState<number>(currentRank.level);
  const [nameDraft, setNameDraft] = useState<string>(spartanName);

  useEffect(() => {
    setPreviewLevel(currentRank.level);
  }, [currentRank.level]);

  useEffect(() => {
    setNameDraft(spartanName);
  }, [spartanName]);

  const unlockedCount = badges.filter((b) => b.unlocked).length;
  const inspectedTier =
    RANK_TIERS.find((t) => t.level === previewLevel) ?? RANK_TIERS[0];
  const inspectedUnlocked = xp >= inspectedTier.minXp;
  const kratosTier = RANK_TIERS[RANK_TIERS.length - 1];
  const isKratosPreview = inspectedTier.level === kratosTier.level;
  const xpNeeded = Math.max(0, inspectedTier.minXp - xp);

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateSpartanName(nameDraft);
  };

  const handlePrevTier = () => {
    setPreviewLevel((lv) => Math.max(1, lv - 1));
  };

  const handleNextTier = () => {
    setPreviewLevel((lv) => Math.min(RANK_TIERS.length, lv + 1));
  };

  return (
    <div className="space-y-8">
      {/* 3D Spartan Warrior & Naming Section */}
      <section
        aria-labelledby="spartan-3d-title"
        className="rounded-xl border border-[#DFD9CE] bg-white p-5 sm:p-6"
      >
        <div className="flex flex-col gap-4 border-b border-[#EFECE4] pb-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs font-semibold text-[#9E2A2B]">
              26 Spartan Models · Path to Kratos
            </p>
            <h1
              id="spartan-3d-title"
              className="font-display mt-0.5 text-3xl font-bold tracking-tight text-[#191714]"
            >
              {spartanName
                ? `${spartanName} · ${currentRank.title}`
                : '3D Spartan Forge & Ascension'}
            </h1>
            <p className="mt-1 text-xs text-[#5C564E]">
              Spin your 3D Spartan, step through all 26 models with the arrows, or preview Kratos directly.
            </p>
          </div>

          {/* Character Naming Form */}
          <form onSubmit={handleSaveName} className="flex flex-wrap items-end gap-2">
            <div>
              <label
                htmlFor="spartan-name-input"
                className="block text-[11px] font-semibold text-[#4F4A42]"
              >
                Warrior Name
              </label>
              <input
                id="spartan-name-input"
                type="text"
                maxLength={32}
                value={nameDraft}
                onChange={(e) => setNameDraft(e.target.value)}
                placeholder="Name your Spartan..."
                className="mt-1 min-h-[40px] w-48 rounded-lg border border-[#D4CEC2] bg-[#FAF8F4] px-3 py-1.5 text-xs font-medium text-[#191714] placeholder:text-[#8A8276] focus:border-[#9E2A2B] focus:outline-none sm:w-56"
              />
            </div>
            <button
              type="submit"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#191714] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#9E2A2B] cursor-pointer"
            >
              <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Save Name</span>
            </button>
          </form>
        </div>

        {/* 3D Viewport + Compact Stepper Inspector */}
        <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <Spartan3DViewer
              tierLevel={inspectedTier.level}
              totalTiers={RANK_TIERS.length}
              tierTitle={inspectedTier.title}
              spartanName={spartanName}
              isUnlocked={inspectedUnlocked}
              isKratosPreview={isKratosPreview}
              minXp={inspectedTier.minXp}
              xpNeeded={xpNeeded}
              onPrevTier={handlePrevTier}
              onNextTier={handleNextTier}
            />
          </div>

          <div className="flex flex-col justify-between gap-4 rounded-xl border border-[#EFECE4] bg-[#FAF8F4] p-4 sm:p-5 lg:col-span-4">
            <div className="space-y-4">
              {/* Compact Tier Stepper Header (< Tier X / 26 >) */}
              <div className="flex items-center justify-between gap-2 rounded-lg border border-[#E6E0D5] bg-white px-2.5 py-2">
                <button
                  type="button"
                  onClick={handlePrevTier}
                  disabled={inspectedTier.level <= 1}
                  aria-label="Step to previous tier"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#DFD9CE] text-[#191714] transition-colors hover:border-[#191714] hover:bg-[#FAF8F4] disabled:cursor-not-allowed disabled:opacity-35 cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </button>
                <div className="text-center">
                  <p className="font-mono-tabular text-xs font-bold text-[#9E2A2B]">
                    Tier {inspectedTier.level} of {RANK_TIERS.length}
                  </p>
                  <p className="font-mono-tabular text-[11px] font-medium text-[#5C564E]">
                    {formatXpNumber(inspectedTier.minXp)} XP
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleNextTier}
                  disabled={inspectedTier.level >= RANK_TIERS.length}
                  aria-label="Step to next tier"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#DFD9CE] text-[#191714] transition-colors hover:border-[#191714] hover:bg-[#FAF8F4] disabled:cursor-not-allowed disabled:opacity-35 cursor-pointer"
                >
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div>
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-display text-2xl font-bold text-[#191714]">
                    {inspectedTier.title}
                  </h2>
                  {!inspectedUnlocked && !isKratosPreview && (
                    <span className="inline-flex items-center gap-1 rounded-md bg-[#EAE3D7] px-2 py-0.5 text-[11px] font-semibold text-[#5C564E]">
                      <Lock className="h-3 w-3 text-[#9E2A2B]" aria-hidden="true" />
                      <span>Locked</span>
                    </span>
                  )}
                  {isKratosPreview && (
                    <span className="inline-flex items-center gap-1 rounded-md bg-[#9E2A2B] px-2 py-0.5 text-[11px] font-semibold text-white">
                      <Flame className="h-3 w-3" aria-hidden="true" />
                      <span>Ultimate Showcase</span>
                    </span>
                  )}
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[#5C564E]">
                  {inspectedTier.subtitle}
                </p>
              </div>

              <div className="space-y-2 border-t border-[#E6E0D5] pt-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#4F4A42]">Physique &amp; Stature</span>
                  <span className="font-mono-tabular font-bold text-[#191714]">
                    {inspectedTier.physiquePower}%
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-[#E6E0D5]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#B47B2B] to-[#9E2A2B] transition-all duration-200"
                    style={{ width: `${inspectedTier.physiquePower}%` }}
                  />
                </div>
              </div>

              <div className="rounded-lg border border-[#E6E0D5] bg-white p-3">
                <p className="text-[11px] font-semibold text-[#5C564E]">Equipped Loadout</p>
                <p className="mt-0.5 text-xs font-semibold text-[#191714]">
                  {inspectedTier.gearSummary}
                </p>
              </div>

              <div className="rounded-lg border border-[#E6E0D5] bg-white p-3">
                <p className="text-[11px] font-semibold text-[#5C564E]">Your Active Progress</p>
                <p className="font-mono-tabular mt-0.5 text-xs font-semibold text-[#191714]">
                  {formatXpNumber(xp)} XP · Tier {currentRank.level} ({currentRank.title})
                </p>
                {!inspectedUnlocked && (
                  <p className="mt-1 text-[11px] text-[#9E2A2B]">
                    {formatXpNumber(xpNeeded)} more XP required to unlock this tier.
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-2">
              <button
                type="button"
                onClick={() => setPreviewLevel(currentRank.level)}
                className={`min-h-[40px] rounded-lg border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  previewLevel === currentRank.level
                    ? 'border-[#191714] bg-[#191714] text-white'
                    : 'border-[#D4CEC2] bg-white text-[#191714] hover:border-[#191714]'
                }`}
              >
                My Current Tier
              </button>
              <button
                type="button"
                onClick={() => setPreviewLevel(kratosTier.level)}
                className={`inline-flex min-h-[40px] items-center justify-center gap-1 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  previewLevel === kratosTier.level
                    ? 'border-[#9E2A2B] bg-[#9E2A2B] text-white'
                    : 'border-[#D4C2B8] bg-[#FDF6F6] text-[#9E2A2B] hover:border-[#9E2A2B]'
                }`}
              >
                <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Preview Kratos</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Honors / Badges Grid */}
      <section aria-labelledby="honors-title">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2
              id="honors-title"
              className="font-display text-2xl font-bold tracking-tight text-[#191714]"
            >
              Shield Wall Honors
            </h2>
            <p className="mt-1 text-xs text-[#5C564E]">
              Milestones earned through consecutive forging and unbroken daily execution.
            </p>
          </div>
          <span className="font-mono-tabular text-xs font-semibold text-[#8A5A19]">
            {unlockedCount} of {badges.length} Unlocked
          </span>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {badges.map((badge) => {
            const pct = Math.max(0, Math.min(100, Math.round((badge.progress / badge.target) * 100)));
            return (
              <article
                key={badge.id}
                className={`rounded-xl border p-5 transition-colors ${
                  badge.unlocked
                    ? 'border-[#D49A45] bg-white'
                    : 'border-[#E2DDD2] bg-[#FAF8F4]'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-lg ${
                      badge.unlocked
                        ? 'bg-[#191714] text-[#D49A45]'
                        : 'bg-[#EBE6DB] text-[#736C62]'
                    }`}
                  >
                    {badge.unlocked ? (
                      <Award className="h-5 w-5" aria-hidden="true" />
                    ) : (
                      <Lock className="h-4 w-4" aria-hidden="true" />
                    )}
                  </div>
                  <span
                    className={`font-mono-tabular text-xs font-semibold ${
                      badge.unlocked ? 'text-[#1F6E43]' : 'text-[#736C62]'
                    }`}
                  >
                    {badge.unlocked
                      ? 'Unlocked'
                      : `${formatXpNumber(badge.progress)}/${formatXpNumber(badge.target)}`}
                  </span>
                </div>

                <h3 className="font-display mt-3.5 text-xl font-bold text-[#191714]">
                  {badge.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#5C564E]">
                  {badge.description}
                </p>

                <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-[#E8E3D9]">
                  <div
                    className={`h-full rounded-full transition-all ${
                      badge.unlocked ? 'bg-[#1F6E43]' : 'bg-[#B47B2B]'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
};
