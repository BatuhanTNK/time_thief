import React from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  Dimensions,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../theme/ThemeContext';
import { usePlayerStore } from '../store/usePlayerStore';
import GAMES from '../data/games';
import COLLECTIBLE_CARDS from '../data/collectibleCards';
import ACHIEVEMENTS from '../data/achievements';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function StatsScreen() {
  const { t } = useTranslation();
  const theme = useTheme();

  const {
    level, xp, zk, totalGamesPlayed, totalZkEarned,
    completedMissionIds, gameHighScores, gamePlayCounts,
    inventory, streak, collectedCards, achievements,
  } = usePlayerStore();

  const xpThreshold = level * 100;

  // Summary cards data
  const summaryCards = [
    {
      emoji: '🎮',
      value: totalGamesPlayed,
      label: t('stats.total_games', 'Toplam Oyun'),
      color: theme.neonGreen,
    },
    {
      emoji: '💰',
      value: totalZkEarned,
      label: t('stats.total_zk', 'Toplam ZK'),
      color: '#FFB800',
    },
    {
      emoji: '✅',
      value: completedMissionIds.length,
      label: t('stats.missions_done', 'Tamamlanan Görev'),
      color: theme.cyberPurple,
    },
    {
      emoji: '🔥',
      value: streak.longestStreak,
      label: t('stats.longest_streak', 'En Uzun Streak'),
      color: theme.dangerRed,
    },
    {
      emoji: '🃏',
      value: `${collectedCards.length}/${COLLECTIBLE_CARDS.length}`,
      label: t('stats.cards', 'Koleksiyon'),
      color: '#00F0FF',
    },
    {
      emoji: '🏆',
      value: `${Object.values(achievements).filter((a) => a.unlocked).length}/${ACHIEVEMENTS.length}`,
      label: t('stats.achievements', 'Başarım'),
      color: '#FF00A0',
    },
  ];

  // Get max score for bar normalization
  const allHighScores = GAMES.map((g) => gameHighScores[g.id] ?? 0);
  const maxHighScore = Math.max(1, ...allHighScores);

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]}>
      <View style={[styles.header, { borderBottomColor: theme.border }]}>
        <Text style={[styles.title, { color: theme.textPrimary, fontFamily: 'Orbitron_700Bold' }]}>
          {t('stats.title', 'İSTATİSTİKLER')}
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Summary Cards - 2 column grid */}
        <View style={styles.summaryGrid}>
          {summaryCards.map((card, i) => (
            <View
              key={i}
              style={[styles.summaryCard, { backgroundColor: theme.surface, borderColor: card.color + '40' }]}
            >
              <Text style={{ fontSize: 22, marginBottom: 4 }}>{card.emoji}</Text>
              <Text style={[styles.summaryValue, { color: card.color, fontFamily: 'Orbitron_700Bold' }]}>
                {card.value}
              </Text>
              <Text style={[styles.summaryLabel, { color: theme.textMuted, fontFamily: 'ShareTechMono_400Regular' }]}>
                {card.label}
              </Text>
            </View>
          ))}
        </View>

        {/* Level Progress */}
        <View style={[styles.section, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <Text style={[styles.sectionTitle, { color: theme.cyberPurple, fontFamily: 'Orbitron_700Bold' }]}>
            {t('stats.level_progress', 'SEVİYE İLERLEME')}
          </Text>
          <View style={styles.levelRow}>
            <Text style={[styles.levelNum, { color: theme.neonGreen, fontFamily: 'Orbitron_700Bold' }]}>
              LVL {level}
            </Text>
            <View style={{ flex: 1, marginHorizontal: 12 }}>
              <View style={[styles.xpBarBg, { backgroundColor: theme.surfaceElevated }]}>
                <View
                  style={[styles.xpBarFill, { backgroundColor: theme.cyberPurple, width: `${Math.min((xp / xpThreshold) * 100, 100)}%` }]}
                />
              </View>
            </View>
            <Text style={[styles.xpText, { color: theme.textMuted, fontFamily: 'ShareTechMono_400Regular' }]}>
              {xp}/{xpThreshold} XP
            </Text>
          </View>
        </View>

        {/* Per-Game Stats */}
        <Text style={[styles.sectionHeader, { color: theme.textMuted, fontFamily: 'ShareTechMono_400Regular' }]}>
          {t('stats.game_breakdown', 'OYUN BAZLI')}
        </Text>

        {GAMES.map((game) => {
          const highScore = gameHighScores[game.id] ?? 0;
          const playCount = gamePlayCounts[game.id] ?? 0;
          const barWidth = maxHighScore > 0 ? (highScore / maxHighScore) * 100 : 0;

          // Count completed missions for this game
          const gameMissions = completedMissionIds.filter((mId) => {
            const missions = require('../data/missions.json') as any[];
            const m = missions.find((mm: any) => mm.id === mId);
            return m?.gameId === game.id;
          });

          return (
            <View key={game.id} style={[styles.gameStatCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
              <View style={styles.gameStatHeader}>
                <Text style={{ fontSize: 20 }}>{game.icon}</Text>
                <Text style={[styles.gameStatName, { color: theme.textPrimary, fontFamily: 'Orbitron_700Bold' }]}>
                  {t(game.translationKey)}
                </Text>
              </View>

              <View style={styles.gameStatRow}>
                <Text style={[styles.gameStatLabel, { color: theme.textMuted, fontFamily: 'ShareTechMono_400Regular' }]}>
                  {t('stats.high_score', 'En Yüksek Skor')}
                </Text>
                <Text style={[styles.gameStatValue, { color: game.color, fontFamily: 'ShareTechMono_400Regular' }]}>
                  ⭐ {highScore}
                </Text>
              </View>

              {/* Score bar */}
              <View style={[styles.barBg, { backgroundColor: theme.surfaceElevated }]}>
                <View style={[styles.barFill, { backgroundColor: game.color, width: `${barWidth}%`, opacity: 0.7 }]} />
              </View>

              <View style={styles.gameStatRowBottom}>
                <View style={styles.gameStatMini}>
                  <Text style={[styles.miniLabel, { color: theme.textMuted, fontFamily: 'ShareTechMono_400Regular' }]}>
                    {t('stats.played', 'Oynandı')}
                  </Text>
                  <Text style={[styles.miniValue, { color: theme.textPrimary, fontFamily: 'ShareTechMono_400Regular' }]}>
                    {playCount}x
                  </Text>
                </View>
                <View style={styles.gameStatMini}>
                  <Text style={[styles.miniLabel, { color: theme.textMuted, fontFamily: 'ShareTechMono_400Regular' }]}>
                    {t('stats.missions', 'Görev')}
                  </Text>
                  <Text style={[styles.miniValue, { color: theme.textPrimary, fontFamily: 'ShareTechMono_400Regular' }]}>
                    {gameMissions.length}
                  </Text>
                </View>
              </View>
            </View>
          );
        })}

        {/* General Stats */}
        <Text style={[styles.sectionHeader, { color: theme.textMuted, fontFamily: 'ShareTechMono_400Regular' }]}>
          {t('stats.general', 'GENEL')}
        </Text>

        <View style={[styles.section, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <StatRow
            label={t('stats.total_logins', 'Toplam Giriş')}
            value={`${streak.totalLogins}`}
            color={theme.neonGreen}
            textColor={theme.textPrimary}
            mutedColor={theme.textMuted}
          />
          <StatRow
            label={t('stats.items_owned', 'Sahip Olunan Eşya')}
            value={`${inventory.length}`}
            color={theme.cyberPurple}
            textColor={theme.textPrimary}
            mutedColor={theme.textMuted}
          />
          <StatRow
            label={t('stats.current_zk', 'Mevcut ZK')}
            value={`${zk}`}
            color="#FFB800"
            textColor={theme.textPrimary}
            mutedColor={theme.textMuted}
            isLast
          />
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

function StatRow({ label, value, color, textColor, mutedColor, isLast }: {
  label: string;
  value: string;
  color: string;
  textColor: string;
  mutedColor: string;
  isLast?: boolean;
}) {
  return (
    <View style={[statRowStyles.row, !isLast && { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: mutedColor + '30' }]}>
      <Text style={[statRowStyles.label, { color: mutedColor, fontFamily: 'ShareTechMono_400Regular' }]}>
        {label}
      </Text>
      <Text style={[statRowStyles.value, { color, fontFamily: 'ShareTechMono_400Regular' }]}>
        {value}
      </Text>
    </View>
  );
}

const statRowStyles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 12, paddingHorizontal: 14 },
  label: { fontSize: 13 },
  value: { fontSize: 14, fontWeight: 'bold' },
});

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: { padding: 16, borderBottomWidth: 1 },
  title: { fontSize: 18, letterSpacing: 4 },
  scroll: { padding: 16 },
  summaryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 16,
  },
  summaryCard: {
    width: (SCREEN_WIDTH - 42) / 2,
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
    alignItems: 'center',
  },
  summaryValue: { fontSize: 22, letterSpacing: 2 },
  summaryLabel: { fontSize: 10, marginTop: 2, letterSpacing: 1 },
  section: {
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 16,
    overflow: 'hidden',
  },
  sectionTitle: { fontSize: 10, letterSpacing: 2, padding: 14, paddingBottom: 8 },
  sectionHeader: {
    fontSize: 10,
    letterSpacing: 2,
    textTransform: 'uppercase',
    marginTop: 8,
    marginBottom: 10,
    marginLeft: 4,
  },
  levelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingBottom: 14,
  },
  levelNum: { fontSize: 14, letterSpacing: 2 },
  xpBarBg: { height: 6, borderRadius: 3, overflow: 'hidden' },
  xpBarFill: { height: '100%', borderRadius: 3 },
  xpText: { fontSize: 10 },
  gameStatCard: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
    marginBottom: 10,
  },
  gameStatHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  gameStatName: { fontSize: 12, letterSpacing: 1.5 },
  gameStatRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  gameStatLabel: { fontSize: 11 },
  gameStatValue: { fontSize: 14, fontWeight: 'bold' },
  barBg: { height: 4, borderRadius: 2, overflow: 'hidden', marginBottom: 8 },
  barFill: { height: '100%', borderRadius: 2 },
  gameStatRowBottom: {
    flexDirection: 'row',
    gap: 16,
  },
  gameStatMini: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  miniLabel: { fontSize: 10 },
  miniValue: { fontSize: 11, fontWeight: 'bold' },
});
