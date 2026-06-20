import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { createMMKV } from 'react-native-mmkv';
import { LogEntry, Mission, PlayerState } from '../types';
import missionsData from '../data/missions.json';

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

/** Pick random missions that are available for the player's level and not yet completed */
function pickMissions(level: number, completedIds: string[], count: number): string[] {
  const available = allMissions.filter(
    (m) => m.minLevel <= level && !completedIds.includes(m.id)
  );
  // Shuffle and pick
  const shuffled = [...available].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count).map((m) => m.id);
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
        const { activeMissionIds, completedMissionIds, zk, xp, level, gameHighScores, totalGamesPlayed, inventory } = get();

        // Update high score
        const prevHigh = gameHighScores[gameId] ?? 0;
        const newHighScores = { ...gameHighScores, [gameId]: Math.max(prevHigh, score) };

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

        const totalReward = missionReward + freePlayReward;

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
        });

        return { completedMissions, freePlayReward };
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
    }),
    {
      name: 'player-storage',
      storage: createJSONStorage(() => mmkvStorage),
    }
  )
);
