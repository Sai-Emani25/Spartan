import type {
  AdversityMode,
  BodyCadence,
  BodyMuscleStat,
  GodSlayerClimb,
  Habit,
  HabitCategory,
  HabitDifficulty,
  MuscleGroup,
  OlympusGodId,
  OlympusGodSpec,
  OlympusNode,
  OlympusReminder,
  SixFormScores,
  SpartanBadge,
  SpartanRank,
  SpartanState,
} from '../types/spartan';

export const STORAGE_KEY = 'spartan_habit_campaign_v2';
export const LEGACY_STORAGE_KEY = 'spartan_habit_campaign_v1';
export const DAILY_FORGE_XP = 50;
export const FULL_SWEEP_XP = 40;
export const EMOTIONAL_BOOST_HOURS = 8;
export const EMOTIONAL_COOLDOWN_HOURS = 48;
export const EMOTIONAL_BOOST_MULTIPLIER = 1.5;
export const TWILIGHT_START_HOUR = 16; // 4:00 PM local time
export const TWILIGHT_END_HOUR = 20; // 8:00 PM local time
export const TWILIGHT_MULTIPLIER = 1.25; // +25% XP during 4 PM - 8 PM
export const MIN_OLYMPUS_TASKS = 3;
export const MAX_OLYMPUS_TASKS = 10;
export const OLYMPUS_REMINDER_WINDOW_MS = 3 * 3600 * 1000; // 3 hours before sub-task
export const OLYMPUS_SUMMIT_BASE_XP = 350;
export const TIER_XP_SCALE = 1000;
export const HARD_MODE_HABIT_XP_MULT = 0.35;
export const HARD_MODE_OLYMPUS_XP_MULT = 0.6;
export const HARD_MODE_TIME_FACTOR = 0.5;
export const MAX_PROFILE_PINS = 3;

export function formatXpNumber(xp: number): string {
  const safe = Math.trunc(xp);
  const abs = Math.abs(safe);
  const sign = safe < 0 ? '-' : '';
  if (abs >= 1_000_000) {
    return `${sign}${(abs / 1_000_000).toFixed(abs % 1_000_000 === 0 ? 0 : 2)}M`;
  }
  return safe.toLocaleString('en-US');
}

export const OLYMPUS_GODS: OlympusGodSpec[] = [
  {
    id: 'hermes',
    name: 'Hermes',
    title: 'Winged Herald',
    domain: 'Speed & Footpaths',
    baseXp: 90,
    difficultyRating: 2,
    primaryHex: '#2A7B6F',
    accentHex: '#8CD7C6',
  },
  {
    id: 'artemis',
    name: 'Artemis',
    title: 'Silver Huntress',
    domain: 'Moonlit Hunt',
    baseXp: 110,
    difficultyRating: 3,
    primaryHex: '#355B7E',
    accentHex: '#9EC5E6',
  },
  {
    id: 'apollo',
    name: 'Apollo',
    title: 'Solar Archer',
    domain: 'Light & Prophecy',
    baseXp: 125,
    difficultyRating: 4,
    primaryHex: '#B6771D',
    accentHex: '#F7D070',
  },
  {
    id: 'hephaestus',
    name: 'Hephaestus',
    title: 'Lord of the Forge',
    domain: 'Volcanic Steel',
    baseXp: 140,
    difficultyRating: 5,
    primaryHex: '#9C4221',
    accentHex: '#F39C6B',
  },
  {
    id: 'athena',
    name: 'Athena',
    title: 'Aegis Strategist',
    domain: 'Wisdom & Warcraft',
    baseXp: 160,
    difficultyRating: 6,
    primaryHex: '#465B7A',
    accentHex: '#D4AF37',
  },
  {
    id: 'hera',
    name: 'Hera',
    title: 'Queen of Heaven',
    domain: 'Sovereign Crown',
    baseXp: 175,
    difficultyRating: 6,
    primaryHex: '#6F3B78',
    accentHex: '#E0B4E8',
  },
  {
    id: 'ares',
    name: 'Ares',
    title: 'Blood-Sworn God of War',
    domain: 'Battlefield Fury',
    baseXp: 195,
    difficultyRating: 7,
    primaryHex: '#9E2A2B',
    accentHex: '#F07167',
  },
  {
    id: 'hades',
    name: 'Hades',
    title: 'Helm of Darkness',
    domain: 'Underworld Abyss',
    baseXp: 225,
    difficultyRating: 8,
    primaryHex: '#37323E',
    accentHex: '#B589D6',
  },
  {
    id: 'poseidon',
    name: 'Poseidon',
    title: 'Earthshaker',
    domain: 'Tempest & Trident',
    baseXp: 260,
    difficultyRating: 9,
    primaryHex: '#1D4E6E',
    accentHex: '#63B8D9',
  },
  {
    id: 'zeus',
    name: 'Zeus',
    title: 'King of Olympus',
    domain: 'Sky & Thunderbolt',
    baseXp: 350,
    difficultyRating: 10,
    primaryHex: '#8C6214',
    accentHex: '#F9D65C',
  },
];

export const OLYMPUS_GOD_MAP: Record<OlympusGodId, OlympusGodSpec> = Object.fromEntries(
  OLYMPUS_GODS.map((g) => [g.id, g])
) as Record<OlympusGodId, OlympusGodSpec>;

export function getOlympusGod(godId: OlympusGodId): OlympusGodSpec {
  return OLYMPUS_GOD_MAP[godId] || OLYMPUS_GODS[0];
}

export const DIFFICULTY_CONFIG: Record<
  HabitDifficulty,
  { label: string; baseXp: number; tierName: string; spiritualGain: number }
> = {
  bronze: { label: 'Bronze', baseXp: 20, tierName: 'Steady', spiritualGain: 8 },
  iron: { label: 'Iron', baseXp: 35, tierName: 'Standard', spiritualGain: 14 },
  spartan: { label: 'Spartan', baseXp: 50, tierName: 'Hard', spiritualGain: 20 },
};

export const CATEGORY_LIST: HabitCategory[] = [
  'Body',
  'Emotional',
  'Spartan',
  'Mental',
  'Will',
  'Spiritual',
];

export const CATEGORY_META: Record<
  HabitCategory,
  { shortLabel: string; description: string }
> = {
  Body: {
    shortLabel: 'Body Strength',
    description: 'Head-to-toe physical training on a daily or weekly split.',
  },
  Emotional: {
    shortLabel: 'Emotional Strength',
    description: 'Self-mastery, calm under provocation, and emotional restraint.',
  },
  Spartan: {
    shortLabel: 'Spartan Strength',
    description: 'Loyalty, people skills, brotherhood, and leading others.',
  },
  Mental: {
    shortLabel: 'Mental Strength',
    description: 'Fortitude during sickness, travel, exams, and hard battles.',
  },
  Will: {
    shortLabel: 'Will Power',
    description: 'Unbroken daily execution and total habit consistency.',
  },
  Spiritual: {
    shortLabel: 'Spiritual Strength',
    description: 'Daily devotion toward God and inner stillness (0–100%).',
  },
};

export const MUSCLE_GROUPS: MuscleGroup[] = [
  'Neck & Traps',
  'Shoulders',
  'Chest',
  'Back',
  'Arms',
  'Core',
  'Glutes & Hips',
  'Legs',
  'Calves & Feet',
  'Full Body',
];

export const ADVERSITY_MODES: Record<
  AdversityMode,
  { label: string; bonusPct: number; multiplier: number; note: string }
> = {
  normal: { label: 'Standard', bonusPct: 0, multiplier: 1, note: 'Steady peacetime training' },
  sick: { label: 'Sick Mode', bonusPct: 25, multiplier: 1.25, note: '+25% XP while recovering' },
  travelling: {
    label: 'Travelling',
    bonusPct: 25,
    multiplier: 1.25,
    note: '+25% XP on the road',
  },
  exam: { label: 'Exam Mode', bonusPct: 35, multiplier: 1.35, note: '+35% XP under heavy study' },
  fight: {
    label: 'Fight Mode',
    bonusPct: 50,
    multiplier: 1.5,
    note: '+50% XP when life gets tough',
  },
};

export interface SpartanTierSpec {
  level: number;
  title: string;
  subtitle: string;
  minXp: number;
  gearSummary: string;
  physiquePower: number; // 1..100 for UI + 3D muscle scaling
}

