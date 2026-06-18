import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import i18next from '../i18n';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export async function requestNotificationPermission(): Promise<boolean> {
  const { status: existing } = await Notifications.getPermissionsAsync();
  if (existing === 'granted') return true;
  const { status } = await Notifications.requestPermissionsAsync();
  return status === 'granted';
}

export async function scheduleTaskNotification(
  taskId: string,
  titleKey: string,
  endTime: number
): Promise<string | null> {
  try {
    const { status } = await Notifications.getPermissionsAsync();
    if (status !== 'granted') return null;

    const t = i18next.t.bind(i18next);
    const taskTitle = t(titleKey);

    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: t('notification.title'),
        body: t('notification.body', { title: taskTitle }),
        data: { taskId },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: new Date(endTime),
      },
    });
    return id;
  } catch {
    return null;
  }
}

export async function cancelNotification(id: string) {
  try {
    await Notifications.cancelScheduledNotificationAsync(id);
  } catch {}
}

export async function cancelTaskNotification(taskId: string) {
  try {
    const scheduled = await Notifications.getAllScheduledNotificationsAsync();
    const taskNotif = scheduled.find(
      (n) => n.content.data && n.content.data.taskId === taskId
    );
    if (taskNotif) {
      await Notifications.cancelScheduledNotificationAsync(taskNotif.identifier);
    }
  } catch {}
}

export async function cancelAllNotifications() {
  await Notifications.cancelAllScheduledNotificationsAsync();
}
