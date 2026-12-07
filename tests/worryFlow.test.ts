import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { MemoryRepo } from '@/db/memoryRepo';
import type { WorryRow } from '@/db/types';
import { filterText } from '@/lib/contentFilter';
import { actionWorry, canGrantUnloadKnot, carryWorry, looksLikeWorry, releaseWorry } from '@/lib/worryFlow';
import { moveUnloadToWorry, putWorry, resolveAction, resolveCarry, resolveRelease, saveUnload } from '@/lib/worryService';

const NOW = new Date(2026, 11, 7, 18, 30);

const worry = (over: Partial<WorryRow> = {}): WorryRow => ({
  id: 1,
  text: '발표',
  created_at: '2026-12-07T01:00:00.000Z',
  status: 'stored',
  action_text: null,
  carried_count: 0,
  source: 'home',
  resolved_at: null,
  held_at: '2026-12-07T01:00:00.000Z',
  ...over,
});

async function freshRepo() {
  const repo = new MemoryRepo();
  await repo.init();
  return repo;
}

describe('정리 상태 전이 (순수)', () => {
  test('stored → released: 기록은 남기고 resolved_at 을 찍는다', () => {
    assert.deepEqual(releaseWorry(worry(), NOW), { status: 'released', resolved_at: NOW.toISOString() });
  });

  test('stored → actioned: 할 수 있는 일을 남긴다', () => {
    assert.deepEqual(actionWorry(worry(), '  자료 한 장 다시 보기 ', NOW), {
      status: 'actioned',
      action_text: '자료 한 장 다시 보기',
      resolved_at: NOW.toISOString(),
    });
  });

  test('할 수 있는 일이 비어 있으면 actioned 로 바꾸지 않는다', () => {
    assert.equal(actionWorry(worry(), '   ', NOW), null);
  });

  test('넘기기: status 는 stored 유지, carried_count +1, 잠금 기준 시각 갱신', () => {
    assert.deepEqual(carryWorry(worry({ carried_count: 2 }), NOW), { carried_count: 3, held_at: NOW.toISOString() });
  });

  test('이미 정리한 걱정은 다시 바꾸지 않는다', () => {
    for (const status of ['released', 'actioned'] as const) {
      const w = worry({ status });
      assert.equal(releaseWorry(w, NOW), null);
      assert.equal(actionWorry(w, '무언가', NOW), null);
      assert.equal(carryWorry(w, NOW), null);
    }
  });
});

describe('정리 상태 전이 (저장소)', () => {
  test('released / actioned 는 stored 목록에서 사라지고 정리 기록에 남는다', async () => {
    const repo = await freshRepo();
    const a = await putWorry(repo, '내일 발표', 'home');
    const b = await putWorry(repo, '병원 결과', 'home');
    const c = await putWorry(repo, '집 계약', 'home');
    assert.ok(a);
    assert.ok(b);
    assert.ok(c);

    const [wa, wb, wc] = await repo.listWorries('stored');
    assert.equal(await resolveRelease(repo, wa, NOW), true);
    assert.equal((await resolveAction(repo, wb, '결과 나오면 전화하기', NOW)).saved, true);
    assert.equal(await resolveCarry(repo, wc, NOW), true);

    const stored = await repo.listWorries('stored');
    assert.deepEqual(stored.map((w) => w.id), [c.id]);
    assert.equal(stored[0].carried_count, 1);
    assert.equal(stored[0].held_at, NOW.toISOString());

    const resolved = await repo.listResolvedWorries(10);
    assert.deepEqual(resolved.map((w) => w.status).sort(), ['actioned', 'released']);
    assert.equal((await repo.getWorry(b.id))?.action_text, '결과 나오면 전화하기');
  });
});

describe('하루 한 줄: 매듭 하루 1개', () => {
  test('같은 날(지역 시간)에는 다시 주지 않는다', () => {
    const morning = new Date(2026, 11, 7, 0, 5).toISOString();
    assert.equal(canGrantUnloadKnot(null, NOW), true);
    assert.equal(canGrantUnloadKnot(morning, NOW), false);
    assert.equal(canGrantUnloadKnot(morning, new Date(2026, 11, 8, 0, 1)), true);
  });

  test('저장소 흐름: 두 번째 기록은 저장되지만 매듭은 없다', async () => {
    const repo = await freshRepo();
    const now = new Date();
    const first = await saveUnload(repo, '메일 답장', false, now);
    const second = await saveUnload(repo, '빨래 개기', false, now);
    assert.equal(first?.knotGranted, true);
    assert.equal(second?.knotGranted, false);
    assert.ok((await repo.getUnloadEntry(first!.id))?.knot_id);
    assert.equal((await repo.getUnloadEntry(second!.id))?.knot_id, null);
    const rows = await repo.listSessionsWithMood(10);
    assert.deepEqual(rows.map((r) => [r.session.tool, r.session.completed]), [['unload', 1]]);
  });

  test('매듭(unload) 세션은 진정 도구 통계에 섞이지 않는다', async () => {
    const repo = await freshRepo();
    await saveUnload(repo, '메일 답장', false);
    assert.equal((await repo.getStats()).totalSessions, 0);
  });
});

