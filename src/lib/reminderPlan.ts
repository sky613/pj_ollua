import { nextOpenAt, parseHm, shouldNotifyOpen } from './worryLock';

/** 예약할 로컬 알림 (순수 계산). 알림 문구에는 걱정 내용을 넣지 않는다 (잠금 화면 노출 방지) */
export type PlannedReminder =
  | { id: 'worry-open'; kind: 'date'; date: Date; url: '/worry' }
  | { id: 'unload-reminder'; kind: 'daily'; hour: number; minute: number; url: '/unload' };

export interface ReminderInput {
  storedCount: number;
  worryOpenTime: string;
  unloadReminderEnabled: boolean;
  unloadReminderTime: string;
  now: Date;
}

export function planReminders(input: ReminderInput): PlannedReminder[] {
  const out: PlannedReminder[] = [];
  // 다음 열림 시각에 1회. 보관함이 비면 예약하지 않는다 (비우는 순간 다시 계산해 취소된다)
  if (shouldNotifyOpen(input.storedCount)) {
    out.push({ id: 'worry-open', kind: 'date', date: nextOpenAt(input.now, input.worryOpenTime), url: '/worry' });
  }
  const unloadMin = parseHm(input.unloadReminderTime);
  if (input.unloadReminderEnabled && unloadMin !== null) {
    out.push({ id: 'unload-reminder', kind: 'daily', hour: Math.floor(unloadMin / 60), minute: unloadMin % 60, url: '/unload' });
  }
  return out;
}
