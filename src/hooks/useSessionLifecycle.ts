import { useEffect, useRef } from 'react';
import { AppState } from 'react-native';

/**
 * 앱이 백그라운드로 가면 세션을 일시정지한다.
 * 복귀 시 자동 재개하지 않고 사용자가 "이어서"를 누르게 해,
 * 밀린 진동이 몰아치거나 백그라운드에서 세션이 끝나 화면이 넘어가는 일을 막는다.
 */
export function usePauseOnBackground(running: boolean, pause: () => void) {
  const pauseRef = useRef(pause);
  useEffect(() => {
    pauseRef.current = pause;
  });

  useEffect(() => {
    if (!running) return;
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'background') pauseRef.current();
    });
    return () => sub.remove();
  }, [running]);
}
