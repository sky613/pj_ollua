import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { useEffect } from 'react';

/**
 * 숨쉬기/곤지는 "화면을 켠 상태"가 전제다 (iOS 는 백그라운드에서 진동이 울리지 않는다).
 * 진행 중인 동안에만 화면 자동 잠금을 막는다.
 */
export function useKeepAwakeWhile(active: boolean, tag: string) {
  useEffect(() => {
    if (!active) return;
    activateKeepAwakeAsync(tag).catch(() => {});
    return () => {
      // Android 에서 Activity 가 이미 내려간 뒤 해제하면 reject 될 수 있다
      deactivateKeepAwake(tag).catch(() => {});
    };
  }, [active, tag]);
}
