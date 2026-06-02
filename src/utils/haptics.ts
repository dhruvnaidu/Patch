import * as Haptics from 'expo-haptics';
import { useGameStore } from '../store/useGameStore';

export const triggerHaptic = async (style: Haptics.ImpactFeedbackStyle = Haptics.ImpactFeedbackStyle.Light) => {
  const { settings } = useGameStore.getState();
  if (settings.haptics) {
    try {
      await Haptics.impactAsync(style);
    } catch (e) {
      // Ignore errors on simulators
    }
  }
};

export const triggerNotificationHaptic = async (type: Haptics.NotificationFeedbackType = Haptics.NotificationFeedbackType.Success) => {
  const { settings } = useGameStore.getState();
  if (settings.haptics) {
    try {
      await Haptics.notificationAsync(type);
    } catch (e) {
      // Ignore errors on simulators
    }
  }
};
