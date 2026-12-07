import assert from 'node:assert/strict';
import { test } from 'node:test';

import { MAX_RETRY_ATTEMPTS, nextTool, recommendTool } from '../src/config/mood';

test('생각이 많을 때는 숨쉬기를 추천한다', () => {
  assert.equal(recommendTool(3), 'breath');
});

test('두 도구를 번갈아 제안하고 둘 다 시도하면 안내를 마친다', () => {
  assert.equal(nextTool('breath'), 'meditation');
  assert.equal(nextTool('meditation'), 'breath');
  assert.equal(MAX_RETRY_ATTEMPTS, 2);
});