export const RANK_TIERS: SpartanTierSpec[] = [
  {
    level: 1,
    title: 'Paidion',
    subtitle: 'Child of Sparta · Entry into the Agoge',
    minXp: 0,
    gearSummary: 'Linen chiton & oak staff',
    physiquePower: 8,
  },
  {
    level: 2,
    title: 'Mikichizomenos',
    subtitle: 'Agoge Novice · Barefoot endurance',
    minXp: 75_000,
    gearSummary: 'Wrapped shin bands & training spear',
    physiquePower: 12,
  },
  {
    level: 3,
    title: 'Propais',
    subtitle: 'Young Runner · Bread & cold river discipline',
    minXp: 160_000,
    gearSummary: 'Crimson sash & twin wooden clubs',
    physiquePower: 16,
  },
  {
    level: 4,
    title: 'Pais',
    subtitle: 'Agoge Youth · First shield drills',
    minXp: 260_000,
    gearSummary: 'Leather bracers & oak buckler',
    physiquePower: 20,
  },
  {
    level: 5,
    title: 'Melleiren',
    subtitle: 'Senior Youth · Night watch & austerity',
    minXp: 380_000,
    gearSummary: 'Hide chest strap & iron javelin',
    physiquePower: 24,
  },
  {
    level: 6,
    title: 'Eiren',
    subtitle: 'Squad Mentor · Leading younger initiates',
    minXp: 520_000,
    gearSummary: 'Wolf-pelt mantle & bronze-rim shield',
    physiquePower: 28,
  },
  {
    level: 7,
    title: 'Bouagos',
    subtitle: 'Herd Leader · Hardened phalanx drills',
    minXp: 680_000,
    gearSummary: 'Copper vambraces & bronze greaves',
    physiquePower: 32,
  },
  {
    level: 8,
    title: 'Kryptes',
    subtitle: 'Silent Scout · Solitary Laconia survival',
    minXp: 870_000,
    gearSummary: 'Obsidian cowl & twin iron daggers',
    physiquePower: 36,
  },
  {
    level: 9,
    title: 'Neaniskos',
    subtitle: 'Shieldbearer · Battle-ready musculature',
    minXp: 1_090_000,
    gearSummary: 'Bronze pectoral & lambda shield',
    physiquePower: 40,
  },
  {
    level: 10,
    title: 'Hoplite',
    subtitle: 'Phalanx Warrior · Locked in the crimson line',
    minXp: 1_340_000,
    gearSummary: 'Corinthian helm, Aspis & dory spear',
    physiquePower: 45,
  },
  {
    level: 11,
    title: 'Ekdromos',
    subtitle: 'Swift Striker · Breaking enemy flanks',
    minXp: 1_620_000,
    gearSummary: 'Athletic bronze cuirass & xiphos blade',
    physiquePower: 49,
  },
  {
    level: 12,
    title: 'Hippeus',
    subtitle: 'Royal Guard · Chosen 300 vanguard',
    minXp: 1_930_000,
    gearSummary: 'Silver-bronze pauldrons & crimson cape',
    physiquePower: 53,
  },
  {
    level: 13,
    title: 'Enomotarch',
    subtitle: 'Platoon Commander · Front-rank anchor',
    minXp: 2_280_000,
    gearSummary: 'Engraved muscle cuirass & gilded Aspis',
    physiquePower: 57,
  },
  {
    level: 14,
    title: 'Pentekoster',
    subtitle: 'Company Chief · Master of iron discipline',
    minXp: 2_670_000,
    gearSummary: 'Twin bronze shoulder plates & kopis',
    physiquePower: 61,
  },
  {
    level: 15,
    title: 'Lochagos',
    subtitle: 'Battalion Captain · Lion-hearted tactician',
    minXp: 3_100_000,
    gearSummary: 'Gold-crested helm & lion-boss shield',
    physiquePower: 65,
  },
  {
    level: 16,
    title: 'Mora Captain',
    subtitle: 'Regiment Pillar · Unbroken under siege',
    minXp: 3_580_000,
    gearSummary: 'Forged steel plate & bearded war-axe',
    physiquePower: 69,
  },
  {
    level: 17,
    title: 'Harmost',
    subtitle: 'Citadel Governor · Iron law of Laconia',
    minXp: 4_110_000,
    gearSummary: 'Crimson war-plate & spiked pauldrons',
    physiquePower: 73,
  },
  {
    level: 18,
    title: 'Polemarch',
    subtitle: 'War Commander · Tempest of the battlefield',
    minXp: 4_700_000,
    gearSummary: 'Dark-iron warlord armor & ember plinth',
    physiquePower: 77,
  },
  {
    level: 19,
    title: 'Geron Champion',
    subtitle: 'Elder Duelist · Battle-scarred legend',
    minXp: 5_350_000,
    gearSummary: 'Obsidian pauldrons, laurel & greataxe',
    physiquePower: 81,
  },
  {
    level: 20,
    title: 'Basileus',
    subtitle: 'King of Sparta · Sovereign of Thermopylae',
    minXp: 6_070_000,
    gearSummary: 'Golden-bronze royal cuirass & mantle',
    physiquePower: 84,
  },
  {
    level: 21,
    title: 'Agoge Titan',
    subtitle: 'Colossus of Iron · Mortal limits shattered',
    minXp: 6_870_000,
    gearSummary: 'Chained gauntlets & twin heavy blades',
    physiquePower: 88,
  },
  {
    level: 22,
    title: 'Tartarus Breaker',
    subtitle: 'Ashen Warrior · Hardened in underworld fire',
    minXp: 7_760_000,
    gearSummary: 'Ashen skin, war scars & iron maul',
    physiquePower: 91,
  },
  {
    level: 23,
    title: 'Chains of Ares',
    subtitle: 'Oath-Bound Fury · Molten shackles forged',
    minXp: 8_750_000,
    gearSummary: 'Glowing forearm chains & twin curved blades',
    physiquePower: 94,
  },
  {
    level: 24,
    title: 'Demigod of Laconia',
    subtitle: 'Mythic Champion · Crimson mark awakened',
    minXp: 9_850_000,
    gearSummary: 'Golden Fleece pauldron & crimson war-paint',
    physiquePower: 97,
  },
  {
    level: 25,
    title: 'Olympos Slayer',
    subtitle: 'Bane of Titans · Frost axe & divine wrath',
    minXp: 11_100_000,
    gearSummary: 'Runic frost war-axe & blazing aura',
    physiquePower: 99,
  },
  {
    level: 26,
    title: 'Kratos',
    subtitle: 'Ghost of Sparta · Ultimate God of War Tier',
    minXp: 12_500_000,
    gearSummary: 'Ash skin, crimson tattoo, Golden Fleece & Blades of Chaos',
    physiquePower: 100,
  },
];

export const TOTAL_RANK_TIERS = RANK_TIERS.length;

