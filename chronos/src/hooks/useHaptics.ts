import * as Haptics from 'expo-haptics';
import { useSettingsStore } from '../store/useSettingsStore';

/**
 * Haptic feedback wrapper — respects user's hapticEnabled preference.
 */
export const useHaptics = () => {
  const hapticEnabled = useSettingsStore((s) => s.hapticEnabled);

  const light = () => {
    if (hapticEnabled) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const medium = () => {
    if (hapticEnabled) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  };

  const heavy = () => {
    if (hapticEnabled) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
  };

  const success = () => {
    if (hapticEnabled) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const error = () => {
    if (hapticEnabled) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
  };

  const warning = () => {
    if (hapticEnabled) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
  };

  return { light, medium, heavy, success, error, warning };
};
