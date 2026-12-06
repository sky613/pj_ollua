/**
 * 드리프트 보정 스케줄러.
 * 이벤트마다 setTimeout 을 누적하지 않고, 시작 시각 기준 절대 시각으로 다음 타이머를 잡는다.
 * UI 와 분리되어 있어 clock 을 바꿔 끼워 검증할 수 있다.
 */
export interface TimedEvent {
  /** 시작 시점부터의 상대 시각 (ms) */
  atMs: number;
}

export interface SchedulerClock {
  now: () => number;
  setTimeout: (fn: () => void, ms: number) => unknown;
  clearTimeout: (handle: unknown) => void;
}

export const defaultClock: SchedulerClock = {
  now: () => Date.now(),
  setTimeout: (fn, ms) => globalThis.setTimeout(fn, ms),
  clearTimeout: (h) => globalThis.clearTimeout(h as ReturnType<typeof setTimeout>),
};

export interface ScheduleController {
  pause: () => void;
  resume: () => void;
  stop: () => void;
  /** 일시정지 시간을 제외한 진행 시간 (ms) */
  elapsedMs: () => number;
  isPaused: () => boolean;
  isRunning: () => boolean;
}

export interface EventFireInfo {
  /**
   * 예정 시각보다 lateToleranceMs 넘게 늦게 처리된 이벤트.
   * (백그라운드/화면 잠금 후 복귀해 밀린 이벤트를 몰아서 처리할 때)
   * 상태는 따라잡되 진동·소리 같은 부수효과는 건너뛰는 데 쓴다.
   */
  late: boolean;
}

export interface RunScheduleOptions<E extends TimedEvent> {
  events: E[];
  totalMs: number;
  onEvent: (event: E, index: number, info: EventFireInfo) => void;
  onDone?: () => void;
  clock?: SchedulerClock;
  /** 이 시간보다 늦게 처리된 이벤트는 late 로 표시한다 (기본 500ms) */
  lateToleranceMs?: number;
}

export const DEFAULT_LATE_TOLERANCE_MS = 500;

export function runSchedule<E extends TimedEvent>({
  events,
  totalMs,
  onEvent,
  onDone,
  clock = defaultClock,
  lateToleranceMs = DEFAULT_LATE_TOLERANCE_MS,
}: RunScheduleOptions<E>): ScheduleController {
  const sorted = [...events].sort((a, b) => a.atMs - b.atMs);
  let startedAt = clock.now();
  let pausedAt: number | null = null;
  let pausedTotal = 0;
  let nextIndex = 0;
  let handle: unknown = null;
  let running = true;

  const elapsed = () => {
    if (pausedAt !== null) return pausedAt - startedAt - pausedTotal;
    return clock.now() - startedAt - pausedTotal;
  };

  const clear = () => {
    if (handle !== null) {
      clock.clearTimeout(handle);
      handle = null;
    }
  };

  const fireDue = () => {
    const e = elapsed();
    // 타이머가 늦게 깨어났을 때 지난 이벤트를 몰아서 처리한다.
    // 많이 늦은 이벤트는 late 로 표시해 진동이 한꺼번에 몰아치지 않게 한다.
    while (nextIndex < sorted.length && sorted[nextIndex].atMs <= e + 1) {
      const ev = sorted[nextIndex];
      nextIndex += 1;
      onEvent(ev, nextIndex - 1, { late: e - ev.atMs > lateToleranceMs });
    }
  };

  const armNext = () => {
    clear();
    if (!running || pausedAt !== null) return;
    const e = elapsed();
    if (nextIndex >= sorted.length) {
      const remaining = totalMs - e;
      if (remaining <= 0) {
        running = false;
        onDone?.();
        return;
      }
      handle = clock.setTimeout(() => {
        handle = null;
        running = false;
        onDone?.();
      }, remaining);
      return;
    }
    const delay = Math.max(0, sorted[nextIndex].atMs - e);
    handle = clock.setTimeout(() => {
      handle = null;
      fireDue();
      armNext();
    }, delay);
  };

  // 시작 시점 이벤트(atMs = 0)는 즉시 처리
  fireDue();
  armNext();

  return {
    pause: () => {
      if (!running || pausedAt !== null) return;
      pausedAt = clock.now();
      clear();
    },
    resume: () => {
      if (!running || pausedAt === null) return;
      pausedTotal += clock.now() - pausedAt;
      pausedAt = null;
      armNext();
    },
    stop: () => {
      running = false;
      clear();
    },
    elapsedMs: () => Math.min(totalMs, Math.max(0, elapsed())),
    isPaused: () => pausedAt !== null,
    isRunning: () => running,
  };
}
