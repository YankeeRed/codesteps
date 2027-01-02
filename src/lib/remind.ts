import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';
import { dayKey, type Progress } from './progress';

export const canRemind = Capacitor.getPlatform() === 'android';
const DAYS = 14;
const LINES = ['A few minutes of code?', 'Bit is waiting on the trail.', 'One small lesson keeps it fresh.', 'Ready for the next step?', 'Your daily review takes two minutes.'];

/** The next reminders: one a day at the chosen time, for two weeks, leaving out today once there was practice. */
export function reminderTimes(at: string, days: Progress['days'], now = new Date()): Date[] {
  const [h, m] = at.split(':').map(Number);
  if (!/^\d\d:\d\d$/.test(at)) return [];
  return Array.from({ length: DAYS + 1 }, (_, i) => new Date(now.getFullYear(), now.getMonth(), now.getDate() + i, h, m))
    .filter(d => d > now && !days[dayKey(d)]).slice(0, DAYS);
}

/** True once Android allows notifications. Asks the first time. */
export async function allowReminders(): Promise<boolean> {
  const { display } = await LocalNotifications.checkPermissions();
  return display === 'granted' || (await LocalNotifications.requestPermissions()).display === 'granted';
}

let last: Promise<unknown> = Promise.resolve();
/** Replaces all planned reminders. They end after two weeks away, so the app does not nag for ever. */
export function planReminders(at: string, days: Progress['days']) {
  if (!canRemind) return;
  last = last.then(async () => {
    await LocalNotifications.cancel({ notifications: Array.from({ length: DAYS }, (_, i) => ({ id: i + 1 })) });
    if (!at || (await LocalNotifications.checkPermissions()).display !== 'granted') return;
    await LocalNotifications.schedule({
      notifications: reminderTimes(at, days).map((d, i) => ({
        id: i + 1, title: 'Time to practise', body: LINES[d.getDate() % LINES.length],
        // Inexact on purpose: exact alarms would open an Android settings page.
        isExactNotification: false, schedule: { at: d, allowWhileIdle: true },
      })),
    });
  }).catch(() => { /* reminders are a nicety; the app works without them */ });
}

/** One reminder in ten seconds, sent the same way as the daily ones. */
export const testReminder = () => LocalNotifications.schedule({
  notifications: [{ id: 99, title: 'Time to practise', body: 'This is a test. Your reminders work.', isExactNotification: false, schedule: { at: new Date(Date.now() + 10000), allowWhileIdle: true } }],
});
