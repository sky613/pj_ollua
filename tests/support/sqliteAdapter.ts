// Expo 브리지를 대신해 같은 SQL을 Node 내장 SQLite에서 실행한다.
import { DatabaseSync, type SQLInputValue } from 'node:sqlite';

let database = new DatabaseSync(':memory:');

interface TestConnection {
  execAsync(sql: string): Promise<void>;
  getFirstAsync<T>(sql: string, ...params: SQLInputValue[]): Promise<T | null>;
  getAllAsync<T>(sql: string, ...params: SQLInputValue[]): Promise<T[]>;
  runAsync(sql: string, ...params: SQLInputValue[]): Promise<{ lastInsertRowId: number; changes: number }>;
  withTransactionAsync(task: () => Promise<void>): Promise<void>;
  withExclusiveTransactionAsync(task: (tx: TestConnection) => Promise<void>): Promise<void>;
}

export function resetDatabase() {
  database.close();
  database = new DatabaseSync(':memory:');
  return database;
}

export async function openDatabaseAsync() {
  const db = database;
  const connection: TestConnection = {
    async execAsync(sql: string) { db.exec(sql); },
    async getFirstAsync<T>(sql: string, ...params: SQLInputValue[]): Promise<T | null> {
      return (db.prepare(sql).get(...params) as T | undefined) ?? null;
    },
    async getAllAsync<T>(sql: string, ...params: SQLInputValue[]): Promise<T[]> {
      return db.prepare(sql).all(...params) as T[];
    },
    async runAsync(sql: string, ...params: SQLInputValue[]) {
      const result = db.prepare(sql).run(...params);
      return { lastInsertRowId: Number(result.lastInsertRowid), changes: Number(result.changes) };
    },
    async withTransactionAsync(task: () => Promise<void>) {
      db.exec('BEGIN');
      try { await task(); db.exec('COMMIT'); } catch (error) { db.exec('ROLLBACK'); throw error; }
    },
    async withExclusiveTransactionAsync(task: (tx: TestConnection) => Promise<void>) {
      await connection.withTransactionAsync(() => task(connection));
    },
  };
  return connection;
}
