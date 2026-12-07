import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { describe, test } from 'node:test';

import { MemoryRepo } from '../src/db/memoryRepo';
import type { Repo } from '../src/db/types';
import { resetDatabase } from './support/sqliteAdapter';

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === 'expo-sqlite') return { url: new URL('./support/sqliteAdapter.ts', import.meta.url).href, shortCircuit: true };
    return nextResolve(specifier, context);
  },
});
const { SqliteRepo } = await import('../src/db/sqliteRepo');

for (const storage of ['memory', 'sqlite'] as const) {
  describe(`${storage}: 완료와 매듭 지급`, () => {
    async function fresh(random = () => 0): Promise<Repo> {
      resetDatabase();
      const repo = storage === 'memory' ? new MemoryRepo(random) : new SqliteRepo(random);
      await repo.init();
      return repo;
    }
    const start = (repo: Repo) => repo.createSession({ tool: 'breath', variant: 'relax35:60', durationSec: 60 });

    test('중단은 지급하지 않고 완료는 한 번만 지급한다', async () => {
      const repo = await fresh();
      const id = await start(repo);
      await repo.completeSession(id, false);
      assert.equal(await repo.getKnotAward(id), null);
      await Promise.all([repo.completeSession(id, true), repo.completeSession(id, true)]);
      const award = await repo.getKnotAward(id);
      assert.equal(award?.design_id, 1);
      await repo.completeSession(id, false);
      assert.deepEqual(await repo.getKnotAward(id), award);
      assert.equal((await repo.listSessionsWithMood(1))[0].session.completed, 1);
      assert.equal((await repo.listKnotAwards()).length, 1);
    });

    test('동시 완료도 서로 다른 무늬를 받고 100종 이후에는 기록만 남는다', async () => {
      const repo = await fresh();
      const ids = await Promise.all(Array.from({ length: 102 }, () => start(repo)));
      await Promise.all(ids.map((id) => repo.completeSession(id, true)));
      const awards = await repo.listKnotAwards();
      assert.equal(awards.length, 100);
      assert.equal(new Set(awards.map((a) => a.design_id)).size, 100);
      assert.equal(new Set(awards.map((a) => a.session_id)).size, 100);
      assert.equal((await repo.listSessionsWithMood(102)).filter((s) => s.session.completed).length, 102);
      assert.equal(await repo.getKnotAward(ids[101]), null);
    });

    test('다시 조회해도 같은 무늬이고 곤지곤지에는 지급하지 않는다', async () => {
      const repo = await fresh(() => 0.99);
      const id = await start(repo);
      await repo.completeSession(id, true);
      assert.equal((await repo.getKnotAward(id))?.design_id, 100);
      const old = await repo.createSession({ tool: 'gonji', variant: 'old', durationSec: 60 });
      await repo.completeSession(old, true);
      await repo.completeSession(-1, true);
      assert.equal((await repo.listKnotAwards()).length, 1);
      if (storage === 'sqlite') {
        const reopened = new SqliteRepo();
        await reopened.init();
        assert.deepEqual(await reopened.getKnotAward(id), await repo.getKnotAward(id));
      }
    });

    test('지급 실패 시 완료도 되돌아가며 재시도할 수 있다', async () => {
      let fail = true;
      const repo = await fresh(() => { if (fail) throw new Error('추첨 실패'); return 0; });
      const id = await start(repo);
      await assert.rejects(repo.completeSession(id, true), /추첨 실패/);
      assert.equal((await repo.listSessionsWithMood(1))[0].session.completed, 0);
      assert.equal((await repo.listKnotAwards()).length, 0);
      fail = false;
      await repo.completeSession(id, true);
      assert.equal((await repo.getKnotAward(id))?.design_id, 1);
    });
  });
}

test('SQLite v2 기록을 보존하고 기존 완료에는 소급 지급하지 않는다', async () => {
  const db = resetDatabase();
  db.exec(`CREATE TABLE sessions (id INTEGER PRIMARY KEY, tool TEXT, variant TEXT, duration_sec INTEGER, completed INTEGER, started_at TEXT);
    INSERT INTO sessions VALUES (1, 'breath', 'relax46:60', 60, 1, '2026-12-01T00:00:00Z');
    PRAGMA user_version = 2;`);
  const repo = new SqliteRepo();
  await repo.init();
  await repo.completeSession(1, true);
  assert.equal((db.prepare('SELECT completed FROM sessions WHERE id = 1').get())?.completed, 1);
  assert.deepEqual(await repo.listKnotAwards(), []);
  assert.equal((db.prepare('PRAGMA user_version').get())?.user_version, 3);
});
