import assert from 'node:assert/strict';
import { test } from 'node:test';

import { buildBreathSchedule } from '../src/pacer/breathSchedule';
import { DEFAULT_BREATH_PATTERN } from '../src/config/tools';

test('기본 호흡은 들숨 3초와 날숨 5초를 사용한다', () => {
  const schedule = buildBreathSchedule(DEFAULT_BREATH_PATTERN, 60);
  assert.equal(schedule.events[0].phaseDurationMs, 3000);
  assert.equal(schedule.cycleMs, 8000);
});

test('3-5 패턴은 들숨 3초 뒤 날숨 5초로 전환한다', () => {
  const schedule = buildBreathSchedule('relax35', 60);
  const phases = schedule.events.filter((event) => event.kind === 'phase');
  assert.deepEqual(phases.slice(0, 3).map(({ phase, atMs, phaseDurationMs }) => ({ phase, atMs, phaseDurationMs })), [
    { phase: 'inhale', atMs: 0, phaseDurationMs: 3000 },
    { phase: 'exhale', atMs: 3000, phaseDurationMs: 5000 },
    { phase: 'inhale', atMs: 8000, phaseDurationMs: 3000 },
  ]);
  assert.equal(schedule.cycles, 8);
  assert.equal(schedule.totalMs, 64000);
});

test('박스 호흡은 모든 단계가 3초다', () => {
  const phases = buildBreathSchedule('box', 60).events.filter((event) => event.kind === 'phase');
  assert.deepEqual(phases.slice(0, 4).map((event) => event.phaseDurationMs), [3000, 3000, 3000, 3000]);
});

test('긴 호흡은 들숨 3초, 멈춤 6초, 날숨 7초다', () => {
  const phases = buildBreathSchedule('calm367', 60).events.filter((event) => event.kind === 'phase');
  assert.deepEqual(phases.slice(0, 3).map((event) => event.phaseDurationMs), [3000, 6000, 7000]);
});
