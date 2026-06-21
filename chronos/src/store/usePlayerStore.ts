import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { createMMKV } from 'react-native-mmkv';
import {
  LogEntry,
  Mission,
  PlayerState,
  SpinReward,
  Achievement,
  AchievementProgress,
} from '../types';
import missionsData from '../data/missions.json';
import ACHIEVEMENTS, { getAchievementCurrentValue } from '../data/achievements';
import { getRandomCard } from '../data/collectibleCards';

const playerStorage = createMMKV({ id: 'player-storage' });

const mmkvStorage = {
  getItem: (name: string): string | null => playerStorage.getString(name) ?? null,
  setItem: (name: string, value: string): void => playerStorage.set(name, value),
  removeItem: (name: string): void => { playerStorage.remove(name); },
};

const XP_PER_LEVEL = 100;
const ACTIVE_MISSION_COUNT = 3;
const FREE_PLAY_MULTIPLIER = 1; // skor × 1 ZK for free play

const allMissions = missionsData as Mission[];

// Daily Spin rewards wheel segments
const SPIN_SEGMENTS: SpinReward[] = [
  { type: 'ZK', value: 25, labelKey: 'spin.reward_25zk' },
  { type: 'ZK', value: 50, labelKey: 'spin.reward_50zk' },
  { type: 'ZK', value: 100, labelKey: 'spin.reward_100zk' },
  { type: 'ZK', value: 200, labelKey: 'spin.reward_200zk' },
  { type: 'XP', value: 50, labelKey: 'spin.reward_50xp' },
  { type: 'DOUBLE_ZK', value: 2, labelKey: 'spin.reward_2x' },
  { type: 'CARD', value: 1, labelKey: 'spin.reward_card' },
  { type: 'ZK', value: 10, labelKey: 'spin.reward_10zk' },
];

// Streak reward table (day 1-7)
const STREAK_REWARDS = [
  { zk: 10, xp: 0 },
  { zk: 20, xp: 0 },
  { zk: 30, xp: 0 },
  { zk: 40, xp: 25 },
  { zk: 60, xp: 0 },
  { zk: 80, xp: 50 },
  { zk: 150, xp: 0 }, // day 7 also gives random card
];

/** Pick random missions that are available for the player's level and not yet completed */
function pickMissions(level: number, completedIds: string[], count: number): string[] {
  const available = allMissions.filter(
    (m) => m.minLevel <= level && !completedIds.includes(m.id)
  );
  // Shuffle and pick
  const shuffled = [...available].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count).map((m) => m.id);
}

