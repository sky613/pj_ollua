import type { Repo, WorryRow, WorrySource } from '@/db/types';

import { filterText, type FilterResult } from './contentFilter';
import { actionWorry, canGrantUnloadKnot, carryWorry, looksLikeWorry, releaseWorry, type WorryPatch } from './worryFlow';

/**
 * 걱정 보관함 · 하루 한 줄 비우기의 저장 경로.
 * 화면은 저장소를 직접 부르지 않고 이 함수들을 거친다 → 모든 글이 contentFilter 를 지난다.
 * 위험 신호(risk)여도 저장은 하고, 화면이 "지금 괜찮으세요?" 를 먼저 띄운다.
 */

export interface SaveResult {
  id: number;
  filter: FilterResult;
}

/** 빈 글이면 null (저장하지 않음) */
export async function putWorry(repo: Repo, raw: string, source: WorrySource): Promise<SaveResult | null> {
  const filter = filterText(raw);
  if (!filter.text) return null;
  const id = await repo.addWorry({ text: filter.text, source });
  return { id, filter };
}

async function applyIfValid(repo: Repo, w: WorryRow, patch: WorryPatch | null): Promise<boolean> {
  if (!patch) return false;
  await repo.updateWorry(w.id, patch);
  return true;
}

export function resolveRelease(repo: Repo, w: WorryRow, now = new Date()) {
  return applyIfValid(repo, w, releaseWorry(w, now));
}

/** 할 수 있는 일 한 줄. 빈 글이면 저장하지 않는다(false) */
export async function resolveAction(repo: Repo, w: WorryRow, raw: string, now = new Date()): Promise<{ saved: boolean; filter: FilterResult }> {
  const filter = filterText(raw);
  const saved = await applyIfValid(repo, w, actionWorry(w, filter.text, now));
  return { saved, filter };
}

export function resolveCarry(repo: Repo, w: WorryRow, now = new Date()) {
  return applyIfValid(repo, w, carryWorry(w, now));
}

export interface UnloadResult extends SaveResult {
  /** 오늘 첫 기록이라 매듭을 받았는가 */
  knotGranted: boolean;
  /** 보관함 이동을 제안할지 (걱정 표현 감지 또는 "이건 걱정이에요" 토글) */
  suggestWorry: boolean;
}

export async function saveUnload(repo: Repo, raw: string, markedAsWorry: boolean, now = new Date()): Promise<UnloadResult | null> {
  const filter = filterText(raw);
  if (!filter.text) return null;
  let knotId: number | null = null;
  if (canGrantUnloadKnot(await repo.lastSessionAt('unload'), now)) {
    knotId = await repo.createSession({ tool: 'unload', variant: 'line', durationSec: 0 });
    await repo.completeSession(knotId, true);
  }
  const id = await repo.addUnloadEntry({ text: filter.text, knotId });
  return { id, filter, knotGranted: knotId !== null, suggestWorry: markedAsWorry || looksLikeWorry(filter.text) };
}

/** 하루 한 줄을 보관함에 복사한다 (이미 옮겼으면 그 걱정 id) */
export async function moveUnloadToWorry(repo: Repo, entryId: number): Promise<number | null> {
  const entry = await repo.getUnloadEntry(entryId);
  if (!entry) return null;
  if (entry.moved_to_worry_id) return entry.moved_to_worry_id;
  // entry.text 는 이미 필터를 거친 글이지만, 경로를 하나로 두려고 putWorry 를 그대로 쓴다
  const saved = await putWorry(repo, entry.text, 'unload');
  if (!saved) return null;
  await repo.setUnloadMovedToWorry(entryId, saved.id);
  return saved.id;
}
