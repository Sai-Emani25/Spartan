import test from 'node:test';
import assert from 'node:assert/strict';
import type { SpartanState } from '../types/spartan';
import {
  abandonGodSlayerClimb,
  addDailyHabit,
  applyChainsDailyMissPenalty,
  buildDefaultOlympusNodes,
  calculateOlympusNodeXp,
  checkChainsOfHadesClimbFailure,
  clearPinnedBadgeSlot,
  completeOlympusNode,
  computeAchievements,
  computeBodyMuscleChart,
  computeCampaignStreak,
  computeRank,
  computeSixForms,
  createEmptyState,
  DAILY_FORGE_XP,
  EMOTIONAL_BOOST_HOURS,
  EMOTIONAL_COOLDOWN_HOURS,
  evaluateChainsDailyPenalties,
  evaluateSpiritualDecay,
  exportSpartanJson,
  FULL_SWEEP_XP,
  getActiveXpMultiplier,
  getUpcomingOlympusReminders,
  isEmotionalBoostActive,
  isHabitCompletedForDate,
  isPandorasBoxEligible,
  isTwilightWindow,
  MAX_OLYMPUS_TASKS,
  MIN_OLYMPUS_TASKS,
  openPandorasBox,
  parseAndValidateSpartanImport,
  RANK_TIERS,
  setAdversityMode,
  setSpartanName,
  shiftDate,
  startGodSlayerClimb,
  toggleChainsOfHadesMode,
  toggleHabitCompletion,
  toggleHardMode,
  togglePinnedBadge,
  triggerEmotionalStrike,
} from './spartanLogic';
import { getTierVisualSpec } from './spartan3DModel';

test('26-tier Spartan ladder scales 1000x harder from Paidion to Kratos (12.5M XP)', () => {
  assert.equal(RANK_TIERS.length >= 25, true);
  assert.equal(RANK_TIERS.length, 26);
  assert.equal(computeRank(0).title, 'Paidion');
  assert.equal(computeRank(75_000).title, 'Mikichizomenos');
  assert.equal(computeRank(1_340_000).title, 'Hoplite');
  assert.equal(computeRank(6_070_000).title, 'Basileus');
  assert.equal(computeRank(12_500_000).title, 'Kratos');
  assert.equal(computeRank(12_500_000).nextTitle, null);
  assert.equal(computeRank(12_500_000).totalTiers, 26);
  assert.equal(computeRank(-250).title, 'Paidion');
});

test('3D model tier spec scales physique, uniquely styles all 26 models, and equips Kratos at Tier 26', () => {
  const tier1 = getTierVisualSpec(1);
  const tier26 = getTierVisualSpec(26);
  assert.equal(tier1.muscleBulk < tier26.muscleBulk, true);
  assert.equal(tier1.hasKratosTattoo, false);
  assert.equal(tier26.hasKratosTattoo, true);
  assert.equal(tier26.pauldron, 'golden_fleece');
  assert.equal(tier26.rightWeapon, 'chaos_blade');
  assert.equal(tier26.leftWeapon, 'chaos_blade');
  assert.equal(tier26.backWeapon, 'leviathan_axe');

  const signatures = new Set<string>();
  for (let lv = 1; lv <= 26; lv++) {
    const s = getTierVisualSpec(lv);
    const sig = [
      s.torsoArmor,
      s.pauldron,
      s.headGear,
      s.cape,
      s.wristGear,
      s.rightWeapon,
      s.leftWeapon,
      s.leftShield,
      s.backWeapon,
      s.beardStage,
    ].join('|');
    assert.equal(signatures.has(sig), false, `Duplicate 3D spec detected at tier ${lv}: ${sig}`);
    signatures.add(sig);
  }
  assert.equal(signatures.size, 26);
});

