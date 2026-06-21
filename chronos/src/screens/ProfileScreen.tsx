import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  FlatList,
  Dimensions,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../theme/ThemeContext';
import { usePlayerStore } from '../store/usePlayerStore';
import { useHaptics } from '../hooks/useHaptics';
import ACHIEVEMENTS from '../data/achievements';
import COLLECTIBLE_CARDS, { RARITY_COLORS } from '../data/collectibleCards';
import CollectibleCardView from '../components/CollectibleCardView';

const AVATARS = ['🤖', '👾', '🎮', '🕹️', '🔮', '💀', '🦾', '🧠', '⚡', '🌀', '👽', '🦊'];

const RANKS = [
  { minLevel: 1, titleKey: 'rank.rookie', icon: '🟢' },
  { minLevel: 3, titleKey: 'rank.data_pirate', icon: '🔵' },
  { minLevel: 5, titleKey: 'rank.cyber_ghost', icon: '🟣' },
  { minLevel: 8, titleKey: 'rank.time_bender', icon: '🟡' },
  { minLevel: 11, titleKey: 'rank.quantum_breaker', icon: '🔴' },
  { minLevel: 16, titleKey: 'rank.timeless_thief', icon: '⚡' },
];

function getRank(level: number) {
  for (let i = RANKS.length - 1; i >= 0; i--) {
    if (level >= RANKS[i].minLevel) return RANKS[i];
  }
  return RANKS[0];
}

type Tab = 'achievements' | 'collection';