describe('하루 한 줄 → 보관함 이동', () => {
  test('걱정 표현이 있으면 이동을 제안한다', async () => {
    const repo = await freshRepo();
    assert.equal(looksLikeWorry('내일 면접 망하면 어떡하지'), true);
    assert.equal(looksLikeWorry('빨래 개기'), false);
    assert.equal((await saveUnload(repo, '면접이 너무 걱정 돼', false))?.suggestWorry, true);
    assert.equal((await saveUnload(repo, '빨래 개기', false))?.suggestWorry, false);
    assert.equal((await saveUnload(repo, '빨래 개기', true))?.suggestWorry, true, '"이건 걱정이에요" 토글');
  });

  test('수락하면 worries 에 source=unload 로 복사하고 연결한다 (두 번 눌러도 하나)', async () => {
    const repo = await freshRepo();
    const saved = await saveUnload(repo, '면접 걱정', false);
    const worryId = await moveUnloadToWorry(repo, saved!.id);
    assert.ok(worryId);
    assert.equal(await moveUnloadToWorry(repo, saved!.id), worryId);

    const w = await repo.getWorry(worryId!);
    assert.equal(w?.source, 'unload');
    assert.equal(w?.text, '면접 걱정');
    assert.equal(w?.status, 'stored');
    assert.equal((await repo.getUnloadEntry(saved!.id))?.moved_to_worry_id, worryId);
    assert.equal((await repo.listWorries('stored')).length, 1);
  });
});

describe('contentFilter', () => {
  test('위험 신호: 띄어쓰기가 달라도 잡는다', () => {
    assert.equal(filterText('그냥 다 끝내고 싶다').risk, true);
    assert.equal(filterText('죽 고 싶 어').risk, true);
    assert.equal(filterText('내일 발표 걱정').risk, false);
  });

  test('개인정보는 가려서 저장한다', () => {
    const r = filterText('엄마 번호 010-1234-5678, 메일 hong@example.com, 900101-1234567');
    assert.equal(r.text, '엄마 번호 010-****-****, 메일 h***@example.com, ******-*******');
    assert.deepEqual([...r.masked].sort(), ['email', 'phone', 'rrn']);
    assert.equal(filterText('01012345678로 연락').text, '010********로 연락');
  });

  const RISKY = '연락처 010-9876-5432 남기고 사라지고 싶어';

  test('걱정 넣기 경로에 적용된다', async () => {
    const repo = await freshRepo();
    const r = await putWorry(repo, RISKY, 'home');
    assert.equal(r?.filter.risk, true, '위험 신호를 화면에 알린다');
    const stored = await repo.getWorry(r!.id);
    assert.ok(stored, '위험 신호여도 저장은 한다');
    assert.equal(stored.text.includes('9876'), false, '개인정보는 가려서 저장');
  });

  test('하루 한 줄 경로에 적용된다', async () => {
    const repo = await freshRepo();
    const r = await saveUnload(repo, RISKY, false);
    assert.equal(r?.filter.risk, true);
    const entry = await repo.getUnloadEntry(r!.id);
    assert.ok(entry);
    assert.equal(entry.text.includes('9876'), false);
  });

  test('할 수 있는 일 입력에도 적용된다', async () => {
    const repo = await freshRepo();
    await putWorry(repo, '발표', 'home');
    const [w] = await repo.listWorries('stored');
    const r = await resolveAction(repo, w, '팀장님 010-1111-2222 에게 묻기', NOW);
    assert.equal((await repo.getWorry(w.id))?.action_text, '팀장님 010-****-**** 에게 묻기');
    assert.equal(r.filter.risk, false);
  });

  test('빈 글은 저장하지 않는다', async () => {
    const repo = await freshRepo();
    assert.equal(await putWorry(repo, '   ', 'home'), null);
    assert.equal(await saveUnload(repo, '', false), null);
    assert.equal((await repo.listWorries('stored')).length, 0);
  });
});
