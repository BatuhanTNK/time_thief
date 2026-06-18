// Shared theme type — all keys use string so both dark/light can assign freely
export interface Theme {
  background: string;
  surface: string;
  surfaceElevated: string;
  neonGreen: string;
  cyberPurple: string;
  dangerRed: string;
  textPrimary: string;
  textMuted: string;
  border: string;
  borderActive: string;
  tabBarBg: string;
  tabBarActive: string;
  tabBarInactive: string;
  isDark: boolean;
}

export const darkTheme: Theme = {
  background: '#0A0A0F',
  surface: '#13131A',
  surfaceElevated: '#1C1C28',
  neonGreen: '#39FF14',
  cyberPurple: '#9D00FF',
  dangerRed: '#FF003C',
  textPrimary: '#E8E8F0',
  textMuted: '#6B6B80',
  border: 'rgba(57, 255, 20, 0.25)',
  borderActive: 'rgba(57, 255, 20, 0.8)',
  tabBarBg: '#0D0D14',
  tabBarActive: '#39FF14',
  tabBarInactive: '#3A3A50',
  isDark: true,
};