test('4 PM to 8 PM Forge Window activates accurately and boosts XP by 1.25x', () => {
  const before4pm = new Date(2026, 11, 6, 15, 59, 0).getTime();
  const at4pm = new Date(2026, 11, 6, 16, 0, 0).getTime();
  const at759pm = new Date(2026, 11, 6, 19, 59, 0).getTime();
  const at8pm = new Date(2026, 11, 6, 20, 0, 0).getTime();

  assert.equal(isTwilightWindow(before4pm), false);
  assert.equal(isTwilightWindow(at4pm), true);
  assert.equal(isTwilightWindow(at759pm), true);
  assert.equal(isTwilightWindow(at8pm), false);

  const state = createEmptyState();
  assert.equal(getActiveXpMultiplier(state, 0, before4pm), 1);
  assert.equal(getActiveXpMultiplier(state, 0, at4pm), 1.25);
});

test('Emotional Strike activates 8h XP boost, enforces 48h cooldown, and tracks restraint', () => {
  const now = new Date(2026, 11, 6, 10, 0, 0).getTime();
  let state = createEmptyState();

  state = triggerEmotionalStrike(state, '2026-12-06', now);
  assert.equal(state.emotionalStrikeCount, 1);
  assert.equal(isEmotionalBoostActive(state, now + 1000), true);
  assert.equal(
    isEmotionalBoostActive(state, now + EMOTIONAL_BOOST_HOURS * 3600 * 1000 + 1),
    false
  );

  assert.throws(
    () => triggerEmotionalStrike(state, '2026-12-07', now + 24 * 3600 * 1000),
    /48-hour cooldown/
  );

  const after48h = now + EMOTIONAL_COOLDOWN_HOURS * 3600 * 1000 + 1000;
  state = triggerEmotionalStrike(state, '2026-12-08', after48h);
  assert.equal(state.emotionalStrikeCount, 2);
});

test('Body Strength supports daily/weekly cadence and head-to-toe muscle group chart', () => {
  let state = createEmptyState();
  state = addDailyHabit(
    state,
    {
      title: 'Heavy Barbell Squats',
      category: 'Body',
      difficulty: 'spartan',
      cadence: 'weekly',
      muscleGroup: 'Legs',
    },
    '2026-12-01',
    'body_legs'
  ).state;

  state = toggleHabitCompletion(state, 'body_legs', '2026-12-02').state;

  const legsHabit = state.habits[0];
  assert.equal(isHabitCompletedForDate(legsHabit, state.completions, '2026-12-06'), true);
  assert.equal(isHabitCompletedForDate(legsHabit, state.completions, '2026-12-07'), false);

  const chart = computeBodyMuscleChart(state);
  const legsStat = chart.find((c) => c.muscleGroup === 'Legs');
  assert.equal(legsStat?.completions, 1);
  assert.equal((legsStat?.strengthScore ?? 0) > 0, true);
});

test('Mental adversity mode & Emotional Strike boost XP cleanly outside 4-8 PM window', () => {
  const now10am = new Date(2026, 11, 6, 10, 0, 0).getTime();
  let state = createEmptyState();
  state = addDailyHabit(
    state,
    { title: 'Study Under Pressure', category: 'Mental', difficulty: 'iron' },
    '2026-12-06',
    'm1'
  ).state;

  state = setAdversityMode(state, 'fight');
  state = triggerEmotionalStrike(state, '2026-12-06', now10am);
  const out = toggleHabitCompletion(state, 'm1', '2026-12-06', now10am + 5000);

  assert.equal(out.xpDelta, 79 + FULL_SWEEP_XP);
  assert.equal(out.state.hardshipCompletions, 1);
});

