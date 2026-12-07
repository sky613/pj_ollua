import * as SQLite from 'expo-sqlite';

import type { MoodLevel } from '@/config/mood';
import { drawKnotId, earnsKnot, KNOT_COLLECTION_SIZE } from '@/lib/knotCollection';

import {
  DEFAULT_SETTINGS,
  type EventRow,
  type KnotAwardRow,
  type MoodCheckRow,
  type Repo,
  type SavedMethodRow,
  type SessionRow,
  type SessionWithMood,
  type Settings,
  type Stats,
  type UnloadEntryRow,
  type WorryRow,
  type WorrySource,
  type WorryStatus,
} from './types';
import { computeStats } from './stats';

// 이름 변경 후에도 기존 기기의 기록을 이어 쓰도록 파일명은 유지한다.
const DB_NAME = 'shimpyo.db';
const SCHEMA_VERSION = 3;

/**
 * 암호화(SQLCipher)는 2단계에서 config plugin 으로 켠다.
 * 그때 expo-secure-store 에 보관한 키로 PRAGMA key 를 실행하면 된다.
 */
export class SqliteRepo implements Repo {
  private db: SQLite.SQLiteDatabase | null = null;
  private completionQueue: Promise<void> = Promise.resolve();
  private random: () => number;

  constructor(random: () => number = Math.random) {
    this.random = random;
  }

  private get conn(): SQLite.SQLiteDatabase {
    if (!this.db) throw new Error('database not initialized');
    return this.db;
  }

  async init() {
    if (this.db) return;
    const db = await SQLite.openDatabaseAsync(DB_NAME);
    await db.execAsync('PRAGMA journal_mode = WAL;');
    const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
    const version = row?.user_version ?? 0;
    if (version < 1) {
      await db.execAsync(`
        CREATE TABLE IF NOT EXISTS sessions (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          tool TEXT NOT NULL,
          variant TEXT NOT NULL,
          duration_sec INTEGER NOT NULL,
          completed INTEGER NOT NULL DEFAULT 0,
          started_at TEXT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS mood_checks (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          created_at TEXT NOT NULL,
          level INTEGER NOT NULL,
          context TEXT NOT NULL,
          session_id INTEGER REFERENCES sessions(id)
        );
        CREATE INDEX IF NOT EXISTS idx_mood_session ON mood_checks(session_id, context);
        CREATE TABLE IF NOT EXISTS saved_methods (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          title TEXT NOT NULL,
          note TEXT NOT NULL DEFAULT '',
          created_at TEXT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS settings (
          key TEXT PRIMARY KEY,
          value TEXT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS events (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT NOT NULL,
          payload TEXT NOT NULL,
          created_at TEXT NOT NULL
        );
      `);
      await db.execAsync('PRAGMA user_version = 1');
    }
    if (version < 2) {
      // 걱정 보관함 · 하루 한 줄 비우기. 매듭은 sessions(tool='unload') 행이다
      await db.execAsync(`
        CREATE TABLE IF NOT EXISTS worries (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          text TEXT NOT NULL,
          created_at TEXT NOT NULL,
          status TEXT NOT NULL DEFAULT 'stored',
          action_text TEXT,
          carried_count INTEGER NOT NULL DEFAULT 0,
          source TEXT NOT NULL,
          resolved_at TEXT,
          held_at TEXT NOT NULL
        );
        CREATE INDEX IF NOT EXISTS idx_worries_status ON worries(status, created_at);
        CREATE TABLE IF NOT EXISTS unload_entries (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          text TEXT NOT NULL,
          created_at TEXT NOT NULL,
          moved_to_worry_id INTEGER REFERENCES worries(id),
          knot_id INTEGER REFERENCES sessions(id)
        );
        PRAGMA user_version = 2;
      `);
    }
    if (version < 3) {
      await db.withTransactionAsync(async () => {
        await db.execAsync(`
          CREATE TABLE IF NOT EXISTS knot_awards (
            design_id INTEGER PRIMARY KEY CHECK (design_id BETWEEN 1 AND ${KNOT_COLLECTION_SIZE}),
            session_id INTEGER NOT NULL UNIQUE REFERENCES sessions(id),
            acquired_at TEXT NOT NULL
          );
          PRAGMA user_version = ${SCHEMA_VERSION};
        `);
      });
    }
    this.db = db;
  }

