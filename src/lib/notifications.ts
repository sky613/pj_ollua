import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import { router } from 'expo-router';
import { Platform } from 'react-native';

import { getRepo } from '@/db';

import { planReminders, type PlannedReminder } from './reminderPlan';

/**
 * 로컬 알림 (서버 없음). 걱정 보관함 열림 1회 + 하루 한 줄 비우기 매일 1회(켰을 때만).
 * 연속 기록·끊김 알림은 보내지 않는다. 웹은 아무것도 하지 않는다.
 */

const CHANNEL_ID = 'gentle';
const IDS: PlannedReminder['id'][] = ['worry-open', 'unload-reminder'];

const COPY: Record<PlannedReminder['id'], { title: string; body: string }> = {
  'worry-open': { title: '걱정 보관함이 열렸어요', body: '넣어둔 걱정, 천천히 같이 볼까요?' },
  'unload-reminder': { title: '하루 한 줄 비우기', body: '내일로 넘길 것 하나만 적어볼까요?' },
};

const supported = Platform.OS !== 'web';
let initialized = false;

export function initNotifications() {
  if (!supported || initialized) return;
  initialized = true;
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: false,
      shouldSetBadge: false,
    }),
  });
  if (Platform.OS === 'android') {
    Notifications.setNotificationChannelAsync(CHANNEL_ID, {
      name: 'OLLUA 알림',
      importance: AndroidImportance.DEFAULT,
    }).catch(() => {});
  }
}

/** 권한이 있으면 true. ask 가 true 면 아직 묻지 않았을 때 한 번 묻는다 */
export async function ensureNotificationPermission(ask: boolean): Promise<boolean> {
  if (!supported) return false;
  try {
    const cur = await Notifications.getPermissionsAsync();
    if (cur.granted) return true;
    if (!ask || !cur.canAskAgain) return false;
    return (await Notifications.requestPermissionsAsync()).granted;
  } catch {
    return false;
  }
}

/**
 * 저장소와 설정을 읽어 예약을 다시 맞춘다. 걱정을 넣거나 정리했을 때, 설정을 바꿨을 때, 앱을 열 때 부른다.
 * askPermission: 사용자가 알림이 필요한 행동(첫 걱정 넣기, 알림 켜기)을 했을 때만 true.
 */
export async function refreshReminders(askPermission = false): Promise<void> {
  if (!supported) return;
  try {
    const repo = await getRepo();
    const [settings, stored] = await Promise.all([repo.getSettings(), repo.listWorries('stored')]);
    const plan = planReminders({
      storedCount: stored.length,
      worryOpenTime: settings.worryOpenTime,
      unloadReminderEnabled: settings.unloadReminderEnabled,
      unloadReminderTime: settings.unloadReminderTime,
      now: new Date(),
    });
    await Promise.all(IDS.map((id) => Notifications.cancelScheduledNotificationAsync(id).catch(() => {})));
    if (plan.length === 0) return;
    if (!(await ensureNotificationPermission(askPermission))) return;
    for (const r of plan) {
      await Notifications.scheduleNotificationAsync({
        identifier: r.id,
        content: { ...COPY[r.id], data: { url: r.url } },
        trigger:
          r.kind === 'date'
            ? { type: Notifications.SchedulableTriggerInputTypes.DATE, date: r.date, channelId: CHANNEL_ID }
            : { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour: r.hour, minute: r.minute, channelId: CHANNEL_ID },
      });
    }
  } catch {
    // 알림 예약 실패는 앱 사용을 막지 않는다
  }
}

function openFromResponse(response: Notifications.NotificationResponse | null) {
  const url = response?.notification.request.content.data?.url;
  if (url === '/worry' || url === '/unload') router.push(url);
}

/** 알림을 눌러 들어오면 해당 화면을 연다. 정리 함수를 돌려준다 */
export function listenNotificationTaps(): () => void {
  if (!supported) return () => {};
  openFromResponse(Notifications.getLastNotificationResponse());
  Notifications.clearLastNotificationResponse();
  const sub = Notifications.addNotificationResponseReceivedListener(openFromResponse);
  return () => sub.remove();
}
