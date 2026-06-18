import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  runOnJS,
} from 'react-native-reanimated';
import { GestureDetector, Gesture } from 'react-native-gesture-handler';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../theme/ThemeContext';
import { Task, ActiveTask } from '../types';
import CountdownRing from './CountdownRing';
import { useHaptics } from '../hooks/useHaptics';

interface TaskCardProps {
  task: Task;
  activeTask?: ActiveTask;
  remainingSeconds?: number;
  isLocked?: boolean;
  onPress: () => void;
  onCollect?: () => void;
}

export default function TaskCard({
  task,
  activeTask,
  remainingSeconds,
  isLocked,
  onPress,
  onCollect,
}: TaskCardProps) {
  const { t } = useTranslation();
  const theme = useTheme();
  const { light, medium } = useHaptics();

  const isActive = !!activeTask;
  const isReady = isActive && (remainingSeconds ?? 1) <= 0;

  const borderColor = isActive
    ? isReady
      ? theme.neonGreen
      : theme.cyberPurple
    : theme.border;

  const scale = useSharedValue(1);

  const tapGesture = Gesture.Tap()
    .onBegin(() => {
      if (!isActive || !isReady) {
        scale.value = withSpring(0.97, { stiffness: 300 });
      }
    })
    .onFinalize(() => {
      if (!isActive || !isReady) {
        scale.value = withSpring(1, { stiffness: 300 });
      }
    })
    .onEnd(() => {
      if (!isLocked) {
        if (!isActive || !isReady) {
          runOnJS(light)();
          runOnJS(onPress)();
        }
      }
    });

  const cardStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const formatDuration = (secs: number) => {
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    if (h > 0) return `${h}s ${m}d`;
    if (m > 0) return `${m}d ${s}s`;
    return `${s}s`;
  };

  return (
    <GestureDetector gesture={tapGesture}>
      <Animated.View
        style={[
          styles.card,
          cardStyle,
          {
            backgroundColor: theme.surface,
            borderColor,
            shadowColor: isActive ? borderColor : 'transparent',
            opacity: isLocked ? 0.4 : 1,
          },
        ]}
      >
        <View style={styles.header}>
          <Text style={[styles.title, { color: theme.textPrimary, fontFamily: 'Orbitron_700Bold' }]}>
            {t(task.titleKey)}
          </Text>
          {isActive && (
            <View style={[styles.badge, { backgroundColor: isReady ? theme.neonGreen : theme.cyberPurple }]}>
              <Text style={[styles.badgeText, { fontFamily: 'ShareTechMono_400Regular' }]}>
                {isReady ? '✓' : t('dashboard.task.active')}
              </Text>
            </View>
          )}
        </View>

        <Text style={[styles.description, { color: theme.textMuted, fontFamily: 'ShareTechMono_400Regular' }]}>
          {t(task.descriptionKey)}
        </Text>

        {isActive ? (
          <View style={styles.activeContent}>
            <CountdownRing
              totalSeconds={task.durationInSeconds}
              remainingSeconds={remainingSeconds ?? 0}
              size={120}
            />
            {isReady && onCollect && (
              <Animated.View>
                <Text
                  style={[styles.collectBtn, { backgroundColor: theme.neonGreen }]}
                  onPress={() => { medium(); onCollect(); }}
                >
                  <Text style={[styles.collectText, { color: '#000', fontFamily: 'Orbitron_700Bold' }]}>
                    {t('dashboard.collect')}
                  </Text>
                </Text>
              </Animated.View>
            )}
          </View>
        ) : (
          <View style={styles.footer}>
            <View style={styles.stats}>
              <Text style={[styles.stat, { color: theme.neonGreen, fontFamily: 'ShareTechMono_400Regular' }]}>
                ⏱ {formatDuration(task.durationInSeconds)}
              </Text>
              <Text style={[styles.stat, { color: '#FFB800', fontFamily: 'ShareTechMono_400Regular' }]}>
                💰 {task.rewardZK} ZK
              </Text>
              <Text style={[styles.stat, { color: task.riskPercent > 60 ? theme.dangerRed : theme.textMuted, fontFamily: 'ShareTechMono_400Regular' }]}>
                ⚠ %{task.riskPercent}
              </Text>
            </View>
            {!isLocked && (
              <View style={[styles.startBtn, { borderColor: theme.neonGreen }]}>
                <Text style={[styles.startText, { color: theme.neonGreen, fontFamily: 'Orbitron_700Bold' }]}>
                  {t('dashboard.task.start')}
                </Text>
              </View>
            )}
          </View>
        )}
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 16,
    marginBottom: 12,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 8,
    elevation: 4,
  },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  title: { fontSize: 13, letterSpacing: 1.5, textTransform: 'uppercase', flex: 1 },
  badge: { borderRadius: 4, paddingHorizontal: 8, paddingVertical: 3 },
  badgeText: { fontSize: 10, color: '#000', fontWeight: 'bold' },
  description: { fontSize: 12, lineHeight: 18, marginBottom: 12 },
  activeContent: { alignItems: 'center', paddingVertical: 8 },
  footer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  stats: { flexDirection: 'row', gap: 12 },
  stat: { fontSize: 11 },
  startBtn: {
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  startText: { fontSize: 10, letterSpacing: 1.2 },
  collectBtn: {
    marginTop: 12,
    borderRadius: 8,
    paddingHorizontal: 24,
    paddingVertical: 10,
  },
  collectText: { fontSize: 12, letterSpacing: 1.5 },
});
