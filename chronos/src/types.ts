export interface Mission {
  id: string;
  gameId: string;
  target: number;
  rewardZK: number;
  difficulty: 'easy' | 'medium' | 'hard';
  titleKey: string;
  descKey: string;
  minLevel: number;
}

export interface ShopItem {
  id: string;
  nameKey: string;
  descriptionKey: string;
  cost: number;
  effect: 'SCORE_MULTIPLIER' | 'EXTRA_MISSION_SLOT' | 'BONUS_ZK';
  value: number;
}

export interface LogEntry {
  id: string;
  gameId: string;
  missionId?: string;
  timestamp: number;
  score: number;
  text: string;
  outcome: 'mission_complete' | 'free_play';
}

export interface PlayerState {
  level: number;
  xp: number;
  zk: number;
  activeMissionIds: string[];
  completedMissionIds: string[];
  gameHighScores: Record<string, number>;
  totalGamesPlayed: number;
  inventory: string[];
  logEntries: LogEntry[];
}
