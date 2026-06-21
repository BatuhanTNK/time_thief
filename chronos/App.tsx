import 'react-native-gesture-handler';
import './src/i18n'; // i18next init — must be first

import React, { useEffect, useState, useCallback } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import {
  useFonts,
  Orbitron_700Bold,
} from '@expo-google-fonts/orbitron';
import {
  ShareTechMono_400Regular,
} from '@expo-google-fonts/share-tech-mono';
import * as SplashScreen from 'expo-splash-screen';
import { View, ActivityIndicator } from 'react-native';

import { ThemeProvider, useTheme } from './src/theme/ThemeContext';
import RootTabs from './src/navigation/RootTabs';
import { useSettingsStore } from './src/store/useSettingsStore';
import { usePlayerStore } from './src/store/usePlayerStore';
import { requestNotificationPermission } from './src/utils/notifications';
import i18next from './src/i18n';
import ErrorBoundary from './src/components/ErrorBoundary';
import DailyStreakModal from './src/components/DailyStreakModal';
import AchievementToast from './src/components/AchievementToast';
import { Achievement } from './src/types';

SplashScreen.preventAutoHideAsync();

function AppNavigator() {
  const theme = useTheme();
  const language = useSettingsStore((s) => s.language);
  const notificationsEnabled = useSettingsStore((s) => s.notificationsEnabled);

  const canClaimStreak = usePlayerStore((s) => s.canClaimStreak());
  const currentStreak = usePlayerStore((s) => s.streak.currentStreak);
  const checkAndClaimStreak = usePlayerStore((s) => s.checkAndClaimStreak);
  const checkAchievements = usePlayerStore((s) => s.checkAchievements);

  const [showStreakModal, setShowStreakModal] = useState(false);
  const [streakReward, setStreakReward] = useState<{
    zkReward: number; xpReward: number; day: number; cardAwarded: boolean;
  } | null>(null);

  const [achievementQueue, setAchievementQueue] = useState<Achievement[]>([]);

  // Sync i18n language with persisted settings on mount
  useEffect(() => {
    if (i18next.language !== language) {
      i18next.changeLanguage(language);
    }
  }, [language]);

  // Request notification permission on first launch
  useEffect(() => {
    if (notificationsEnabled) {
      requestNotificationPermission();
    }
  }, []);

  // Show streak modal on launch if claimable
  useEffect(() => {
    if (canClaimStreak) {
      // Small delay to let the app render first
      const timer = setTimeout(() => {
        setShowStreakModal(true);
      }, 800);
      return () => clearTimeout(timer);
    }
  }, []);

  // Check achievements periodically (after interactions)
  const runAchievementCheck = useCallback(() => {
    const newlyUnlocked = checkAchievements();
    if (newlyUnlocked.length > 0) {
      setAchievementQueue(newlyUnlocked);
    }
  }, [checkAchievements]);

  // Run achievement check on mount and when streak is claimed
  useEffect(() => {
    const timer = setTimeout(runAchievementCheck, 1500);
    return () => clearTimeout(timer);
  }, []);

  const handleStreakClaim = () => {
    const result = checkAndClaimStreak();
    if (result) {
      setStreakReward(result);
      // Check achievements after claiming streak
      setTimeout(runAchievementCheck, 500);
    }
  };

  const handleStreakClose = () => {
    setShowStreakModal(false);
    setStreakReward(null);
  };

  return (
    <>
      <NavigationContainer
        theme={{
          dark: theme.isDark,
          colors: {
            primary: theme.neonGreen,
            background: theme.background,
            card: theme.surface,
            text: theme.textPrimary,
            border: theme.border,
            notification: theme.cyberPurple,
          },
          fonts: {
            regular: { fontFamily: 'ShareTechMono_400Regular', fontWeight: '400' },
            medium: { fontFamily: 'Orbitron_700Bold', fontWeight: '700' },
            bold: { fontFamily: 'Orbitron_700Bold', fontWeight: '700' },
            heavy: { fontFamily: 'Orbitron_700Bold', fontWeight: '900' },
          },
        } as any}
      >
        <RootTabs />
      </NavigationContainer>

      {/* Daily Streak Modal */}
      <DailyStreakModal
        visible={showStreakModal}
        currentStreak={currentStreak}
        reward={streakReward}
        onClaim={handleStreakClaim}
        onClose={handleStreakClose}
      />

      {/* Achievement Toast */}
      {achievementQueue.length > 0 && (
        <AchievementToast
          achievements={achievementQueue}
          onDismiss={() => setAchievementQueue([])}
        />
      )}
    </>
  );
}

export default function App() {
  const [fontsLoaded] = useFonts({
    Orbitron_700Bold,
    ShareTechMono_400Regular,
  });

  useEffect(() => {
    if (fontsLoaded) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded]);

  if (!fontsLoaded) {
    return (
      <View style={{ flex: 1, backgroundColor: '#0A0A0F', justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator color="#39FF14" size="large" />
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ErrorBoundary>
        <ThemeProvider>
          <AppNavigator />
        </ThemeProvider>
      </ErrorBoundary>
    </GestureHandlerRootView>
  );
}
