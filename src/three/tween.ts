/**
 * 3D 장면용 값 보간기. 시간은 직접 세지 않는다: 페이서(src/pacer)가 단계를 바꿀 때 set() 으로 목표를 주면
 * 장면은 매 프레임 value(now) 만 읽는다. 그래서 진동과 화면이 같은 시점에 움직인다.
 */
export type Easing = (t: number) => number;

export const easeInOutSine: Easing = (t) => 0.5 - 0.5 * Math.cos(Math.PI * t);
export const easeInOutQuad: Easing = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
export const easeOutQuad: Easing = (t) => 1 - (1 - t) * (1 - t);
/** 갔다가 돌아오는 한 번의 튐: 끝나면 시작값으로 돌아간다 */
export const bump: Easing = (t) => Math.sin(Math.PI * t);

export interface Tween {
  set(target: number, durationMs: number, easing?: Easing, now?: number): void;
  value(now: number): number;
}

export function createTween(initial: number): Tween {
  let from = initial;
  let to = initial;
  let start = 0;
  let dur = 0;
  let ease: Easing = easeInOutSine;
  const value = (now: number) => {
    if (dur <= 0) return to;
    const t = Math.min(1, Math.max(0, (now - start) / dur));
    return from + (to - from) * ease(t);
  };
  return {
    value,
    set(target, durationMs, easing = easeInOutSine, now = performance.now()) {
      from = value(now);
      to = target;
      start = now;
      dur = durationMs;
      ease = easing;
    },
  };
}
