import { GONJI_DEFAULTS } from '@/config/tools';

import type { TimedEvent } from './scheduler';

export type GonjiMotion = 'squeeze' | 'release';
export type GonjiHapticCue = 'beat' | 'beatSoft';

export interface GonjiEvent extends TimedEvent {
  /** 이 시점의 박자 (분당) */
  bpm: number;
  beatIndex: number;
  /** 두 손을 쥐는 비트인지 펴는 비트인지 (번갈아 온다) */
  motion: GonjiMotion;
  haptic: GonjiHapticCue;
}

export interface GonjiScheduleInput {
  durationSec: number;
  startBpm?: number;
  endBpm?: number;
}

export interface GonjiSchedule {
  totalMs: number;
  beatCount: number;
  events: GonjiEvent[];
}

export function bpmAt(progress: number, startBpm: number, endBpm: number): number {
  const p = Math.min(1, Math.max(0, progress));
  return startBpm + (endBpm - startBpm) * p;
}

/**
 * 곤지곤지: 비트마다 두 손을 쥐었다(squeeze) 폈다(release)를 번갈아 한다.
 * 박자는 startBpm 에서 endBpm 으로 전체 길이에 걸쳐 선형 감속한다.
 * (2분 모드도 전체 길이에 비례해 펼친다)
 */
export function buildGonjiSchedule({
  durationSec,
  startBpm = GONJI_DEFAULTS.startBpm,
  endBpm = GONJI_DEFAULTS.endBpm,
}: GonjiScheduleInput): GonjiSchedule {
  const totalMs = durationSec * 1000;
  const events: GonjiEvent[] = [];

  let tMs = 0;
  let beatIndex = 0;

  while (tMs < totalMs) {
    const bpm = bpmAt(tMs / totalMs, startBpm, endBpm);
    const squeeze = beatIndex % 2 === 0;
    events.push({
      atMs: Math.round(tMs),
      bpm,
      beatIndex,
      motion: squeeze ? 'squeeze' : 'release',
      haptic: squeeze ? 'beat' : 'beatSoft',
    });

    beatIndex += 1;
    tMs += 60000 / bpm;
  }

  return { totalMs, beatCount: beatIndex, events };
}
