import React, { useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { usePlayerStore } from '../store/usePlayerStore';

// NOTE: This guard is intentionally NOT 100% tamper-proof.
// It's designed to be "fun and deterrent" rather than a hard security wall.
// A determined cheat can still bypass it; the paradox effect is the punishment UX.

export function useParadoxGuard() {
  const activeTasks = usePlayerStore((s) => s.activeTasks);
  const lastForegroundTimestamp = usePlayerStore((s) => s.lastForegroundTimestamp);
  const updateForegroundTimestamp = usePlayerStore((s) => s.updateForegroundTimestamp);
  const applyParadoxPenalty = usePlayerStore((s) => s.applyParadoxPenalty);

  const backgroundedAtRef = useRef<number>(Date.now());
  const [showParadox, setShowParadox] = useState(false);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'background' || state === 'inactive') {
        backgroundedAtRef.current = Date.now();
      }

      if (state === 'active') {
        const now = Date.now();
        const realElapsed = now - backgroundedAtRef.current;

        if (activeTasks.length > 0) {
          const activeTask = activeTasks[0];
          const remainingAtBackground = activeTask.endTime - backgroundedAtRef.current;

          // Suspicious: the time between last foreground and now exceeds real elapsed + 30s
          const timeJump = (now - lastForegroundTimestamp) - realElapsed;

          // Only flag if task had > 60s remaining and a suspicious clock jump occurred
          if (timeJump > 30000 && remainingAtBackground > 60000) {
            applyParadoxPenalty();
            setShowParadox(true);
          }
        }

        updateForegroundTimestamp();
      }
    });
    return () => sub.remove();
  }, [activeTasks, lastForegroundTimestamp]);

  const hideParadox = () => setShowParadox(false);
  return { showParadox, hideParadox };
}
