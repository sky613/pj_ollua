import assert from 'node:assert/strict';
import { afterEach, describe, test } from 'node:test';

import { planReminders } from '@/lib/reminderPlan';
import {
  formatOpenAt,
  isLateOpenTime,
  isUnlocked,
  lastOpenAt,
  nextOpenAt,
  shiftHm,
  shouldNotifyOpen,
  summarizeLock,
  unlocksAt,
} from '@/lib/worryLock';

const ORIGINAL_TZ = process.env.TZ;
afterEach(() => {
  process.env.TZ = ORIGINAL_TZ;
});

/** 지역 시간 Date (TZ 를 바꾼 뒤에 만들어야 한다) */
const at = (y: number, mo: number, d: number, h: number, mi = 0) => new Date(y, mo - 1, d, h, mi);

describe('잠금: 열림 시간 전/후', () => {
  test('열림 시간 전에 넣은 걱정은 그날 열림 시간 전까지 잠기고, 지나면 열린다', () => {
    process.env.TZ = 'Asia/Seoul';
    const put = at(2026, 12, 7, 10);
    assert.equal(isUnlocked(put, at(2026, 12, 7, 17, 59), '18:00'), false);
    assert.equal(isUnlocked(put, at(2026, 12, 7, 18, 0), '18:00'), true, '열림 시각 정각부터 열린다');
    assert.equal(isUnlocked(put, at(2026, 12, 8, 9), '18:00'), true, '다음 열림 전까지 언제든 열 수 있다');
  });

  test('열림 시간 뒤에 넣은 걱정은 다음 날 열림 시간까지 잠긴다', () => {
    process.env.TZ = 'Asia/Seoul';
    const put = at(2026, 12, 7, 19);
    assert.equal(isUnlocked(put, at(2026, 12, 7, 23), '18:00'), false);
    assert.equal(isUnlocked(put, at(2026, 12, 8, 17, 59), '18:00'), false);
    assert.equal(isUnlocked(put, at(2026, 12, 8, 18), '18:00'), true);
    assert.deepEqual(unlocksAt(put, '18:00'), at(2026, 12, 8, 18));
  });

  test('summarizeLock 은 열린 것과 잠긴 개수, 다음 열림 시간을 나눈다', () => {
    process.env.TZ = 'Asia/Seoul';
    const now = at(2026, 12, 7, 20);
    const rows = [
      { id: 1, held_at: at(2026, 12, 7, 9).toISOString() },
      { id: 2, held_at: at(2026, 12, 7, 19).toISOString() },
    ];
    const s = summarizeLock(rows, now, '18:00');
    assert.deepEqual(s.open.map((r) => r.id), [1]);
    assert.equal(s.lockedCount, 1);
    assert.deepEqual(s.nextOpen, at(2026, 12, 8, 18));
  });
});

describe('잠금: 날짜 넘어감', () => {
  test('자정이 지나도 마지막 열림은 어제 열림 시각이다', () => {
    process.env.TZ = 'Asia/Seoul';
    const now = at(2026, 12, 8, 0, 30);
    assert.deepEqual(lastOpenAt(now, '18:00'), at(2026, 12, 7, 18));
    assert.deepEqual(nextOpenAt(now, '18:00'), at(2026, 12, 8, 18));
    assert.equal(isUnlocked(at(2026, 12, 7, 23), now, '18:00'), false, '어제 밤에 넣은 걱정은 아직 잠김');
    assert.equal(isUnlocked(at(2026, 12, 7, 17), now, '18:00'), true);
  });

  test('월말·연말을 넘어가도 다음 열림이 맞다', () => {
    process.env.TZ = 'Asia/Seoul';
    assert.deepEqual(nextOpenAt(at(2026, 12, 31, 21), '18:00'), at(2027, 1, 1, 18));
    assert.deepEqual(lastOpenAt(at(2027, 3, 1, 1), '18:00'), at(2027, 2, 28, 18));
  });

  test('자정 근처 열림 시간(00:30)', () => {
    process.env.TZ = 'Asia/Seoul';
    const put = at(2026, 12, 7, 23, 50);
    assert.equal(isUnlocked(put, at(2026, 12, 8, 0, 29), '00:30'), false);
    assert.equal(isUnlocked(put, at(2026, 12, 8, 0, 30), '00:30'), true);
  });
});

