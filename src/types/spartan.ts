export type HabitCategory =
  | 'Body'
  | 'Emotional'
  | 'Spartan'
  | 'Mental'
  | 'Will'
  | 'Spiritual';

export type HabitDifficulty = 'bronze' | 'iron' | 'spartan';

export type BodyCadence = 'daily' | 'weekly';

export type MuscleGroup =
  | 'Neck & Traps'
  | 'Shoulders'
  | 'Chest'
  | 'Back'
  | 'Arms'
  | 'Core'
  | 'Glutes & Hips'
  | 'Legs'
  | 'Calves & Feet'
  | 'Full Body';

export type AdversityMode = 'normal' | 'sick' | 'travelling' | 'exam' | 'fight';

export interface Habit {
  id: string;
  title: string;
  category: HabitCategory;
  difficulty: HabitDifficulty;
  createdDate: string; // YYYY-MM-DD
  archived: boolean;
  cadence?: BodyCadence; // Used for Body habits ('daily' | 'weekly')
  muscleGroup?: MuscleGroup; // Used for Body habits head-to-toe
}

export type OlympusGodId =
  | 'hermes'
  | 'artemis'
  | 'apollo'
  | 'hephaestus'
  | 'athena'
  | 'hera'
  | 'ares'
  | 'hades'
  | 'poseidon'
  | 'zeus';

export interface OlympusGodSpec {
  id: OlympusGodId;
  name: string;
  title: string;
  domain: string;
  baseXp: number;
  difficultyRating: number; // 1..10
  primaryHex: string;
  accentHex: string;
}

export interface OlympusNode {
  index: number;
  godId: OlympusGodId;
  taskTitle: string;
  scheduledTimeMs: number;
  taskDurationMinutes: number;
  completed: boolean;
  completedAtMs: number | null;
  xpEarned: number;
  rapidBonusEarned: number;
}

export interface GodSlayerClimb {
  id: string;
  climbTitle: string;
  startedAtMs: number;
  totalDurationHours: number;
  rapidSuccessionMinutes: number;
  nodes: OlympusNode[];
  summitRewardClaimed: boolean;
  summitRewardXp: number;
  completedAtMs: number | null;
  lastCompletionAtMs: number | null;
  rapidChainCount: number;
  totalXpEarned: number;
  isHardMode: boolean;
  isChainsOfHades: boolean;
  failedAtMs: number | null;
  failedNodeIndex: number | null;
}

export interface OlympusReminder {
  nodeIndex: number;
  god: OlympusGodSpec;
  taskTitle: string;
  scheduledTimeMs: number;
  msUntilDue: number;
  isOverdue: boolean;
  isNextFrontier: boolean;
  potentialXp: number;
}

export interface SpartanState {
  version: 2;
  spartanName: string;
  xp: number;
  habits: Habit[];
  completions: Record<string, string[]>; // dateStr -> habitId[]
  forgedDates: string[]; // dates when user added a daily habit
  sweepBonusDates: string[]; // dates when user completed 100% of active habits
  xpAwards: Record<string, number>; // `${dateStr}:${habitId}` -> exact XP awarded
  soundEnabled: boolean;

  // Emotional Strength: 8h boost on 48h cooldown + restraint tracking
  emotionalStrikeActiveUntil: number | null; // epoch ms
  emotionalStrikeCooldownUntil: number | null; // epoch ms
  emotionalStrikeCount: number; // total times button pressed (lower = stronger restraint)
  emotionalStrikeHistory: string[]; // YYYY-MM-DD dates when used

  // Mental Strength: Hardship / Adversity Mode
  adversityMode: AdversityMode;
  hardshipCompletions: number; // completions logged while in sick/travelling/exam/fight mode

  // Spiritual Strength: 0-100% capped meter with daily decay if spiritual duties are missed
  spiritualMeter: number; // 0..100
  lastSpiritualEvaluatedDate: string | null; // YYYY-MM-DD

  // God Slayer: Climb to Mount Olympus (2D Map & Boss Ascent)
  godSlayer: GodSlayerClimb | null;
  completedOlympusClimbs: number;
  normalOlympusClimbs: number;
  chainsOfHadesClimbs: number;
  hardModeChainsClimbs: number;

  // Profile Pins & Secret/Challenge Modes
  pinnedBadgeIds: string[]; // up to 3 badge IDs pinned on Profile
  pandoraOpened: boolean; // unlocked once Kratos + all 6 forms maxed
  hardMode: boolean; // unlocked via Pandora's Box (very less XP, tighter timers)
  chainsOfHadesActive: boolean; // miss 1 climb task = reset to Tier 1; miss daily habit = negative XP
  chainsOfHadesDeathCount: number;
  lastChainsDailyEvaluatedDate: string | null; // YYYY-MM-DD
}

export interface SpartanRank {
  level: number;
  totalTiers: number;
  title: string;
  subtitle: string;
  gearSummary: string;
  minXp: number;
  nextMinXp: number | null;
  nextTitle: string | null;
  progressPercent: number;
  xpIntoRank: number;
  xpForNextRank: number;
}

export interface SpartanBadge {
  id: string;
  title: string;
  description: string;
  unlocked: boolean;
  progress: number;
  target: number;
}

export interface DailySuggestion {
  title: string;
  category: HabitCategory;
  difficulty: HabitDifficulty;
  cadence?: BodyCadence;
  muscleGroup?: MuscleGroup;
}

export interface SixFormScores {
  emotional: number;
  body: number;
  spartan: number;
  mental: number;
  will: number;
  spiritual: number;
  overall: number;
  restraintRate: number;
  willConsistencyRate: number;
  spartanTaskCount: number;
}

export interface BodyMuscleStat {
  muscleGroup: MuscleGroup;
  habitCount: number;
  completions: number;
  strengthScore: number; // 0-100
}
