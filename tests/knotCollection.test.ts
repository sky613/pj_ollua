import assert from 'node:assert/strict';
import { test } from 'node:test';

import { getKnotDesign } from '../src/lib/knot';
import { drawKnotId, KNOT_CATALOG } from '../src/lib/knotCollection';

test('100종은 서로 다른 경로이며 같은 번호는 같은 모양이다', () => {
  assert.equal(KNOT_CATALOG.length, 100);
  const paths = KNOT_CATALOG.map(({ id }) => JSON.stringify(getKnotDesign(id)));
  assert.equal(new Set(paths).size, 100);
  for (const { id } of KNOT_CATALOG) {
    const design = getKnotDesign(id);
    assert.deepEqual(design, getKnotDesign(id));
    for (const strand of design) {
      for (const line of strand) {
        assert.ok(Number.isFinite(line.len) && line.len > 0);
        const coordinates = line.d.match(/-?\d+(?:\.\d+)?/g)!.map(Number);
        for (let i = 0; i < coordinates.length; i += 2) {
          assert.ok(Math.hypot(coordinates[i], coordinates[i + 1]) <= 115, `범위를 벗어난 도형 ${id}`);
        }
      }
    }
  }
  assert.throws(() => getKnotDesign(0), RangeError);
  assert.throws(() => getKnotDesign(101), RangeError);
});

test('미수집 번호만 추첨하고 100종을 모으면 더 지급하지 않는다', () => {
  const owned: number[] = [];
  for (let i = 0; i < 100; i++) {
    const id = drawKnotId(owned, () => 0.37);
    assert.ok(id !== null && !owned.includes(id));
    owned.push(id);
  }
  assert.equal(new Set(owned).size, 100);
  assert.equal(drawKnotId(owned, () => 0), null);
  assert.equal(drawKnotId([], () => 0), 1);
  assert.equal(drawKnotId([], () => 0.999), 100);
  assert.equal(drawKnotId([1], () => 0), 2);
});
