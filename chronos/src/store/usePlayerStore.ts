import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { createMMKV } from 'react-native-mmkv';
import { ActiveTask, LogEntry, PlayerState } from '../types';
import tasksData from '../data/tasks.json';
import shopItemsData from '../data/shopItems.json';

const playerStorage = createMMKV({ id: 'player-storage' });

const mmkvStorage = {
  getItem: (name: string): string | null => playerStorage.getString(name) ?? null,
  setItem: (name: string, value: string): void => playerStorage.set(name, value),
  removeItem: (name: string): void => { playerStorage.remove(name); },
};

const XP_PER_LEVEL = 100;

interface PlayerStore extends PlayerState {
  startTask: (taskId: string) => void;
  completeTask: (taskId: string, success: boolean) => void;
  cancelActiveTask: (taskId: string) => void;
  purchaseItem: (itemId: string) => void;
  applyParadoxPenalty: () => void;
  addLogEntry: (entry: LogEntry) => void;
  updateForegroundTimestamp: () => void;
  resetProgress: () => void;
}

const initialState: PlayerState = {
  level: 1,
  xp: 0,
  zk: 100,
  stability: 100,
  inventory: [],
  activeTasks: [],
  completedTaskIds: [],
  logEntries: [],
  lastForegroundTimestamp: Date.now(),
};

export const usePlayerStore = create<PlayerStore>()(
  persist(
    (set, get) => ({
      ...initialState,

      startTask: (taskId: string) => {
        const { inventory, activeTasks } = get();
        const task = tasksData.find((t) => t.id === taskId);
        if (!task) return;

        const hasQuantumCell = inventory.includes('quantum_cell');
        const maxSlots = hasQuantumCell ? 2 : 1;
        if (activeTasks.length >= maxSlots) return;

        const hasAccelerator = inventory.includes('accelerator');
        const duration = hasAccelerator
          ? task.durationInSeconds * 0.9
          : task.durationInSeconds;

        const now = Date.now();
        const newTask: ActiveTask = {
          taskId,
          startTime: now,
          endTime: now + duration * 1000,
          slot: activeTasks.length,
        };
        set({ activeTasks: [...activeTasks, newTask] });
      },

      completeTask: (taskId: string, success: boolean) => {
        const { activeTasks, zk, stability, xp, level } = get();
        const task = tasksData.find((t) => t.id === taskId);
        if (!task) return;

        const reward = success ? task.rewardZK : Math.floor(task.rewardZK / 2);
        const newZk = zk + reward;
        const newStability = success ? stability : Math.max(0, stability - 10);
        const newXp = xp + (success ? 30 : 10);
        const xpThreshold = level * XP_PER_LEVEL;
        const newLevel = newXp >= xpThreshold ? level + 1 : level;
        const remainingXp = newXp >= xpThreshold ? newXp - xpThreshold : newXp;

        set({
          zk: newZk,
          stability: newStability,
          xp: remainingXp,
          level: newLevel,
          activeTasks: activeTasks.filter((t) => t.taskId !== taskId),
          completedTaskIds: [...get().completedTaskIds, taskId],
        });
      },

      cancelActiveTask: (taskId: string) => {
        const { activeTasks } = get();
        set({
          activeTasks: activeTasks.filter((t) => t.taskId !== taskId),
        });
      },

      purchaseItem: (itemId: string) => {
        const { zk, inventory } = get();
        const item = shopItemsData.find((i) => i.id === itemId);
        if (!item || zk < item.cost || inventory.includes(itemId)) return;
        set({ zk: zk - item.cost, inventory: [...inventory, itemId] });
      },

      applyParadoxPenalty: () => {
        const { zk } = get();
        set({ zk: Math.floor(zk / 2), stability: 20 });
      },

      addLogEntry: (entry: LogEntry) => {
        const entries = get().logEntries;
        set({ logEntries: [entry, ...entries].slice(0, 50) });
      },

      updateForegroundTimestamp: () => {
        set({ lastForegroundTimestamp: Date.now() });
      },

      resetProgress: () =>
        set({ ...initialState, lastForegroundTimestamp: Date.now() }),
    }),
    {
      name: 'player-storage',
      storage: createJSONStorage(() => mmkvStorage),
    }
  )
);
