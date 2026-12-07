import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { test } from 'node:test';

const require = createRequire(import.meta.url);
const { renderMusic } = require('../scripts/gen-meditation-music.js');

test('합성 음악은 지정 길이의 16bit WAV이며 무음과 clipping이 없다', () => {
  const wav: Buffer = renderMusic('body-scan', 0, 2);
  assert.equal(wav.toString('ascii', 0, 4), 'RIFF');
  assert.equal(wav.toString('ascii', 8, 12), 'WAVE');
  assert.equal(wav.readUInt32LE(24), 16000);
  assert.equal(wav.readUInt16LE(34), 16);
  assert.equal(wav.readUInt32LE(40), 2 * 16000 * 2);
  let peak = 0;
  for (let i = 44; i < wav.length; i += 2) peak = Math.max(peak, Math.abs(wav.readInt16LE(i)));
  assert.ok(peak > 2000 && peak < 16000);
  assert.equal(wav.readInt16LE(44), 0);
  assert.ok(Math.abs(wav.readInt16LE(wav.length - 2)) <= 1);
});

test('테마와 variation이 다르면 다른 음악을 만들며 재생성 결과는 같다', () => {
  const first = renderMusic('body-scan', 0, 2);
  assert.deepEqual(renderMusic('body-scan', 0, 2), first);
  assert.notDeepEqual(renderMusic('body-scan', 1, 2), first);
  assert.notDeepEqual(renderMusic('sense-focus', 0, 2), first);
  assert.notDeepEqual(renderMusic('before-sleep', 0, 2), first);
});