export function formatLocalDate(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseDateStr(dateStr: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function shiftDate(dateStr: string, deltaDays: number): string {
  const dt = parseDateStr(dateStr);
  dt.setDate(dt.getDate() + deltaDays);
  return formatLocalDate(dt);
}

export function getLastNDays(endDateStr: string, count: number): string[] {
  const days: string[] = [];
  for (let i = count - 1; i >= 0; i--) {
    days.push(shiftDate(endDateStr, -i));
  }
  return days;
}

export function getWeekDates(dateStr: string): string[] {
  const dt = parseDateStr(dateStr);
  const day = dt.getDay(); // 0 Sun .. 6 Sat
  const diffToMonday = day === 0 ? -6 : 1 - day;
  const monday = shiftDate(dateStr, diffToMonday);
  return Array.from({ length: 7 }, (_, i) => shiftDate(monday, i));
}

export function formatShortDateLabel(dateStr: string): { weekday: string; dayNum: string } {
  const dt = parseDateStr(dateStr);
  const weekday = dt.toLocaleDateString('en-US', { weekday: 'short' });
  const dayNum = String(dt.getDate());
  return { weekday, dayNum };
}

export function isHabitCompletedForDate(
  habit: Habit,
  completions: Record<string, string[]>,
  dateStr: string
): boolean {
  if (habit.category === 'Body' && habit.cadence === 'weekly') {
    const week = getWeekDates(dateStr);
    return week.some((d) => (completions[d] || []).includes(habit.id));
  }
  return (completions[dateStr] || []).includes(habit.id);
}

export function getActiveHabitsForDate(habits: Habit[], dateStr: string): Habit[] {
  return habits.filter((h) => !h.archived && h.createdDate <= dateStr);
}

export function computeRank(xp: number): SpartanRank {
  const safeXp = Math.max(0, Math.floor(xp));
  let current = RANK_TIERS[0];
  let next: SpartanTierSpec | null = RANK_TIERS[1] ?? null;

  for (let i = 0; i < RANK_TIERS.length; i++) {
    if (safeXp >= RANK_TIERS[i].minXp) {
      current = RANK_TIERS[i];
      next = RANK_TIERS[i + 1] ?? null;
    }
  }

  if (!next) {
    return {
      level: current.level,
      totalTiers: RANK_TIERS.length,
      title: current.title,
      subtitle: current.subtitle,
      gearSummary: current.gearSummary,
      minXp: current.minXp,
      nextMinXp: null,
      nextTitle: null,
      progressPercent: 100,
      xpIntoRank: safeXp - current.minXp,
      xpForNextRank: 0,
    };
  }

  const span = next.minXp - current.minXp;
  const xpIntoRank = safeXp - current.minXp;
  const progressPercent = Math.min(100, Math.max(0, Math.round((xpIntoRank / span) * 100)));

  return {
    level: current.level,
    totalTiers: RANK_TIERS.length,
    title: current.title,
    subtitle: current.subtitle,
    gearSummary: current.gearSummary,
    minXp: current.minXp,
    nextMinXp: next.minXp,
    nextTitle: next.title,
    progressPercent,
    xpIntoRank,
    xpForNextRank: next.minXp - safeXp,
  };
}

export function setSpartanName(state: SpartanState, name: string): SpartanState {
  return {
    ...state,
    spartanName: name.trim().slice(0, 32),
  };
}

export function hasForgedHabitOnDate(state: SpartanState, dateStr: string): boolean {
  return (
    state.forgedDates.includes(dateStr) ||
    state.habits.some((h) => h.createdDate === dateStr)
  );
}

export function computeHabitStreak(
  habitId: string,
  completions: Record<string, string[]>,
  referenceDate: string
): number {
  const isCompletedOn = (d: string) => (completions[d] || []).includes(habitId);

  let cursor = referenceDate;
  if (!isCompletedOn(cursor)) {
    cursor = shiftDate(referenceDate, -1);
    if (!isCompletedOn(cursor)) {
      return 0;
    }
  }

  let streak = 0;
  while (isCompletedOn(cursor)) {
    streak++;
    cursor = shiftDate(cursor, -1);
  }
  return streak;
}

export function computeCampaignStreak(state: SpartanState, referenceDate: string): number {
  const isFullSweepOn = (d: string) => {
    const active = getActiveHabitsForDate(state.habits, d);
    if (active.length === 0) return false;
    return active.every((h) => isHabitCompletedForDate(h, state.completions, d));
  };

  let cursor = referenceDate;
  if (!isFullSweepOn(cursor)) {
    cursor = shiftDate(referenceDate, -1);
    if (!isFullSweepOn(cursor)) {
      return 0;
    }
  }

  let streak = 0;
  while (isFullSweepOn(cursor)) {
    streak++;
    cursor = shiftDate(cursor, -1);
  }
  return streak;
}

export function computeForgeStreak(state: SpartanState, referenceDate: string): number {
  const hasForged = (d: string) => hasForgedHabitOnDate(state, d);
  let cursor = referenceDate;
  if (!hasForged(cursor)) {
    cursor = shiftDate(referenceDate, -1);
    if (!hasForged(cursor)) {
      return 0;
    }
  }

  let streak = 0;
  while (hasForged(cursor)) {
    streak++;
    cursor = shiftDate(cursor, -1);
  }
  return streak;
}

export function computeMultiplierForStreak(streak: number): number {
  const bonusSteps = Math.min(5, Math.max(0, streak));
  return Number((1 + bonusSteps * 0.1).toFixed(1));
}

export function isEmotionalBoostActive(state: SpartanState, nowMs: number = Date.now()): boolean {
  return Boolean(state.emotionalStrikeActiveUntil && state.emotionalStrikeActiveUntil > nowMs);
}

export function isEmotionalCooldownActive(
  state: SpartanState,
  nowMs: number = Date.now()
): boolean {
  return Boolean(state.emotionalStrikeCooldownUntil && state.emotionalStrikeCooldownUntil > nowMs);
}

export function isTwilightWindow(now: Date | number = Date.now()): boolean {
  const dt = typeof now === 'number' ? new Date(now) : now;
  const hour = dt.getHours();
  return hour >= TWILIGHT_START_HOUR && hour < TWILIGHT_END_HOUR;
}

export function getActiveXpMultiplier(
  state: SpartanState,
  priorStreak: number,
  nowMs: number = Date.now()
): number {
  const streakMult = computeMultiplierForStreak(priorStreak);
  const emotionalMult = isEmotionalBoostActive(state, nowMs) ? EMOTIONAL_BOOST_MULTIPLIER : 1;
  const adversityMult = ADVERSITY_MODES[state.adversityMode]?.multiplier ?? 1;
  const twilightMult = isTwilightWindow(nowMs) ? TWILIGHT_MULTIPLIER : 1;
  const hardMult = state.hardMode ? HARD_MODE_HABIT_XP_MULT : 1;
  return Number((streakMult * emotionalMult * adversityMult * twilightMult * hardMult).toFixed(2));
}

export function triggerEmotionalStrike(
  state: SpartanState,
  todayStr: string,
  nowMs: number = Date.now()
): SpartanState {
  if (isEmotionalCooldownActive(state, nowMs)) {
    throw new Error('Emotional Strike is still on 48-hour cooldown.');
  }

  return {
    ...state,
    emotionalStrikeActiveUntil: nowMs + EMOTIONAL_BOOST_HOURS * 3600 * 1000,
    emotionalStrikeCooldownUntil: nowMs + EMOTIONAL_COOLDOWN_HOURS * 3600 * 1000,
    emotionalStrikeCount: state.emotionalStrikeCount + 1,
    emotionalStrikeHistory: state.emotionalStrikeHistory.includes(todayStr)
      ? state.emotionalStrikeHistory
      : [...state.emotionalStrikeHistory, todayStr],
  };
}

export function setAdversityMode(state: SpartanState, mode: AdversityMode): SpartanState {
  return {
    ...state,
    adversityMode: mode,
  };
}

/**
 * Evaluates missed spiritual days from lastSpiritualEvaluatedDate up through yesterday.
 * Idempotent: calling twice on the same date will not double-penalize.
 */
export function evaluateSpiritualDecay(state: SpartanState, todayStr: string): SpartanState {
  const spiritualHabits = state.habits.filter((h) => !h.archived && h.category === 'Spiritual');
  if (spiritualHabits.length === 0) {
    if (state.lastSpiritualEvaluatedDate === todayStr) return state;
    return { ...state, lastSpiritualEvaluatedDate: todayStr };
  }

  const yesterday = shiftDate(todayStr, -1);
  const earliestCreated = spiritualHabits.reduce(
    (min, h) => (h.createdDate < min ? h.createdDate : min),
    spiritualHabits[0].createdDate
  );

  const startCheck = state.lastSpiritualEvaluatedDate
    ? state.lastSpiritualEvaluatedDate
    : earliestCreated;

  if (startCheck >= todayStr) {
    return state;
  }

  let meter = state.spiritualMeter;
  let cursor = startCheck;

  while (cursor <= yesterday) {
    const activeSpiritualOnDay = spiritualHabits.filter((h) => h.createdDate <= cursor);
    if (activeSpiritualOnDay.length > 0) {
      const doneOnDay = state.completions[cursor] || [];
      const didAnySpiritual = activeSpiritualOnDay.some((h) => doneOnDay.includes(h.id));
      if (!didAnySpiritual) {
        meter = Math.max(0, meter - 10);
      }
    }
    cursor = shiftDate(cursor, 1);
  }

  return {
    ...state,
    spiritualMeter: meter,
    lastSpiritualEvaluatedDate: todayStr,
  };
}

export function applySpiritualFailurePenalty(state: SpartanState, amount: number = 10): SpartanState {
  return {
    ...state,
    spiritualMeter: Math.max(0, state.spiritualMeter - amount),
  };
}

export interface AddHabitInput {
  title: string;
  category: HabitCategory;
  difficulty: HabitDifficulty;
  cadence?: BodyCadence;
  muscleGroup?: MuscleGroup;
}

export interface MutationOutcome {
  state: SpartanState;
  xpDelta: number;
  wasDailyForge: boolean;
  triggeredFullSweep: boolean;
  previousRank: SpartanRank;
  newRank: SpartanRank;
  rankedUp: boolean;
}

export function addDailyHabit(
  state: SpartanState,
  input: AddHabitInput,
  dateStr: string,
  customId?: string
): MutationOutcome {
  const trimmed = input.title.trim();
  if (!trimmed) {
    throw new Error('Habit title cannot be empty.');
  }
  if (trimmed.length > 80) {
    throw new Error('Habit title must be 80 characters or fewer.');
  }

  const previousRank = computeRank(state.xp);
  const alreadyForged = hasForgedHabitOnDate(state, dateStr);
  const forgeAmount = state.hardMode
    ? Math.max(5, Math.round(DAILY_FORGE_XP * HARD_MODE_HABIT_XP_MULT))
    : DAILY_FORGE_XP;
  const sweepAmount = state.hardMode
    ? Math.max(5, Math.round(FULL_SWEEP_XP * HARD_MODE_HABIT_XP_MULT))
    : FULL_SWEEP_XP;
  const xpDelta = alreadyForged ? 0 : forgeAmount;

  const newHabit: Habit = {
    id: customId || `hab_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    title: trimmed,
    category: input.category,
    difficulty: input.difficulty,
    createdDate: dateStr,
    archived: false,
    ...(input.category === 'Body'
      ? {
          cadence: input.cadence || 'daily',
          muscleGroup: input.muscleGroup || 'Full Body',
        }
      : {}),
  };

  const nextForgedDates = alreadyForged
    ? state.forgedDates
    : [...state.forgedDates, dateStr];

  const hadSweep = state.sweepBonusDates.includes(dateStr);
  const adjustedSweepDates = hadSweep
    ? state.sweepBonusDates.filter((d) => d !== dateStr)
    : state.sweepBonusDates;
  const netXpDelta = xpDelta - (hadSweep ? sweepAmount : 0);

  const nextState: SpartanState = {
    ...state,
    xp: state.xp + netXpDelta,
    habits: [newHabit, ...state.habits],
    forgedDates: nextForgedDates,
    sweepBonusDates: adjustedSweepDates,
  };

  const newRank = computeRank(nextState.xp);

  return {
    state: nextState,
    xpDelta: netXpDelta,
    wasDailyForge: !alreadyForged,
    triggeredFullSweep: false,
    previousRank,
    newRank,
    rankedUp: newRank.level > previousRank.level,
  };
}

export function toggleHabitCompletion(
  state: SpartanState,
  habitId: string,
  dateStr: string,
  nowMs: number = Date.now()
): MutationOutcome {
  const habit = state.habits.find((h) => h.id === habitId);
  if (!habit) {
    throw new Error('Habit not found.');
  }

  const previousRank = computeRank(state.xp);
  const currentDone = state.completions[dateStr] || [];
  const isCurrentlyDone = currentDone.includes(habitId);
  const awardKey = `${dateStr}:${habitId}`;

  let xpDelta = 0;
  let nextDone: string[];
  const nextAwards = { ...state.xpAwards };
  let nextSpiritualMeter = state.spiritualMeter;
  let nextHardshipCompletions = state.hardshipCompletions;

  if (isCurrentlyDone) {
    nextDone = currentDone.filter((id) => id !== habitId);
    const previouslyAwarded = nextAwards[awardKey] ?? DIFFICULTY_CONFIG[habit.difficulty].baseXp;
    xpDelta -= previouslyAwarded;
    delete nextAwards[awardKey];

    if (habit.category === 'Spiritual') {
      const gain = DIFFICULTY_CONFIG[habit.difficulty].spiritualGain;
      nextSpiritualMeter = Math.max(0, nextSpiritualMeter - gain);
    }
    if (state.adversityMode !== 'normal') {
      nextHardshipCompletions = Math.max(0, nextHardshipCompletions - 1);
    }
  } else {
    nextDone = [...currentDone, habitId];
    const priorStreak = computeHabitStreak(habitId, state.completions, shiftDate(dateStr, -1));
    const multiplier = getActiveXpMultiplier(state, priorStreak, nowMs);
    const earned = Math.round(DIFFICULTY_CONFIG[habit.difficulty].baseXp * multiplier);
    xpDelta += earned;
    nextAwards[awardKey] = earned;

    if (habit.category === 'Spiritual') {
      const gain = DIFFICULTY_CONFIG[habit.difficulty].spiritualGain;
      nextSpiritualMeter = Math.min(100, nextSpiritualMeter + gain);
    }
    if (state.adversityMode !== 'normal') {
      nextHardshipCompletions += 1;
    }
  }

  const nextCompletions: Record<string, string[]> = {
    ...state.completions,
    [dateStr]: nextDone,
  };
  if (nextDone.length === 0) {
    delete nextCompletions[dateStr];
  }

  const activeForDate = getActiveHabitsForDate(state.habits, dateStr);
  const allCompletedNow =
    activeForDate.length > 0 &&
    activeForDate.every((h) => isHabitCompletedForDate(h, nextCompletions, dateStr));
  const hadSweepBefore = state.sweepBonusDates.includes(dateStr);

  let nextSweepDates = state.sweepBonusDates;
  let triggeredFullSweep = false;

  const sweepAmount = state.hardMode
    ? Math.max(5, Math.round(FULL_SWEEP_XP * HARD_MODE_HABIT_XP_MULT))
    : FULL_SWEEP_XP;

  if (allCompletedNow && !hadSweepBefore) {
    nextSweepDates = [...state.sweepBonusDates, dateStr];
    xpDelta += sweepAmount;
    triggeredFullSweep = true;
  } else if (!allCompletedNow && hadSweepBefore) {
    nextSweepDates = state.sweepBonusDates.filter((d) => d !== dateStr);
    xpDelta -= sweepAmount;
  }

  const nextState: SpartanState = {
    ...state,
    xp: state.chainsOfHadesActive ? state.xp + xpDelta : Math.max(0, state.xp + xpDelta),
    completions: nextCompletions,
    sweepBonusDates: nextSweepDates,
    xpAwards: nextAwards,
    spiritualMeter: nextSpiritualMeter,
    hardshipCompletions: nextHardshipCompletions,
  };

  const newRank = computeRank(nextState.xp);

  return {
    state: nextState,
    xpDelta,
    wasDailyForge: false,
    triggeredFullSweep,
    previousRank,
    newRank,
    rankedUp: newRank.level > previousRank.level,
  };
}

export function archiveHabit(state: SpartanState, habitId: string): SpartanState {
  return {
    ...state,
    habits: state.habits.map((h) => (h.id === habitId ? { ...h, archived: !h.archived } : h)),
  };
}

export function deleteHabit(state: SpartanState, habitId: string): SpartanState {
  const nextCompletions: Record<string, string[]> = {};
  for (const [dateStr, ids] of Object.entries(state.completions)) {
    const filtered = ids.filter((id) => id !== habitId);
    if (filtered.length > 0) {
      nextCompletions[dateStr] = filtered;
    }
  }

  return {
    ...state,
    habits: state.habits.filter((h) => h.id !== habitId),
    completions: nextCompletions,
  };
}

export function getTotalCompletionsCount(state: SpartanState): number {
  return Object.values(state.completions).reduce((acc, ids) => acc + ids.length, 0);
}

export function countCompletionsByCategory(
  state: SpartanState,
  category: HabitCategory
): number {
  const ids = new Set(state.habits.filter((h) => h.category === category).map((h) => h.id));
  let total = 0;
  for (const dayIds of Object.values(state.completions)) {
    for (const id of dayIds) {
      if (ids.has(id)) total++;
    }
  }
  return total;
}

export function computeBodyMuscleChart(state: SpartanState): BodyMuscleStat[] {
  const bodyHabits = state.habits.filter((h) => h.category === 'Body');
  return MUSCLE_GROUPS.map((group) => {
    const matching = bodyHabits.filter((h) => (h.muscleGroup || 'Full Body') === group);
    const matchingIds = new Set(matching.map((h) => h.id));
    let completions = 0;
    for (const dayIds of Object.values(state.completions)) {
      for (const id of dayIds) {
        if (matchingIds.has(id)) completions++;
      }
    }
    const strengthScore = Math.min(100, completions * 18 + matching.length * 10);
    return {
      muscleGroup: group,
      habitCount: matching.length,
      completions,
      strengthScore,
    };
  });
}

export function computeSixForms(state: SpartanState, referenceDate: string): SixFormScores {
  // 1. Emotional Strength: completions of Emotional habits + restraint (how rarely Emotional Strike is pressed)
  const emotionalCount = countCompletionsByCategory(state, 'Emotional');
  const totalActiveDays = Math.max(1, Object.keys(state.completions).length + state.forgedDates.length);
  const strikeRatio = state.emotionalStrikeCount / Math.max(3, totalActiveDays);
  const restraintRate = Math.max(0, Math.min(100, Math.round((1 - Math.min(1, strikeRatio)) * 100)));
  const emotionalHabitScore = Math.min(60, emotionalCount * 15);
  const emotionalBase =
    state.habits.length === 0 && state.emotionalStrikeCount === 0
      ? 0
      : Math.round(emotionalHabitScore + restraintRate * 0.4);
  const emotional = Math.min(100, Math.max(0, emotionalBase));

  // 2. Body Strength: muscle group coverage + body completions
  const bodyChart = computeBodyMuscleChart(state);
  const bodyCompletions = countCompletionsByCategory(state, 'Body');
  const groupsTrained = bodyChart.filter((g) => g.completions > 0).length;
  const body = Math.min(100, bodyCompletions * 12 + groupsTrained * 8);

  // 3. Spartan Strength: real-life people skills, loyalty & brotherhood tasks
  const spartanTaskCount = countCompletionsByCategory(state, 'Spartan');
  const spartanHabitsCount = state.habits.filter((h) => !h.archived && h.category === 'Spartan').length;
  const spartan = Math.min(100, spartanTaskCount * 16 + spartanHabitsCount * 10);

  // 4. Mental Strength: mental completions + extra points from hardship/adversity mode completions
  const mentalCount = countCompletionsByCategory(state, 'Mental');
  const mental = Math.min(100, mentalCount * 14 + state.hardshipCompletions * 12);

  // 5. Will Power: consistency meter of how often ALL habits are completed across active days
  const last14 = getLastNDays(referenceDate, 14);
  let activeDaysInWindow = 0;
  let fullSweepDaysInWindow = 0;
  for (const d of last14) {
    const active = getActiveHabitsForDate(state.habits, d);
    if (active.length > 0) {
      activeDaysInWindow++;
      if (active.every((h) => isHabitCompletedForDate(h, state.completions, d))) {
        fullSweepDaysInWindow++;
      }
    }
  }
  const willConsistencyRate =
    activeDaysInWindow > 0 ? Math.round((fullSweepDaysInWindow / activeDaysInWindow) * 100) : 0;
  const willCount = countCompletionsByCategory(state, 'Will');
  const will = Math.min(100, Math.round(willConsistencyRate * 0.8 + Math.min(20, willCount * 5)));

  // 6. Spiritual Strength: direct capped 0-100% meter
  const spiritual = Math.min(100, Math.max(0, Math.round(state.spiritualMeter)));

  const overall = Math.round((emotional + body + spartan + mental + will + spiritual) / 6);

  return {
    emotional,
    body,
    spartan,
    mental,
    will,
    spiritual,
    overall,
    restraintRate,
    willConsistencyRate,
    spartanTaskCount,
  };
}

export function computeLongestSweepStreak(state: SpartanState): number {
  const uniqueDates = Array.from(new Set(state.sweepBonusDates)).sort();
  if (uniqueDates.length === 0) return 0;
  let best = 1;
  let current = 1;
  for (let i = 1; i < uniqueDates.length; i++) {
    if (shiftDate(uniqueDates[i - 1], 1) === uniqueDates[i]) {
      current++;
      if (current > best) best = current;
    } else {
      current = 1;
    }
  }
  return best;
}

export function computeEmotionalRestraintDays(state: SpartanState, referenceDate: string): number {
  const allDates = [
    ...state.forgedDates,
    ...Object.keys(state.completions),
    ...state.habits.map((h) => h.createdDate),
  ].sort();

  if (state.emotionalStrikeHistory.length > 0) {
    const lastStrike = [...state.emotionalStrikeHistory].sort().pop()!;
    const msDiff = parseDateStr(referenceDate).getTime() - parseDateStr(lastStrike).getTime();
    return Math.max(0, Math.floor(msDiff / 86_400_000));
  }

  if (allDates.length === 0) return 0;
  const earliest = allDates[0];
  const msDiff = parseDateStr(referenceDate).getTime() - parseDateStr(earliest).getTime();
  return Math.max(0, Math.floor(msDiff / 86_400_000) + 1);
}

/**
 * Tracks whether the Spartan broke a streak (missed day or Chains of Hades death)
 * and subsequently rebuilt a consecutive partial-or-full completion streak of 90+ days.
 */
export function computeBackFromDeadStreak(
  state: SpartanState,
  referenceDate: string
): { hadBreak: boolean; postBreakStreak: number } {
  const activeCompletionDays = Object.entries(state.completions)
    .filter(([, ids]) => ids.length > 0)
    .map(([d]) => d)
    .sort();

  if (activeCompletionDays.length === 0) {
    return { hadBreak: state.chainsOfHadesDeathCount > 0, postBreakStreak: 0 };
  }

  const daySet = new Set(activeCompletionDays);
  let cursor = referenceDate;
  if (!daySet.has(cursor)) {
    const prev = shiftDate(referenceDate, -1);
    if (!daySet.has(prev)) {
      return {
        hadBreak: state.chainsOfHadesDeathCount > 0 || activeCompletionDays.length > 0,
        postBreakStreak: 0,
      };
    }
    cursor = prev;
  }

  let streak = 0;
  while (daySet.has(cursor)) {
    streak++;
    cursor = shiftDate(cursor, -1);
  }

  const earliestDay = activeCompletionDays[0];
  const hadEarlierGap = earliestDay <= cursor || state.chainsOfHadesDeathCount > 0;
  return {
    hadBreak: hadEarlierGap,
    postBreakStreak: hadEarlierGap ? streak : 0,
  };
}

export function isPandorasBoxEligible(state: SpartanState, referenceDate: string): boolean {
  const rank = computeRank(state.xp);
  const forms = computeSixForms(state, referenceDate);
  return (
    rank.level >= 26 &&
    forms.emotional >= 100 &&
    forms.body >= 100 &&
    forms.spartan >= 100 &&
    forms.mental >= 100 &&
    forms.will >= 100 &&
    forms.spiritual >= 100
  );
}

export function openPandorasBox(state: SpartanState, referenceDate: string): SpartanState {
  if (!isPandorasBoxEligible(state, referenceDate)) {
    throw new Error(
      'Pandora’s Box remains sealed until you reach Kratos (Tier 26) and max all 6 Strengths to 100%.'
    );
  }
  return {
    ...state,
    pandoraOpened: true,
    hardMode: true,
  };
}

export function toggleHardMode(state: SpartanState): SpartanState {
  if (!state.pandoraOpened) {
    throw new Error('Open Pandora’s Box first to unlock Hard Mode.');
  }
  return {
    ...state,
    hardMode: !state.hardMode,
  };
}

export function toggleChainsOfHadesMode(state: SpartanState): SpartanState {
  return {
    ...state,
    chainsOfHadesActive: !state.chainsOfHadesActive,
  };
}

export function togglePinnedBadge(
  state: SpartanState,
  badgeId: string,
  slotIndex?: number
): SpartanState {
  const existing = [...state.pinnedBadgeIds];
  if (typeof slotIndex === 'number' && slotIndex >= 0 && slotIndex < MAX_PROFILE_PINS) {
    // Place or replace at explicit slot
    const filtered = existing.filter((id) => id !== badgeId);
    while (filtered.length <= slotIndex) {
      filtered.push('');
    }
    filtered[slotIndex] = badgeId;
    return {
      ...state,
      pinnedBadgeIds: filtered.filter(Boolean).slice(0, MAX_PROFILE_PINS),
    };
  }

  if (existing.includes(badgeId)) {
    return {
      ...state,
      pinnedBadgeIds: existing.filter((id) => id !== badgeId),
    };
  }
  if (existing.length >= MAX_PROFILE_PINS) {
    return {
      ...state,
      pinnedBadgeIds: [...existing.slice(0, MAX_PROFILE_PINS - 1), badgeId],
    };
  }
  return {
    ...state,
    pinnedBadgeIds: [...existing, badgeId],
  };
}

export function clearPinnedBadgeSlot(state: SpartanState, slotIndex: number): SpartanState {
  const next = state.pinnedBadgeIds.filter((_, i) => i !== slotIndex);
  return {
    ...state,
    pinnedBadgeIds: next,
  };
}

export function computeAchievements(state: SpartanState, referenceDate: string): SpartanBadge[] {
  const totalHabits = state.habits.length;
  const totalCompletions = getTotalCompletionsCount(state);
  const campaignStreak = computeCampaignStreak(state, referenceDate);
  const forgeStreak = computeForgeStreak(state, referenceDate);
  const rank = computeRank(state.xp);
  const forms = computeSixForms(state, referenceDate);
  const longestSweep = Math.max(campaignStreak, computeLongestSweepStreak(state));
  const restraintDays = computeEmotionalRestraintDays(state, referenceDate);
  const backFromDead = computeBackFromDeadStreak(state, referenceDate);

  const hardHabitIds = new Set(
    state.habits.filter((h) => h.difficulty === 'spartan').map((h) => h.id)
  );
  let hardCompletions = 0;
  for (const ids of Object.values(state.completions)) {
    for (const id of ids) {
      if (hardHabitIds.has(id)) hardCompletions++;
    }
  }

  const sweepCount = state.sweepBonusDates.length;
  const trueSpartanCount = [forms.body, forms.spartan, forms.will].filter((v) => v >= 100).length;
  const godOfPeaceCount = [forms.emotional, forms.mental, forms.spiritual].filter(
    (v) => v >= 100
  ).length;
  const allMaxed = forms.overall === 100 && rank.level >= 26;

  return [
    {
      id: 'the_agoge',
      title: 'The Agoge',
      description: 'Begin your Spartan journey by completing day one.',
      unlocked: totalCompletions >= 1,
      progress: Math.min(1, totalCompletions),
      target: 1,
    },
    {
      id: 'first_oath',
      title: 'First Oath',
      description: 'Forge your very first Spartan habit.',
      unlocked: totalHabits >= 1,
      progress: Math.min(1, totalHabits),
      target: 1,
    },
    {
      id: 'mark_of_sparta',
      title: 'Mark Of Sparta',
      description: 'Set your first achievement pin in the Profile tab.',
      unlocked: state.pinnedBadgeIds.length >= 1,
      progress: Math.min(1, state.pinnedBadgeIds.length),
      target: 1,
    },
    {
      id: 'three_day_phalanx',
      title: 'Three-Day Phalanx',
      description: 'Complete all active habits 3 days in a row.',
      unlocked: campaignStreak >= 3,
      progress: Math.min(3, campaignStreak),
      target: 3,
    },
    {
      id: 'seven_day_shieldwall',
      title: 'Seven-Day Shieldwall',
      description: 'Hold an unbroken 7-day full campaign streak.',
      unlocked: campaignStreak >= 7,
      progress: Math.min(7, campaignStreak),
      target: 7,
    },
    {
      id: 'daily_architect',
      title: 'Daily Architect',
      description: 'Forge a new daily habit 3 days consecutively.',
      unlocked: forgeStreak >= 3,
      progress: Math.min(3, forgeStreak),
      target: 3,
    },
    {
      id: 'iron_will',
      title: 'Iron Will',
      description: 'Complete 5 Spartan-tier (Hard) habit check-ins.',
      unlocked: hardCompletions >= 5,
      progress: Math.min(5, hardCompletions),
      target: 5,
    },
    {
      id: 'brotherhood_bond',
      title: 'Bond of Laconia',
      description: 'Complete 5 Spartan Strength people & loyalty tasks.',
      unlocked: forms.spartanTaskCount >= 5,
      progress: Math.min(5, forms.spartanTaskCount),
      target: 5,
    },
    {
      id: 'hoplite_rank',
      title: 'Bronze Hoplite',
      description: 'Reach Tier 10 (Hoplite · 1,340,000 XP).',
      unlocked: rank.level >= 10,
      progress: Math.min(1_340_000, Math.max(0, state.xp)),
      target: 1_340_000,
    },
    {
      id: 'full_sweep',
      title: 'Unbroken Line',
      description: 'Achieve 5 full daily sweeps across your regiment.',
      unlocked: sweepCount >= 5,
      progress: Math.min(5, sweepCount),
      target: 5,
    },
    {
      id: 'century_club',
      title: 'Century of Discipline',
      description: 'Log 50 total habit completions.',
      unlocked: totalCompletions >= 50,
      progress: Math.min(50, totalCompletions),
      target: 50,
    },
    {
      id: 'bronze_shield_sparta',
      title: 'Bronze Shield of Sparta',
      description: 'Never activate the Emotional Strength boost for 3 months (90 days).',
      unlocked: restraintDays >= 90,
      progress: Math.min(90, restraintDays),
      target: 90,
    },
    {
      id: 'silver_shield_sparta',
      title: 'Silver Shield of Sparta',
      description: 'Never activate the Emotional Strength boost for 6 months (180 days).',
      unlocked: restraintDays >= 180,
      progress: Math.min(180, restraintDays),
      target: 180,
    },
    {
      id: 'diamond_shield_sparta',
      title: 'Diamond Shield of Sparta',
      description: 'Never activate the Emotional Strength boost for 365 days.',
      unlocked: restraintDays >= 365,
      progress: Math.min(365, restraintDays),
      target: 365,
    },
    {
      id: 'back_from_the_dead',
      title: 'Back from the dead',
      description: 'Hold a 90-day streak (partial or full sweep) after recovering from a streak break.',
      unlocked: backFromDead.hadBreak && backFromDead.postBreakStreak >= 90,
      progress: Math.min(90, backFromDead.postBreakStreak),
      target: 90,
    },
    {
      id: 'valhalla',
      title: 'Valhalla',
      description: 'Achieve a full daily sweep for 365 consecutive days.',
      unlocked: longestSweep >= 365,
      progress: Math.min(365, longestSweep),
      target: 365,
    },
    {
      id: 'a_true_spartan',
      title: 'A True Spartan',
      description: 'Max out Body, Spartan, and Will strengths to 100% at the same time.',
      unlocked: forms.body >= 100 && forms.spartan >= 100 && forms.will >= 100,
      progress: trueSpartanCount,
      target: 3,
    },
    {
      id: 'god_of_peace',
      title: 'God Of Peace',
      description: 'Max out Emotional, Mental, and Spiritual strengths to 100% at the same time.',
      unlocked: forms.emotional >= 100 && forms.mental >= 100 && forms.spiritual >= 100,
      progress: godOfPeaceCount,
      target: 3,
    },
    {
      id: 'the_chains_of_hades',
      title: 'The Chains of Hades',
      description: 'Defeat a Mount Olympus Climb without missing 1 task in Chains of Hades Mode.',
      unlocked: state.chainsOfHadesClimbs >= 1,
      progress: Math.min(1, state.chainsOfHadesClimbs),
      target: 1,
    },
    {
      id: 'ghost_of_spartan',
      title: 'Ghost of Spartan',
      description: 'Reach Kratos tier (Tier 26 · 12,500,000 XP).',
      unlocked: rank.level >= 26,
      progress: Math.min(12_500_000, Math.max(0, state.xp)),
      target: 12_500_000,
    },
    {
      id: 'king_of_gods',
      title: 'King of Gods',
      description: 'Beat 100 God Slayer Mount Olympus climbs.',
      unlocked: state.completedOlympusClimbs >= 100,
      progress: Math.min(100, state.completedOlympusClimbs),
      target: 100,
    },
    {
      id: 'conqueror_of_olympus',
      title: 'Conqueror of Olympus',
      description: 'Reach Kratos, max all 6 Strengths, and beat 10 climbs in Normal mode.',
      unlocked: allMaxed && state.normalOlympusClimbs >= 10,
      progress: Math.min(10, state.normalOlympusClimbs) + (allMaxed ? 1 : 0),
      target: 11,
    },
    {
      id: 'pandoras_box',
      title: "Pandora's Box",
      description: 'Unseal the hidden secret unlocked at Kratos tier with all Strengths maxed.',
      unlocked: state.pandoraOpened,
      progress: state.pandoraOpened ? 1 : 0,
      target: 1,
    },
    {
      id: 'the_god_of_war',
      title: 'The God Of War',
      description: 'Max out all tiers & 6 Strengths and beat 100 Hard Mode climbs in Chains of Hades mode.',
      unlocked: allMaxed && state.hardModeChainsClimbs >= 100,
      progress: Math.min(100, state.hardModeChainsClimbs) + (allMaxed ? 1 : 0),
      target: 101,
    },
  ];
}

export function calculateOlympusNodeXp(
  godId: OlympusGodId,
  nodeIndex: number,
  rapidBonusActive: boolean = false,
  isHardMode: boolean = false
): { baseXp: number; rapidBonusXp: number; totalXp: number } {
  const god = getOlympusGod(godId);
  const rawBase = god.baseXp + Math.max(0, nodeIndex) * 25;
  const baseXp = isHardMode ? Math.max(15, Math.round(rawBase * HARD_MODE_OLYMPUS_XP_MULT)) : rawBase;
  const rapidBonusXp = rapidBonusActive
    ? Math.max(isHardMode ? 15 : 30, Math.round(baseXp * 0.35))
    : 0;
  return {
    baseXp,
    rapidBonusXp,
    totalXp: baseXp + rapidBonusXp,
  };
}

export function calculateSummitRewardEstimate(
  nodes: Array<{ godId: OlympusGodId; index: number }>,
  rapidChains: number = 0,
  isHardMode: boolean = false
): number {
  const sumNodeBaseXp = nodes.reduce(
    (acc, n) => acc + calculateOlympusNodeXp(n.godId, n.index, false, isHardMode).baseXp,
    0
  );
  const baseSummit = OLYMPUS_SUMMIT_BASE_XP + nodes.length * 80 + Math.round(sumNodeBaseXp * 0.35);
  const rapidBonus = rapidChains * 65;
  const fullBlitzBonus = nodes.length >= MIN_OLYMPUS_TASKS && rapidChains >= nodes.length - 1 ? 150 : 0;
  const total = baseSummit + rapidBonus + fullBlitzBonus;
  return isHardMode ? Math.max(100, Math.round(total * HARD_MODE_OLYMPUS_XP_MULT)) : total;
}

const DEFAULT_GOD_PROGRESSION: OlympusGodId[] = [
  'hermes',
  'artemis',
  'apollo',
  'hephaestus',
  'athena',
  'hera',
  'ares',
  'hades',
  'poseidon',
];

export function buildDefaultOlympusNodes(
  rawCount: number,
  startMs: number = Date.now(),
  totalDurationHours: number = 12
): OlympusNode[] {
  const count = Math.min(MAX_OLYMPUS_TASKS, Math.max(MIN_OLYMPUS_TASKS, Math.round(rawCount)));
  const safeHours = Math.max(1, totalDurationHours);
  const totalWindowMs = safeHours * 3600 * 1000;
  const stepMs = totalWindowMs / count;

  const nodes: OlympusNode[] = [];
  for (let i = 0; i < count; i++) {
    let godId: OlympusGodId;
    if (i === count - 1) {
      // Zeus is ALWAYS last by default (user can still customize)
      godId = 'zeus';
    } else if (count === MIN_OLYMPUS_TASKS) {
      godId = i === 0 ? 'hermes' : 'ares';
    } else {
      const poolIndex = Math.min(
        DEFAULT_GOD_PROGRESSION.length - 1,
        Math.round((i / Math.max(1, count - 2)) * (DEFAULT_GOD_PROGRESSION.length - 1))
      );
      godId = DEFAULT_GOD_PROGRESSION[poolIndex];
    }

    const scheduledTimeMs = Math.round(startMs + stepMs * (i + 1));
    nodes.push({
      index: i,
      godId,
      taskTitle: `Trial ${i + 1}`,
      scheduledTimeMs,
      taskDurationMinutes: 30,
      completed: false,
      completedAtMs: null,
      xpEarned: 0,
      rapidBonusEarned: 0,
    });
  }

  return nodes;
}

export interface StartGodSlayerInput {
  climbTitle?: string;
  totalDurationHours: number;
  rapidSuccessionMinutes: number;
  nodes: Array<{
    godId: OlympusGodId;
    taskTitle: string;
    scheduledTimeMs: number;
    taskDurationMinutes: number;
  }>;
}

export function startGodSlayerClimb(
  state: SpartanState,
  input: StartGodSlayerInput,
  nowMs: number = Date.now()
): SpartanState {
  if (input.nodes.length < MIN_OLYMPUS_TASKS) {
    throw new Error(`Minimum ${MIN_OLYMPUS_TASKS} sub-tasks required to start the Climb to Mount Olympus.`);
  }
  if (input.nodes.length > MAX_OLYMPUS_TASKS) {
    throw new Error(`Climb to Mount Olympus cannot exceed ${MAX_OLYMPUS_TASKS} sub-tasks.`);
  }
  if (!Number.isFinite(input.totalDurationHours) || input.totalDurationHours <= 0) {
    throw new Error('Total climb duration must be greater than 0 hours.');
  }
  if (!Number.isFinite(input.rapidSuccessionMinutes) || input.rapidSuccessionMinutes <= 0) {
    throw new Error('Rapid succession window must be greater than 0 minutes.');
  }

  const isHardMode = state.hardMode;
  const isChainsOfHades = state.chainsOfHadesActive;

  // Hard Mode gives less time to finish tasks & rapid succession
  const effectiveDurationHours = isHardMode
    ? Math.max(0.5, Number((input.totalDurationHours * HARD_MODE_TIME_FACTOR).toFixed(2)))
    : Math.max(0.5, Number(input.totalDurationHours));
  const effectiveRapidMinutes = isHardMode
    ? Math.max(5, Math.round(input.rapidSuccessionMinutes * HARD_MODE_TIME_FACTOR))
    : Math.max(5, Math.round(input.rapidSuccessionMinutes));

  const normalizedNodes: OlympusNode[] = input.nodes.map((node, idx) => {
    const trimmedTitle = node.taskTitle.trim();
    if (!trimmedTitle) {
      throw new Error(`Sub-task ${idx + 1} needs a title.`);
    }
    const safeGodId = OLYMPUS_GOD_MAP[node.godId] ? node.godId : 'hermes';
    const baseScheduled = Number.isFinite(node.scheduledTimeMs)
      ? node.scheduledTimeMs
      : nowMs + (idx + 1) * 3600 * 1000;
    const offsetFromNow = baseScheduled - nowMs;
    const adjustedScheduled =
      isHardMode && offsetFromNow > 0
        ? Math.round(nowMs + offsetFromNow * HARD_MODE_TIME_FACTOR)
        : baseScheduled;

    const rawTaskMins = Math.max(5, Math.min(720, Math.round(node.taskDurationMinutes || 30)));
    const effectiveTaskMins = isHardMode
      ? Math.max(5, Math.round(rawTaskMins * HARD_MODE_TIME_FACTOR))
      : rawTaskMins;

    return {
      index: idx,
      godId: safeGodId,
      taskTitle: trimmedTitle.slice(0, 80),
      scheduledTimeMs: adjustedScheduled,
      taskDurationMinutes: effectiveTaskMins,
      completed: false,
      completedAtMs: null,
      xpEarned: 0,
      rapidBonusEarned: 0,
    };
  });

  const climb: GodSlayerClimb = {
    id: `olympus_${nowMs}_${Math.random().toString(36).slice(2, 7)}`,
    climbTitle: (input.climbTitle || 'Climb to Mount Olympus').trim().slice(0, 60) || 'Climb to Mount Olympus',
    startedAtMs: nowMs,
    totalDurationHours: effectiveDurationHours,
    rapidSuccessionMinutes: effectiveRapidMinutes,
    nodes: normalizedNodes,
    summitRewardClaimed: false,
    summitRewardXp: 0,
    completedAtMs: null,
    lastCompletionAtMs: null,
    rapidChainCount: 0,
    totalXpEarned: 0,
    isHardMode,
    isChainsOfHades,
    failedAtMs: null,
    failedNodeIndex: null,
  };

  return {
    ...state,
    godSlayer: climb,
  };
}

export interface GodSlayerOutcome {
  state: SpartanState;
  xpDelta: number;
  nodeBaseXp: number;
  rapidBonusXp: number;
  summitRewardXp: number;
  defeatedGod: OlympusGodSpec;
  completedClimb: boolean;
  previousRank: SpartanRank;
  newRank: SpartanRank;
  rankedUp: boolean;
}

export function getActiveOlympusFrontierIndex(climb: GodSlayerClimb | null): number {
  if (!climb || climb.failedAtMs !== null) return -1;
  return climb.nodes.findIndex((n) => !n.completed);
}

export function isRapidSuccessionActive(climb: GodSlayerClimb | null, nowMs: number = Date.now()): boolean {
  if (!climb || climb.summitRewardClaimed || climb.failedAtMs !== null || climb.lastCompletionAtMs === null) {
    return false;
  }
  return nowMs - climb.lastCompletionAtMs <= climb.rapidSuccessionMinutes * 60 * 1000;
}

/**
 * In Chains of Hades mode, missing even 1 Mount Olympus task deadline causes death:
 * the winning streak is wiped and the account resets to Tier 1 (0 XP) in both Normal and Hard Mode.
 */
export function checkChainsOfHadesClimbFailure(
  state: SpartanState,
  nowMs: number = Date.now()
): { failed: boolean; missedNode: OlympusNode | null; state: SpartanState } {
  const climb = state.godSlayer;
  if (!climb || climb.summitRewardClaimed || climb.failedAtMs !== null) {
    return { failed: false, missedNode: null, state };
  }
  const enforceChains = climb.isChainsOfHades || state.chainsOfHadesActive;
  if (!enforceChains) {
    return { failed: false, missedNode: null, state };
  }

  const missedNode = climb.nodes.find((n) => !n.completed && nowMs > n.scheduledTimeMs);
  if (!missedNode) {
    return { failed: false, missedNode: null, state };
  }

  const failedClimb: GodSlayerClimb = {
    ...climb,
    failedAtMs: nowMs,
    failedNodeIndex: missedNode.index,
  };

  return {
    failed: true,
    missedNode,
    state: {
      ...state,
      xp: 0,
      completions: {},
      forgedDates: [],
      sweepBonusDates: [],
      xpAwards: {},
      spiritualMeter: 0,
      godSlayer: failedClimb,
      chainsOfHadesDeathCount: state.chainsOfHadesDeathCount + 1,
    },
  };
}

/**
 * Evaluates missed daily habits in Chains of Hades mode (both Normal and Hard Mode):
 * applies negative XP per missed habit instead of resetting the entire account.
 */
export function evaluateChainsDailyPenalties(
  state: SpartanState,
  todayStr: string
): { state: SpartanState; missedCount: number; xpPenalty: number } {
  if (!state.chainsOfHadesActive || state.habits.length === 0) {
    if (state.lastChainsDailyEvaluatedDate === todayStr) {
      return { state, missedCount: 0, xpPenalty: 0 };
    }
    return {
      state: { ...state, lastChainsDailyEvaluatedDate: todayStr },
      missedCount: 0,
      xpPenalty: 0,
    };
  }

  const yesterday = shiftDate(todayStr, -1);
  const earliestCreated = state.habits.reduce(
    (min, h) => (h.createdDate < min ? h.createdDate : min),
    state.habits[0].createdDate
  );

  const startCheck = state.lastChainsDailyEvaluatedDate
    ? state.lastChainsDailyEvaluatedDate
    : earliestCreated;

  if (startCheck >= todayStr) {
    return { state, missedCount: 0, xpPenalty: 0 };
  }

  let missedCount = 0;
  let xpPenalty = 0;
  let cursor = startCheck;

  while (cursor <= yesterday) {
    const activeOnDay = getActiveHabitsForDate(state.habits, cursor);
    for (const h of activeOnDay) {
      if (h.category === 'Body' && h.cadence === 'weekly') continue;
      const doneOnDay = (state.completions[cursor] || []).includes(h.id);
      if (!doneOnDay) {
        missedCount++;
        const base = DIFFICULTY_CONFIG[h.difficulty].baseXp;
        xpPenalty += base * (state.hardMode ? 3 : 2);
      }
    }
    cursor = shiftDate(cursor, 1);
  }

  return {
    state: {
      ...state,
      xp: state.xp - xpPenalty,
      lastChainsDailyEvaluatedDate: todayStr,
    },
    missedCount,
    xpPenalty,
  };
}

export function applyChainsDailyMissPenalty(
  state: SpartanState,
  habitId: string
): { state: SpartanState; xpPenalty: number; habitTitle: string } {
  const habit = state.habits.find((h) => h.id === habitId);
  if (!habit) {
    throw new Error('Habit not found.');
  }
  const base = DIFFICULTY_CONFIG[habit.difficulty].baseXp;
  const xpPenalty = base * (state.hardMode ? 3 : 2);
  return {
    state: {
      ...state,
      xp: state.xp - xpPenalty,
    },
    xpPenalty,
    habitTitle: habit.title,
  };
}

export function completeOlympusNode(
  state: SpartanState,
  nodeIndex: number,
  nowMs: number = Date.now()
): GodSlayerOutcome {
  const climb = state.godSlayer;
  if (!climb) {
    throw new Error('No active Climb to Mount Olympus.');
  }
  if (climb.failedAtMs !== null) {
    throw new Error('You perished in the Chains of Hades. Reset climb to begin anew.');
  }
  if (climb.summitRewardClaimed) {
    throw new Error('This Mount Olympus climb is already conquered.');
  }

  // Enforce Chains of Hades deadline check before granting kill
  const chainsCheck = checkChainsOfHadesClimbFailure(state, nowMs);
  if (chainsCheck.failed) {
    throw new Error(
      `Missed deadline for "${chainsCheck.missedNode?.taskTitle}" in Chains of Hades Mode — you fell and were reset to Tier 1.`
    );
  }

  const frontierIdx = getActiveOlympusFrontierIndex(climb);
  if (frontierIdx === -1) {
    throw new Error('All Gods on this climb have already been defeated.');
  }
  if (nodeIndex !== frontierIdx) {
    throw new Error(`Defeat ${getOlympusGod(climb.nodes[frontierIdx].godId).name} (Node ${frontierIdx + 1}) first to advance.`);
  }

  const targetNode = climb.nodes[nodeIndex];
  const defeatedGod = getOlympusGod(targetNode.godId);
  const rapidActive = isRapidSuccessionActive(climb, nowMs);
  const { baseXp, rapidBonusXp, totalXp } = calculateOlympusNodeXp(
    targetNode.godId,
    nodeIndex,
    rapidActive,
    climb.isHardMode
  );

  const nextRapidChainCount = climb.rapidChainCount + (rapidActive ? 1 : 0);
  const nextNodes = climb.nodes.map((n, idx) =>
    idx === nodeIndex
      ? {
          ...n,
          completed: true,
          completedAtMs: nowMs,
          xpEarned: totalXp,
          rapidBonusEarned: rapidBonusXp,
        }
      : n
  );

  const allDefeated = nextNodes.every((n) => n.completed);
  const summitRewardXp = allDefeated
    ? calculateSummitRewardEstimate(nextNodes, nextRapidChainCount, climb.isHardMode)
    : 0;
  const xpDelta = totalXp + summitRewardXp;

  const updatedClimb: GodSlayerClimb = {
    ...climb,
    nodes: nextNodes,
    lastCompletionAtMs: nowMs,
    rapidChainCount: nextRapidChainCount,
    summitRewardClaimed: allDefeated,
    summitRewardXp,
    completedAtMs: allDefeated ? nowMs : null,
    totalXpEarned: climb.totalXpEarned + xpDelta,
  };

  const previousRank = computeRank(state.xp);
  const nextState: SpartanState = {
    ...state,
    xp: state.xp + xpDelta,
    godSlayer: updatedClimb,
    completedOlympusClimbs: state.completedOlympusClimbs + (allDefeated ? 1 : 0),
    normalOlympusClimbs: state.normalOlympusClimbs + (allDefeated && !climb.isHardMode ? 1 : 0),
    chainsOfHadesClimbs: state.chainsOfHadesClimbs + (allDefeated && climb.isChainsOfHades ? 1 : 0),
    hardModeChainsClimbs:
      state.hardModeChainsClimbs +
      (allDefeated && climb.isHardMode && climb.isChainsOfHades ? 1 : 0),
  };
  const newRank = computeRank(nextState.xp);

  return {
    state: nextState,
    xpDelta,
    nodeBaseXp: baseXp,
    rapidBonusXp,
    summitRewardXp,
    defeatedGod,
    completedClimb: allDefeated,
    previousRank,
    newRank,
    rankedUp: newRank.level > previousRank.level,
  };
}

export function abandonGodSlayerClimb(state: SpartanState): SpartanState {
  return {
    ...state,
    godSlayer: null,
  };
}

export function getUpcomingOlympusReminders(
  state: SpartanState,
  nowMs: number = Date.now()
): OlympusReminder[] {
  const climb = state.godSlayer;
  if (!climb || climb.summitRewardClaimed || climb.failedAtMs !== null) return [];

  const frontierIdx = getActiveOlympusFrontierIndex(climb);
  const rapidActive = isRapidSuccessionActive(climb, nowMs);
  const reminders: OlympusReminder[] = [];

  for (const node of climb.nodes) {
    if (node.completed) continue;
    const msUntilDue = node.scheduledTimeMs - nowMs;
    if (msUntilDue <= OLYMPUS_REMINDER_WINDOW_MS && msUntilDue >= -12 * 3600 * 1000) {
      const god = getOlympusGod(node.godId);
      const potentialXp = calculateOlympusNodeXp(
        node.godId,
        node.index,
        node.index === frontierIdx && rapidActive,
        climb.isHardMode
      ).totalXp;
      reminders.push({
        nodeIndex: node.index,
        god,
        taskTitle: node.taskTitle,
        scheduledTimeMs: node.scheduledTimeMs,
        msUntilDue,
        isOverdue: msUntilDue < 0,
        isNextFrontier: node.index === frontierIdx,
        potentialXp,
      });
    }
  }

  return reminders.sort((a, b) => a.scheduledTimeMs - b.scheduledTimeMs);
}

export function createEmptyState(): SpartanState {
  return {
    version: 2,
    spartanName: '',
    xp: 0,
    habits: [],
    completions: {},
    forgedDates: [],
    sweepBonusDates: [],
    xpAwards: {},
    soundEnabled: true,
    emotionalStrikeActiveUntil: null,
    emotionalStrikeCooldownUntil: null,
    emotionalStrikeCount: 0,
    emotionalStrikeHistory: [],
    adversityMode: 'normal',
    hardshipCompletions: 0,
    spiritualMeter: 0,
    lastSpiritualEvaluatedDate: null,
    godSlayer: null,
    completedOlympusClimbs: 0,
    normalOlympusClimbs: 0,
    chainsOfHadesClimbs: 0,
    hardModeChainsClimbs: 0,
    pinnedBadgeIds: [],
    pandoraOpened: false,
    hardMode: false,
    chainsOfHadesActive: false,
    chainsOfHadesDeathCount: 0,
    lastChainsDailyEvaluatedDate: null,
  };
}

export function exportSpartanJson(state: SpartanState): string {
  const payload = {
    app: 'Spartan',
    exportedAt: new Date().toISOString(),
    ...state,
  };
  return JSON.stringify(payload, null, 2);
}

const LEGACY_CATEGORY_MAP: Record<string, HabitCategory> = {
  Body: 'Body',
  Emotional: 'Emotional',
  Spartan: 'Spartan',
  Mental: 'Mental',
  Will: 'Will',
  Spiritual: 'Spiritual',
  Mind: 'Mental',
  Craft: 'Spartan',
  Discipline: 'Will',
};

const VALID_DIFFICULTIES = new Set<string>(['bronze', 'iron', 'spartan']);
const VALID_MODES = new Set<string>(['normal', 'sick', 'travelling', 'exam', 'fight']);
const VALID_MUSCLES = new Set<string>(MUSCLE_GROUPS);
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export function parseAndValidateSpartanImport(rawJson: string): SpartanState {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    throw new Error('Invalid JSON syntax. Please select a valid Spartan export file.');
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('Invalid Spartan JSON format: root must be a JSON object.');
  }

  const obj = parsed as Record<string, unknown>;

  if (!Array.isArray(obj.habits)) {
    throw new Error('Invalid Spartan JSON: missing "habits" array.');
  }

  const habits: Habit[] = obj.habits.map((item, idx) => {
    if (!item || typeof item !== 'object') {
      throw new Error(`Invalid habit at index ${idx}.`);
    }
    const h = item as Record<string, unknown>;
    if (typeof h.id !== 'string' || !h.id.trim()) {
      throw new Error(`Habit at index ${idx} is missing a valid id.`);
    }
    if (typeof h.title !== 'string' || !h.title.trim()) {
      throw new Error(`Habit at index ${idx} is missing a title.`);
    }
    if (typeof h.createdDate !== 'string' || !DATE_RE.test(h.createdDate)) {
      throw new Error(`Habit "${h.title}" has an invalid createdDate (expected YYYY-MM-DD).`);
    }
    const rawCat = String(h.category || 'Will');
    const category: HabitCategory = LEGACY_CATEGORY_MAP[rawCat] || 'Will';
    const difficulty: HabitDifficulty = VALID_DIFFICULTIES.has(String(h.difficulty))
      ? (h.difficulty as HabitDifficulty)
      : 'iron';

    const cadence: BodyCadence | undefined =
      category === 'Body' ? (h.cadence === 'weekly' ? 'weekly' : 'daily') : undefined;
    const muscleGroup: MuscleGroup | undefined =
      category === 'Body'
        ? VALID_MUSCLES.has(String(h.muscleGroup))
          ? (h.muscleGroup as MuscleGroup)
          : 'Full Body'
        : undefined;

    return {
      id: h.id,
      title: h.title.trim().slice(0, 80),
      category,
      difficulty,
      createdDate: h.createdDate,
      archived: Boolean(h.archived),
      ...(cadence ? { cadence } : {}),
      ...(muscleGroup ? { muscleGroup } : {}),
    };
  });

  if (
    !obj.completions ||
    typeof obj.completions !== 'object' ||
    Array.isArray(obj.completions)
  ) {
    throw new Error('Invalid Spartan JSON: missing "completions" map.');
  }

  const completions: Record<string, string[]> = {};
  for (const [dateStr, list] of Object.entries(obj.completions as Record<string, unknown>)) {
    if (!DATE_RE.test(dateStr)) {
      throw new Error(`Invalid completion date key "${dateStr}".`);
    }
    if (!Array.isArray(list) || list.some((id) => typeof id !== 'string')) {
      throw new Error(`Invalid completion list for date "${dateStr}".`);
    }
    completions[dateStr] = Array.from(new Set(list));
  }

  const forgedDates = Array.isArray(obj.forgedDates)
    ? obj.forgedDates.filter((d): d is string => typeof d === 'string' && DATE_RE.test(d))
    : Array.from(new Set(habits.map((h) => h.createdDate)));

  const sweepBonusDates = Array.isArray(obj.sweepBonusDates)
    ? obj.sweepBonusDates.filter((d): d is string => typeof d === 'string' && DATE_RE.test(d))
    : [];

  const xpAwards: Record<string, number> = {};
  if (obj.xpAwards && typeof obj.xpAwards === 'object' && !Array.isArray(obj.xpAwards)) {
    for (const [k, v] of Object.entries(obj.xpAwards as Record<string, unknown>)) {
      if (typeof v === 'number' && Number.isFinite(v) && v >= 0) {
        xpAwards[k] = v;
      }
    }
  }

  const xp =
    typeof obj.xp === 'number' && Number.isFinite(obj.xp)
      ? Math.floor(obj.xp)
      : 0;

  const spartanName =
    typeof obj.spartanName === 'string' ? obj.spartanName.trim().slice(0, 32) : '';

  let godSlayer: GodSlayerClimb | null = null;
  if (obj.godSlayer && typeof obj.godSlayer === 'object' && !Array.isArray(obj.godSlayer)) {
    const rawClimb = obj.godSlayer as Record<string, unknown>;
    if (
      Array.isArray(rawClimb.nodes) &&
      rawClimb.nodes.length >= MIN_OLYMPUS_TASKS &&
      rawClimb.nodes.length <= MAX_OLYMPUS_TASKS
    ) {
      const nodes: OlympusNode[] = rawClimb.nodes.map((rawNode, idx) => {
        const n = (rawNode && typeof rawNode === 'object' ? rawNode : {}) as Record<string, unknown>;
        const rawGod = String(n.godId || 'hermes') as OlympusGodId;
        const godId: OlympusGodId = OLYMPUS_GOD_MAP[rawGod] ? rawGod : 'hermes';
        return {
          index: idx,
          godId,
          taskTitle:
            typeof n.taskTitle === 'string' && n.taskTitle.trim()
              ? n.taskTitle.trim().slice(0, 80)
              : `Trial ${idx + 1}`,
          scheduledTimeMs:
            typeof n.scheduledTimeMs === 'number' && Number.isFinite(n.scheduledTimeMs)
              ? n.scheduledTimeMs
              : Date.now() + (idx + 1) * 3600 * 1000,
          taskDurationMinutes:
            typeof n.taskDurationMinutes === 'number' && Number.isFinite(n.taskDurationMinutes)
              ? Math.max(5, Math.min(720, Math.round(n.taskDurationMinutes)))
              : 30,
          completed: Boolean(n.completed),
          completedAtMs:
            typeof n.completedAtMs === 'number' && Number.isFinite(n.completedAtMs)
              ? n.completedAtMs
              : null,
          xpEarned:
            typeof n.xpEarned === 'number' && Number.isFinite(n.xpEarned) && n.xpEarned >= 0
              ? Math.floor(n.xpEarned)
              : 0,
          rapidBonusEarned:
            typeof n.rapidBonusEarned === 'number' &&
            Number.isFinite(n.rapidBonusEarned) &&
            n.rapidBonusEarned >= 0
              ? Math.floor(n.rapidBonusEarned)
              : 0,
        };
      });

      godSlayer = {
        id:
          typeof rawClimb.id === 'string' && rawClimb.id.trim()
            ? rawClimb.id.trim()
            : `olympus_${Date.now()}`,
        climbTitle:
          typeof rawClimb.climbTitle === 'string' && rawClimb.climbTitle.trim()
            ? rawClimb.climbTitle.trim().slice(0, 60)
            : 'Climb to Mount Olympus',
        startedAtMs:
          typeof rawClimb.startedAtMs === 'number' && Number.isFinite(rawClimb.startedAtMs)
            ? rawClimb.startedAtMs
            : Date.now(),
        totalDurationHours:
          typeof rawClimb.totalDurationHours === 'number' && rawClimb.totalDurationHours > 0
            ? rawClimb.totalDurationHours
            : 12,
        rapidSuccessionMinutes:
          typeof rawClimb.rapidSuccessionMinutes === 'number' &&
          rawClimb.rapidSuccessionMinutes > 0
            ? Math.round(rawClimb.rapidSuccessionMinutes)
            : 45,
        nodes,
        summitRewardClaimed: Boolean(rawClimb.summitRewardClaimed),
        summitRewardXp:
          typeof rawClimb.summitRewardXp === 'number' && rawClimb.summitRewardXp >= 0
            ? Math.floor(rawClimb.summitRewardXp)
            : 0,
        completedAtMs:
          typeof rawClimb.completedAtMs === 'number' && Number.isFinite(rawClimb.completedAtMs)
            ? rawClimb.completedAtMs
            : null,
        lastCompletionAtMs:
          typeof rawClimb.lastCompletionAtMs === 'number' &&
          Number.isFinite(rawClimb.lastCompletionAtMs)
            ? rawClimb.lastCompletionAtMs
            : null,
        rapidChainCount:
          typeof rawClimb.rapidChainCount === 'number' && rawClimb.rapidChainCount >= 0
            ? Math.floor(rawClimb.rapidChainCount)
            : 0,
        totalXpEarned:
          typeof rawClimb.totalXpEarned === 'number' && rawClimb.totalXpEarned >= 0
            ? Math.floor(rawClimb.totalXpEarned)
            : 0,
        isHardMode: Boolean(rawClimb.isHardMode),
        isChainsOfHades: Boolean(rawClimb.isChainsOfHades),
        failedAtMs:
          typeof rawClimb.failedAtMs === 'number' && Number.isFinite(rawClimb.failedAtMs)
            ? rawClimb.failedAtMs
            : null,
        failedNodeIndex:
          typeof rawClimb.failedNodeIndex === 'number' && Number.isFinite(rawClimb.failedNodeIndex)
            ? Math.floor(rawClimb.failedNodeIndex)
            : null,
      };
    }
  }

  return {
    version: 2,
    spartanName,
    xp,
    habits,
    completions,
    forgedDates,
    sweepBonusDates,
    xpAwards,
    soundEnabled: typeof obj.soundEnabled === 'boolean' ? obj.soundEnabled : true,
    emotionalStrikeActiveUntil:
      typeof obj.emotionalStrikeActiveUntil === 'number' ? obj.emotionalStrikeActiveUntil : null,
    emotionalStrikeCooldownUntil:
      typeof obj.emotionalStrikeCooldownUntil === 'number' ? obj.emotionalStrikeCooldownUntil : null,
    emotionalStrikeCount:
      typeof obj.emotionalStrikeCount === 'number' && obj.emotionalStrikeCount >= 0
        ? Math.floor(obj.emotionalStrikeCount)
        : 0,
    emotionalStrikeHistory: Array.isArray(obj.emotionalStrikeHistory)
      ? obj.emotionalStrikeHistory.filter(
          (d): d is string => typeof d === 'string' && DATE_RE.test(d)
        )
      : [],
    adversityMode: VALID_MODES.has(String(obj.adversityMode))
      ? (obj.adversityMode as AdversityMode)
      : 'normal',
    hardshipCompletions:
      typeof obj.hardshipCompletions === 'number' && obj.hardshipCompletions >= 0
        ? Math.floor(obj.hardshipCompletions)
        : 0,
    spiritualMeter:
      typeof obj.spiritualMeter === 'number' && Number.isFinite(obj.spiritualMeter)
        ? Math.min(100, Math.max(0, Math.round(obj.spiritualMeter)))
        : 0,
    lastSpiritualEvaluatedDate:
      typeof obj.lastSpiritualEvaluatedDate === 'string' &&
      DATE_RE.test(obj.lastSpiritualEvaluatedDate)
        ? obj.lastSpiritualEvaluatedDate
        : null,
    godSlayer,
    completedOlympusClimbs:
      typeof obj.completedOlympusClimbs === 'number' && obj.completedOlympusClimbs >= 0
        ? Math.floor(obj.completedOlympusClimbs)
        : 0,
    normalOlympusClimbs:
      typeof obj.normalOlympusClimbs === 'number' && obj.normalOlympusClimbs >= 0
        ? Math.floor(obj.normalOlympusClimbs)
        : 0,
    chainsOfHadesClimbs:
      typeof obj.chainsOfHadesClimbs === 'number' && obj.chainsOfHadesClimbs >= 0
        ? Math.floor(obj.chainsOfHadesClimbs)
        : 0,
    hardModeChainsClimbs:
      typeof obj.hardModeChainsClimbs === 'number' && obj.hardModeChainsClimbs >= 0
        ? Math.floor(obj.hardModeChainsClimbs)
        : 0,
    pinnedBadgeIds: Array.isArray(obj.pinnedBadgeIds)
      ? obj.pinnedBadgeIds
          .filter((b): b is string => typeof b === 'string' && b.trim().length > 0)
          .slice(0, MAX_PROFILE_PINS)
      : [],
    pandoraOpened: Boolean(obj.pandoraOpened),
    hardMode: Boolean(obj.hardMode) && Boolean(obj.pandoraOpened),
    chainsOfHadesActive: Boolean(obj.chainsOfHadesActive),
    chainsOfHadesDeathCount:
      typeof obj.chainsOfHadesDeathCount === 'number' && obj.chainsOfHadesDeathCount >= 0
        ? Math.floor(obj.chainsOfHadesDeathCount)
        : 0,
    lastChainsDailyEvaluatedDate:
      typeof obj.lastChainsDailyEvaluatedDate === 'string' &&
      DATE_RE.test(obj.lastChainsDailyEvaluatedDate)
        ? obj.lastChainsDailyEvaluatedDate
        : null,
  };
}
