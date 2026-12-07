import assert from 'node:assert/strict';
import { test } from 'node:test';

import type { Meditation } from '../src/config/meditations';
import { findResumePlayback, selectMeditationPlayback, updateMeditationProgress } from '../src/lib/meditationPlayback';

const meditation: Meditation = {
  id: 'body-scan',
  title: '바디스캔',
  subtitle: '',
  minutes: 5,
  tags: [],
  tracks: [
    { id: 'body-scan', title: '고요한 숨', source: 1 },
    { id: 'body-scan-dawn', title: '새벽의 온기', source: 2 },
    { id: 'body-scan-wave', title: '느린 물결', source: 3 },
    { id: 'body-scan-rest', title: '편안한 쉼', source: 4 },
  ],
};

test('새로 시작하면 랜덤 값에 따라 테마의 네 곡 모두 선택할 수 있다', () => {
  assert.deepEqual([0, 0.25, 0.5, 0.999999].map((value) =>
    selectMeditationPlayback(meditation, () => value).track.id),
  ['body-scan', 'body-scan-dawn', 'body-scan-wave', 'body-scan-rest']);
  assert.equal(selectMeditationPlayback(meditation, () => 0.5).positionSec, 0);
});

test('이어 듣기는 저장한 곡과 위치를 복구하고 기존 테마 key도 읽는다', () => {
  const saved = findResumePlayback(meditation, { 'body-scan-wave': 42, 'before-sleep': 90 });
  assert.equal(saved?.track.id, 'body-scan-wave');
  assert.equal(saved?.positionSec, 42);
  assert.equal(findResumePlayback(meditation, { 'body-scan': 12 })?.track.id, 'body-scan');
});

test('저장 위치가 없거나 너무 짧거나 곡 길이 밖이면 이어 듣지 않는다', () => {
  for (const value of [undefined, 0, 4, -1, 300, 301, NaN, Infinity]) {
    assert.equal(findResumePlayback(meditation, value === undefined ? {} : { 'body-scan': value }), null);
  }
  assert.equal(findResumePlayback(meditation, { 'body-scan': 5 })?.positionSec, 5);
});

test('새 곡 위치 저장은 같은 테마의 이전 위치를 지우고 다른 테마는 보존한다', () => {
  const original = { 'body-scan': 20, 'body-scan-wave': 40, 'before-sleep': 90 };
  const next = updateMeditationProgress(meditation, original, 'body-scan-rest', 15.9);
  assert.equal(next['body-scan'], 0);
  assert.equal(next['body-scan-wave'], 0);
  assert.equal(next['body-scan-rest'], 15);
  assert.equal(next['before-sleep'], 90);
  assert.equal(original['body-scan'], 20);
  assert.equal(findResumePlayback(meditation, next)?.track.id, 'body-scan-rest');
});

test('완료하면 해당 테마의 이어 듣기를 초기화한다', () => {
  const next = updateMeditationProgress(meditation, { 'body-scan-rest': 200, 'sense-focus': 30 }, 'body-scan-rest', 0);
  assert.equal(findResumePlayback(meditation, next), null);
  assert.equal(next['sense-focus'], 30);
});
