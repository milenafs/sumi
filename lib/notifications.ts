import Constants, { ExecutionEnvironment } from 'expo-constants';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import { themeOf } from '@/constants/theme';
import { timeToMinutes } from '@/lib/date';
import { faultSlot } from '@/lib/faults';
import type { Settings, Subject } from '@/lib/types';

/**
 * Everything here is a no-op on web, which has no scheduled local
 * notifications, and in Expo Go on Android, which dropped notification support
 * (its channel module fails with a NullPointerException) — a development or
 * release build is needed there.
 */
export const notificationsSupported =
  Platform.OS !== 'web' &&
  !(
    Platform.OS === 'android' && Constants.executionEnvironment === ExecutionEnvironment.StoreClient
  );

export const CHECKIN_CATEGORY = 'sumi.checkin';
export const ACTION_MISSED = 'missed';
export const ACTION_PRESENT = 'present';

/** Minutes before the class starts for the heads-up reminder. */
const REMIND_BEFORE = 10;
/** Minutes after the class starts for the "did you skip it?" question. */
const ASK_AFTER = 15;

export type NotificationData = {
  kind: 'reminder' | 'checkin';
  subjectId: string;
  /** Start time of the class, when each class of the day has its own fault. */
  meetingStart?: string;
};

export function configureNotifications() {
  if (!notificationsSupported) return;

  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

/** Whether the system currently lets the app post notifications. */
export async function notificationsGranted(): Promise<boolean> {
  if (!notificationsSupported) return false;
  return (await Notifications.getPermissionsAsync()).granted;
}

export async function requestNotificationPermission(): Promise<boolean> {
  if (!notificationsSupported) return false;
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  if (!current.canAskAgain) return false;
  const asked = await Notifications.requestPermissionsAsync();
  return asked.granted;
}

async function ensureAndroidChannel() {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync('aulas', {
    name: 'Aulas',
    importance: Notifications.AndroidImportance.HIGH,
    // No `sound`: leaving it out is how the channel gets the system default.
    // Passing 'default' makes the native side look for a raw resource of that
    // name instead, and the call was rejected with a NullPointerException.
  });
}

async function ensureCheckinCategory() {
  await Notifications.setNotificationCategoryAsync(CHECKIN_CATEGORY, [
    // Opening the app is what makes the answer reliable: a background action
    // is only delivered to JS if the process happens to be alive.
    { identifier: ACTION_MISSED, buttonTitle: 'Faltei', options: { opensAppToForeground: true } },
    {
      identifier: ACTION_PRESENT,
      buttonTitle: 'Estou na aula',
      options: { opensAppToForeground: false },
    },
  ]);
}

/** expo-notifications counts weekdays from 1 = Sunday; Date#getDay from 0. */
const toTriggerWeekday = (weekday: number) => weekday + 1;

function shift(time: string, minutes: number) {
  const total = timeToMinutes(time) + minutes;
  const wrapped = ((total % 1440) + 1440) % 1440;
  return {
    hour: Math.floor(wrapped / 60),
    minute: wrapped % 60,
    /** The shift crossed midnight, so the class is on the next/previous day. */
    dayShift: Math.floor(total / 1440),
  };
}

/**
 * Rewrites the whole schedule from the subjects on file. Cheap enough to run
 * on every change, and it keeps the queue from drifting out of sync.
 */
export async function syncSchedule(subjects: Subject[], settings: Settings): Promise<void> {
  if (!notificationsSupported) return;

  await Notifications.cancelAllScheduledNotificationsAsync();
  if (!settings.remindBefore && !settings.askAfter) return;

  const { granted } = await Notifications.getPermissionsAsync();
  if (!granted) return;

  await ensureAndroidChannel();
  if (settings.askAfter) await ensureCheckinCategory();
  // Each notification carries the app colour; a change of theme reschedules them all.
  const color = themeOf(settings.theme).brand;

  for (const subject of subjects) {
    if (subject.archived) continue;

    for (const meeting of subject.meetings) {
      const where = meeting.location ? ` · ${meeting.location}` : '';

      if (settings.remindBefore) {
        const at = shift(meeting.start, -REMIND_BEFORE);
        await Notifications.scheduleNotificationAsync({
          content: {
            color,
            title: `${subject.code} começa em ${REMIND_BEFORE} min`,
            body: `${subject.name}${where}`,
            data: {
              kind: 'reminder',
              subjectId: subject.id,
              meetingStart: faultSlot(subject, meeting),
            },
          },
          trigger: {
            type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
            weekday: toTriggerWeekday((meeting.weekday + at.dayShift + 7) % 7),
            hour: at.hour,
            minute: at.minute,
            channelId: 'aulas',
          },
        });
      }

      if (settings.askAfter) {
        const at = shift(meeting.start, ASK_AFTER);
        await Notifications.scheduleNotificationAsync({
          content: {
            color,
            title: `Está faltando ${subject.code}?`,
            body: `A aula começou às ${meeting.start}${where}.`,
            categoryIdentifier: CHECKIN_CATEGORY,
            data: {
              kind: 'checkin',
              subjectId: subject.id,
              meetingStart: faultSlot(subject, meeting),
            },
          },
          trigger: {
            type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
            weekday: toTriggerWeekday((meeting.weekday + at.dayShift + 7) % 7),
            hour: at.hour,
            minute: at.minute,
            channelId: 'aulas',
          },
        });
      }
    }
  }
}

export async function cancelAll(): Promise<void> {
  if (!notificationsSupported) return;
  await Notifications.cancelAllScheduledNotificationsAsync();
}