export default function ProfileScreen() {
  const { t } = useTranslation();
  const theme = useTheme();
  const { light, success } = useHaptics();

  const {
    level, xp, zk, totalGamesPlayed, totalZkEarned,
    profile, streak, achievements, collectedCards,
    completedMissionIds, gameHighScores, inventory,
    updateProfile,
  } = usePlayerStore();

  const [activeTab, setActiveTab] = useState<Tab>('achievements');
  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState(profile.username);
  const [showAvatarPicker, setShowAvatarPicker] = useState(false);

  const rank = getRank(level);
  const xpThreshold = level * 100;

  const handleSaveName = () => {
    if (nameInput.trim()) {
      updateProfile(nameInput.trim(), profile.avatar);
      success();
    }
    setEditingName(false);
  };

  const handleAvatarSelect = (avatar: string) => {
    updateProfile(profile.username, avatar);
    light();
    setShowAvatarPicker(false);
  };

  // Achievement data
  const achievementCategories = ['games', 'missions', 'market', 'streak', 'collection'] as const;
  const categoryLabels: Record<string, string> = {
    games: t('achievement.cat.games', 'OYUNLAR'),
    missions: t('achievement.cat.missions', 'GÖREVLER'),
    market: t('achievement.cat.market', 'EKONOMİ'),
    streak: t('achievement.cat.streak', 'STREAK'),
    collection: t('achievement.cat.collection', 'KOLEKSİYON'),
  };

  const maxScore = Math.max(0, ...Object.values(gameHighScores));

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        {/* Profile Card */}
        <View style={[styles.profileCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          {/* Avatar */}
          <TouchableOpacity onPress={() => setShowAvatarPicker(!showAvatarPicker)}>
            <View style={[styles.avatarCircle, { borderColor: theme.cyberPurple }]}>
              <Text style={styles.avatarEmoji}>{profile.avatar}</Text>
            </View>
          </TouchableOpacity>

          {/* Avatar Picker */}
          {showAvatarPicker && (
            <View style={[styles.avatarPicker, { backgroundColor: theme.surfaceElevated, borderColor: theme.border }]}>
              {AVATARS.map((av) => (
                <TouchableOpacity key={av} onPress={() => handleAvatarSelect(av)} style={styles.avatarOption}>
                  <Text style={[styles.avatarOptionText, profile.avatar === av && { fontSize: 28 }]}>{av}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}

          {/* Username */}
          {editingName ? (
            <View style={styles.nameEditRow}>
              <TextInput
                style={[styles.nameInput, { color: theme.textPrimary, borderColor: theme.cyberPurple, fontFamily: 'ShareTechMono_400Regular' }]}
                value={nameInput}
                onChangeText={setNameInput}
                maxLength={16}
                autoFocus
                onSubmitEditing={handleSaveName}
                placeholderTextColor={theme.textMuted}
              />
              <TouchableOpacity onPress={handleSaveName}>
                <Text style={{ color: theme.neonGreen, fontSize: 18 }}>✓</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity onPress={() => { setEditingName(true); setNameInput(profile.username); }}>
              <Text style={[styles.username, { color: theme.textPrimary, fontFamily: 'Orbitron_700Bold' }]}>
                {profile.username} ✏️
              </Text>
            </TouchableOpacity>
          )}

          {/* Rank Badge */}
          <View style={[styles.rankBadge, { backgroundColor: 'rgba(157,0,255,0.12)', borderColor: theme.cyberPurple }]}>
            <Text style={{ fontSize: 14 }}>{rank.icon}</Text>
            <Text style={[styles.rankText, { color: theme.cyberPurple, fontFamily: 'Orbitron_700Bold' }]}>
              {t(rank.titleKey)}
            </Text>
          </View>

          {/* Mini Stats */}
          <View style={styles.miniStats}>
            <View style={styles.miniStatItem}>
              <Text style={[styles.miniStatValue, { color: theme.neonGreen, fontFamily: 'ShareTechMono_400Regular' }]}>
                {level}
              </Text>
              <Text style={[styles.miniStatLabel, { color: theme.textMuted, fontFamily: 'ShareTechMono_400Regular' }]}>
                {t('profile.level', 'SEVİYE')}
              </Text>
            </View>
            <View style={[styles.miniStatDivider, { backgroundColor: theme.border }]} />
            <View style={styles.miniStatItem}>
              <Text style={[styles.miniStatValue, { color: '#FFB800', fontFamily: 'ShareTechMono_400Regular' }]}>
                {zk}
              </Text>
              <Text style={[styles.miniStatLabel, { color: theme.textMuted, fontFamily: 'ShareTechMono_400Regular' }]}>
                ZK
              </Text>
            </View>
            <View style={[styles.miniStatDivider, { backgroundColor: theme.border }]} />
            <View style={styles.miniStatItem}>
              <Text style={[styles.miniStatValue, { color: theme.dangerRed, fontFamily: 'ShareTechMono_400Regular' }]}>
                🔥 {streak.currentStreak}
              </Text>
              <Text style={[styles.miniStatLabel, { color: theme.textMuted, fontFamily: 'ShareTechMono_400Regular' }]}>
                STREAK
              </Text>
            </View>
          </View>

          {/* XP Bar */}
          <View style={styles.xpSection}>
            <Text style={[styles.xpLabel, { color: theme.textMuted, fontFamily: 'ShareTechMono_400Regular' }]}>
              XP {xp}/{xpThreshold}
            </Text>
            <View style={[styles.xpBarBg, { backgroundColor: theme.surfaceElevated }]}>
              <View style={[styles.xpBarFill, { backgroundColor: theme.cyberPurple, width: `${Math.min((xp / xpThreshold) * 100, 100)}%` }]} />
            </View>
          </View>
        </View>

        {/* Tab Selector */}
        <View style={styles.tabRow}>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'achievements' && { borderBottomColor: theme.cyberPurple, borderBottomWidth: 2 }]}
            onPress={() => { setActiveTab('achievements'); light(); }}
          >
            <Text style={[styles.tabText, { color: activeTab === 'achievements' ? theme.cyberPurple : theme.textMuted, fontFamily: 'Orbitron_700Bold' }]}>
              🏆 {t('profile.tab.achievements', 'BAŞARIMLAR')}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'collection' && { borderBottomColor: theme.neonGreen, borderBottomWidth: 2 }]}
            onPress={() => { setActiveTab('collection'); light(); }}
          >
            <Text style={[styles.tabText, { color: activeTab === 'collection' ? theme.neonGreen : theme.textMuted, fontFamily: 'Orbitron_700Bold' }]}>
              🃏 {t('profile.tab.collection', 'KOLEKSİYON')}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Achievements Tab */}
        {activeTab === 'achievements' && (
          <View style={styles.tabContent}>
            {achievementCategories.map((cat) => {
              const catAchievements = ACHIEVEMENTS.filter((a) => a.category === cat);
              return (
                <View key={cat}>
                  <Text style={[styles.catHeader, { color: theme.textMuted, fontFamily: 'ShareTechMono_400Regular' }]}>
                    {categoryLabels[cat]}
                  </Text>
                  {catAchievements.map((ach) => {
                    const progress = achievements[ach.id];
                    const isUnlocked = progress?.unlocked ?? false;
                    const current = progress?.current ?? 0;
                    const progressPct = Math.min((current / ach.target) * 100, 100);

                    return (
                      <View
                        key={ach.id}
                        style={[
                          styles.achievementRow,
                          {
                            backgroundColor: isUnlocked ? 'rgba(157,0,255,0.06)' : theme.surface,
                            borderColor: isUnlocked ? theme.cyberPurple : theme.border,
                          },
                        ]}
                      >
                        <Text style={{ fontSize: 24, marginRight: 10, opacity: isUnlocked ? 1 : 0.3 }}>
                          {ach.icon}
                        </Text>
                        <View style={{ flex: 1 }}>
                          <Text style={[styles.achTitle, { color: isUnlocked ? theme.textPrimary : theme.textMuted, fontFamily: 'Orbitron_700Bold' }]}>
                            {t(ach.titleKey)}
                          </Text>
                          <Text style={[styles.achDesc, { color: theme.textMuted, fontFamily: 'ShareTechMono_400Regular' }]}>
                            {t(ach.descKey)}
                          </Text>
                          {!isUnlocked && (
                            <View style={[styles.progressBarBg, { backgroundColor: theme.surfaceElevated }]}>
                              <View
                                style={[styles.progressBarFill, { backgroundColor: theme.cyberPurple, width: `${progressPct}%` }]}
                              />
                            </View>
                          )}
                        </View>
                        <View style={{ alignItems: 'flex-end' }}>
                          {isUnlocked ? (
                            <Text style={{ color: theme.neonGreen, fontSize: 16 }}>✅</Text>
                          ) : (
                            <Text style={[styles.achProgress, { color: theme.textMuted, fontFamily: 'ShareTechMono_400Regular' }]}>
                              {current}/{ach.target}
                            </Text>
                          )}
                          <Text style={[styles.achReward, { color: '#FFB800', fontFamily: 'ShareTechMono_400Regular' }]}>
                            +{ach.rewardZK} ZK
                          </Text>
                        </View>
                      </View>
                    );
                  })}
                </View>
              );
            })}
          </View>
        )}

        {/* Collection Tab */}
        {activeTab === 'collection' && (
          <View style={styles.tabContent}>
            {/* Collection Summary */}
            <View style={[styles.collectionSummary, { backgroundColor: theme.surface, borderColor: theme.border }]}>
              <Text style={[styles.collectionCount, { color: theme.neonGreen, fontFamily: 'Orbitron_700Bold' }]}>
                {collectedCards.length}/{COLLECTIBLE_CARDS.length}
              </Text>
              <Text style={[styles.collectionLabel, { color: theme.textMuted, fontFamily: 'ShareTechMono_400Regular' }]}>
                {t('profile.cards_collected', 'Toplanan Kart')}
              </Text>
            </View>

            {/* Rarity sections */}
            {(['legendary', 'epic', 'rare', 'common'] as const).map((rarity) => {
              const cards = COLLECTIBLE_CARDS.filter((c) => c.rarity === rarity);
              const collectedCount = cards.filter((c) => collectedCards.includes(c.id)).length;

              return (
                <View key={rarity}>
                  <View style={styles.raritySectionHeader}>
                    <View style={[styles.rarityDot, { backgroundColor: RARITY_COLORS[rarity] }]} />
                    <Text style={[styles.raritySectionTitle, { color: RARITY_COLORS[rarity], fontFamily: 'Orbitron_700Bold' }]}>
                      {t(`card.rarity.${rarity}`)} ({collectedCount}/{cards.length})
                    </Text>
                  </View>
                  <View style={styles.cardsGrid}>
                    {cards.map((card) => (
                      <CollectibleCardView
                        key={card.id}
                        card={card}
                        collected={collectedCards.includes(card.id)}
                        size="small"
                      />
                    ))}
                  </View>
                </View>
              );
            })}
          </View>
        )}

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { padding: 16 },
  profileCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 20,
    alignItems: 'center',
    marginBottom: 16,
  },
  avatarCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(157,0,255,0.08)',
    marginBottom: 8,
  },
  avatarEmoji: { fontSize: 36 },
  avatarPicker: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 6,
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    marginBottom: 10,
  },
  avatarOption: { padding: 6 },
  avatarOptionText: { fontSize: 22 },
  nameEditRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  nameInput: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
    fontSize: 14,
    width: 160,
    textAlign: 'center',
  },
  username: {
    fontSize: 16,
    letterSpacing: 2,
    marginBottom: 8,
  },
  rankBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginBottom: 14,
  },
  rankText: { fontSize: 11, letterSpacing: 1 },
  miniStats: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
    width: '100%',
    justifyContent: 'center',
  },
  miniStatItem: { alignItems: 'center', flex: 1 },
  miniStatValue: { fontSize: 18 },
  miniStatLabel: { fontSize: 9, letterSpacing: 1, marginTop: 2 },
  miniStatDivider: { width: 1, height: 30 },
  xpSection: { width: '100%' },
  xpLabel: { fontSize: 10, marginBottom: 4, textAlign: 'right' },
  xpBarBg: { height: 5, borderRadius: 2.5, overflow: 'hidden' },
  xpBarFill: { height: '100%', borderRadius: 2.5 },
  tabRow: {
    flexDirection: 'row',
    marginBottom: 14,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: 'transparent',
  },
  tabText: { fontSize: 10, letterSpacing: 1 },
  tabContent: {},
  catHeader: {
    fontSize: 10,
    letterSpacing: 2,
    textTransform: 'uppercase',
    marginTop: 12,
    marginBottom: 8,
    marginLeft: 4,
  },
  achievementRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 10,
    borderWidth: 1,
    padding: 12,
    marginBottom: 8,
  },
  achTitle: { fontSize: 11, letterSpacing: 1, marginBottom: 2 },
  achDesc: { fontSize: 10, marginBottom: 4 },
  achProgress: { fontSize: 11, marginBottom: 2 },
  achReward: { fontSize: 10 },
  progressBarBg: { height: 3, borderRadius: 1.5, overflow: 'hidden', marginTop: 2 },
  progressBarFill: { height: '100%', borderRadius: 1.5 },
  collectionSummary: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 16,
    alignItems: 'center',
    marginBottom: 16,
  },
  collectionCount: { fontSize: 28, letterSpacing: 4 },
  collectionLabel: { fontSize: 11, marginTop: 4 },
  raritySectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 12,
    marginBottom: 8,
  },
  rarityDot: { width: 8, height: 8, borderRadius: 4 },
  raritySectionTitle: { fontSize: 10, letterSpacing: 2 },
  cardsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    justifyContent: 'flex-start',
  },
});
