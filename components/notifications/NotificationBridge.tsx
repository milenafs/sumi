import * as Notifications from 'expo-notifications';
import { useEffect, useRef } from 'react';

import { toISODate } from '@/lib/date';
import {
  ACTION_MISSED,
  configureNotifications,
  notificationsSupported,
  requestNotificationPermission,
  syncSchedule,
  type NotificationData,
} from '@/lib/notifications';
import { useSubjects } from '@/store/subjects';

configureNotifications();

/**
 * Keeps the scheduled notifications in step with the subjects on file and
 * records the answer when the student taps "Faltei". Renders nothing.
 */
export function NotificationBridge() {
  const { ready, subjects, settings, addAbsence, hasAbsenceOn } = useSubjects();
  // Kept in a ref so the listener is registered once and still sees fresh data.
  const record = useRef<(subjectId: string, date: string, meetingStart?: string) => void>(() => {});

  // Refreshed after every render, never during one — React may run a render
  // that it then throws away.
  useEffect(() => {
    record.current = (subjectId, date, meetingStart) => {
      if (hasAbsenceOn(subjectId, date, meetingStart)) return;
      addAbsence(subjectId, date, meetingStart);
    };
  });

  // The switches start on, so the system permission is asked for up front, on
  // launch — once, not on every edit.
  const asked = useRef(false);

  useEffect(() => {
    if (!ready || !notificationsSupported) return;
    let cancelled = false;

    (async () => {
      const wanted = settings.remindBefore || settings.askAfter;
      if (wanted && !asked.current) {
        asked.current = true;
        await requestNotificationPermission();
      }
      if (!cancelled) await syncSchedule(subjects, settings);
    })().catch(() => {
      // Reminders are a convenience: if the system refuses them, the app
      // carries on without rather than surfacing an error.
    });

    return () => {
      cancelled = true;
    };
  }, [ready, subjects, settings]);

  useEffect(() => {
    if (!notificationsSupported) return;

    const handle = (response: Notifications.NotificationResponse | null) => {
      if (!response || response.actionIdentifier !== ACTION_MISSED) return;
      const data = response.notification.request.content.data as Partial<NotificationData>;
      if (!data?.subjectId) return;
      // Date the notification fired, not "now" — the app may open much later.
      record.current(
        data.subjectId,
        toISODate(new Date(response.notification.date)),
        data.meetingStart,
      );
    };

    // Catches the answer that launched the app from a cold start.
    void Notifications.getLastNotificationResponseAsync().then(handle);
    const subscription = Notifications.addNotificationResponseReceivedListener(handle);
    return () => subscription.remove();
  }, []);

  return null;
}
