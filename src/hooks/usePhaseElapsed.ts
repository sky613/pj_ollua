import { useEffect, useRef, useState } from 'react';

/**
 * key 가 바뀐 뒤 '진행 중이던 시간'(ms)을 화면 프레임마다(약 30fps) 돌려준다. 멈춘 동안은 세지 않는다.
 * 숨쉬기 매듭처럼 단계 안에서 부드럽게 그려야 하는 곳에 쓴다.
 */
export function usePhaseElapsed(key: number, running: boolean): number {
  const [state, setState] = useState({ key, ms: 0 });
  const acc = useRef(0);
  const lastKey = useRef(key);

  useEffect(() => {
    if (lastKey.current !== key) {
      lastKey.current = key;
      acc.current = 0;
    }
    if (!running) return;
    let raf = 0;
    let last = Date.now();
    let lastPush = 0;
    const loop = () => {
      const now = Date.now();
      acc.current += now - last;
      last = now;
      if (now - lastPush >= 33) {
        lastPush = now;
        setState({ key, ms: acc.current });
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [key, running]);

  // 새 단계의 첫 프레임 전에는 이전 단계의 값을 쓰지 않는다
  return state.key === key ? state.ms : 0;
}
