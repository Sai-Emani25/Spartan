import { useEffect, useMemo, useRef, useState } from 'react';
import { Award, CalendarDays, Flame, Swords, User } from 'lucide-react';
import type {
  AdversityMode,
  BodyCadence,
  HabitCategory,
  HabitDifficulty,
  MuscleGroup,
  SpartanState,
} from './types/spartan';
import {
  abandonGodSlayerClimb,
  addDailyHabit,
  ADVERSITY_MODES,
  applyChainsDailyMissPenalty,
  applySpiritualFailurePenalty,
  archiveHabit,
  checkChainsOfHadesClimbFailure,
  clearPinnedBadgeSlot,
  completeOlympusNode,
  computeAchievements,
  computeBodyMuscleChart,
  computeCampaignStreak,
  computeRank,
  computeSixForms,
  createEmptyState,
  deleteHabit,
  evaluateChainsDailyPenalties,
  evaluateSpiritualDecay,
  exportSpartanJson,
  formatLocalDate,
  formatXpNumber,
  getUpcomingOlympusReminders,
  hasForgedHabitOnDate,
  isPandorasBoxEligible,
  isTwilightWindow,
  LEGACY_STORAGE_KEY,
  openPandorasBox,
  parseAndValidateSpartanImport,
  setAdversityMode,
  setSpartanName,
  startGodSlayerClimb,
  STORAGE_KEY,
  toggleChainsOfHadesMode,
  toggleHabitCompletion,
  toggleHardMode,
  togglePinnedBadge,
  triggerEmotionalStrike,
  type StartGodSlayerInput,
} from './utils/spartanLogic';
import { playFeedbackTone } from './utils/soundEffects';
import { TopBar, type SpartanTab } from './components/TopBar';
import { DailyForgeCard } from './components/DailyForgeCard';
import { TacticalModesBar } from './components/TacticalModesBar';
import { RegimentList } from './components/RegimentList';
import { RankCrestCard } from './components/RankCrestCard';
import { HonorsView } from './components/HonorsView';
import { CampaignView } from './components/CampaignView';
import { GodSlayerView } from './components/GodSlayerView';
import { ProfileView } from './components/ProfileView';
import { OlympusReminderBanner } from './components/OlympusReminderBanner';
import { ToastContainer, type ToastItem } from './components/ToastContainer';

function loadInitialState(todayStr: string): SpartanState {
  if (typeof window === 'undefined') {
    return createEmptyState();
  }
  try {
    window.localStorage.removeItem(LEGACY_STORAGE_KEY);
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return createEmptyState();
    }
    const parsed = parseAndValidateSpartanImport(raw);
    const decayed = evaluateSpiritualDecay(parsed, todayStr);
    const chainsDaily = evaluateChainsDailyPenalties(decayed, todayStr).state;
    return checkChainsOfHadesClimbFailure(chainsDaily, Date.now()).state;
  } catch {
    return createEmptyState();
  }
}

