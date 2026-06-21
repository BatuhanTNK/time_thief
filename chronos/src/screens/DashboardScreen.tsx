import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  Alert,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../theme/ThemeContext';
import { usePlayerStore } from '../store/usePlayerStore';
import { useHaptics } from '../hooks/useHaptics';
import GameCard from '../components/GameCard';
import MissionCard from '../components/MissionCard';
import FamobiMiniGame from '../components/FamobiMiniGame';
import DailySpinWheel from '../components/DailySpinWheel';
import GAMES from '../data/games';
import missionsData from '../data/missions.json';
import { Mission, Achievement } from '../types';
import AchievementToast from '../components/AchievementToast';

const allMissions = missionsData as Mission[];

export default function DashboardScreen() {
  const { t } = useTranslation();
  const theme = useTheme();
  const { success, medium } = useHaptics();

  const {
    level,
    xp,
    zk,
    activeMissionIds,
    completedMissionIds,
    gameHighScores,
    totalGamesPlayed,
    submitGameResult,
    addLogEntry,
    initMissions,
    canSpinToday,
    checkAchievements,
    doubleZkActive,
    streak,
    profile,
  } = usePlayerStore();

  const [activeGameId, setActiveGameId] = useState<string | null>(null);
  const [showSpinWheel, setShowSpinWheel] = useState(false);
  const [achievementQueue, setAchievementQueue] = useState<Achievement[]>([]);

  const canSpin = usePlayerStore((s) => s.canSpinToday());

  // Initialize missions on first mount
  useEffect(() => {
    initMissions();
  }, []);

  // Get active mission objects
  const activeMissions = activeMissionIds
    .map((id) => allMissions.find((m) => m.id === id))
    .filter(Boolean) as Mission[];

  // Check which games have active missions
  const gamesWithMissions = new Set(activeMissions.map((m) => m.gameId));

  const runAchievementCheck = useCallback(() => {
    const newlyUnlocked = checkAchievements();
    if (newlyUnlocked.length > 0) {
      setAchievementQueue(newlyUnlocked);
    }
  }, [checkAchievements]);

  const handlePlayGame = (gameId: string) => {
    medium();
    setActiveGameId(gameId);
  };

  const handleGameResult = (_success: boolean, score?: number) => {
    if (!activeGameId || score === undefined) {
      setActiveGameId(null);
      return;
    }

    const result = submitGameResult(activeGameId, score);
    const game = GAMES.find((g) => g.id === activeGameId);
    const gameName = game ? t(game.translationKey) : activeGameId;

    if (result.completedMissions.length > 0) {
      success();
      const missionTexts = result.completedMissions
        .map((m) => `✅ ${t(m.titleKey)} (+${m.rewardZK} ZK)`)
        .join('\n');

      // Add log entries for completed missions
      for (const m of result.completedMissions) {
        addLogEntry({
          id: `${Date.now()}_${m.id}`,
          gameId: activeGameId,
          missionId: m.id,
          timestamp: Date.now(),
          score,
          text: t('log.mission_complete', { game: gameName, score, reward: m.rewardZK }),
          outcome: 'mission_complete',
        });
      }

      Alert.alert(
        t('result.mission_complete_title', 'Görev Tamamlandı! 🎉'),
        `${t('result.score', { score })}\n\n${missionTexts}`,
        [{ text: t('result.ok', 'Tamam'), onPress: () => { setActiveGameId(null); setTimeout(runAchievementCheck, 300); } }]
      );
    } else {
      // Free play
      addLogEntry({
        id: `${Date.now()}`,
        gameId: activeGameId,
        timestamp: Date.now(),
        score,
        text: t('log.free_play', { game: gameName, score, reward: result.freePlayReward }),
        outcome: 'free_play',
      });

      Alert.alert(
        t('result.free_play_title', 'Oyun Bitti!'),
        t('result.free_play_body', {
          score,
          reward: result.freePlayReward,
          defaultValue: `Skor: ${score}\nSerbest Oynama Bonusu: +${result.freePlayReward} ZK`,
        }),
        [{ text: t('result.ok', 'Tamam'), onPress: () => { setActiveGameId(null); setTimeout(runAchievementCheck, 300); } }]
      );
    }
  };

  // XP progress for current level
  const xpThreshold = level * 100;
  const xpProgress = xp / xpThreshold;

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]}>
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: theme.border, backgroundColor: theme.surface }]}>
        <View style={styles.headerTopRow}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Text style={{ fontSize: 20 }}>{profile.avatar}</Text>
            <Text style={[styles.logo, { color: theme.neonGreen, fontFamily: 'Orbitron_700Bold' }]}>
              CHRONOS
            </Text>
          </View>
          <View style={styles.headerRight}>
            {/* Daily Spin Button */}
            <TouchableOpacity
              onPress={() => { setShowSpinWheel(true); medium(); }}
              style={[
                styles.spinButton,
                {
                  backgroundColor: canSpin ? 'rgba(157,0,255,0.15)' : theme.surfaceElevated,
                  borderColor: canSpin ? theme.cyberPurple : theme.border,
                },
              ]}
            >
              <Text style={{ fontSize: 16 }}>🎰</Text>
            </TouchableOpacity>
            <View style={styles.xpTextContainer}>
              <Text style={[styles.xpText, { color: theme.textMuted, fontFamily: 'ShareTechMono_400Regular' }]}>
                XP {xp}/{xpThreshold}
              </Text>
            </View>
          </View>
        </View>

        <View style={[styles.xpBarBg, { backgroundColor: theme.surfaceElevated }]}>
          <View
            style={[
              styles.xpBarFill,
              { backgroundColor: theme.cyberPurple, width: `${Math.min(xpProgress * 100, 100)}%` },
            ]}
          />
        </View>

        <View style={styles.statsRow}>
          <View style={[styles.statChipContainer, { borderColor: theme.cyberPurple, backgroundColor: 'rgba(157, 0, 255, 0.06)' }]}>
            <Text style={[styles.statChip, { color: theme.cyberPurple, fontFamily: 'ShareTechMono_400Regular' }]}>
              LVL {level}
            </Text>
          </View>
          
          <View style={[styles.statChipContainer, { borderColor: '#FFB800', backgroundColor: 'rgba(255, 184, 0, 0.06)' }]}>
            <Text style={[styles.statChip, { color: '#FFB800', fontFamily: 'ShareTechMono_400Regular' }]}>
              💰 {zk} ZK
            </Text>
          </View>

          <View style={[styles.statChipContainer, { borderColor: theme.dangerRed, backgroundColor: 'rgba(255, 0, 60, 0.06)' }]}>
            <Text style={[styles.statChip, { color: theme.dangerRed, fontFamily: 'ShareTechMono_400Regular' }]}>
              🔥 {streak.currentStreak}
            </Text>
          </View>

          {doubleZkActive && (
            <View style={[styles.statChipContainer, { borderColor: theme.neonGreen, backgroundColor: 'rgba(57, 255, 20, 0.1)' }]}>
              <Text style={[styles.statChip, { color: theme.neonGreen, fontFamily: 'ShareTechMono_400Regular' }]}>
                2X ⚡
              </Text>
            </View>
          )}
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Active Missions Section */}
        <View style={styles.sectionHeaderContainer}>
          <Text style={[styles.sectionTitle, { color: theme.cyberPurple, fontFamily: 'Orbitron_700Bold' }]}>
            // {t('dashboard.active_missions', 'AKTİF GÖREVLER')}
          </Text>
          <View style={[styles.glowLine, { backgroundColor: theme.cyberPurple }]} />
        </View>

        {activeMissions.length > 0 ? (
          activeMissions.map((mission) => (
            <MissionCard
              key={mission.id}
              mission={mission}
              onPress={() => handlePlayGame(mission.gameId)}
            />
          ))
        ) : (
          <View style={[styles.emptyMissions, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <Text style={[styles.emptyText, { color: theme.textMuted, fontFamily: 'ShareTechMono_400Regular' }]}>
              {completedMissionIds.length >= allMissions.length
                ? t('dashboard.all_missions_done', 'Tüm görevler tamamlandı! 🎉 Ayarlardan sıfırlayabilirsin.')
                : t('dashboard.no_missions', 'Seviyene uygun görev bulunamadı.')}
            </Text>
          </View>
        )}

        {/* Games Grid Section */}
        <View style={[styles.sectionHeaderContainer, { marginTop: 20 }]}>
          <Text style={[styles.sectionTitle, { color: theme.neonGreen, fontFamily: 'Orbitron_700Bold' }]}>
            // {t('dashboard.games', 'OYUNLAR')}
          </Text>
          <View style={[styles.glowLine, { backgroundColor: theme.neonGreen }]} />
        </View>

        <View style={styles.gameGrid}>
          {GAMES.map((game) => (
            <GameCard
              key={game.id}
              game={game}
              highScore={gameHighScores[game.id] ?? 0}
              hasMission={gamesWithMissions.has(game.id)}
              onPress={() => handlePlayGame(game.id)}
            />
          ))}
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>

      {/* Mini Game */}
      {activeGameId && (
        <FamobiMiniGame
          visible={!!activeGameId}
          taskRewardZK={0}
          scoreMultiplier={1}
          arcadeGameId={activeGameId}
          onResult={handleGameResult}
          onCancel={() => setActiveGameId(null)}
        />
      )}

      {/* Daily Spin Wheel Modal */}
      <DailySpinWheel
        visible={showSpinWheel}
        onClose={() => {
          setShowSpinWheel(false);
          setTimeout(runAchievementCheck, 300);
        }}
      />

      {/* Achievement Toast */}
      {achievementQueue.length > 0 && (
        <AchievementToast
          achievements={achievementQueue}
          onDismiss={() => setAchievementQueue([])}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 16,
    borderBottomWidth: 1.5,
  },
  headerTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  spinButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logo: {
    fontSize: 20,
    letterSpacing: 5,
  },
  xpTextContainer: {
    justifyContent: 'flex-end',
  },
  xpText: {
    fontSize: 10,
  },
  xpBarBg: {
    height: 5,
    borderRadius: 2.5,
    overflow: 'hidden',
    marginBottom: 14,
  },
  xpBarFill: {
    height: '100%',
    borderRadius: 2.5,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 6,
  },
  statChipContainer: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statChip: {
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  content: { padding: 16 },
  sectionHeaderContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 11.5,
    letterSpacing: 2,
    marginRight: 10,
  },
  glowLine: {
    flex: 1,
    height: 1,
    opacity: 0.35,
  },
  emptyMissions: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 20,
    alignItems: 'center',
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 20,
  },
  gameGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 12,
  },
});
