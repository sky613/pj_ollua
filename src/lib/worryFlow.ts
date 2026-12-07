import { WORRY_KEYWORDS } from '@/config/worry';
import type { WorryRow } from '@/db/types';

/**
 * 걱정 정리 상태 전이 (순수 함수). 저장소에 넣을 변경분을 돌려준다.
 *   stored → released  "이제 괜찮아요"
 *   stored → actioned  "아직 걱정돼요" + 할 수 있는 일
 *   stored → stored    넘기기 (carried_count +1, 다음 열림 시간까지 다시 잠김)
 * stored 가 아닌 걱정은 바꾸지 않는다 (null).
 */
export type WorryPatch = Partial<Pick<WorryRow, 'status' | 'action_text' | 'carried_count' | 'held_at' | 'resolved_at'>>;

export function releaseWorry(w: WorryRow, now: Date): WorryPatch | null {
  if (w.status !== 'stored') return null;
  return { status: 'released', resolved_at: now.toISOString() };
}

/** actionText 는 contentFilter 를 거친 글이어야 한다. 비어 있으면 넘기기를 쓴다 */
export function actionWorry(w: WorryRow, actionText: string, now: Date): WorryPatch | null {
  if (w.status !== 'stored') return null;
  const t = actionText.trim();
  if (!t) return null;
  return { status: 'actioned', action_text: t, resolved_at: now.toISOString() };
}

export function carryWorry(w: WorryRow, now: Date): WorryPatch | null {
  if (w.status !== 'stored') return null;
  return { carried_count: w.carried_count + 1, held_at: now.toISOString() };
}

export function applyPatch(w: WorryRow, patch: WorryPatch): WorryRow {
  return { ...w, ...patch };
}

function sameLocalDay(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

/** 하루 한 줄 비우기 매듭은 (지역 시간) 하루 1개 */
export function canGrantUnloadKnot(lastKnotAt: string | null, now: Date): boolean {
  if (!lastKnotAt) return true;
  const last = new Date(lastKnotAt);
  if (Number.isNaN(last.getTime())) return true;
  return !sameLocalDay(last, now);
}

/** 하루 한 줄이 걱정처럼 보이면 보관함 이동을 제안한다 */
export function looksLikeWorry(text: string): boolean {
  const c = text.replace(/\s+/g, '');
  return WORRY_KEYWORDS.some((k) => c.includes(k));
}
