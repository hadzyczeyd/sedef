import * as Haptics from 'expo-haptics';

/** Kratka vibracija kao povratna informacija; tiho propadne gdje nije podržana. */
export const buzz = {
  ok: () => { Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {}); },
  wrong: () => { Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {}); },
  tap: () => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {}); },
};
