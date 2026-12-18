import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

// ==========================================
// CODELAB 1: DAILY LOCAL NOTIFICATION
// ==========================================

export interface DailyAlarmOptions {
  hour?: number;
  minute?: number;
  title?: string;
  body?: string;
}

export async function scheduleFiveSecondNotification(
  options?: DailyAlarmOptions
): Promise<string> {
  const hour = options?.hour ?? 12;
  const minute = options?.minute ?? 0;
  const title = options?.title?.trim() || 'Lunchtime Operative! 🍲';
  const body =
    options?.body?.trim() ||
    'Your favorite Level 5 Seblak spot is open. Order now before it sells out!';

  const notificationId = await Notifications.scheduleNotificationAsync({
    content: {
      title,
      body,
      sound: true,
      data: {
        promoCode: 'EATGOOD99',
      },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour,
      minute,
      ...(Platform.OS === 'android' ? { channelId: 'default' } : {}),
    },
  });

  console.log(
    `Daily notification scheduled (${String(hour).padStart(2, '0')}:${String(
      minute
    ).padStart(2, '0')}) with ID:`,
    notificationId
  );

  return notificationId;
}

export async function cancelDailyAlarm(notificationId: string): Promise<void> {
  await Notifications.cancelScheduledNotificationAsync(notificationId);
  console.log('Daily alarm canceled:', notificationId);
}

// ==========================================
// CODELAB 2: SCHEDULE AND CANCEL NOTIFICATION
// ==========================================

export interface MissionReminderOptions {
  seconds?: number;
  title?: string;
  body?: string;
}

let activeReminderId: string | null = null;

export async function startMissionWithReminder(
  options?: MissionReminderOptions
): Promise<string> {
  if (activeReminderId) {
    await Notifications.cancelScheduledNotificationAsync(activeReminderId);
    activeReminderId = null;
  }

  const seconds = Math.max(1, Math.round(options?.seconds ?? 1800));
  const title = options?.title?.trim() || 'Tactical HQ Alert';
  const body =
    options?.body?.trim() ||
    'Operative! Only 5 minutes remaining to secure your sector!';

  activeReminderId = await Notifications.scheduleNotificationAsync({
    content: {
      title,
      body,
      sound: true,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds,
      repeats: false,
      ...(Platform.OS === 'android' ? { channelId: 'default' } : {}),
    },
  });

  console.log('Reminder scheduled with ID:', activeReminderId);
  return activeReminderId;
}

export async function completeMissionAndCancelAlert(): Promise<boolean> {
  if (!activeReminderId) {
    console.log('No active reminder to cancel.');
    return false;
  }

  await Notifications.cancelScheduledNotificationAsync(activeReminderId);
  activeReminderId = null;

  console.log('Mission accomplished! Scheduled alarm successfully canceled.');
  return true;
}