/** Get today's date string in YYYY-MM-DD */
function getTodayStr(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/** Check if a date string is yesterday */
function isYesterday(dateStr: string): boolean {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yStr = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, '0')}-${String(yesterday.getDate()).padStart(2, '0')}`;
  return dateStr === yStr;
}

interface PlayerStore extends PlayerState {
  /** Check score against active missions for a game, complete matching missions */
  submitGameResult: (gameId: string, score: number) => { completedMissions: Mission[]; freePlayReward: number };
  /** Manually reset all missions (re-pick fresh set) */
  resetMissions: () => void;
  /** Purchase an item from the shop */
  purchaseItem: (itemId: string) => void;
  /** Add a log entry */
  addLogEntry: (entry: LogEntry) => void;
  /** Reset all progress */
  resetProgress: () => void;
  /** Initialize missions if empty */
  initMissions: () => void;

  // --- New feature actions ---
  /** Spin the daily wheel. Returns the reward segment index. */
  spinWheel: () => { reward: SpinReward; segmentIndex: number } | null;
  /** Check if spin is available today */
  canSpinToday: () => boolean;
  /** Check and claim daily streak. Returns reward info or null if already claimed. */
  checkAndClaimStreak: () => { zkReward: number; xpReward: number; day: number; cardAwarded: boolean } | null;
  /** Check if streak can be claimed today */
  canClaimStreak: () => boolean;
  /** Update profile (username, avatar) */
  updateProfile: (username: string, avatar: string) => void;
  /** Add a collectible card (by id). Returns true if new card. */
  addCard: (cardId: string) => boolean;
  /** Check all achievements and return newly unlocked ones */
  checkAchievements: () => Achievement[];
}

const initialState: PlayerState = {
  level: 1,
  xp: 0,
  zk: 100,
  activeMissionIds: [],
  completedMissionIds: [],
  gameHighScores: {},
  totalGamesPlayed: 0,
  inventory: [],
  logEntries: [],
  // New features
  dailySpin: { lastSpinDate: null, spinResult: null },
  achievements: {},
  streak: {
    currentStreak: 0,
    lastLoginDate: null,
    longestStreak: 0,
    totalLogins: 0,
    claimedToday: false,
  },
  profile: { username: 'Agent', avatar: '🤖' },
  collectedCards: [],
  totalZkEarned: 0,
  gamePlayCounts: {},
  doubleZkActive: false,
};

export const usePlayerStore = create<PlayerStore>()(
  persist(
    (set, get) => ({
      ...initialState,

      initMissions: () => {
        const { activeMissionIds, level, completedMissionIds } = get();
        if (activeMissionIds.length === 0) {
          const maxSlots = get().inventory.includes('mission_hunter') ? 4 : ACTIVE_MISSION_COUNT;
          const newMissions = pickMissions(level, completedMissionIds, maxSlots);
          set({ activeMissionIds: newMissions });
        }
      },

      submitGameResult: (gameId: string, score: number) => {
        const {
          activeMissionIds, completedMissionIds, zk, xp, level,
          gameHighScores, totalGamesPlayed, inventory, totalZkEarned,
          gamePlayCounts, doubleZkActive,
        } = get();

        // Update high score
        const prevHigh = gameHighScores[gameId] ?? 0;
        const newHighScores = { ...gameHighScores, [gameId]: Math.max(prevHigh, score) };

        // Update play count
        const newPlayCounts = { ...gamePlayCounts, [gameId]: (gamePlayCounts[gameId] ?? 0) + 1 };

        // Check active missions for this game
        const completedMissions: Mission[] = [];
        const remainingMissionIds: string[] = [];

        for (const mId of activeMissionIds) {
          const mission = allMissions.find((m) => m.id === mId);
          if (mission && mission.gameId === gameId && score >= mission.target) {
            completedMissions.push(mission);
          } else {
            remainingMissionIds.push(mId);
          }
        }

        // Calculate rewards
        const hasLuckyStar = inventory.includes('lucky_star');
        let missionReward = 0;
        for (const m of completedMissions) {
          const bonus = hasLuckyStar ? Math.floor(m.rewardZK * 0.2) : 0;
          missionReward += m.rewardZK + bonus;
        }

        // Free play reward (if no mission completed for this game)
        const hasScoreMultiplier = inventory.includes('score_multiplier');
        const freeMultiplier = hasScoreMultiplier ? FREE_PLAY_MULTIPLIER * 2 : FREE_PLAY_MULTIPLIER;
        const freePlayReward = completedMissions.length === 0 ? Math.floor(score * freeMultiplier) : 0;

        let totalReward = missionReward + freePlayReward;

        // Apply 2x bonus from spin wheel
        if (doubleZkActive) {
          totalReward *= 2;
        }

        // XP and level
        const xpGain = completedMissions.length > 0 ? 30 : 10;
        const newXp = xp + xpGain;
        const xpThreshold = level * XP_PER_LEVEL;
        const newLevel = newXp >= xpThreshold ? level + 1 : level;
        const remainingXp = newXp >= xpThreshold ? newXp - xpThreshold : newXp;

        // New completed IDs
        const newCompletedIds = [...completedMissionIds, ...completedMissions.map((m) => m.id)];

        // Pick replacement missions
        const maxSlots = inventory.includes('mission_hunter') ? 4 : ACTIVE_MISSION_COUNT;
        const needed = maxSlots - remainingMissionIds.length;
        const replacements = needed > 0 ? pickMissions(newLevel, newCompletedIds, needed) : [];
        const newActiveMissions = [...remainingMissionIds, ...replacements];

        set({
          zk: zk + totalReward,
          xp: remainingXp,
          level: newLevel,
          gameHighScores: newHighScores,
          totalGamesPlayed: totalGamesPlayed + 1,
          completedMissionIds: newCompletedIds,
          activeMissionIds: newActiveMissions,
          totalZkEarned: totalZkEarned + totalReward,
          gamePlayCounts: newPlayCounts,
          doubleZkActive: false, // consume 2x bonus after use
        });

        return { completedMissions, freePlayReward: doubleZkActive ? freePlayReward * 2 : freePlayReward };
      },

      resetMissions: () => {
        const { level } = get();
        const newMissions = pickMissions(level, [], get().inventory.includes('mission_hunter') ? 4 : ACTIVE_MISSION_COUNT);
        set({ completedMissionIds: [], activeMissionIds: newMissions });
      },

      purchaseItem: (itemId: string) => {
        const { zk, inventory } = get();
        const shopItems = require('../data/shopItems.json');
        const item = shopItems.find((i: any) => i.id === itemId);
        if (!item || zk < item.cost || inventory.includes(itemId)) return;
        set({ zk: zk - item.cost, inventory: [...inventory, itemId] });
      },

      addLogEntry: (entry: LogEntry) => {
        const entries = get().logEntries;
        set({ logEntries: [entry, ...entries].slice(0, 50) });
      },

      resetProgress: () =>
        set({ ...initialState }),

      // ==========================================
      //  DAILY SPIN
      // ==========================================
      canSpinToday: () => {
        const { dailySpin } = get();
        return dailySpin.lastSpinDate !== getTodayStr();
      },

      spinWheel: () => {
        const state = get();
        const today = getTodayStr();
        if (state.dailySpin.lastSpinDate === today) return null;

        const segmentIndex = Math.floor(Math.random() * SPIN_SEGMENTS.length);
        const reward = SPIN_SEGMENTS[segmentIndex];

        const updates: Partial<PlayerState> = {
          dailySpin: { lastSpinDate: today, spinResult: reward },
        };

        switch (reward.type) {
          case 'ZK':
            updates.zk = state.zk + reward.value;
            updates.totalZkEarned = state.totalZkEarned + reward.value;
            break;
          case 'XP': {
            const newXp = state.xp + reward.value;
            const xpThreshold = state.level * XP_PER_LEVEL;
            if (newXp >= xpThreshold) {
              updates.xp = newXp - xpThreshold;
              updates.level = state.level + 1;
            } else {
              updates.xp = newXp;
            }
            break;
          }
          case 'DOUBLE_ZK':
            updates.doubleZkActive = true;
            break;
          case 'CARD': {
            const card = getRandomCard();
            if (!state.collectedCards.includes(card.id)) {
              updates.collectedCards = [...state.collectedCards, card.id];
            }
            // Store the card info in spinResult for display
            (updates.dailySpin as any).spinResult = { ...reward, cardId: card.id };
            break;
          }
        }

        set(updates);
        return { reward, segmentIndex };
      },

      // ==========================================
      //  DAILY STREAK
      // ==========================================
      canClaimStreak: () => {
        const { streak } = get();
        const today = getTodayStr();
        return streak.lastLoginDate !== today;
      },

      checkAndClaimStreak: () => {
        const { streak, zk, xp, level, totalZkEarned, collectedCards } = get();
        const today = getTodayStr();

        if (streak.lastLoginDate === today) return null; // already claimed

        let newStreak: number;
        if (streak.lastLoginDate && isYesterday(streak.lastLoginDate)) {
          // Continue streak
          newStreak = streak.currentStreak + 1;
        } else {
          // Reset streak (first login or missed day)
          newStreak = 1;
        }

        const dayIndex = ((newStreak - 1) % 7); // 0-6
        const reward = STREAK_REWARDS[dayIndex];

        const newLongest = Math.max(streak.longestStreak, newStreak);

        // Handle XP + level up
        let newXp = xp + reward.xp;
        let newLevel = level;
        const xpThreshold = level * XP_PER_LEVEL;
        if (newXp >= xpThreshold) {
          newXp -= xpThreshold;
          newLevel += 1;
        }

        // Day 7 gives a random card
        let cardAwarded = false;
        let newCollectedCards = collectedCards;
        if (dayIndex === 6) {
          const card = getRandomCard();
          if (!collectedCards.includes(card.id)) {
            newCollectedCards = [...collectedCards, card.id];
            cardAwarded = true;
          }
        }

        set({
          zk: zk + reward.zk,
          xp: newXp,
          level: newLevel,
          totalZkEarned: totalZkEarned + reward.zk,
          collectedCards: newCollectedCards,
          streak: {
            currentStreak: newStreak,
            lastLoginDate: today,
            longestStreak: newLongest,
            totalLogins: streak.totalLogins + 1,
            claimedToday: true,
          },
        });

        return { zkReward: reward.zk, xpReward: reward.xp, day: newStreak, cardAwarded };
      },

      // ==========================================
      //  PROFILE
      // ==========================================
      updateProfile: (username: string, avatar: string) => {
        set({ profile: { username, avatar } });
      },

      // ==========================================
      //  CARDS
      // ==========================================
      addCard: (cardId: string) => {
        const { collectedCards } = get();
        if (collectedCards.includes(cardId)) return false;
        set({ collectedCards: [...collectedCards, cardId] });
        return true;
      },

      // ==========================================
      //  ACHIEVEMENTS
      // ==========================================
      checkAchievements: () => {
        const state = get();
        const { achievements, gameHighScores } = state;

        // Calculate max score across all games
        const maxScore = Math.max(0, ...Object.values(gameHighScores));

        const stats = {
          totalGamesPlayed: state.totalGamesPlayed,
          completedMissionIds: state.completedMissionIds,
          inventory: state.inventory,
          totalZkEarned: state.totalZkEarned,
          longestStreak: state.streak.longestStreak,
          collectedCards: state.collectedCards,
          maxScore,
        };

        const newlyUnlocked: Achievement[] = [];
        const updatedAchievements: AchievementProgress = { ...achievements };

        for (const achievement of ACHIEVEMENTS) {
          const currentValue = getAchievementCurrentValue(achievement.id, stats);
          const existing = updatedAchievements[achievement.id];

          if (existing?.unlocked) {
            // Already unlocked, just update current
            updatedAchievements[achievement.id] = { ...existing, current: currentValue };
            continue;
          }

          const wasUnlocked = currentValue >= achievement.target;

          updatedAchievements[achievement.id] = {
            current: currentValue,
            unlocked: wasUnlocked,
            unlockedAt: wasUnlocked ? Date.now() : undefined,
          };

          if (wasUnlocked) {
            newlyUnlocked.push(achievement);
          }
        }

        // Award ZK for newly unlocked achievements
        const totalReward = newlyUnlocked.reduce((sum, a) => sum + a.rewardZK, 0);

        set({
          achievements: updatedAchievements,
          zk: state.zk + totalReward,
          totalZkEarned: state.totalZkEarned + totalReward,
        });

        return newlyUnlocked;
      },
    }),
    {
      name: 'player-storage',
      storage: createJSONStorage(() => mmkvStorage),
    }
  )
);

export { SPIN_SEGMENTS, STREAK_REWARDS };