describe('잠금: 시간대', () => {
  test('열림 시간은 기기 시간대의 벽시계 기준이다', () => {
    // 같은 순간(UTC 09:30)이 서울에서는 18:30(열림 뒤), 뉴욕에서는 04:30(열림 전)
    const instant = new Date(Date.UTC(2026, 11, 7, 9, 30));
    const putUtc = new Date(Date.UTC(2026, 11, 7, 0, 0)); // 서울 09:00, 뉴욕 전날 19:00

    process.env.TZ = 'Asia/Seoul';
    assert.equal(isUnlocked(putUtc, instant, '18:00'), true);

    process.env.TZ = 'America/New_York';
    assert.equal(isUnlocked(putUtc, instant, '18:00'), false);
    assert.equal(nextOpenAt(instant, '18:00').getHours(), 18);
  });

  test('서머타임 전환일에도 열림 시각은 벽시계 18:00 이다', () => {
    process.env.TZ = 'America/New_York';
    // 2026-03-08 02:00 에 서머타임 시작
    const open = nextOpenAt(at(2026, 3, 8, 1), '18:00');
    assert.equal(open.getHours(), 18);
    assert.equal(open.getDate(), 8);
  });
});

describe('알림', () => {
  const base = { worryOpenTime: '18:00', unloadReminderEnabled: false, unloadReminderTime: '22:00' };

  test('보관함이 비어 있으면 열림 알림을 보내지 않는다', () => {
    assert.equal(shouldNotifyOpen(0), false);
    assert.equal(shouldNotifyOpen(1), true);
    assert.deepEqual(planReminders({ ...base, storedCount: 0, now: new Date() }), []);
  });

  test('걱정이 있으면 다음 열림 시각에 1회 예약한다', () => {
    process.env.TZ = 'Asia/Seoul';
    const plan = planReminders({ ...base, storedCount: 2, now: at(2026, 12, 7, 19) });
    assert.equal(plan.length, 1);
    assert.equal(plan[0].id, 'worry-open');
    assert.deepEqual(plan[0].kind === 'date' && plan[0].date, at(2026, 12, 8, 18));
  });

  test('하루 한 줄 알림은 켰을 때만, 정한 시각에 매일', () => {
    const plan = planReminders({ ...base, unloadReminderEnabled: true, unloadReminderTime: '22:30', storedCount: 0, now: new Date() });
    assert.deepEqual(plan, [{ id: 'unload-reminder', kind: 'daily', hour: 22, minute: 30, url: '/unload' }]);
  });
});

describe('열림 시간 설정', () => {
  test('21:30 이후는 늦은 시간 안내 (막지는 않음)', () => {
    assert.equal(isLateOpenTime('18:00'), false);
    assert.equal(isLateOpenTime('21:00'), false);
    assert.equal(isLateOpenTime('21:30'), true);
    assert.equal(isLateOpenTime('23:30'), true);
    assert.equal(isLateOpenTime('01:00'), true);
    assert.equal(isLateOpenTime('07:00'), false);
  });

  test('30분 단위로 돌고 하루를 넘으면 반대쪽으로', () => {
    assert.equal(shiftHm('18:00', 30), '18:30');
    assert.equal(shiftHm('23:30', 30), '00:00');
    assert.equal(shiftHm('00:00', -30), '23:30');
  });

  test('저장 후 문구용 표기', () => {
    process.env.TZ = 'Asia/Seoul';
    const now = at(2026, 12, 7, 10);
    assert.equal(formatOpenAt(nextOpenAt(now, '18:00'), now, '18:00'), '오늘 저녁 6시');
    const late = at(2026, 12, 7, 19);
    assert.equal(formatOpenAt(nextOpenAt(late, '18:30'), late, '18:30'), '내일 저녁 6시 30분');
  });
});
