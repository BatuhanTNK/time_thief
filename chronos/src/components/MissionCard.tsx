import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../theme/ThemeContext';
import { useHaptics } from '../hooks/useHaptics';
import { Mission } from '../types';
import GAMES from '../data/games';

interface MissionCardProps {
  mission: Mission;
  onPress: () => void;
}

const difficultyColors: Record<string, string> = {
  easy: '#39FF14',
  medium: '#FFCC00',
  hard: '#FF003C',
};

const difficultyLabels: Record<string, { tr: string; en: string }> = {
  easy: { tr: 'KOLAY', en: 'EASY' },
  medium: { tr: 'ORTA', en: 'MEDIUM' },
  hard: { tr: 'ZOR', en: 'HARD' },
};

export default function MissionCard({ mission, onPress }: MissionCardProps) {
  const { t, i18n } = useTranslation();
  const theme = useTheme();
  const { light } = useHaptics();

  const game = GAMES.find((g) => g.id === mission.gameId);
  const diffColor = difficultyColors[mission.difficulty] ?? theme.textMuted;
  const lang = i18n.language as 'tr' | 'en';
  const diffLabel = difficultyLabels[mission.difficulty]?.[lang] ?? mission.difficulty.toUpperCase();

  return (
    <TouchableOpacity
      activeOpacity={0.75}
      onPress={() => {
        light();
        onPress();
      }}
      style={[
        styles.card,
        {
          backgroundColor: theme.surface,
          borderColor: theme.border,
          borderLeftColor: diffColor,
          shadowColor: game?.color ?? theme.border,
        },
      ]}
    >
      <View style={styles.leftSection}>
        {game?.imageUrl ? (
          <Image
            source={{ uri: game.imageUrl }}
            style={[styles.gameImage, { borderColor: game.color }]}
            resizeMode="cover"
          />
        ) : (
          <View style={[styles.fallbackIconWrapper, { backgroundColor: theme.surfaceElevated, borderColor: game?.color ?? theme.border }]}>
            <Text style={styles.gameIcon}>🎮</Text>
          </View>
        )}
      </View>

      <View style={styles.midSection}>
        <View style={styles.titleRow}>
          <Text
            style={[styles.title, { color: theme.textPrimary, fontFamily: 'Orbitron_700Bold' }]}
            numberOfLines={1}
          >
            {t(mission.titleKey)}
          </Text>
          <View style={[styles.diffBadge, { backgroundColor: diffColor }]}>
            <Text style={[styles.diffText, { fontFamily: 'ShareTechMono_400Regular' }]}>
              {diffLabel}
            </Text>
          </View>
        </View>
        <Text
          style={[styles.desc, { color: theme.textMuted, fontFamily: 'ShareTechMono_400Regular' }]}
          numberOfLines={2}
        >
          {t(mission.descKey, { target: mission.target })}
        </Text>
      </View>

      <View style={styles.rightSection}>
        <View style={styles.rewardContainer}>
          <Text style={[styles.rewardText, { fontFamily: 'ShareTechMono_400Regular' }]}>
            💰 {mission.rewardZK}
          </Text>
          <Text style={[styles.rewardLabel, { color: theme.textMuted, fontFamily: 'ShareTechMono_400Regular' }]}>
            ZK
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1.2,
    borderLeftWidth: 5,
    padding: 10,
    marginBottom: 10,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  leftSection: {
    marginRight: 12,
  },
  gameImage: {
    width: 48,
    height: 48,
    borderRadius: 8,
    borderWidth: 1.5,
  },
  fallbackIconWrapper: {
    width: 48,
    height: 48,
    borderRadius: 8,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  gameIcon: {
    fontSize: 22,
  },
  midSection: {
    flex: 1,
    justifyContent: 'center',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  title: {
    fontSize: 10.5,
    letterSpacing: 0.8,
    flex: 1,
  },
  diffBadge: {
    borderRadius: 4,
    paddingHorizontal: 5,
    paddingVertical: 1.5,
  },
  diffText: {
    fontSize: 7.5,
    color: '#000',
    fontWeight: 'bold',
  },
  desc: {
    fontSize: 10.5,
    lineHeight: 14,
  },
  rightSection: {
    marginLeft: 10,
  },
  rewardContainer: {
    borderWidth: 1,
    borderColor: 'rgba(255, 184, 0, 0.25)',
    backgroundColor: 'rgba(255, 184, 0, 0.06)',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    alignItems: 'center',
    minWidth: 52,
  },
  rewardText: {
    fontSize: 11.5,
    color: '#FFB800',
    fontWeight: 'bold',
  },
  rewardLabel: {
    fontSize: 7.5,
    marginTop: -2,
  },
});

