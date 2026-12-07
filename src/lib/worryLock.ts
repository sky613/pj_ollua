import { LATE_OPEN_FROM, LATE_OPEN_UNTIL } from '@/config/worry';

/**
 * 걱정 보관함 잠금 규칙. 모든 시각은 기기의 지역 시간대(벽시계) 기준이다.
 *
 * - 하루에 한 번, 열림 시간(HH:MM)이 온다.
 * - 걱정은 넣은(또는 넘긴) 뒤 처음 오는 열림 시간부터 볼 수 있다.
 *   그 뒤로는 정리하기 전까지 언제든 열어 볼 수 있다.
 * - 열림 시간 이후에 넣은 걱정은 다음 열림 시간까지 잠긴다.
 */

/** "HH:MM" → 자정부터의 분. 잘못된 값이면 null */
export function parseHm(hm: string): number | null {
  const m = /^(\d{1,2}):(\d{2})$/.exec(hm);
  if (!m) return null;
  const h = Number(m[1]);
  const min = Number(m[2]);
  if (h > 23 || min > 59) return null;
  return h * 60 + min;
}

export function toHm(minutes: number): string {
  const v = ((Math.round(minutes) % 1440) + 1440) % 1440;
  return `${String(Math.floor(v / 60)).padStart(2, '0')}:${String(v % 60).padStart(2, '0')}`;
}

/** 시간 조절 버튼용: 하루를 넘으면 반대쪽으로 돈다 */
export function shiftHm(hm: string, deltaMin: number): string {
  return toHm((parseHm(hm) ?? 0) + deltaMin);
}

/** 그날(지역 시간)의 열림 시각 */
function openOnDay(day: Date, openMin: number): Date {
  const d = new Date(day.getFullYear(), day.getMonth(), day.getDate(), Math.floor(openMin / 60), openMin % 60, 0, 0);
  return d;
}

function openMinutes(openTime: string): number {
  return parseHm(openTime) ?? 18 * 60;
}

/** now 이전(같은 시각 포함)에 가장 최근 온 열림 시각 */
export function lastOpenAt(now: Date, openTime: string): Date {
  const min = openMinutes(openTime);
  const today = openOnDay(now, min);
  if (now.getTime() >= today.getTime()) return today;
  const yesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
  return openOnDay(yesterday, min);
}

/** now 이후(같은 시각 제외)에 처음 오는 열림 시각 */
export function nextOpenAt(now: Date, openTime: string): Date {
  const min = openMinutes(openTime);
  const today = openOnDay(now, min);
  if (now.getTime() < today.getTime()) return today;
  const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  return openOnDay(tomorrow, min);
}

/** heldAt(넣은/넘긴 시각)의 걱정을 now 에 볼 수 있는가 */
export function isUnlocked(heldAt: string | Date, now: Date, openTime: string): boolean {
  const held = typeof heldAt === 'string' ? new Date(heldAt) : heldAt;
  if (Number.isNaN(held.getTime())) return true;
  return held.getTime() < lastOpenAt(now, openTime).getTime();
}

/** heldAt 의 걱정이 열리는 시각 */
export function unlocksAt(heldAt: string | Date, openTime: string): Date {
  const held = typeof heldAt === 'string' ? new Date(heldAt) : heldAt;
  return nextOpenAt(held, openTime);
}

export interface LockSummary<T> {
  /** 지금 볼 수 있는 걱정 */
  open: T[];
  /** 아직 잠긴 걱정 개수 */
  lockedCount: number;
  /** 다음 열림 시각 */
  nextOpen: Date;
}

export function summarizeLock<T extends { held_at: string }>(stored: T[], now: Date, openTime: string): LockSummary<T> {
  const open = stored.filter((w) => isUnlocked(w.held_at, now, openTime));
  return { open, lockedCount: stored.length - open.length, nextOpen: nextOpenAt(now, openTime) };
}

/**
 * 다음 열림 알림을 예약할지. 보관함이 비어 있으면 보내지 않는다.
 * 예약 시각에 잠긴 걱정과 이미 열린 걱정 모두 "볼 것" 이므로 stored 개수만 본다.
 */
export function shouldNotifyOpen(storedCount: number): boolean {
  return storedCount > 0;
}

/** 21:30 이후 ~ 새벽 5시 전: 자기 직전 시간으로 보고 안내만 띄운다 */
export function isLateOpenTime(openTime: string): boolean {
  const v = parseHm(openTime);
  const from = parseHm(LATE_OPEN_FROM) ?? 0;
  const until = parseHm(LATE_OPEN_UNTIL) ?? 0;
  if (v === null) return false;
  return v >= from || v < until;
}

/** 시간대 이름: "저녁 6시", "밤 9시 30분" */
export function formatHmKorean(hm: string): string {
  const v = parseHm(hm) ?? 0;
  const h = Math.floor(v / 60);
  const m = v % 60;
  const period = h < 5 ? '새벽' : h < 12 ? '아침' : h < 18 ? '낮' : h < 21 ? '저녁' : '밤';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${period} ${h12}시${m ? ` ${m}분` : ''}`;
}

/** 오늘/내일/M월 D일 + 시간대: "오늘 저녁 6시", "내일 저녁 6시" */
export function formatOpenAt(at: Date, now: Date, openTime: string): string {
  const dayDiff = Math.round(
    (new Date(at.getFullYear(), at.getMonth(), at.getDate()).getTime() -
      new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()) /
      86_400_000,
  );
  const day = dayDiff === 0 ? '오늘' : dayDiff === 1 ? '내일' : `${at.getMonth() + 1}월 ${at.getDate()}일`;
  return `${day} ${formatHmKorean(openTime)}`;
}