  async createSession(input: { tool: SessionRow['tool']; variant: string; durationSec: number }) {
    const r = await this.conn.runAsync(
      'INSERT INTO sessions (tool, variant, duration_sec, completed, started_at) VALUES (?, ?, ?, 0, ?)',
      input.tool,
      input.variant,
      input.durationSec,
      new Date().toISOString(),
    );
    return r.lastInsertRowId;
  }

  completeSession(id: number, completed: boolean): Promise<void> {
    // 같은 연결의 동시 완료도 순서대로 처리한다. 완료와 추첨은 함께 성공하거나 되돌아간다.
    const task = this.completionQueue.then(async () => {
      if (!completed) return;
      await this.conn.withExclusiveTransactionAsync(async (tx) => {
        const session = await tx.getFirstAsync<SessionRow>('SELECT * FROM sessions WHERE id = ?', id);
        if (!session || session.completed) return;
        if (earnsKnot(session.tool)) {
          const owned = await tx.getAllAsync<{ design_id: number }>('SELECT design_id FROM knot_awards');
          const designId = drawKnotId(owned.map((a) => a.design_id), this.random);
          if (designId !== null) {
            await tx.runAsync('INSERT INTO knot_awards (design_id, session_id, acquired_at) VALUES (?, ?, ?)', designId, id, new Date().toISOString());
          }
        }
        await tx.runAsync('UPDATE sessions SET completed = 1 WHERE id = ?', id);
      });
    });
    this.completionQueue = task.catch(() => {});
    return task;
  }

  async listKnotAwards(): Promise<KnotAwardRow[]> {
    return this.conn.getAllAsync<KnotAwardRow>('SELECT * FROM knot_awards ORDER BY acquired_at DESC, session_id DESC');
  }

  async getKnotAward(sessionId: number): Promise<KnotAwardRow | null> {
    return this.conn.getFirstAsync<KnotAwardRow>('SELECT * FROM knot_awards WHERE session_id = ?', sessionId);
  }

  async lastSessionAt(tool: SessionRow['tool']) {
    const row = await this.conn.getFirstAsync<{ at: string | null }>('SELECT MAX(started_at) AS at FROM sessions WHERE tool = ?', tool);
    return row?.at ?? null;
  }

  async addWorry(input: { text: string; source: WorrySource }) {
    const now = new Date().toISOString();
    const r = await this.conn.runAsync(
      "INSERT INTO worries (text, created_at, status, carried_count, source, held_at) VALUES (?, ?, 'stored', 0, ?, ?)",
      input.text,
      now,
      input.source,
      now,
    );
    return r.lastInsertRowId;
  }

  async getWorry(id: number) {
    return this.conn.getFirstAsync<WorryRow>('SELECT * FROM worries WHERE id = ?', id);
  }

  async listWorries(status: WorryStatus) {
    return this.conn.getAllAsync<WorryRow>('SELECT * FROM worries WHERE status = ? ORDER BY created_at, id', status);
  }

  async listResolvedWorries(limit: number) {
    return this.conn.getAllAsync<WorryRow>(
      "SELECT * FROM worries WHERE status != 'stored' ORDER BY resolved_at DESC, id DESC LIMIT ?",
      limit,
    );
  }

  async updateWorry(id: number, patch: Partial<Pick<WorryRow, 'status' | 'action_text' | 'carried_count' | 'held_at' | 'resolved_at'>>) {
    // 컬럼 이름은 타입으로 정해진 키만 들어온다
    const entries = Object.entries(patch).filter(([, v]) => v !== undefined);
    if (!entries.length) return;
    await this.conn.runAsync(
      `UPDATE worries SET ${entries.map(([k]) => `${k} = ?`).join(', ')} WHERE id = ?`,
      ...entries.map(([, v]) => v as string | number | null),
      id,
    );
  }

