export interface Task {
  id: string;
  titleKey: string;
  descriptionKey: string;
  durationInSeconds: number;
  rewardZK: number;
  riskPercent: number;
  minLevel: number;
}

export interface ShopItem {
  id: string;
  nameKey: string;
  descriptionKey: string;
  cost: number;
  effect: 'TIME_REDUCTION' | 'ERROR_MARGIN' | 'PARALLEL_TASK';
  value: number;
}

export interface ActiveTask {
  taskId: string;
  startTime: number;
  endTime: number;
  slot: number;
}

export interface LogEntry {
  id: string;
  taskId: string;
  timestamp: number;
  text: string;
  outcome: 'success' | 'fail';
}

export interface PlayerState {
  level: number;
  xp: number;
  zk: number;
  stability: number;
  inventory: string[];
  activeTasks: ActiveTask[];
  completedTaskIds: string[];
  logEntries: LogEntry[];
  lastForegroundTimestamp: number;
}