test('Spiritual meter caps at 100% and decays on missed spiritual days without double-penalizing', () => {
  let state = createEmptyState();
  state = addDailyHabit(
    state,
    { title: 'Morning Prayer', category: 'Spiritual', difficulty: 'spartan' },
    '2026-12-01',
    'sp1'
  ).state;

  state = { ...state, spiritualMeter: 90 };
  state = toggleHabitCompletion(state, 'sp1', '2026-12-01').state;
  assert.equal(state.spiritualMeter, 100);

  state = { ...state, lastSpiritualEvaluatedDate: '2026-12-02' };
  const evaluated = evaluateSpiritualDecay(state, '2026-12-04');
  assert.equal(evaluated.spiritualMeter, 80);

  const evaluatedAgain = evaluateSpiritualDecay(evaluated, '2026-12-04');
  assert.equal(evaluatedAgain.spiritualMeter, 80);
});

test('6-Form Datagram scores compute across all 6 strengths', () => {
  let state = createEmptyState();
  state = addDailyHabit(
    state,
    { title: 'Ally Check-in', category: 'Spartan', difficulty: 'bronze' },
    '2026-12-06',
    's1'
  ).state;
  state = toggleHabitCompletion(state, 's1', '2026-12-06').state;

  const scores = computeSixForms(state, '2026-12-06');
  assert.equal(scores.spartan > 0, true);
  assert.equal(scores.willConsistencyRate, 100);
  assert.equal(scores.will > 0, true);
  assert.equal(scores.emotional > 0, true);
});

test('JSON export/import preserves v2 state, spartanName, pins, and modes', () => {
  let state = createEmptyState();
  state = setSpartanName(state, 'Leonidas');
  state = addDailyHabit(
    state,
    { title: 'Pushups', category: 'Body', difficulty: 'iron', cadence: 'daily', muscleGroup: 'Chest' },
    '2026-12-06',
    'b1'
  ).state;
  state = setAdversityMode(state, 'exam');
  state = toggleChainsOfHadesMode(state);
  state = togglePinnedBadge(state, 'first_oath', 0);

  const json = exportSpartanJson(state);
  const parsed = parseAndValidateSpartanImport(json);
  assert.equal(parsed.spartanName, 'Leonidas');
  assert.equal(parsed.adversityMode, 'exam');
  assert.equal(parsed.chainsOfHadesActive, true);
  assert.deepEqual(parsed.pinnedBadgeIds, ['first_oath']);
  assert.equal(parsed.habits[0].muscleGroup, 'Chest');
  assert.equal(parsed.xp, DAILY_FORGE_XP);
  assert.equal(computeCampaignStreak(parsed, '2026-12-06'), 0);
});

test('God Slayer enforces 3-to-10 sub-task bounds, Zeus default last (changeable), and varying XP by God', () => {
  const now = new Date(2026, 11, 6, 10, 0, 0).getTime();
  const minNodes = buildDefaultOlympusNodes(1, now, 12);
  assert.equal(minNodes.length, MIN_OLYMPUS_TASKS);
  assert.equal(minNodes[minNodes.length - 1].godId, 'zeus');

  const maxNodes = buildDefaultOlympusNodes(18, now, 24);
  assert.equal(maxNodes.length, MAX_OLYMPUS_TASKS);
  assert.equal(maxNodes[maxNodes.length - 1].godId, 'zeus');

  const hermesNode0 = calculateOlympusNodeXp('hermes', 0, false).totalXp;
  const poseidonNode0 = calculateOlympusNodeXp('poseidon', 0, false).totalXp;
  const zeusNode2 = calculateOlympusNodeXp('zeus', 2, false).totalXp;
  assert.equal(poseidonNode0 > hermesNode0, true);
  assert.equal(zeusNode2 > poseidonNode0, true);

  const empty = createEmptyState();
  assert.throws(
    () =>
      startGodSlayerClimb(
        empty,
        {
          totalDurationHours: 6,
          rapidSuccessionMinutes: 30,
          nodes: minNodes.slice(0, 2),
        },
        now
      ),
    /Minimum 3/
  );
  assert.throws(
    () =>
      startGodSlayerClimb(
        empty,
        {
          totalDurationHours: 12,
          rapidSuccessionMinutes: 30,
          nodes: [...maxNodes, maxNodes[0]],
        },
        now
      ),
    /cannot exceed 10/
  );
});

