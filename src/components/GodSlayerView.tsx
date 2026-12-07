import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BellRing,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flame,
  Lock,
  Maximize2,
  Minimize2,
  Mountain,
  RotateCcw,
  ShieldAlert,
  Skull,
  Swords,
  Trophy,
  Zap,
} from 'lucide-react';
import type { GodSlayerClimb, OlympusGodId, OlympusNode } from '../types/spartan';
import {
  buildDefaultOlympusNodes,
  calculateOlympusNodeXp,
  calculateSummitRewardEstimate,
  formatXpNumber,
  getActiveOlympusFrontierIndex,
  getOlympusGod,
  isRapidSuccessionActive,
  MAX_OLYMPUS_TASKS,
  MIN_OLYMPUS_TASKS,
  OLYMPUS_GODS,
  OLYMPUS_REMINDER_WINDOW_MS,
  type StartGodSlayerInput,
} from '../utils/spartanLogic';
import { getSectionAtmosphere, GodSigilIcon, OlympusMap2D } from './OlympusMap2D';

interface GodSlayerViewProps {
  climb: GodSlayerClimb | null;
  completedClimbs: number;
  hardMode: boolean;
  chainsOfHadesActive: boolean;
  onStartClimb: (input: StartGodSlayerInput) => void;
  onDefeatNode: (nodeIndex: number) => void;
  onAbandonClimb: () => void;
}

function toLocalDateTimeValue(ms: number): string {
  const dt = new Date(ms);
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  const d = String(dt.getDate()).padStart(2, '0');
  const hh = String(dt.getHours()).padStart(2, '0');
  const mm = String(dt.getMinutes()).padStart(2, '0');
  return `${y}-${m}-${d}T${hh}:${mm}`;
}

export function formatCountdownMs(ms: number): string {
  const abs = Math.abs(ms);
  const totalMins = Math.floor(abs / 60_000);
  const days = Math.floor(totalMins / (60 * 24));
  const hours = Math.floor((totalMins % (60 * 24)) / 60);
  const mins = totalMins % 60;
  if (days > 0) return `${days}d ${hours}h`;
  if (hours > 0) return `${hours}h ${mins}m`;
  return `${Math.max(1, mins)}m`;
}

