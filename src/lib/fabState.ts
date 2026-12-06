import { useSyncExternalStore } from 'react';

/**
 * 플로팅 "지금 숨쉬기" 버튼을 아이콘만 남긴 작은 원으로 줄일지.
 * 탭 화면에서 아래로 스크롤하면 줄여 목록을 덜 가리고, 위로 올리면 다시 펼친다.
 */
let compact = false;
const listeners = new Set<() => void>();

export function setFabCompact(next: boolean) {
  if (next === compact) return;
  compact = next;
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useFabCompact() {
  return useSyncExternalStore(subscribe, () => compact, () => compact);
}