test('God Slayer sequential combat, rapid-succession bonus, heavy Summit Reward, and 3h reminders', () => {
  const startMs = new Date(2026, 11, 6, 10, 0, 0).getTime();
  let state = createEmptyState();

  const nodes = [
    {
      godId: 'hermes' as const,
      taskTitle: 'Sprint Drills',
      scheduledTimeMs: startMs + 2 * 3600 * 1000,
      taskDurationMinutes: 25,
    },
    {
      godId: 'ares' as const,
      taskTitle: 'Heavy Deadlifts',
      scheduledTimeMs: startMs + 5 * 3600 * 1000,
      taskDurationMinutes: 45,
    },
    {
      godId: 'poseidon' as const,
      taskTitle: 'Cold River Swim',
      scheduledTimeMs: startMs + 8 * 3600 * 1000,
      taskDurationMinutes: 30,
    },
  ];

  state = startGodSlayerClimb(
    state,
    {
      climbTitle: 'Aegean Trial',
      totalDurationHours: 10,
      rapidSuccessionMinutes: 45,
      nodes,
    },
    startMs
  );

  const remindersInitial = getUpcomingOlympusReminders(state, startMs);
  assert.equal(remindersInitial.length, 1);
  assert.equal(remindersInitial[0].nodeIndex, 0);

  assert.throws(() => completeOlympusNode(state, 1, startMs + 60_000), /Defeat Hermes/);

  const out0 = completeOlympusNode(state, 0, startMs + 5 * 60_000);
  state = out0.state;
  assert.equal(out0.completedClimb, false);

  const out1 = completeOlympusNode(state, 1, startMs + 20 * 60_000);
  state = out1.state;
  assert.equal(out1.rapidBonusXp > 0, true);
  assert.equal(state.godSlayer?.rapidChainCount, 1);

  const roundTripped = parseAndValidateSpartanImport(exportSpartanJson(state));
  const out2 = completeOlympusNode(roundTripped, 2, startMs + 35 * 60_000);
  state = out2.state;
  assert.equal(out2.completedClimb, true);
  assert.equal(out2.summitRewardXp >= 600, true);
  assert.equal(state.completedOlympusClimbs, 1);
  assert.equal(state.normalOlympusClimbs, 1);

  const resetState = abandonGodSlayerClimb(state);
  assert.equal(resetState.godSlayer, null);
  assert.equal(resetState.completedOlympusClimbs, 1);
});

function buildMaxedKratosState(refDate: string): SpartanState {
  let s = createEmptyState();
  s.xp = 12_500_000;
  s.spiritualMeter = 100;
  s.hardshipCompletions = 10;

  // Create 1 habit per category and populate completions so all 6 forms reach 100%
  const cats: Array<{ id: string; cat: 'Body' | 'Emotional' | 'Spartan' | 'Mental' | 'Will' | 'Spiritual'; mg?: 'Neck & Traps' | 'Shoulders' | 'Chest' | 'Back' | 'Arms' | 'Core' | 'Glutes & Hips' | 'Legs' | 'Calves & Feet' | 'Full Body' }> = [
    { id: 'h_body1', cat: 'Body', mg: 'Chest' },
    { id: 'h_body2', cat: 'Body', mg: 'Legs' },
    { id: 'h_body3', cat: 'Body', mg: 'Back' },
    { id: 'h_body4', cat: 'Body', mg: 'Shoulders' },
    { id: 'h_emo', cat: 'Emotional' },
    { id: 'h_spa', cat: 'Spartan' },
    { id: 'h_men', cat: 'Mental' },
    { id: 'h_wil', cat: 'Will' },
    { id: 'h_spi', cat: 'Spiritual' },
  ];

  const startDay = shiftDate(refDate, -10);
  s.habits = cats.map((c) => ({
    id: c.id,
    title: `Max ${c.id}`,
    category: c.cat,
    difficulty: 'spartan' as const,
    createdDate: startDay,
    archived: false,
    ...(c.cat === 'Body' ? { cadence: 'daily' as const, muscleGroup: c.mg } : {}),
  }));

  for (let i = 0; i <= 10; i++) {
    const d = shiftDate(startDay, i);
    s.completions[d] = cats.map((c) => c.id);
    s.sweepBonusDates.push(d);
    s.forgedDates.push(d);
  }
  return s;
}