export const GodSlayerView: React.FC<GodSlayerViewProps> = ({
  climb,
  completedClimbs,
  hardMode,
  chainsOfHadesActive,
  onStartClimb,
  onDefeatNode,
  onAbandonClimb,
}) => {
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [confirmAbandon, setConfirmAbandon] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [cameraMode, setCameraMode] = useState<'closeup' | 'overview'>('closeup');

  // Setup draft state (used when climb === null)
  const [climbTitle, setClimbTitle] = useState('Climb to Mount Olympus');
  const [taskCount, setTaskCount] = useState<number>(3);
  const [totalDurationHours, setTotalDurationHours] = useState<number>(12);
  const [rapidSuccessionMinutes, setRapidSuccessionMinutes] = useState<number>(45);
  const [draftNodes, setDraftNodes] = useState<OlympusNode[]>(() =>
    buildDefaultOlympusNodes(3, Date.now(), 12)
  );
  const [selectedIndex, setSelectedIndex] = useState<number>(0);
  const [setupError, setSetupError] = useState<string | null>(null);
  const prevClimbIdRef = useRef<string | null>(climb?.id ?? null);

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 15_000);
    return () => window.clearInterval(id);
  }, []);

  const activeFrontierIndex = useMemo(() => getActiveOlympusFrontierIndex(climb), [climb]);

  useEffect(() => {
    const prevId = prevClimbIdRef.current;
    const nextId = climb?.id ?? null;
    if (climb && prevId !== nextId && !climb.summitRewardClaimed && climb.failedAtMs === null) {
      setIsFullscreen(true);
      setCameraMode('closeup');
    }
    if (!climb) {
      setIsFullscreen(false);
    }
    prevClimbIdRef.current = nextId;
  }, [climb]);

  useEffect(() => {
    if (climb) {
      if (climb.failedNodeIndex !== null) {
        setSelectedIndex(climb.failedNodeIndex);
      } else {
        setSelectedIndex(activeFrontierIndex >= 0 ? activeFrontierIndex : climb.nodes.length - 1);
      }
      setConfirmAbandon(false);
    } else if (selectedIndex >= draftNodes.length) {
      setSelectedIndex(Math.max(0, draftNodes.length - 1));
    }
  }, [climb, activeFrontierIndex, draftNodes.length, selectedIndex]);

  const handleChangeTaskCount = (nextRaw: number) => {
    const clamped = Math.min(MAX_OLYMPUS_TASKS, Math.max(MIN_OLYMPUS_TASKS, nextRaw));
    setTaskCount(clamped);
    const freshDefaults = buildDefaultOlympusNodes(clamped, Date.now(), totalDurationHours);

    setDraftNodes((prev) => {
      const prevFinalIndex = prev.length - 1;
      return freshDefaults.map((def, idx) => {
        if (idx < clamped - 1 && idx < prevFinalIndex) {
          return {
            ...prev[idx],
            index: idx,
          };
        }
        return def;
      });
    });
    setSetupError(null);
  };

  const handleDistributeTimes = (hours: number) => {
    const safeHours = Math.max(0.5, hours);
    setTotalDurationHours(safeHours);
    const baseNow = Date.now();
    const stepMs = (safeHours * 3600 * 1000) / draftNodes.length;
    setDraftNodes((prev) =>
      prev.map((n, idx) => ({
        ...n,
        scheduledTimeMs: Math.round(baseNow + stepMs * (idx + 1)),
      }))
    );
  };

  const updateDraftNode = (idx: number, patch: Partial<OlympusNode>) => {
    setDraftNodes((prev) => prev.map((n, i) => (i === idx ? { ...n, ...patch } : n)));
    setSetupError(null);
  };

  const draftNodeXpSum = useMemo(
    () =>
      draftNodes.reduce(
        (sum, n, idx) => sum + calculateOlympusNodeXp(n.godId, idx, false, hardMode).baseXp,
        0
      ),
    [draftNodes, hardMode]
  );

  const draftSummitReward = useMemo(
    () => calculateSummitRewardEstimate(draftNodes, 0, hardMode),
    [draftNodes, hardMode]
  );

  const draftBlitzSummitReward = useMemo(
    () =>
      calculateSummitRewardEstimate(
        draftNodes,
        Math.max(0, draftNodes.length - 1),
        hardMode
      ),
    [draftNodes, hardMode]
  );

  const handleSubmitClimb = (e: React.FormEvent) => {
    e.preventDefault();
    setSetupError(null);
    try {
      onStartClimb({
        climbTitle,
        totalDurationHours,
        rapidSuccessionMinutes,
        nodes: draftNodes.map((n) => ({
          godId: n.godId,
          taskTitle: n.taskTitle,
          scheduledTimeMs: n.scheduledTimeMs,
          taskDurationMinutes: n.taskDurationMinutes,
        })),
      });
      setIsFullscreen(true);
      setCameraMode('closeup');
    } catch (err) {
      setSetupError(err instanceof Error ? err.message : 'Unable to start Olympus climb.');
    }
  };

  // --- ACTIVE CLIMB VIEW ---
  if (climb) {
    const frontierIdx = getActiveOlympusFrontierIndex(climb);
    const rapidActive = isRapidSuccessionActive(climb, nowMs);
    const rapidRemainingMs =
      climb.lastCompletionAtMs !== null
        ? Math.max(0, climb.lastCompletionAtMs + climb.rapidSuccessionMinutes * 60_000 - nowMs)
        : 0;
    const estSummitReward = climb.summitRewardClaimed
      ? climb.summitRewardXp
      : calculateSummitRewardEstimate(climb.nodes, climb.rapidChainCount, climb.isHardMode);

    const activeNode =
      frontierIdx >= 0 ? climb.nodes[frontierIdx] : climb.nodes[climb.nodes.length - 1];
    const inspectedNode = climb.nodes[selectedIndex] || activeNode;
    const inspectedGod = getOlympusGod(inspectedNode.godId);
    const inspectedIsFrontier = inspectedNode.index === frontierIdx;
    const inspectedXp = calculateOlympusNodeXp(
      inspectedNode.godId,
      inspectedNode.index,
      inspectedIsFrontier && rapidActive,
      climb.isHardMode
    );
    const msUntilInspected = inspectedNode.scheduledTimeMs - nowMs;
    const isInspectedWithin3h =
      !inspectedNode.completed &&
      climb.failedAtMs === null &&
      msUntilInspected <= OLYMPUS_REMINDER_WINDOW_MS;
    const atmosphere = getSectionAtmosphere(
      inspectedNode.index,
      climb.nodes.length,
      inspectedGod.id
    );

    const renderFailureCard = () => {
      const failedNode =
        climb.failedNodeIndex !== null ? climb.nodes[climb.failedNodeIndex] : inspectedNode;
      const failedGod = getOlympusGod(failedNode.godId);
      return (
        <section
          data-testid="chains-death-card"
          className="rounded-xl border border-[#9E2A2B] bg-[#1D1113] p-5 text-white shadow-sm"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#9E2A2B]/30 text-[#FCA5A5]">
              <Skull className="h-6 w-6" aria-hidden="true" />
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#F87171]">
                Chains of Hades · Fatal Miss
              </p>
              <h2 className="font-display text-2xl font-bold text-white">
                Claimed by the Underworld
              </h2>
            </div>
          </div>

          <p className="mt-3 text-sm text-[#E5D2D3]">
            You missed the deadline for <strong className="text-white">{failedNode.taskTitle}</strong>{' '}
            ({failedGod.name}). Your winning streak was wiped and your Spartan account was reset to Tier 1.
          </p>

          <button
            type="button"
            onClick={() => {
              setIsFullscreen(false);
              onAbandonClimb();
            }}
            data-testid="chains-restart-climb-btn"
            className="mt-4 inline-flex min-h-[44px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-[#9E2A2B] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#B23132] cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Rise From Tartarus · Start New Climb</span>
          </button>
        </section>
      );
    };

    const renderVictoryCard = () => (
      <section
        data-testid="olympus-victory-card"
        className="rounded-xl border border-[#C6A052] bg-[#191714] p-5 text-white shadow-sm"
      >
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#D49A45]/20 text-[#F3D5A5]">
            <Trophy className="h-6 w-6" aria-hidden="true" />
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#D49A45]">
              Summit Conquered
            </p>
            <h2 className="font-display text-2xl font-bold text-white">
              God Slayer Victory
            </h2>
          </div>
        </div>

        <p className="mt-3 text-sm text-[#D8D1C7]">
          Every Olympian guardian along the {climb.nodes.length}-trial ascent has fallen. You claimed the heavy Mount Olympus Summit Reward.
        </p>

        <div className="mt-4 grid grid-cols-3 gap-2.5 rounded-lg border border-[#2F2B25] bg-[#221F1B] p-3 text-center">
          <div>
            <p className="font-mono-tabular text-lg font-bold text-[#F3D5A5]">
              +{formatXpNumber(climb.totalXpEarned)}
            </p>
            <p className="text-[11px] text-[#ABA49B]">Total XP</p>
          </div>
          <div>
            <p className="font-mono-tabular text-lg font-bold text-[#4ADE80]">
              +{formatXpNumber(climb.summitRewardXp)}
            </p>
            <p className="text-[11px] text-[#ABA49B]">Summit Bonus</p>
          </div>
          <div>
            <p className="font-mono-tabular text-lg font-bold text-[#F59E0B]">
              {climb.rapidChainCount}
            </p>
            <p className="text-[11px] text-[#ABA49B]">Rapid Kills</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setIsFullscreen(false);
            onAbandonClimb();
          }}
          className="mt-4 inline-flex min-h-[44px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-[#9E2A2B] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#B23132] cursor-pointer"
        >
          <Mountain className="h-4 w-4" aria-hidden="true" />
          <span>Forge New Mount Olympus Climb</span>
        </button>
      </section>
    );

    const renderBossCard = () => (
      <section className="rounded-xl border border-[#2D2A26] bg-[#191714] p-5 text-white shadow-sm">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-white/15"
              style={{ backgroundColor: inspectedGod.primaryHex }}
            >
              <GodSigilIcon godId={inspectedGod.id} className="h-6 w-6 text-white" />
            </div>
            <div>
              <p className="font-mono-tabular text-[11px] font-semibold uppercase tracking-[0.12em] text-[#D49A45]">
                Node {inspectedNode.index + 1} of {climb.nodes.length} ·{' '}
                {inspectedNode.completed
                  ? 'Slain'
                  : inspectedIsFrontier
                    ? 'Active Boss'
                    : 'Locked Ahead'}
              </p>
              <h2 className="font-display text-2xl font-bold text-white">
                {inspectedGod.name}
              </h2>
              <p className="text-xs text-[#C2BAB0]">
                {inspectedGod.title} · {inspectedGod.domain}
              </p>
            </div>
          </div>
          <div className="text-right">
            <p className="font-mono-tabular text-lg font-bold text-[#F3D5A5]">
              +{inspectedNode.completed ? inspectedNode.xpEarned : inspectedXp.totalXp} XP
            </p>
            <p className="text-[11px] text-[#9A9185]">
              Difficulty {inspectedGod.difficultyRating}/10
            </p>
          </div>
        </div>

        <div className="mt-4 rounded-lg border border-[#322E28] bg-[#221F1B] p-3.5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#ABA49B]">
            Assigned Sub-Task
          </p>
          <p className="mt-1 text-base font-semibold text-white">
            {inspectedNode.taskTitle}
          </p>
          <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#C8C0B5]">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-[#D49A45]" aria-hidden="true" />
              <span>
                Target:{' '}
                {new Date(inspectedNode.scheduledTimeMs).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                })}{' '}
                (
                {msUntilInspected >= 0
                  ? `in ${formatCountdownMs(msUntilInspected)}`
                  : `${formatCountdownMs(msUntilInspected)} overdue`}
                )
              </span>
            </span>
            <span className="font-mono-tabular">
              Duration: {inspectedNode.taskDurationMinutes}m
            </span>
          </div>

          {isInspectedWithin3h && (
            <div className="mt-3 flex items-center gap-2 rounded-md border border-[#9E5A1E] bg-[#362312] px-3 py-2 text-xs text-[#FCD34D]">
              <BellRing className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                3-Hour Main Screen Reminder Active —{' '}
                {msUntilInspected >= 0
                  ? `due in ${formatCountdownMs(msUntilInspected)}`
                  : 'due now'}
              </span>
            </div>
          )}
        </div>

        {rapidActive && (
          <div className="mt-3 flex items-center justify-between gap-2 rounded-lg border border-[#92400E] bg-[#2B1B0E] px-3.5 py-2.5 text-xs text-[#FBBF24]">
            <span className="inline-flex items-center gap-1.5 font-semibold">
              <Flame className="h-4 w-4 shrink-0" aria-hidden="true" />
              Rapid Slayer Window Live (+35% XP)
            </span>
            <span className="font-mono-tabular font-bold">
              {formatCountdownMs(rapidRemainingMs)} left
            </span>
          </div>
        )}

        <div className="mt-4">
          {inspectedNode.completed ? (
            <div className="flex items-center justify-center gap-2 rounded-lg border border-[#2E6B47] bg-[#14291D] py-3 text-sm font-semibold text-[#86EFAC]">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              <span>{inspectedGod.name} Defeated (+{inspectedNode.xpEarned} XP)</span>
            </div>
          ) : inspectedIsFrontier ? (
            <button
              type="button"
              onClick={() => onDefeatNode(inspectedNode.index)}
              data-testid="slay-frontier-god-btn"
              className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-[#9E2A2B] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#B23132] cursor-pointer"
            >
              <Swords className="h-4 w-4" aria-hidden="true" />
              <span>
                Slay {inspectedGod.name} &amp; Complete (+{inspectedXp.totalXp} XP)
              </span>
            </button>
          ) : (
            <div className="space-y-2">
              <div className="flex items-center justify-center gap-2 rounded-lg border border-[#3A352E] bg-[#24211D] py-2.5 text-xs font-semibold text-[#B5AEA4]">
                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  Defeat {getOlympusGod(activeNode.godId).name} (Node {frontierIdx + 1}) first
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedIndex(frontierIdx)}
                className="min-h-[40px] w-full rounded-lg border border-[#4A433A] bg-transparent px-3 py-2 text-xs font-semibold text-[#F3D5A5] hover:border-[#D49A45] cursor-pointer"
              >
                Jump to Active Boss ({getOlympusGod(activeNode.godId).name})
              </button>
            </div>
          )}
        </div>
      </section>
    );

    // Full-Screen Close-Up Mount Olympus Expedition Overlay
    if (isFullscreen) {
      return (
        <div
          data-testid="olympus-fullscreen-overlay"
          className="fixed inset-0 z-50 flex flex-col bg-[#0F1117] text-white lg:flex-row"
        >
          {/* Fullscreen Close-Up 2D Map Area */}
          <div className="min-h-0 flex-1">
            <OlympusMap2D
              nodes={climb.nodes}
              frontierIndex={frontierIdx}
              selectedIndex={selectedIndex}
              rapidActive={rapidActive}
              isHardMode={climb.isHardMode}
              isChainsOfHades={climb.isChainsOfHades}
              summitRewardXp={estSummitReward}
              summitConquered={climb.summitRewardClaimed}
              nowMs={nowMs}
              isFullscreen
              cameraMode={cameraMode}
              onSelectNode={setSelectedIndex}
              onToggleCameraMode={() =>
                setCameraMode((prev) => (prev === 'closeup' ? 'overview' : 'closeup'))
              }
              onToggleFullscreen={() => setIsFullscreen(false)}
            />
          </div>

          {/* Right Encounter & Section Control Sidebar */}
          <aside className="flex w-full shrink-0 flex-col justify-between gap-4 overflow-y-auto border-t border-[#2B2926] bg-[#161412] p-5 lg:w-[400px] lg:border-t-0 lg:border-l">
            <div className="space-y-4">
              {/* Section Visual Banner */}
              <div
                className="rounded-xl border border-[#322E28] p-4"
                style={{
                  background: `linear-gradient(135deg, ${atmosphere.skyTop} 0%, ${atmosphere.skyBottom} 100%)`,
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#F3D5A5]">
                    {atmosphere.regionName}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setSelectedIndex((i) => Math.max(0, i - 1))}
                      disabled={selectedIndex <= 0}
                      aria-label="Previous Olympus section"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-white/15 bg-black/30 text-white hover:border-[#D49A45] disabled:opacity-35 cursor-pointer"
                    >
                      <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedIndex((i) => Math.min(climb.nodes.length - 1, i + 1))
                      }
                      disabled={selectedIndex >= climb.nodes.length - 1}
                      aria-label="Next Olympus section"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-white/15 bg-black/30 text-white hover:border-[#D49A45] disabled:opacity-35 cursor-pointer"
                    >
                      <ChevronRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
                <h1 className="font-display mt-1 text-xl font-bold text-white">
                  {climb.climbTitle}
                </h1>
                <p className="mt-0.5 text-xs text-[#D5CEC4]">
                  {climb.isHardMode ? 'Hard Mode (0.6x XP · 0.5x Time)' : 'Normal Mode'}
                  {climb.isChainsOfHades ? ' · Chains of Hades' : ''}
                </p>
              </div>

              {climb.failedAtMs !== null
                ? renderFailureCard()
                : climb.summitRewardClaimed
                  ? renderVictoryCard()
                  : renderBossCard()}

              <button
                type="button"
                onClick={() => setIsFullscreen(false)}
                data-testid="exit-fullscreen-map-btn"
                className="inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-[#3E3932] bg-[#24211D] px-3 py-2 text-xs font-semibold text-[#EAE4DA] transition-colors hover:border-[#D49A45] hover:text-white cursor-pointer"
              >
                <Minimize2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Minimize to Tabs</span>
              </button>
            </div>
          </aside>
        </div>
      );
    }

    return (
      <div className="space-y-6">
        {/* Top Banner */}
        <section className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#E2DDD2] bg-white px-5 py-4 shadow-sm">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#9E2A2B]">
              God Slayer · Mount Olympus Campaign
              {climb.isHardMode ? ' · Hard Mode' : ''}
              {climb.isChainsOfHades ? ' · Chains of Hades' : ''}
            </p>
            <h1 className="font-display text-2xl font-bold text-[#191714] sm:text-3xl">
              {climb.climbTitle}
            </h1>
            <p className="mt-0.5 text-sm text-[#5C564E]">
              Defeat each Olympian God in sequence across {climb.nodes.length} sub-tasks · Rapid Window:{' '}
              <span className="font-mono-tabular font-semibold text-[#191714]">
                {climb.rapidSuccessionMinutes}m
              </span>{' '}
              · Climbs Conquered:{' '}
              <span className="font-mono-tabular font-semibold text-[#191714]">
                {completedClimbs}
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                setIsFullscreen(true);
                setCameraMode('closeup');
              }}
              data-testid="open-fullscreen-map-btn"
              className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#191714] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#9E2A2B] cursor-pointer"
            >
              <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Full-Screen Close-Up</span>
            </button>

            {!confirmAbandon ? (
              <button
                type="button"
                onClick={() => setConfirmAbandon(true)}
                className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#D4CEC2] bg-[#FAF8F4] px-3.5 py-2 text-xs font-semibold text-[#5C564E] transition-colors hover:border-[#9E2A2B] hover:text-[#9E2A2B] cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{climb.summitRewardClaimed ? 'New Climb' : 'Reset Climb'}</span>
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onAbandonClimb}
                  data-testid="confirm-abandon-climb-btn"
                  className="min-h-[40px] whitespace-nowrap rounded-lg bg-[#9E2A2B] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#7E2122] cursor-pointer"
                >
                  Confirm Reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmAbandon(false)}
                  className="min-h-[40px] whitespace-nowrap rounded-lg border border-[#D4CEC2] bg-white px-3 py-2 text-xs font-semibold text-[#191714] cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </section>

        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          {/* Interactive 2D Olympus Map */}
          <div className="lg:col-span-7">
            <OlympusMap2D
              nodes={climb.nodes}
              frontierIndex={frontierIdx}
              selectedIndex={selectedIndex}
              rapidActive={rapidActive}
              isHardMode={climb.isHardMode}
              isChainsOfHades={climb.isChainsOfHades}
              summitRewardXp={estSummitReward}
              summitConquered={climb.summitRewardClaimed}
              nowMs={nowMs}
              cameraMode={cameraMode}
              onSelectNode={setSelectedIndex}
              onToggleCameraMode={() =>
                setCameraMode((prev) => (prev === 'closeup' ? 'overview' : 'closeup'))
              }
              onToggleFullscreen={() => setIsFullscreen(true)}
            />
          </div>

          {/* Right Panel: Boss Encounter / Victory / Death Summary */}
          <div className="space-y-5 lg:col-span-5">
            {climb.failedAtMs !== null
              ? renderFailureCard()
              : climb.summitRewardClaimed
                ? renderVictoryCard()
                : renderBossCard()}

            {/* Node Ascent Ladder List */}
            <section className="rounded-xl border border-[#E2DDD2] bg-white p-4 shadow-sm">
              <div className="flex items-center justify-between gap-2 border-b border-[#ECE7DC] pb-3">
                <h3 className="text-sm font-bold text-[#191714]">Ascent Trial Ladder</h3>
                <span className="font-mono-tabular text-xs font-semibold text-[#9E2A2B]">
                  Summit Reward: +{formatXpNumber(estSummitReward)} XP
                </span>
              </div>
              <div className="mt-3 space-y-2">
                {climb.nodes.map((node) => {
                  const god = getOlympusGod(node.godId);
                  const isFrontier = node.index === frontierIdx;
                  const nodeXp = calculateOlympusNodeXp(
                    node.godId,
                    node.index,
                    isFrontier && rapidActive,
                    climb.isHardMode
                  );
                  return (
                    <button
                      key={node.index}
                      type="button"
                      onClick={() => setSelectedIndex(node.index)}
                      className={`flex w-full items-center justify-between gap-3 rounded-lg border px-3 py-2.5 text-left transition-colors cursor-pointer ${
                        selectedIndex === node.index
                          ? 'border-[#9E2A2B] bg-[#FAF4EE]'
                          : node.completed
                            ? 'border-[#C6E6D0] bg-[#F2FBF5]'
                            : 'border-[#E6E1D6] bg-[#FAF8F4] hover:border-[#C8C0B2]'
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span
                          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                          style={{
                            backgroundColor: node.completed ? '#166534' : god.primaryHex,
                          }}
                        >
                          {node.completed ? '✓' : node.index + 1}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-[#191714]">
                            {god.name} · {node.taskTitle}
                          </p>
                          <p className="font-mono-tabular text-[11px] text-[#6A6359]">
                            Due{' '}
                            {new Date(node.scheduledTimeMs).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}{' '}
                            · {node.taskDurationMinutes}m
                          </p>
                        </div>
                      </div>
                      <span className="font-mono-tabular shrink-0 text-xs font-bold text-[#9E2A2B]">
                        {node.completed ? `+${node.xpEarned} XP` : `+${nodeXp.totalXp} XP`}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
          </div>
        </div>
      </div>
    );
  }

  // --- PRE-SELECTION SETUP MODE ---
  const selectedDraftNode = draftNodes[selectedIndex] || draftNodes[0];

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#E2DDD2] bg-white px-5 py-4 shadow-sm">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#9E2A2B]">
            God Slayer · Pre-Selection Climb Builder
          </p>
          <h1 className="font-display text-2xl font-bold text-[#191714] sm:text-3xl">
            Plan Your Climb to Mount Olympus
          </h1>
          <p className="mt-0.5 text-sm text-[#5C564E]">
            Choose 3 to 10 sub-tasks, set time windows, pick guarding Gods (Zeus defaults last), and launch into Full-Screen Close-Up Ascension.
          </p>
        </div>
        <div className="text-right">
          <p className="font-mono-tabular text-xl font-bold text-[#191714]">{completedClimbs}</p>
          <p className="text-xs text-[#6A6359]">Olympus Climbs Conquered</p>
        </div>
      </section>

      {(hardMode || chainsOfHadesActive) && (
        <section className="flex flex-wrap items-center gap-4 rounded-xl border border-[#3E352B] bg-[#191714] px-5 py-3 text-xs text-white">
          {hardMode && (
            <span className="font-semibold text-[#F87171]">
              Hard Mode Active · 0.6x Olympus XP &amp; 0.5x Time Windows
            </span>
          )}
          {chainsOfHadesActive && (
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#C084FC]">
              <Skull className="h-3.5 w-3.5" aria-hidden="true" />
              Chains of Hades Active · Missing 1 task deadline resets account to Tier 1
            </span>
          )}
        </section>
      )}

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* Live 2D Mount Olympus Map Preview */}
        <div className="space-y-4 lg:col-span-6">
          <OlympusMap2D
            nodes={draftNodes}
            frontierIndex={-1}
            selectedIndex={selectedIndex}
            rapidActive={false}
            isHardMode={hardMode}
            isChainsOfHades={chainsOfHadesActive}
            summitRewardXp={draftSummitReward}
            summitConquered={false}
            nowMs={nowMs}
            cameraMode={cameraMode}
            onSelectNode={setSelectedIndex}
            onToggleCameraMode={() =>
              setCameraMode((prev) => (prev === 'closeup' ? 'overview' : 'closeup'))
            }
          />

          {/* XP Breakdown Summary Card */}
          <div className="grid grid-cols-1 gap-3 rounded-xl border border-[#2D2A26] bg-[#191714] p-4 text-white sm:grid-cols-3">
            <div>
              <p className="text-[11px] text-[#ABA49B]">Node Kills Total</p>
              <p
                data-testid="olympus-draft-node-xp"
                className="font-mono-tabular text-xl font-bold text-[#F3D5A5]"
              >
                +{formatXpNumber(draftNodeXpSum)} XP
              </p>
              <p className="text-[11px] text-[#8E877E]">Varies by selected Gods</p>
            </div>
            <div>
              <p className="text-[11px] text-[#ABA49B]">Heavy Summit Reward</p>
              <p
                data-testid="olympus-draft-summit-xp"
                className="font-mono-tabular text-xl font-bold text-[#4ADE80]"
              >
                +{formatXpNumber(draftSummitReward)} XP
              </p>
              <p className="text-[11px] text-[#8E877E]">
                Up to +{formatXpNumber(draftBlitzSummitReward)} XP with Rapid Blitz
              </p>
            </div>
            <div>
              <p className="text-[11px] text-[#ABA49B]">Guaranteed Climb Total</p>
              <p className="font-mono-tabular text-xl font-bold text-white">
                +{formatXpNumber(draftNodeXpSum + draftSummitReward)} XP
              </p>
              <p className="text-[11px] text-[#8E877E]">
                + 3h pre-task alerts on Today screen
              </p>
            </div>
          </div>
        </div>

        {/* Pre-Selection Configurator Form */}
        <form
          onSubmit={handleSubmitClimb}
          className="space-y-5 rounded-xl border border-[#E2DDD2] bg-white p-5 shadow-sm lg:col-span-6"
        >
          {/* Step 1: Climb Name & Sub-task Count (3..10) */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="olympus-climb-title"
                className="block text-xs font-semibold uppercase tracking-[0.08em] text-[#5C564E]"
              >
                Climb Name
              </label>
              <input
                id="olympus-climb-title"
                type="text"
                maxLength={60}
                value={climbTitle}
                onChange={(e) => setClimbTitle(e.target.value)}
                className="mt-1.5 min-h-[42px] w-full rounded-lg border border-[#D4CEC2] bg-[#FAF8F4] px-3 text-sm font-medium text-[#191714] focus:border-[#9E2A2B] focus:outline-none"
              />
            </div>

            <div>
              <span className="block text-xs font-semibold uppercase tracking-[0.08em] text-[#5C564E]">
                Sub-Tasks ({MIN_OLYMPUS_TASKS} min · {MAX_OLYMPUS_TASKS} max)
              </span>
              <div className="mt-1.5 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleChangeTaskCount(taskCount - 1)}
                  disabled={taskCount <= MIN_OLYMPUS_TASKS}
                  aria-label="Decrease sub-tasks"
                  data-testid="olympus-count-dec"
                  className="flex h-[42px] w-11 items-center justify-center rounded-lg border border-[#D4CEC2] bg-[#FAF8F4] text-base font-bold text-[#191714] hover:border-[#9E2A2B] disabled:opacity-40 cursor-pointer"
                >
                  -
                </button>
                <div
                  data-testid="olympus-task-count"
                  className="font-mono-tabular flex h-[42px] flex-1 items-center justify-center rounded-lg border border-[#D4CEC2] bg-white text-sm font-bold text-[#191714]"
                >
                  {taskCount} Sub-Tasks
                </div>
                <button
                  type="button"
                  onClick={() => handleChangeTaskCount(taskCount + 1)}
                  disabled={taskCount >= MAX_OLYMPUS_TASKS}
                  aria-label="Increase sub-tasks"
                  data-testid="olympus-count-inc"
                  className="flex h-[42px] w-11 items-center justify-center rounded-lg border border-[#D4CEC2] bg-[#FAF8F4] text-base font-bold text-[#191714] hover:border-[#9E2A2B] disabled:opacity-40 cursor-pointer"
                >
                  +
                </button>
              </div>
            </div>
          </div>

          {/* Step 2: Total Time Window & Rapid-Succession Burst Duration */}
          <div className="grid grid-cols-1 gap-4 rounded-lg border border-[#E6E1D6] bg-[#FAF8F4] p-3.5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="olympus-total-hours"
                className="block text-xs font-semibold uppercase tracking-[0.08em] text-[#5C564E]"
              >
                Total Climb Duration (Hours)
              </label>
              <div className="mt-1.5 flex items-center gap-2">
                <input
                  id="olympus-total-hours"
                  type="number"
                  min={1}
                  max={720}
                  step={1}
                  value={totalDurationHours}
                  onChange={(e) => {
                    const v = Math.max(1, Math.min(720, Number(e.target.value) || 1));
                    handleDistributeTimes(v);
                  }}
                  className="font-mono-tabular min-h-[40px] w-24 rounded-lg border border-[#D4CEC2] bg-white px-2.5 text-sm font-bold text-[#191714]"
                />
                <div className="flex flex-wrap gap-1">
                  {[6, 12, 24, 48].map((h) => (
                    <button
                      key={h}
                      type="button"
                      onClick={() => handleDistributeTimes(h)}
                      className={`min-h-[34px] rounded-md px-2 text-xs font-semibold cursor-pointer ${
                        totalDurationHours === h
                          ? 'bg-[#191714] text-white'
                          : 'border border-[#D4CEC2] bg-white text-[#5C564E] hover:border-[#9E2A2B]'
                      }`}
                    >
                      {h}h
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <label
                htmlFor="olympus-rapid-minutes"
                className="block text-xs font-semibold uppercase tracking-[0.08em] text-[#5C564E]"
              >
                Rapid-Succession Window (Mins)
              </label>
              <div className="mt-1.5 flex items-center gap-2">
                <input
                  id="olympus-rapid-minutes"
                  type="number"
                  min={5}
                  max={480}
                  step={5}
                  value={rapidSuccessionMinutes}
                  onChange={(e) =>
                    setRapidSuccessionMinutes(
                      Math.max(5, Math.min(480, Number(e.target.value) || 30))
                    )
                  }
                  className="font-mono-tabular min-h-[40px] w-24 rounded-lg border border-[#D4CEC2] bg-white px-2.5 text-sm font-bold text-[#191714]"
                />
                <div className="flex flex-wrap gap-1">
                  {[15, 30, 45, 90].map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setRapidSuccessionMinutes(m)}
                      className={`min-h-[34px] rounded-md px-2 text-xs font-semibold cursor-pointer ${
                        rapidSuccessionMinutes === m
                          ? 'bg-[#9E2A2B] text-white'
                          : 'border border-[#D4CEC2] bg-white text-[#5C564E] hover:border-[#9E2A2B]'
                      }`}
                    >
                      {m}m
                    </button>
                  ))}
                </div>
              </div>
              <p className="mt-1 text-[11px] text-[#6A6359]">
                Chain kills within {hardMode ? Math.max(5, Math.round(rapidSuccessionMinutes * 0.5)) : rapidSuccessionMinutes}m for +35% Rapid Slayer XP.
              </p>
            </div>
          </div>

          {/* Step 3: Per-Sub-Task Title, Time & God Selection */}
          <div>
            <div className="flex items-center justify-between gap-2 pb-2">
              <h2 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#5C564E]">
                Sub-Tasks &amp; Guarding Gods of Olympus
              </h2>
              <span className="text-[11px] text-[#787166]">
                Zeus defaults to Node {draftNodes.length} (editable)
              </span>
            </div>

            <div className="max-h-[400px] space-y-2.5 overflow-y-auto pr-1">
              {draftNodes.map((node, idx) => {
                const god = getOlympusGod(node.godId);
                const xpInfo = calculateOlympusNodeXp(node.godId, idx, false, hardMode);
                const isFinal = idx === draftNodes.length - 1;
                const isSelected = idx === selectedIndex;

                return (
                  <div
                    key={idx}
                    onClick={() => setSelectedIndex(idx)}
                    data-testid={`olympus-setup-row-${idx}`}
                    className={`rounded-lg border p-3 transition-colors ${
                      isSelected
                        ? 'border-[#9E2A2B] bg-[#FAF4EE]'
                        : 'border-[#E6E1D6] bg-[#FAF8F4]'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                          style={{ backgroundColor: god.primaryHex }}
                        >
                          {idx + 1}
                        </span>
                        <span className="text-xs font-bold text-[#191714]">
                          {isFinal ? 'Summit Boss' : `Ascent Node ${idx + 1}`}
                        </span>
                        {isFinal && (
                          <span className="text-[11px] font-medium text-[#8C6214]">
                            (Zeus default · changeable)
                          </span>
                        )}
                      </div>
                      <span
                        data-testid={`olympus-row-xp-${idx}`}
                        className="font-mono-tabular text-xs font-bold text-[#9E2A2B]"
                      >
                        +{xpInfo.baseXp} XP
                      </span>
                    </div>

                    <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                      <input
                        type="text"
                        aria-label={`Sub-task ${idx + 1} title`}
                        value={node.taskTitle}
                        maxLength={80}
                        onChange={(e) => updateDraftNode(idx, { taskTitle: e.target.value })}
                        placeholder={`Sub-task ${idx + 1}`}
                        className="min-h-[38px] rounded-md border border-[#D4CEC2] bg-white px-2.5 text-sm font-medium text-[#191714] focus:border-[#9E2A2B] focus:outline-none"
                      />

                      <select
                        aria-label={`God for node ${idx + 1}`}
                        data-testid={`olympus-god-select-${idx}`}
                        value={node.godId}
                        onChange={(e) =>
                          updateDraftNode(idx, { godId: e.target.value as OlympusGodId })
                        }
                        className="min-h-[38px] rounded-md border border-[#D4CEC2] bg-white px-2.5 text-sm font-semibold text-[#191714] focus:border-[#9E2A2B] focus:outline-none cursor-pointer"
                      >
                        {OLYMPUS_GODS.map((g) => {
                          const optXp = calculateOlympusNodeXp(g.id, idx, false, hardMode).baseXp;
                          return (
                            <option key={g.id} value={g.id}>
                              {g.name} ({g.domain}) — +{optXp} XP
                            </option>
                          );
                        })}
                      </select>
                    </div>

                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <label className="flex min-w-[180px] flex-1 items-center gap-1.5 text-[11px] text-[#5C564E]">
                        <span className="shrink-0 font-semibold">Due:</span>
                        <input
                          type="datetime-local"
                          aria-label={`Target time for node ${idx + 1}`}
                          value={toLocalDateTimeValue(node.scheduledTimeMs)}
                          onChange={(e) => {
                            const parsed = new Date(e.target.value).getTime();
                            if (Number.isFinite(parsed)) {
                              updateDraftNode(idx, { scheduledTimeMs: parsed });
                            }
                          }}
                          className="font-mono-tabular min-h-[34px] w-full rounded border border-[#D4CEC2] bg-white px-2 text-xs text-[#191714]"
                        />
                      </label>

                      <label className="flex items-center gap-1.5 text-[11px] text-[#5C564E]">
                        <span className="font-semibold">Duration:</span>
                        <input
                          type="number"
                          min={5}
                          max={720}
                          step={5}
                          aria-label={`Duration minutes for node ${idx + 1}`}
                          value={node.taskDurationMinutes}
                          onChange={(e) =>
                            updateDraftNode(idx, {
                              taskDurationMinutes: Math.max(5, Number(e.target.value) || 30),
                            })
                          }
                          className="font-mono-tabular min-h-[34px] w-16 rounded border border-[#D4CEC2] bg-white px-2 text-xs font-semibold text-[#191714]"
                        />
                        <span>m</span>
                      </label>

                      <button
                        type="button"
                        onClick={() =>
                          updateDraftNode(idx, {
                            scheduledTimeMs: Date.now() + 90 * 60_000,
                          })
                        }
                        className="min-h-[34px] whitespace-nowrap rounded border border-[#D4CEC2] bg-white px-2 text-[11px] font-semibold text-[#5C564E] hover:border-[#9E2A2B] hover:text-[#9E2A2B] cursor-pointer"
                      >
                        In 1.5h
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {selectedDraftNode && (
            <div className="flex items-center justify-between gap-2 rounded-lg border border-[#E6E1D6] bg-[#FAF8F4] px-3 py-2 text-xs text-[#5C564E]">
              <span>
                Selected Node {selectedIndex + 1}:{' '}
                <strong className="text-[#191714]">
                  {getOlympusGod(selectedDraftNode.godId).name}
                </strong>{' '}
                — {getOlympusGod(selectedDraftNode.godId).title}
              </span>
              <span className="inline-flex items-center gap-1 font-semibold text-[#9E2A2B]">
                <Zap className="h-3.5 w-3.5" aria-hidden="true" />
                3h Reminder Active Before Due
              </span>
            </div>
          )}

          {setupError && (
            <div className="flex items-center gap-2 rounded-lg border border-[#DC2626] bg-[#FEF2F2] px-3 py-2 text-xs font-semibold text-[#991B1B]">
              <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{setupError}</span>
            </div>
          )}

          <button
            type="submit"
            data-testid="start-olympus-climb-btn"
            className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-[#9E2A2B] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#7E2122] cursor-pointer"
          >
            <Swords className="h-4 w-4" aria-hidden="true" />
            <span>Begin Climb to Mount Olympus ({draftNodes.length} Gods)</span>
          </button>
        </form>
      </div>
    </div>
  );
};
