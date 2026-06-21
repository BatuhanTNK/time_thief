import React from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSequence,
  withTiming,
  withDelay,
  Easing,
  FadeIn,
  FadeOut,
} from 'react-native-reanimated';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../theme/ThemeContext';
import { useHaptics } from '../hooks/useHaptics';
import { STREAK_REWARDS } from '../store/usePlayerStore';

interface Props {
  visible: boolean;
  currentStreak: number;
  reward: { zkReward: number; xpReward: number; day: number; cardAwarded: boolean } | null;
  onClaim: () => void;
  onClose: () => void;
}

const DAY_EMOJIS = ['🟢', '🔵', '🟣', '🟡', '🔴', '⚡', '🌟'];

export default function DailyStreakModal({ visible, currentStreak, reward, onClaim, onClose }: Props) {
  const { t } = useTranslation();
  const theme = useTheme();
  const { success, medium } = useHaptics();

  const isClaimed = reward !== null;
  const activeDay = isClaimed ? reward.day : currentStreak + 1;
  const dayIndex = ((activeDay - 1) % 7); // 0-6

  const handleClaim = () => {
    success();
    onClaim();
  };

  return (
    <Modal visible={visible} animationType="fade" transparent statusBarTranslucent>
      <View style={[styles.overlay, { backgroundColor: 'rgba(0,0,0,0.85)' }]}>
        <View style={[styles.container, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          {/* Header */}
          <Text style={{ fontSize: 40, marginBottom: 4 }}>🔥</Text>
          <Text style={[styles.title, { color: theme.neonGreen, fontFamily: 'Orbitron_700Bold' }]}>
            {t('streak.title', 'GÜNLÜK GİRİŞ')}
          </Text>

          {isClaimed ? (
            <Text style={[styles.subtitle, { color: theme.cyberPurple, fontFamily: 'ShareTechMono_400Regular' }]}>
              {t('streak.day_count', { day: reward.day, defaultValue: `${reward.day}. GÜN!` })}
            </Text>
          ) : (
            <Text style={[styles.subtitle, { color: theme.textMuted, fontFamily: 'ShareTechMono_400Regular' }]}>
              {t('streak.claim_prompt', 'Bugünkü ödülünü al!')}
            </Text>
          )}

          {/* 7-Day Grid */}
          <View style={styles.daysGrid}>
            {STREAK_REWARDS.map((dayReward, i) => {
              const dayNum = i + 1;
              const isPast = dayNum < activeDay || (isClaimed && dayNum <= reward.day);
              const isActive = dayNum === activeDay && !isClaimed;
              const isJustClaimed = isClaimed && dayNum === reward.day;
              const isFuture = dayNum > activeDay;

              let bgColor = theme.surfaceElevated;
              let borderColor = theme.border;
              let textColor = theme.textMuted;

              if (isPast && !isJustClaimed) {
                bgColor = 'rgba(57, 255, 20, 0.1)';
                borderColor = theme.neonGreen;
                textColor = theme.neonGreen;
              } else if (isActive || isJustClaimed) {
                bgColor = 'rgba(157, 0, 255, 0.15)';
                borderColor = theme.cyberPurple;
                textColor = theme.cyberPurple;
              }

              return (
                <View
                  key={i}
                  style={[
                    styles.dayCard,
                    {
                      backgroundColor: bgColor,
                      borderColor,
                      borderWidth: isActive || isJustClaimed ? 2 : 1,
                    },
                  ]}
                >
                  <Text style={{ fontSize: 16 }}>{DAY_EMOJIS[i]}</Text>
                  <Text style={[styles.dayNum, { color: textColor, fontFamily: 'Orbitron_700Bold' }]}>
                    {t('streak.day', { day: dayNum, defaultValue: `G${dayNum}` })}
                  </Text>
                  <Text style={[styles.dayReward, { color: textColor, fontFamily: 'ShareTechMono_400Regular' }]}>
                    +{dayReward.zk} ZK
                  </Text>
                  {dayReward.xp > 0 && (
                    <Text style={[styles.dayRewardExtra, { color: textColor, fontFamily: 'ShareTechMono_400Regular' }]}>
                      +{dayReward.xp} XP
                    </Text>
                  )}
                  {i === 6 && (
                    <Text style={{ fontSize: 10, marginTop: 2 }}>🃏</Text>
                  )}
                  {isPast && !isJustClaimed && (
                    <Text style={{ position: 'absolute', top: 2, right: 4, fontSize: 10 }}>✅</Text>
                  )}
                </View>
              );
            })}
          </View>

          {/* Result after claiming */}
          {isClaimed && (
            <Animated.View
              entering={FadeIn.duration(300)}
              style={[styles.rewardResult, { backgroundColor: 'rgba(57,255,20,0.1)', borderColor: theme.neonGreen }]}
            >
              <Text style={[styles.rewardText, { color: theme.neonGreen, fontFamily: 'Orbitron_700Bold' }]}>
                +{reward.zkReward} ZK
                {reward.xpReward > 0 ? ` • +${reward.xpReward} XP` : ''}
                {reward.cardAwarded ? ` • 🃏 ${t('streak.card_bonus', 'Kart!')}` : ''}
              </Text>
            </Animated.View>
          )}

          {/* Streak counter */}
          <View style={[styles.streakBar, { backgroundColor: theme.surfaceElevated }]}>
            <Text style={[styles.streakLabel, { color: theme.textMuted, fontFamily: 'ShareTechMono_400Regular' }]}>
              🔥 {t('streak.current', { count: isClaimed ? reward.day : currentStreak, defaultValue: `Streak: ${isClaimed ? reward.day : currentStreak}` })}
            </Text>
          </View>

          {/* Button */}
          {!isClaimed ? (
            <TouchableOpacity
              style={[styles.claimBtn, { backgroundColor: theme.neonGreen }]}
              onPress={handleClaim}
            >
              <Text style={[styles.claimBtnText, { fontFamily: 'Orbitron_700Bold' }]}>
                {t('streak.claim', 'TAHSİL ET!')}
              </Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={[styles.closeBtn, { borderColor: theme.textMuted }]}
              onPress={onClose}
            >
              <Text style={[styles.closeBtnText, { color: theme.textMuted, fontFamily: 'Orbitron_700Bold' }]}>
                {t('streak.continue', 'DEVAM ET')}
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  container: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 20,
    alignItems: 'center',
    width: '100%',
    maxWidth: 380,
  },
  title: {
    fontSize: 16,
    letterSpacing: 4,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 13,
    marginBottom: 16,
  },
  daysGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 6,
    marginBottom: 14,
  },
  dayCard: {
    width: 70,
    borderRadius: 10,
    padding: 8,
    alignItems: 'center',
    position: 'relative',
  },
  dayNum: {
    fontSize: 10,
    letterSpacing: 1,
    marginTop: 2,
  },
  dayReward: {
    fontSize: 10,
    marginTop: 2,
  },
  dayRewardExtra: {
    fontSize: 8,
  },
  rewardResult: {
    borderWidth: 1,
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  rewardText: {
    fontSize: 14,
    letterSpacing: 2,
  },
  streakBar: {
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 16,
    marginBottom: 16,
    width: '100%',
    alignItems: 'center',
  },
  streakLabel: {
    fontSize: 12,
  },
  claimBtn: {
    borderRadius: 10,
    paddingVertical: 14,
    width: '100%',
    alignItems: 'center',
  },
  claimBtnText: {
    fontSize: 16,
    color: '#000',
    letterSpacing: 3,
  },
  closeBtn: {
    borderRadius: 10,
    borderWidth: 1,
    paddingVertical: 12,
    width: '100%',
    alignItems: 'center',
  },
  closeBtnText: {
    fontSize: 13,
    letterSpacing: 2,
  },
});
