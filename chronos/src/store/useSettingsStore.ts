import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { createMMKV } from 'react-native-mmkv';
import i18next from '../i18n';

const settingsStorage = createMMKV({ id: 'settings-storage' });

const mmkvStorage = {
  getItem: (name: string): string | null => settingsStorage.getString(name) ?? null,
  setItem: (name: string, value: string): void => settingsStorage.set(name, value),
  removeItem: (name: string): void => { settingsStorage.remove(name); },
};

export type ThemeType = 'dark' | 'light';
export type LanguageType = 'tr' | 'en';
export type MiniGameType = 'classic' | 'arcade';

interface SettingsState {
  theme: ThemeType;
  language: LanguageType;
  notificationsEnabled: boolean;
  hapticEnabled: boolean;
  miniGameType: MiniGameType;
  arcadeGameId: string;
  setTheme: (t: ThemeType) => void;
  setLanguage: (l: LanguageType) => void;
  toggleNotifications: () => void;
  toggleHaptic: () => void;
  setMiniGameType: (type: MiniGameType) => void;
  setArcadeGameId: (id: string) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      theme: 'dark',
      language: 'tr',
      notificationsEnabled: true,
      hapticEnabled: true,
      miniGameType: 'classic',
      arcadeGameId: 'element-blocks',
      setTheme: (t) => set({ theme: t }),
      setLanguage: (l) => {
        i18next.changeLanguage(l);
        set({ language: l });
      },
      toggleNotifications: () =>
        set((s) => ({ notificationsEnabled: !s.notificationsEnabled })),
      toggleHaptic: () =>
        set((s) => ({ hapticEnabled: !s.hapticEnabled })),
      setMiniGameType: (type) => set({ miniGameType: type }),
      setArcadeGameId: (id) => set({ arcadeGameId: id }),
    }),
    {
      name: 'settings-storage',
      storage: createJSONStorage(() => mmkvStorage),
    }
  )
);
