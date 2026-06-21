import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  withSequence,
  withDelay,
  runOnJS,
} from 'react-native-reanimated';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../theme/ThemeContext';
import { Achievement } from '../types';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface Props {
  achievements: Achievement[];
  onDismiss: () => void;
}

export default function AchievementToast({ achievements, onDismiss }: Props) {
  const { t } = useTranslation();
  const theme = useTheme();
  const [currentIndex, setCurrentIndex] = useState(0);

  const translateY = useSharedValue(-120);
  const opacity = useSharedValue(0);
  const scale = useSharedValue(0.8);

  const current = achievements[currentIndex];

  useEffect(() => {
    if (!current) {
      onDismiss();
      return;
    }

    // Animate in
    translateY.value = -120;
    opacity.value = 0;
    scale.value = 0.8;

    translateY.value = withSpring(0, { damping: 12, stiffness: 100 });
    opacity.value = withTiming(1, { duration: 300 });
    scale.value = withSpring(1, { damping: 10, stiffness: 120 });

    // Animate out after 2.5s
    const timer = setTimeout(() => {
      translateY.value = withTiming(-120, { duration: 400 });
      opacity.value = withTiming(0, { duration: 400 });

      setTimeout(() => {
        if (currentIndex < achievements.length - 1) {
          setCurrentIndex(currentIndex + 1);
        } else {
          onDismiss();
        }
      }, 500);
    }, 2500);

    return () => clearTimeout(timer);
  }, [currentIndex, current]);

  const animStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: translateY.value },
      { scale: scale.value },
    ],
    opacity: opacity.value,
  }));

  if (!current) return null;

  return (
    <Animated.View style={[styles.container, animStyle]}>
      <View style={[styles.toast, { backgroundColor: theme.surface, borderColor: theme.cyberPurple }]}>
        <View style={styles.iconContainer}>
          <Text style={styles.icon}>{current.icon}</Text>
        </View>
        <View style={styles.content}>
          <Text style={[styles.label, { color: theme.cyberPurple, fontFamily: 'ShareTechMono_400Regular' }]}>
            {t('achievement.unlocked', 'BAŞARIM AÇILDI!')}
          </Text>
          <Text style={[styles.title, { color: theme.textPrimary, fontFamily: 'Orbitron_700Bold' }]} numberOfLines={1}>
            {t(current.titleKey)}
          </Text>
          <Text style={[styles.reward, { color: '#FFB800', fontFamily: 'ShareTechMono_400Regular' }]}>
            +{current.rewardZK} ZK
          </Text>
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 60,
    left: 16,
    right: 16,
    zIndex: 99999,
    alignItems: 'center',
  },
  toast: {
    flexDirection: 'row',
    borderRadius: 14,
    borderWidth: 1.5,
    padding: 12,
    alignItems: 'center',
    gap: 12,
    width: '100%',
    maxWidth: 360,
    shadowColor: '#9D00FF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 12,
    elevation: 8,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(157,0,255,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  icon: {
    fontSize: 24,
  },
  content: {
    flex: 1,
  },
  label: {
    fontSize: 9,
    letterSpacing: 2,
    marginBottom: 2,
  },
  title: {
    fontSize: 13,
    letterSpacing: 1,
    marginBottom: 2,
  },
  reward: {
    fontSize: 12,
  },
});
