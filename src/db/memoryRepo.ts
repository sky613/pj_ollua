import type { MoodLevel } from '@/config/mood';
import { drawKnotId, earnsKnot } from '@/lib/knotCollection';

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

/**
 * 웹 미리보기와 테스트용 메모리 저장소.
 * 네이티브에서는 sqliteRepo 가 쓰인다.
 */
export class MemoryRepo implements Repo {
  private sessions: SessionRow[] = [];
  private moods: MoodCheckRow[] = [];
  private saved: SavedMethodRow[] = [];
  private events: EventRow[] = [];
  private worries: WorryRow[] = [];
  private unloads: UnloadEntryRow[] = [];
  private settings: Settings = { ...DEFAULT_SETTINGS };
  private seq = 0;
  private awards: KnotAwardRow[] = [];
  private random: () => number;

  constructor(random: () => number = Math.random) {
    this.random = random;
  }

  async init() {}

  async createSession(input: { tool: SessionRow['tool']; variant: string; durationSec: number }) {
    const id = ++this.seq;
    this.sessions.push({
      id,
      tool: input.tool,
      variant: input.variant,
      duration_sec: input.durationSec,
      completed: 0,
      started_at: new Date().toISOString(),
    });
    return id;
  }

  async completeSession(id: number, completed: boolean) {
    const s = this.sessions.find((x) => x.id === id);
    if (!s || s.completed || !completed) return;
    const designId = earnsKnot(s.tool) ? drawKnotId(this.awards.map((a) => a.design_id), this.random) : null;
    if (designId !== null) this.awards.push({ design_id: designId, session_id: id, acquired_at: new Date().toISOString() });
    s.completed = 1;
  }

  async listKnotAwards(): Promise<KnotAwardRow[]> {
    return [...this.awards].reverse().map((a) => ({ ...a }));
  }

  async getKnotAward(sessionId: number): Promise<KnotAwardRow | null> {
    const award = this.awards.find((a) => a.session_id === sessionId);
    return award ? { ...award } : null;
  }

  async lastSessionAt(tool: SessionRow['tool']) {
    const times = this.sessions.filter((s) => s.tool === tool).map((s) => s.started_at);
    return times.length ? times.sort().at(-1)! : null;
  }

  async addWorry(input: { text: string; source: WorrySource }) {
    const id = ++this.seq;
    const now = new Date().toISOString();
    this.worries.push({
      id,
      text: input.text,
      created_at: now,
      status: 'stored',
      action_text: null,
      carried_count: 0,
      source: input.source,
      resolved_at: null,
      held_at: now,
    });
    return id;
  }

  async getWorry(id: number) {
    const w = this.worries.find((x) => x.id === id);
    return w ? { ...w } : null;
  }

  async listWorries(status: WorryStatus) {
    return this.worries
      .filter((w) => w.status === status)
      .sort((a, b) => a.created_at.localeCompare(b.created_at) || a.id - b.id)
      .map((w) => ({ ...w }));
  }

  async listResolvedWorries(limit: number) {
    return this.worries
      .filter((w) => w.status !== 'stored')
      .sort((a, b) => (b.resolved_at ?? '').localeCompare(a.resolved_at ?? '') || b.id - a.id)
      .slice(0, limit)
      .map((w) => ({ ...w }));
  }

  async updateWorry(id: number, patch: Partial<Pick<WorryRow, 'status' | 'action_text' | 'carried_count' | 'held_at' | 'resolved_at'>>) {
    const w = this.worries.find((x) => x.id === id);
    if (w) Object.assign(w, patch);
  }

  async addUnloadEntry(input: { text: string; knotId: number | null }) {
    const id = ++this.seq;
    this.unloads.push({ id, text: input.text, created_at: new Date().toISOString(), moved_to_worry_id: null, knot_id: input.knotId });
    return id;
  }

  async getUnloadEntry(id: number) {
    const e = this.unloads.find((x) => x.id === id);
    return e ? { ...e } : null;
  }

  async setUnloadMovedToWorry(entryId: number, worryId: number) {
    const e = this.unloads.find((x) => x.id === entryId);
    if (e) e.moved_to_worry_id = worryId;
  }

  async listSessionsWithMood(limit: number): Promise<SessionWithMood[]> {
    return [...this.sessions]
      .sort((a, b) => b.started_at.localeCompare(a.started_at))
      .slice(0, limit)
      .map((session) => ({
        session,
        before: this.moods.find((m) => m.session_id === session.id && m.context === 'before')?.level ?? null,
        after: this.moods.find((m) => m.session_id === session.id && m.context === 'after')?.level ?? null,
      }));
  }

  async addMoodCheck(input: { level: MoodLevel; context: 'before' | 'after'; sessionId: number | null }) {
    const id = ++this.seq;
    this.moods.push({
      id,
      created_at: new Date().toISOString(),
      level: input.level,
      context: input.context,
      session_id: input.sessionId,
    });
    return id;
  }

  async attachMoodCheckToSession(checkId: number, sessionId: number) {
    const m = this.moods.find((x) => x.id === checkId);
    if (m) m.session_id = sessionId;
  }

  async listSavedMethods() {
    return [...this.saved].sort((a, b) => b.created_at.localeCompare(a.created_at));
  }

  async addSavedMethod(input: { title: string; note: string }) {
    const id = ++this.seq;
    this.saved.push({ id, title: input.title, note: input.note, created_at: new Date().toISOString() });
    return id;
  }

  async deleteSavedMethod(id: number) {
    this.saved = this.saved.filter((s) => s.id !== id);
  }

  async getSettings() {
    return { ...this.settings };
  }

  async updateSettings(patch: Partial<Settings>) {
    this.settings = { ...this.settings, ...patch };
    return { ...this.settings };
  }

  async logEvent(name: string, payload: Record<string, unknown>) {
    this.events.push({ id: ++this.seq, name, payload: JSON.stringify(payload), created_at: new Date().toISOString() });
  }

  async getStats(): Promise<Stats> {
    return computeStats(this.sessions, this.moods, this.events);
  }
}
