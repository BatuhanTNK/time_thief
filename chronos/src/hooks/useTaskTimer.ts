import { useEffect, useRef, useState } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import { usePlayerStore } from '../store/usePlayerStore';

export interface TaskTimerState {
  taskId: string;
  remainingSeconds: number;
  isReady: boolean;
}

export function useTaskTimer(): TaskTimerState[] {
  const activeTasks = usePlayerStore((s) => s.activeTasks);
  const updateForegroundTimestamp = usePlayerStore((s) => s.updateForegroundTimestamp);

  const [now, setNow] = useState(Date.now());
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const tick = () => setNow(Date.now());

  useEffect(() => {
    intervalRef.current = setInterval(tick, 1000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  // Re-sync on app foreground
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state: AppStateStatus) => {
      if (state === 'active') {
        setNow(Date.now());
        updateForegroundTimestamp();
      }
    });
    return () => sub.remove();
  }, []);

  return activeTasks.map((at) => {
    const remaining = Math.ceil((at.endTime - now) / 1000);
    return {
      taskId: at.taskId,
      remainingSeconds: Math.max(0, remaining),
      isReady: remaining <= 0,
    };
  });
}
