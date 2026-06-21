import { Achievement } from '../types';

const ACHIEVEMENTS: Achievement[] = [
  // ===== GAMES CATEGORY =====
  {
    id: 'first_game',
    titleKey: 'achievement.first_game.title',
    descKey: 'achievement.first_game.desc',
    icon: '🎮',
    category: 'games',
    target: 1,
    rewardZK: 25,
  },
  {
    id: 'experienced_player',
    titleKey: 'achievement.experienced_player.title',
    descKey: 'achievement.experienced_player.desc',
    icon: '🔥',
    category: 'games',
    target: 25,
    rewardZK: 100,
  },
  {
    id: 'game_addict',
    titleKey: 'achievement.game_addict.title',
    descKey: 'achievement.game_addict.desc',
    icon: '💯',
    category: 'games',
    target: 100,
    rewardZK: 300,
  },
  {
    id: 'high_scorer',
    titleKey: 'achievement.high_scorer.title',
    descKey: 'achievement.high_scorer.desc',
    icon: '⭐',
    category: 'games',
    target: 500,
    rewardZK: 75,
  },
  {
    id: 'legend_scorer',
    titleKey: 'achievement.legend_scorer.title',
    descKey: 'achievement.legend_scorer.desc',
    icon: '🏆',
    category: 'games',
    target: 1000,
    rewardZK: 200,
  },

  // ===== MISSIONS CATEGORY =====
  {
    id: 'first_mission',
    titleKey: 'achievement.first_mission.title',
    descKey: 'achievement.first_mission.desc',
    icon: '📋',
    category: 'missions',
    target: 1,
    rewardZK: 25,
  },
  {
    id: 'mission_hunter',
    titleKey: 'achievement.mission_hunter.title',
    descKey: 'achievement.mission_hunter.desc',
    icon: '🎯',
    category: 'missions',
    target: 10,
    rewardZK: 150,
  },
  {
    id: 'mission_master',
    titleKey: 'achievement.mission_master.title',
    descKey: 'achievement.mission_master.desc',
    icon: '💎',
    category: 'missions',
    target: 30,
    rewardZK: 400,
  },

  // ===== MARKET CATEGORY =====
  {
    id: 'first_purchase',
    titleKey: 'achievement.first_purchase.title',
    descKey: 'achievement.first_purchase.desc',
    icon: '🛒',
    category: 'market',
    target: 1,
    rewardZK: 50,
  },
  {
    id: 'first_salary',
    titleKey: 'achievement.first_salary.title',
    descKey: 'achievement.first_salary.desc',
    icon: '💰',
    category: 'market',
    target: 100,
    rewardZK: 25,
  },
  {
    id: 'rich',
    titleKey: 'achievement.rich.title',
    descKey: 'achievement.rich.desc',
    icon: '🤑',
    category: 'market',
    target: 1000,
    rewardZK: 100,
  },
  {
    id: 'millionaire',
    titleKey: 'achievement.millionaire.title',
    descKey: 'achievement.millionaire.desc',
    icon: '💸',
    category: 'market',
    target: 5000,
    rewardZK: 500,
  },

  // ===== STREAK CATEGORY =====
  {
    id: 'loyal_player',
    titleKey: 'achievement.loyal_player.title',
    descKey: 'achievement.loyal_player.desc',
    icon: '📅',
    category: 'streak',
    target: 3,
    rewardZK: 50,
  },
  {
    id: 'passionate',
    titleKey: 'achievement.passionate.title',
    descKey: 'achievement.passionate.desc',
    icon: '🔥',
    category: 'streak',
    target: 7,
    rewardZK: 150,
  },
  {
    id: 'determined',
    titleKey: 'achievement.determined.title',
    descKey: 'achievement.determined.desc',
    icon: '💪',
    category: 'streak',
    target: 14,
    rewardZK: 300,
  },

  // ===== COLLECTION CATEGORY =====
  {
    id: 'card_collector',
    titleKey: 'achievement.card_collector.title',
    descKey: 'achievement.card_collector.desc',
    icon: '🃏',
    category: 'collection',
    target: 5,
    rewardZK: 75,
  },
  {
    id: 'collector',
    titleKey: 'achievement.collector.title',
    descKey: 'achievement.collector.desc',
    icon: '📚',
    category: 'collection',
    target: 15,
    rewardZK: 250,
  },
  {
    id: 'master_collector',
    titleKey: 'achievement.master_collector.title',
    descKey: 'achievement.master_collector.desc',
    icon: '👑',
    category: 'collection',
    target: 20,
    rewardZK: 500,
  },
];

export default ACHIEVEMENTS;

/** Helper to get the current progress value for an achievement based on player stats */
export function getAchievementCurrentValue(
  achievementId: string,
  stats: {
    totalGamesPlayed: number;
    completedMissionIds: string[];
    inventory: string[];
    totalZkEarned: number;
    longestStreak: number;
    collectedCards: string[];
    maxScore: number;
  }
): number {
  switch (achievementId) {
    // Games
    case 'first_game':
    case 'experienced_player':
    case 'game_addict':
      return stats.totalGamesPlayed;
    case 'high_scorer':
    case 'legend_scorer':
      return stats.maxScore;
    // Missions
    case 'first_mission':
    case 'mission_hunter':
    case 'mission_master':
      return stats.completedMissionIds.length;
    // Market
    case 'first_purchase':
      return stats.inventory.length;
    case 'first_salary':
    case 'rich':
    case 'millionaire':
      return stats.totalZkEarned;
    // Streak
    case 'loyal_player':
    case 'passionate':
    case 'determined':
      return stats.longestStreak;
    // Collection
    case 'card_collector':
    case 'collector':
    case 'master_collector':
      return stats.collectedCards.length;
    default:
      return 0;
  }
}