  async addUnloadEntry(input: { text: string; knotId: number | null }) {
    const r = await this.conn.runAsync(
      'INSERT INTO unload_entries (text, created_at, knot_id) VALUES (?, ?, ?)',
      input.text,
      new Date().toISOString(),
      input.knotId,
    );
    return r.lastInsertRowId;
  }

  async getUnloadEntry(id: number) {
    return this.conn.getFirstAsync<UnloadEntryRow>('SELECT * FROM unload_entries WHERE id = ?', id);
  }

  async setUnloadMovedToWorry(entryId: number, worryId: number) {
    await this.conn.runAsync('UPDATE unload_entries SET moved_to_worry_id = ? WHERE id = ?', worryId, entryId);
  }

  async listSessionsWithMood(limit: number): Promise<SessionWithMood[]> {
    const rows = await this.conn.getAllAsync<SessionRow & { before: number | null; after: number | null }>(
      `SELECT s.*,
         (SELECT level FROM mood_checks m WHERE m.session_id = s.id AND m.context = 'before' ORDER BY m.id DESC LIMIT 1) AS before,
         (SELECT level FROM mood_checks m WHERE m.session_id = s.id AND m.context = 'after' ORDER BY m.id DESC LIMIT 1) AS after
       FROM sessions s ORDER BY s.started_at DESC LIMIT ?`,
      limit,
    );
    return rows.map(({ before, after, ...session }) => ({
      session,
      before: (before as MoodLevel | null) ?? null,
      after: (after as MoodLevel | null) ?? null,
    }));
  }

  async addMoodCheck(input: { level: MoodLevel; context: 'before' | 'after'; sessionId: number | null }) {
    const r = await this.conn.runAsync(
      'INSERT INTO mood_checks (created_at, level, context, session_id) VALUES (?, ?, ?, ?)',
      new Date().toISOString(),
      input.level,
      input.context,
      input.sessionId,
    );
    return r.lastInsertRowId;
  }

  async attachMoodCheckToSession(checkId: number, sessionId: number) {
    await this.conn.runAsync('UPDATE mood_checks SET session_id = ? WHERE id = ?', sessionId, checkId);
  }

  async listSavedMethods() {
    return this.conn.getAllAsync<SavedMethodRow>('SELECT * FROM saved_methods ORDER BY created_at DESC');
  }

  async addSavedMethod(input: { title: string; note: string }) {
    const r = await this.conn.runAsync(
      'INSERT INTO saved_methods (title, note, created_at) VALUES (?, ?, ?)',
      input.title,
      input.note,
      new Date().toISOString(),
    );
    return r.lastInsertRowId;
  }

  async deleteSavedMethod(id: number) {
    await this.conn.runAsync('DELETE FROM saved_methods WHERE id = ?', id);
  }

  async getSettings(): Promise<Settings> {
    const rows = await this.conn.getAllAsync<{ key: string; value: string }>('SELECT key, value FROM settings');
    const out: Settings = { ...DEFAULT_SETTINGS };
    for (const row of rows) {
      try {
        (out as unknown as Record<string, unknown>)[row.key] = JSON.parse(row.value);
      } catch {
        // skip
      }
    }
    return out;
  }

  async updateSettings(patch: Partial<Settings>) {
    await this.conn.withTransactionAsync(async () => {
      for (const [key, value] of Object.entries(patch)) {
        await this.conn.runAsync(
          'INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value',
          key,
          JSON.stringify(value),
        );
      }
    });
    return this.getSettings();
  }

  async logEvent(name: string, payload: Record<string, unknown>) {
    await this.conn.runAsync(
      'INSERT INTO events (name, payload, created_at) VALUES (?, ?, ?)',
      name,
      JSON.stringify(payload),
      new Date().toISOString(),
    );
  }

  async getStats(): Promise<Stats> {
    const sessions = await this.conn.getAllAsync<SessionRow>('SELECT * FROM sessions');
    const moods = await this.conn.getAllAsync<MoodCheckRow>('SELECT * FROM mood_checks');
    const events = await this.conn.getAllAsync<EventRow>("SELECT * FROM events WHERE name = 'tool_started'");
    return computeStats(sessions, moods, events);
  }
}
