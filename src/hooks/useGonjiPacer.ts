import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { buildGonjiSchedule, type GonjiEvent, type GonjiHapticCue, type GonjiMotion } from '@/pacer/gonjiSchedule';
import { runSchedule, type ScheduleController, type SchedulerClock } from '@/pacer/scheduler';

import { usePauseOnBackground } from './useSessionLifecycle';

export interface GonjiPacerState {
  status: 'idle' | 'running' | 'paused' | 'done';
  /** 비트마다 증가. 손 펄스/쥐기 애니메이션 트리거 */
  beatKey: number;
  beatIndex: number;
  bpm: number;
  /** 지금 비트의 동작. 시작 전에는 null */
  motion: GonjiMotion | null;
  totalMs: number;
  elapsedMs: number;
  /** 사용자가 화면을 탭한 횟수 */
  tapCount: number;
}

export interface UseGonjiPacerOptions {
  durationSec: number;
  startBpm?: number;
  endBpm?: number;
  onCue?: (cue: GonjiHapticCue, event: GonjiEvent) => void;
  onDone?: () => void;
  clock?: SchedulerClock;
  tickMs?: number;
}

export function useGonjiPacer({ durationSec, startBpm, endBpm, onCue, onDone, clock, tickMs = 250 }: UseGonjiPacerOptions) {
  const schedule = useMemo(() => buildGonjiSchedule({ durationSec, startBpm, endBpm }), [durationSec, startBpm, endBpm]);
  const [state, setState] = useState<GonjiPacerState>({
    status: 'idle',
    beatKey: 0,
    beatIndex: 0,
    bpm: startBpm ?? 0,
    motion: null,
    totalMs: schedule.totalMs,
    elapsedMs: 0,
    tapCount: 0,
  });
  const ctrlRef = useRef<ScheduleController | null>(null);
  const onCueRef = useRef(onCue);
  const onDoneRef = useRef(onDone);
  useEffect(() => {
    onCueRef.current = onCue;
    onDoneRef.current = onDone;
  });

  const stop = useCallback(() => {
    ctrlRef.current?.stop();
    ctrlRef.current = null;
  }, []);

  const start = useCallback(() => {
    stop();
    setState((s) => ({
      ...s,
      status: 'running',
      elapsedMs: 0,
      tapCount: 0,
      beatIndex: 0,
      motion: null,
      totalMs: schedule.totalMs,
    }));
    ctrlRef.current = runSchedule<GonjiEvent>({
      events: schedule.events,
      totalMs: schedule.totalMs,
      clock,
      onEvent: (ev, _index, { late }) => {
        // 밀려서 늦게 처리된 이벤트는 상태만 따라잡고 진동은 건너뛴다
        if (!late) onCueRef.current?.(ev.haptic, ev);
        setState((s) => ({
          ...s,
          beatKey: s.beatKey + 1,
          beatIndex: ev.beatIndex,
          bpm: ev.bpm,
          motion: ev.motion,
        }));
      },
      onDone: () => {
        ctrlRef.current = null;
        setState((s) => ({ ...s, status: 'done', elapsedMs: s.totalMs }));
        onDoneRef.current?.();
      },
    });
  }, [schedule, clock, stop]);

  const pause = useCallback(() => {
    ctrlRef.current?.pause();
    setState((s) => (s.status === 'running' ? { ...s, status: 'paused' } : s));
  }, []);

  const resume = useCallback(() => {
    ctrlRef.current?.resume();
    setState((s) => (s.status === 'paused' ? { ...s, status: 'running' } : s));
  }, []);

  const cancel = useCallback(() => {
    stop();
    setState((s) => ({ ...s, status: 'idle' }));
  }, [stop]);

  const registerTap = useCallback(() => {
    setState((s) => (s.status === 'running' ? { ...s, tapCount: s.tapCount + 1 } : s));
  }, []);

  usePauseOnBackground(state.status === 'running', pause);

  useEffect(() => {
    if (state.status !== 'running') return;
    const id = setInterval(() => {
      const ctrl = ctrlRef.current;
      if (ctrl) setState((s) => ({ ...s, elapsedMs: ctrl.elapsedMs() }));
    }, tickMs);
    return () => clearInterval(id);
  }, [state.status, tickMs]);

  useEffect(() => () => stop(), [stop]);

  return { state, schedule, start, pause, resume, cancel, registerTap };
}