test("Pandora's Box remains locked until Kratos + all 6 Strengths 100%, then enables Hard Mode", () => {
  const refDate = '2026-12-06';
  let state = createEmptyState();
  state.xp = 12_500_000; // Kratos XP without 100% strengths
  assert.equal(isPandorasBoxEligible(state, refDate), false);
  assert.throws(() => openPandorasBox(state, refDate), /remains sealed/);

  // Max out all 6 forms + Kratos
  state = buildMaxedKratosState(refDate);
  assert.equal(isPandorasBoxEligible(state, refDate), true);

  state = openPandorasBox(state, refDate);
  assert.equal(state.pandoraOpened, true);
  assert.equal(state.hardMode, true);

  // Hard mode gives much less XP and shorter climb timers
  const now10am = new Date(2026, 11, 6, 10, 0, 0).getTime();
  const hardMult = getActiveXpMultiplier(state, 0, now10am);
  assert.equal(hardMult, 0.35);
  const normalNodeXp = calculateOlympusNodeXp('zeus', 2, false, false).totalXp;
  const hardNodeXp = calculateOlympusNodeXp('zeus', 2, false, true).totalXp;
  assert.equal(hardNodeXp < normalNodeXp, true);

  const hardClimbState = startGodSlayerClimb(
    state,
    {
      climbTitle: 'Hard Ascent',
      totalDurationHours: 12,
      rapidSuccessionMinutes: 60,
      nodes: [
        { godId: 'hermes', taskTitle: 'A', scheduledTimeMs: now10am + 4 * 3600_000, taskDurationMinutes: 40 },
        { godId: 'ares', taskTitle: 'B', scheduledTimeMs: now10am + 8 * 3600_000, taskDurationMinutes: 40 },
        { godId: 'zeus', taskTitle: 'C', scheduledTimeMs: now10am + 12 * 3600_000, taskDurationMinutes: 40 },
      ],
    },
    now10am
  );
  assert.equal(hardClimbState.godSlayer?.totalDurationHours, 6);
  assert.equal(hardClimbState.godSlayer?.rapidSuccessionMinutes, 30);
  assert.equal(hardClimbState.godSlayer?.nodes[0].taskDurationMinutes, 20);

  state = toggleHardMode(state);
  assert.equal(state.hardMode, false);
});

