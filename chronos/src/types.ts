export interface Mission {
  id: string;
  gameId: string;
  target: number;
  rewardZK: number;
  difficulty: 'easy' | 'medium' | 'hard';
  titleKey: string;
  descKey: string;
  minLevel: number;
}

export interface ShopItem {
  id: string;
  nameKey: string;
  descriptionKey: string;
  cost: number;
  effect: 'SCORE_MULTIPLIER' | 'EXTRA_MISSION_SLOT' | 'BONUS_ZK' | 'CARD_PACK';
  value: number;
}

export interface LogEntry {
  id: string;
  gameId: string;
  missionId?: string;
  timestamp: number;
  score: number;
  text: string;
  outcome: 'mission_complete' | 'free_play';
}

// --- Daily Spin ---
export interface SpinReward {
  type: 'ZK' | 'XP' | 'DOUBLE_ZK' | 'CARD';
  value: number;
  labelKey: string;
}

export interface DailySpinState {
  lastSpinDate: string | null; // "2026-06-21" format
  spinResult: SpinReward | null;
}

// --- Achievements ---
export interface Achievement {
  id: string;
  titleKey: string;
  descKey: string;
  icon: string;
  category: 'games' | 'missions' | 'collection' | 'streak' | 'market';
  target: number;
  rewardZK: number;
}

export interface AchievementProgress {
  [achievementId: string]: {
    current: number;
    unlocked: boolean;
    unlockedAt?: number; // epoch ms
  };
}

// --- Daily Login Streak ---
export interface StreakState {
  currentStreak: number;
  lastLoginDate: string | null; // "2026-06-21"
  longestStreak: number;
  totalLogins: number;
  claimedToday: boolean;
}

// --- Profile ---
export interface ProfileState {
  username: string;
  avatar: string; // emoji
}

// --- Collectible Cards ---
export type CardRarity = 'common' | 'rare' | 'epic' | 'legendary';
export type CardCategory = 'hacker' | 'tech' | 'time' | 'cyber';

export interface CollectibleCard {
  id: string;
  nameKey: string;
  descKey: string;
  rarity: CardRarity;
  icon: string;
  gradient: [string, string];
  category: CardCategory;
}

// --- Player State ---
export interface PlayerState {
  level: number;
  xp: number;
  zk: number;
  activeMissionIds: string[];
  completedMissionIds: string[];
  gameHighScores: Record<string, number>;
  totalGamesPlayed: number;
  inventory: string[];
  logEntries: LogEntry[];
  // New features
  dailySpin: DailySpinState;
  achievements: AchievementProgress;
  streak: StreakState;
  profile: ProfileState;
  collectedCards: string[];
  totalZkEarned: number;
  gamePlayCounts: Record<string, number>;
  doubleZkActive: boolean; // from spin wheel 2x bonus
}