export default function App() {
  const [todayStr] = useState<string>(() => formatLocalDate());
  const [state, setState] = useState<SpartanState>(() => loadInitialState(todayStr));
  const [activeTab, setActiveTab] = useState<SpartanTab>('today');
  const [selectedDate, setSelectedDate] = useState<string>(todayStr);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [twilightActive, setTwilightActive] = useState<boolean>(() => isTwilightWindow());
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const twilightNotifiedRef = useRef<boolean>(false);
  const notifiedOlympusRemindersRef = useRef<Set<string>>(new Set());
  const notifiedChainsDeathClimbRef = useRef<string | null>(null);
  const nextToastIdRef = useRef<number>(1);

  const pushToast = (
    kind: ToastItem['kind'],
    title: string,
    detail: string
  ) => {
    const id = nextToastIdRef.current++;
    setToasts((prev) => [...prev.slice(-2), { id, kind, title, detail }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  };

  const dismissToast = (id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors in restricted private modes
    }
  }, [state]);

  // Monitor 4:00 PM - 8:00 PM Forge Window & Chains of Hades Olympus Deadlines
  useEffect(() => {
    const checkTimers = () => {
      const now = Date.now();
      setNowMs(now);
      const active = isTwilightWindow(now);
      setTwilightActive(active);
      if (active && !twilightNotifiedRef.current) {
        twilightNotifiedRef.current = true;
        pushToast(
          'mode',
          '4–8 PM Forge Window Active',
          'Evening discipline boost live: +25% XP on all habit completions until 8:00 PM.'
        );
      } else if (!active) {
        twilightNotifiedRef.current = false;
      }

      setState((prev) => {
        const check = checkChainsOfHadesClimbFailure(prev, now);
        if (check.failed) {
          const climbId = prev.godSlayer?.id || 'active';
          if (notifiedChainsDeathClimbRef.current !== climbId) {
            notifiedChainsDeathClimbRef.current = climbId;
            pushToast(
              'error',
              'Chains of Hades · Account Reset to Tier 1',
              `Missed deadline for "${check.missedNode?.taskTitle}". Streak wiped and rank reset to Paidion.`
            );
          }
          return check.state;
        }
        return prev;
      });
    };

    checkTimers();
    const timer = window.setInterval(checkTimers, 30000);
    return () => window.clearInterval(timer);
  }, []);

  const rank = useMemo(() => computeRank(state.xp), [state.xp]);
  const campaignStreak = useMemo(
    () => computeCampaignStreak(state, todayStr),
    [state, todayStr]
  );
  const sixForms = useMemo(() => computeSixForms(state, todayStr), [state, todayStr]);
  const bodyChart = useMemo(() => computeBodyMuscleChart(state), [state]);
  const badges = useMemo(
    () => computeAchievements(state, todayStr),
    [state, todayStr]
  );
  const pinnedBadges = useMemo(() => {
    const map = new Map(badges.map((b) => [b.id, b]));
    return state.pinnedBadgeIds
      .map((id) => map.get(id))
      .filter((b): b is NonNullable<typeof b> => Boolean(b));
  }, [badges, state.pinnedBadgeIds]);
  const pandoraEligible = useMemo(
    () => isPandorasBoxEligible(state, todayStr),
    [state, todayStr]
  );
  const forgedToday = useMemo(
    () => hasForgedHabitOnDate(state, todayStr),
    [state, todayStr]
  );
  const todaysForgedHabits = useMemo(
    () => state.habits.filter((h) => h.createdDate === todayStr),
    [state.habits, todayStr]
  );
  const activeHabitCount = useMemo(
    () => state.habits.filter((h) => !h.archived).length,
    [state.habits]
  );
  const olympusReminders = useMemo(
    () => getUpcomingOlympusReminders(state, nowMs),
    [state, nowMs]
  );

  // Fire bottom-right toast once per node when it enters the 3-hour Olympus reminder window
  useEffect(() => {
    if (!state.godSlayer || olympusReminders.length === 0) return;
    const climbId = state.godSlayer.id;
    const first = olympusReminders[0];
    const key = `${climbId}:${first.nodeIndex}`;
    if (!notifiedOlympusRemindersRef.current.has(key)) {
      notifiedOlympusRemindersRef.current.add(key);
      pushToast(
        'mode',
        `Olympus Trial Due Soon · ${first.god.name}`,
        `"${first.taskTitle}" is within 3 hours (+${first.potentialXp} XP).`
      );
    }
  }, [state.godSlayer, olympusReminders]);

  const handleAddHabit = (input: {
    title: string;
    category: HabitCategory;
    difficulty: HabitDifficulty;
    cadence?: BodyCadence;
    muscleGroup?: MuscleGroup;
  }) => {
    try {
      const outcome = addDailyHabit(state, input, todayStr);
      setState(outcome.state);
      setSelectedDate(todayStr);

      if (state.soundEnabled) {
        playFeedbackTone(outcome.rankedUp ? 'rankup' : 'forge');
      }

      if (outcome.rankedUp) {
        pushToast(
          'rankup',
          `Level Up · ${outcome.newRank.title}`,
          `Promoted to Rank ${outcome.newRank.level}! Forged "${input.title}" (+${outcome.xpDelta} XP).`
        );
      } else if (outcome.wasDailyForge) {
        pushToast(
          'success',
          `Daily Habit Forged (+${outcome.xpDelta} XP)`,
          `"${input.title}" added to your Spartan regiment.`
        );
      } else {
        pushToast('success', 'Habit Added', `"${input.title}" added to your regiment.`);
      }
    } catch (err) {
      pushToast(
        'error',
        'Could not add habit',
        err instanceof Error ? err.message : 'Invalid habit details.'
      );
    }
  };

  const handleToggleHabit = (habitId: string, dateStr: string) => {
    try {
      const outcome = toggleHabitCompletion(state, habitId, dateStr);
      setState(outcome.state);

      if (outcome.xpDelta > 0 && state.soundEnabled) {
        playFeedbackTone(outcome.rankedUp || outcome.triggeredFullSweep ? 'rankup' : 'check');
      }

      if (outcome.rankedUp) {
        pushToast(
          'rankup',
          `Level Up · ${outcome.newRank.title}`,
          `Promoted to Rank ${outcome.newRank.level} (+${outcome.xpDelta} XP earned).`
        );
      }
      if (outcome.triggeredFullSweep) {
        pushToast(
          'success',
          'Full Phalanx Sweep Complete',
          `All habits completed for ${dateStr} (+${outcome.xpDelta} XP).`
        );
      }
    } catch (err) {
      pushToast(
        'error',
        'Update failed',
        err instanceof Error ? err.message : 'Unable to update habit.'
      );
    }
  };

  const handleTriggerEmotionalStrike = () => {
    try {
      const next = triggerEmotionalStrike(state, todayStr);
      setState(next);
      if (state.soundEnabled) {
        playFeedbackTone('forge');
      }
      pushToast(
        'mode',
        'Emotional Surge Mode Activated',
        '+50% XP active for 8 hours. Next strike unlocks in 48 hours.'
      );
    } catch (err) {
      pushToast(
        'error',
        'Cooldown Active',
        err instanceof Error ? err.message : 'Emotional Strike is on cooldown.'
      );
    }
  };

  const handleSelectAdversityMode = (mode: AdversityMode) => {
    setState((prev) => setAdversityMode(prev, mode));
    const cfg = ADVERSITY_MODES[mode];
    if (state.soundEnabled) {
      playFeedbackTone('check');
    }
    pushToast('mode', `${cfg.label} Activated`, cfg.note);
  };

  const handleApplySpiritualPenalty = () => {
    setState((prev) => applySpiritualFailurePenalty(prev, 10));
    pushToast(
      'error',
      'Spiritual Meter Reduced (-10%)',
      'Complete a Spiritual Strength habit to restore your ascent.'
    );
  };

  const handleApplyChainsHabitPenalty = (habitId: string) => {
    try {
      const res = applyChainsDailyMissPenalty(state, habitId);
      setState(res.state);
      pushToast(
        'error',
        `Chains of Hades Daily Penalty (-${res.xpPenalty} XP)`,
        `Missed "${res.habitTitle}". Negative XP applied without resetting your Tier.`
      );
    } catch (err) {
      pushToast(
        'error',
        'Penalty Error',
        err instanceof Error ? err.message : 'Unable to apply Chains daily penalty.'
      );
    }
  };

  const handleArchiveHabit = (habitId: string) => {
    const target = state.habits.find((h) => h.id === habitId);
    setState((prev) => archiveHabit(prev, habitId));
    if (target) {
      pushToast(
        'success',
        target.archived ? 'Habit Restored' : 'Habit Retired',
        target.archived
          ? `"${target.title}" is back in your active regiment.`
          : `"${target.title}" moved to retired roster in Campaign.`
      );
    }
  };

  const handleDeleteHabit = (habitId: string) => {
    const target = state.habits.find((h) => h.id === habitId);
    setState((prev) => deleteHabit(prev, habitId));
    if (target) {
      pushToast('success', 'Habit Removed', `"${target.title}" removed from roster.`);
    }
  };

  const handleExportJson = () => {
    const json = exportSpartanJson(state);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `spartan-habits-${todayStr}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    pushToast('success', 'Exported JSON', `Saved spartan-habits-${todayStr}.json`);
  };

  const handleImportFile = async (file: File) => {
    try {
      const text = await file.text();
      const parsed = evaluateSpiritualDecay(parseAndValidateSpartanImport(text), todayStr);
      const chainsDaily = evaluateChainsDailyPenalties(parsed, todayStr);
      const finalCheck = checkChainsOfHadesClimbFailure(chainsDaily.state, Date.now());
      setState(finalCheck.state);
      setSelectedDate(todayStr);
      if (finalCheck.state.soundEnabled) {
        playFeedbackTone('forge');
      }
      pushToast(
        'success',
        'Campaign Imported',
        `Loaded ${finalCheck.state.habits.length} habits and ${formatXpNumber(finalCheck.state.xp)} XP from ${file.name}.`
      );
    } catch (err) {
      pushToast(
        'error',
        'Import Failed',
        err instanceof Error ? err.message : 'Could not parse JSON file.'
      );
    }
  };

  const handleToggleSound = () => {
    setState((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }));
  };

  const handleUpdateSpartanName = (name: string) => {
    const next = setSpartanName(state, name);
    setState(next);
    if (state.soundEnabled) {
      playFeedbackTone('forge');
    }
    pushToast(
      'success',
      next.spartanName ? `Named "${next.spartanName}"` : 'Warrior Name Cleared',
      next.spartanName
        ? `Your Spartan now bears the name ${next.spartanName}.`
        : 'Enter a name anytime in Honors or Profile.'
    );
  };

  const handlePinBadge = (badgeId: string, slotIndex: number) => {
    const next = togglePinnedBadge(state, badgeId, slotIndex);
    setState(next);
    if (state.soundEnabled) {
      playFeedbackTone('check');
    }
    pushToast('success', `Pinned to Slot ${slotIndex + 1}`, 'Mark Of Sparta updated on your Profile.');
  };

  const handleClearPinSlot = (slotIndex: number) => {
    setState((prev) => clearPinnedBadgeSlot(prev, slotIndex));
  };

  const handleToggleChainsOfHades = () => {
    const next = toggleChainsOfHadesMode(state);
    setState(next);
    if (state.soundEnabled) {
      playFeedbackTone('forge');
    }
    pushToast(
      next.chainsOfHadesActive ? 'mode' : 'success',
      next.chainsOfHadesActive ? 'Chains of Hades Bound' : 'Chains of Hades Released',
      next.chainsOfHadesActive
        ? 'Missing 1 Olympus climb task resets your account to Tier 1. Daily misses deduct XP.'
        : 'Returned to standard forgiveness rules.'
    );
  };

  const handleOpenPandorasBox = () => {
    try {
      const next = openPandorasBox(state, todayStr);
      setState(next);
      if (state.soundEnabled) {
        playFeedbackTone('rankup');
      }
      pushToast(
        'rankup',
        "Pandora's Box Unsealed!",
        'Hard Mode unlocked & activated: lower XP gains and halved Olympus time limits.'
      );
    } catch (err) {
      pushToast(
        'error',
        "Pandora's Box Locked",
        err instanceof Error ? err.message : 'Requirements not yet met.'
      );
    }
  };

  const handleToggleHardMode = () => {
    try {
      const next = toggleHardMode(state);
      setState(next);
      if (state.soundEnabled) {
        playFeedbackTone('forge');
      }
      pushToast(
        'mode',
        next.hardMode ? 'Hard Mode Enabled' : 'Normal Mode Restored',
        next.hardMode
          ? '0.35x daily XP, 0.6x Olympus XP, and 0.5x climb durations active.'
          : 'Standard XP and full climb durations restored.'
      );
    } catch (err) {
      pushToast(
        'error',
        'Hard Mode Unavailable',
        err instanceof Error ? err.message : "Open Pandora's Box first."
      );
    }
  };

  const handleStartGodSlayer = (input: StartGodSlayerInput) => {
    const next = startGodSlayerClimb(state, input);
    notifiedChainsDeathClimbRef.current = null;
    setState(next);
    setNowMs(Date.now());
    if (state.soundEnabled) {
      playFeedbackTone('forge');
    }
    pushToast(
      'mode',
      'Climb to Mount Olympus Begun',
      `${input.nodes.length} Gods await in Full-Screen Close-Up Ascent.`
    );
  };

  const handleDefeatOlympusNode = (nodeIndex: number) => {
    const now = Date.now();
    const chainsCheck = checkChainsOfHadesClimbFailure(state, now);
    if (chainsCheck.failed) {
      setState(chainsCheck.state);
      setNowMs(now);
      pushToast(
        'error',
        'Chains of Hades · Account Reset to Tier 1',
        `Missed deadline for "${chainsCheck.missedNode?.taskTitle}". Winning streak wiped.`
      );
      return;
    }

    try {
      const outcome = completeOlympusNode(state, nodeIndex, now);
      setState(outcome.state);
      setNowMs(now);

      if (state.soundEnabled) {
        playFeedbackTone(outcome.completedClimb || outcome.rankedUp ? 'rankup' : 'forge');
      }

      if (outcome.completedClimb) {
        pushToast(
          'rankup',
          `Mount Olympus Conquered! (+${outcome.xpDelta} XP)`,
          `Slain ${outcome.defeatedGod.name} and claimed +${outcome.summitRewardXp} XP Summit Reward!`
        );
      } else if (outcome.rankedUp) {
        pushToast(
          'rankup',
          `Level Up · ${outcome.newRank.title}`,
          `Slain ${outcome.defeatedGod.name} (+${outcome.xpDelta} XP) and reached Tier ${outcome.newRank.level}!`
        );
      } else {
        pushToast(
          'success',
          `${outcome.defeatedGod.name} Defeated (+${outcome.xpDelta} XP)`,
          outcome.rapidBonusXp > 0
            ? `Includes +${outcome.rapidBonusXp} XP Rapid Slayer Bonus!`
            : `Ascend to the next Olympian guardian.`
        );
      }
    } catch (err) {
      pushToast(
        'error',
        'Cannot Attack God Yet',
        err instanceof Error ? err.message : 'Defeat the active frontier God first.'
      );
    }
  };

  const handleAbandonGodSlayer = () => {
    setState((prev) => abandonGodSlayerClimb(prev));
    pushToast(
      'success',
      'Olympus Climb Reset',
      'Configure a fresh Mount Olympus ascent anytime.'
    );
  };

  return (
    <div id="top" className="min-h-screen bg-[#F6F3EC] pb-20 text-[#191714] md:pb-12">
      <TopBar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onExportJson={handleExportJson}
        onImportFile={handleImportFile}
      />

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 pt-5 sm:px-6 sm:pt-6 lg:px-8">
        {activeTab === 'today' && (
          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
            {/* Compact Mobile Rank Strip */}
            <div className="flex items-center justify-between gap-3 rounded-xl border border-[#2D2A26] bg-[#191714] px-4 py-3 text-white lg:hidden">
              <div className="min-w-0">
                <p className="font-mono-tabular text-[11px] font-medium text-[#D49A45]">
                  Tier {rank.level}/{rank.totalTiers} · {formatXpNumber(state.xp)} XP
                </p>
                <p className="font-display truncate text-xl font-bold leading-tight">
                  {state.spartanName ? `${state.spartanName} · ${rank.title}` : rank.title}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-4 text-right">
                <div>
                  <p className="font-mono-tabular text-sm font-semibold">{campaignStreak}d</p>
                  <p className="text-[10px] text-[#B5AEA4]">Streak</p>
                </div>
                <div>
                  <p className="font-mono-tabular text-sm font-semibold">{sixForms.overall}</p>
                  <p className="text-[10px] text-[#B5AEA4]">6-Form</p>
                </div>
              </div>
            </div>

            {/* Clean Primary Workflow Column */}
            <div className="space-y-6 lg:col-span-8">
              <OlympusReminderBanner
                reminders={olympusReminders}
                onGoToGodSlayer={() => setActiveTab('godslayer')}
                onDefeatFrontier={handleDefeatOlympusNode}
              />

              <DailyForgeCard
                hasForgedToday={forgedToday}
                todaysForgedHabits={todaysForgedHabits}
                twilightActive={twilightActive}
                onAddHabit={handleAddHabit}
              />

              <RegimentList
                todayStr={todayStr}
                selectedDate={selectedDate}
                onSelectDate={setSelectedDate}
                state={state}
                onToggleHabit={handleToggleHabit}
                onArchiveHabit={handleArchiveHabit}
                onDeleteHabit={handleDeleteHabit}
              />
            </div>

            {/* Clean 2-Card Right Rail */}
            <aside className="space-y-6 lg:col-span-4">
              <RankCrestCard
                rank={rank}
                xp={state.xp}
                spartanName={state.spartanName}
                campaignStreak={campaignStreak}
                activeHabitCount={activeHabitCount}
                badges={badges}
                pinnedBadges={pinnedBadges}
                soundEnabled={state.soundEnabled}
                onToggleSound={handleToggleSound}
              />

              <TacticalModesBar
                state={state}
                todayStr={todayStr}
                restraintRate={sixForms.restraintRate}
                onTriggerEmotionalStrike={handleTriggerEmotionalStrike}
                onSelectAdversityMode={handleSelectAdversityMode}
                onApplySpiritualPenalty={handleApplySpiritualPenalty}
                onApplyChainsHabitPenalty={handleApplyChainsHabitPenalty}
              />
            </aside>
          </div>
        )}

        {activeTab === 'honors' && (
          <HonorsView
            badges={badges}
            currentRank={rank}
            xp={state.xp}
            spartanName={state.spartanName}
            onUpdateSpartanName={handleUpdateSpartanName}
          />
        )}

        {activeTab === 'campaign' && (
          <CampaignView
            todayStr={todayStr}
            state={state}
            rank={rank}
            campaignStreak={campaignStreak}
            sixForms={sixForms}
            bodyChart={bodyChart}
            onArchiveHabit={handleArchiveHabit}
            onDeleteHabit={handleDeleteHabit}
          />
        )}

        {activeTab === 'godslayer' && (
          <GodSlayerView
            climb={state.godSlayer}
            completedClimbs={state.completedOlympusClimbs}
            hardMode={state.hardMode}
            chainsOfHadesActive={state.chainsOfHadesActive}
            onStartClimb={handleStartGodSlayer}
            onDefeatNode={handleDefeatOlympusNode}
            onAbandonClimb={handleAbandonGodSlayer}
          />
        )}

        {activeTab === 'profile' && (
          <ProfileView
            state={state}
            rank={rank}
            sixForms={sixForms}
            badges={badges}
            isPandoraEligible={pandoraEligible}
            onUpdateSpartanName={handleUpdateSpartanName}
            onPinBadge={handlePinBadge}
            onClearPinSlot={handleClearPinSlot}
            onToggleChainsOfHades={handleToggleChainsOfHades}
            onOpenPandorasBox={handleOpenPandorasBox}
            onToggleHardMode={handleToggleHardMode}
          />
        )}
      </main>

      {/* Bottom-Right Toast Stack for Modes, Level Ups & Events */}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-30 grid h-14 grid-cols-5 border-t border-[#E2DDD2] bg-[#F6F3EC]/95 backdrop-blur-md md:hidden"
      >
        <button
          type="button"
          onClick={() => setActiveTab('today')}
          className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold cursor-pointer ${
            activeTab === 'today' ? 'text-[#9E2A2B]' : 'text-[#5C564E]'
          }`}
        >
          <Flame className="h-4 w-4" aria-hidden="true" />
          <span>Today</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('honors')}
          className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold cursor-pointer ${
            activeTab === 'honors' ? 'text-[#9E2A2B]' : 'text-[#5C564E]'
          }`}
        >
          <Award className="h-4 w-4" aria-hidden="true" />
          <span>Honors</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('campaign')}
          className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold cursor-pointer ${
            activeTab === 'campaign' ? 'text-[#9E2A2B]' : 'text-[#5C564E]'
          }`}
        >
          <CalendarDays className="h-4 w-4" aria-hidden="true" />
          <span>Campaign</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('godslayer')}
          className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold cursor-pointer ${
            activeTab === 'godslayer' ? 'text-[#9E2A2B]' : 'text-[#5C564E]'
          }`}
        >
          <Swords className="h-4 w-4" aria-hidden="true" />
          <span>God Slayer</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('profile')}
          className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold cursor-pointer ${
            activeTab === 'profile' ? 'text-[#9E2A2B]' : 'text-[#5C564E]'
          }`}
        >
          <User className="h-4 w-4" aria-hidden="true" />
          <span>Profile</span>
        </button>
      </nav>
    </div>
  );
}