test('Chains of Hades resets to Tier 1 on missed Olympus climb task, and deducts negative XP on missed daily habits', () => {
  const refDate = '2026-12-06';
  const startMs = new Date(2026, 11, 6, 10, 0, 0).getTime();
  let state = createEmptyState();
  state.xp = 500_000;
  state.chainsOfHadesActive = true;
  state = addDailyHabit(
    state,
    { title: 'Iron Focus', category: 'Will', difficulty: 'iron' },
    '2026-12-04',
    'w1'
  ).state;
  state.sweepBonusDates = ['2026-12-04', '2026-12-05'];
  state.lastChainsDailyEvaluatedDate = '2026-12-04';

  // Missed daily habits deduct negative XP without wiping account tier/xp to 0
  const dailyCheck = evaluateChainsDailyPenalties(state, refDate);
  assert.equal(dailyCheck.missedCount, 2);
  assert.equal(dailyCheck.xpPenalty > 0, true);
  assert.equal(dailyCheck.state.xp, state.xp - dailyCheck.xpPenalty);

  // Manual daily miss penalty can push XP negative without resetting account
  const lowXpState = { ...createEmptyState(), chainsOfHadesActive: true, xp: 10, habits: state.habits };
  const negRes = applyChainsDailyMissPenalty(lowXpState, 'w1');
  assert.equal(negRes.state.xp < 0, true);

  // Missed Olympus task deadline resets account to Tier 1 (xp = 0) and wipes streak
  const climbState = startGodSlayerClimb(
    dailyCheck.state,
    {
      climbTitle: 'Hades Gauntlet',
      totalDurationHours: 6,
      rapidSuccessionMinutes: 30,
      nodes: [
        { godId: 'hermes', taskTitle: 'Node 1', scheduledTimeMs: startMs + 30 * 60_000, taskDurationMinutes: 20 },
        { godId: 'ares', taskTitle: 'Node 2', scheduledTimeMs: startMs + 120 * 60_000, taskDurationMinutes: 20 },
        { godId: 'zeus', taskTitle: 'Node 3', scheduledTimeMs: startMs + 180 * 60_000, taskDurationMinutes: 20 },
      ],
    },
    startMs
  );

  // Advance past Node 1 deadline without completing it
  const deathCheck = checkChainsOfHadesClimbFailure(climbState, startMs + 31 * 60_000);
  assert.equal(deathCheck.failed, true);
  assert.equal(deathCheck.state.xp, 0);
  assert.equal(computeRank(deathCheck.state.xp).level, 1);
  assert.equal(deathCheck.state.sweepBonusDates.length, 0);
  assert.equal(deathCheck.state.chainsOfHadesDeathCount, 1);
  assert.notEqual(deathCheck.state.godSlayer?.failedAtMs, null);
});

test('Profile 3-slot pinning & all 15 new Spartan achievements evaluate accurately', () => {
  const refDate = '2026-12-06';
  let state = buildMaxedKratosState(refDate);
  state = openPandorasBox(state, refDate);

  // Pin 3 badges into Profile slots
  state = togglePinnedBadge(state, 'the_agoge', 0);
  state = togglePinnedBadge(state, 'ghost_of_spartan', 1);
  state = togglePinnedBadge(state, 'pandoras_box', 2);
  assert.equal(state.pinnedBadgeIds.length, 3);

  // Populate 365-day full sweep + 90-day post-break streak + 365-day restraint + 100 climbs
  const sweepDays: string[] = [];
  for (let i = 364; i >= 0; i--) {
    const d = shiftDate(refDate, -i);
    sweepDays.push(d);
    state.completions[d] = state.habits.map((h) => h.id);
  }
  state.sweepBonusDates = sweepDays;
  state.forgedDates = [shiftDate(refDate, -365)];
  // Simulate earlier break via prior completion gap
  const gapDay = shiftDate(refDate, -400);
  state.completions[gapDay] = ['h_body1'];

  state.completedOlympusClimbs = 100;
  state.normalOlympusClimbs = 10;
  state.chainsOfHadesClimbs = 1;
  state.hardModeChainsClimbs = 100;

  const badges = computeAchievements(state, refDate);
  assert.equal(badges.length, 24);
  const byId = new Map(badges.map((b) => [b.id, b]));

  for (const id of [
    'the_agoge',
    'mark_of_sparta',
    'ghost_of_spartan',
    'king_of_gods',
    'valhalla',
    'a_true_spartan',
    'god_of_peace',
    'bronze_shield_sparta',
    'silver_shield_sparta',
    'diamond_shield_sparta',
    'back_from_the_dead',
    'conqueror_of_olympus',
    'pandoras_box',
    'the_chains_of_hades',
    'the_god_of_war',
  ]) {
    assert.equal(byId.get(id)?.unlocked, true, `Expected achievement ${id} to be unlocked`);
  }

  state = clearPinnedBadgeSlot(state, 1);
  assert.equal(state.pinnedBadgeIds.length, 2);
});
