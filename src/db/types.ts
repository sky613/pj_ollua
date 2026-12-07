import type { MoodLevel } from '@/config/mood';
import type { ToolId } from '@/config/tools';
import { DEFAULT_UNLOAD_REMINDER_TIME, DEFAULT_WORRY_OPEN_TIME } from '@/config/worry';
import type { HapticStrength } from '@/haptics/haptics';

/** sessions.tool: 진정 도구 + 하루 한 줄 비우기 매듭(unload, 시간 없이 바로 완료) */
// 기존 곤지곤지 기록을 읽기 위해 저장소 타입에는 남겨 둔다.
export type SessionTool = ToolId | 'gonji' | 'unload';

export interface SessionRow {
  id: number;
  tool: SessionTool;
  variant: string;
  duration_sec: number;
  completed: 0 | 1;
  started_at: string;
}

/** v1 매듭의 고정 번호와 지급한 완료 기록. 원본 이미지는 저장하지 않는다. */
export interface KnotAwardRow {
  design_id: number;
  session_id: number;
  acquired_at: string;
}

export interface MoodCheckRow {
  id: number;
  created_at: string;
  level: MoodLevel;
  context: 'before' | 'after';
  session_id: number | null;
}

export interface SavedMethodRow {
  id: number;
  title: string;
  note: string;
  created_at: string;
}

export type WorryStatus = 'stored' | 'released' | 'actioned';
export type WorrySource = 'home' | 'widget' | 'unload';

export interface WorryRow {
  id: number;
  text: string;
  created_at: string;
  status: WorryStatus;
  action_text: string | null;
  carried_count: number;
  source: WorrySource;
  resolved_at: string | null;
  /** 잠금 기준 시각: 넣은 시각, 넘기면 넘긴 시각. 이 뒤에 오는 열림 시간부터 볼 수 있다 */
  held_at: string;
}

export interface UnloadEntryRow {
  id: number;
  text: string;
  created_at: string;
  moved_to_worry_id: number | null;
  /** 이 기록으로 받은 매듭(sessions.id, tool='unload'). 그날 이미 받았으면 null */
  knot_id: number | null;
}

export interface EventRow {
  id: number;
  name: string;
  payload: string;
  created_at: string;
}

/** 화면 테마. system 은 기기 설정을 따른다 */
export type ThemeMode = 'system' | 'light' | 'dark';

export interface Settings {
  /** 무음 모드 기본값 */
  silentDefault: boolean;
  /** 현재 무음 모드 (진정하기 탭 토글) */
  silentMode: boolean;
  hapticStrength: HapticStrength;
  themeMode: ThemeMode;
  /** 숨쉬기·곤지곤지·명상 화면의 3D 장면 */
  effects3d: boolean;
  gonjiStartBpm: number;
  gonjiEndBpm: number;
  onboardingDone: boolean;
  /** 명상 이어 듣기 위치 (초) */
  meditationProgress: Record<string, number>;
  /** 걱정 보관함 열림 시간 (HH:MM) */
  worryOpenTime: string;
  /** 하루 한 줄 비우기 알림 (기본 꺼짐) */
  unloadReminderEnabled: boolean;
  unloadReminderTime: string;
}

export const DEFAULT_SETTINGS: Settings = {
  silentDefault: true,
  silentMode: true,
  hapticStrength: 'normal',
  themeMode: 'system',
  effects3d: true,
  gonjiStartBpm: 80,
  gonjiEndBpm: 50,
  onboardingDone: false,
  meditationProgress: {},
  worryOpenTime: DEFAULT_WORRY_OPEN_TIME,
  unloadReminderEnabled: false,
  unloadReminderTime: DEFAULT_UNLOAD_REMINDER_TIME,
};

/** 나 탭에서 보여주는 세션 + 전후 기록 */
export interface SessionWithMood {
  session: SessionRow;
  before: MoodLevel | null;
  after: MoodLevel | null;
}

export interface Stats {
  totalSessions: number;
  completedSessions: number;
  completionRate: number | null;
  avgDelta: number | null;
  avgSecondsToStart: number | null;
}

export interface Repo {
  init(): Promise<void>;

  createSession(input: { tool: SessionTool; variant: string; durationSec: number }): Promise<number>;
  /** tool 의 가장 최근 세션 시작 시각 (없으면 null) */
  lastSessionAt(tool: SessionTool): Promise<string | null>;
  completeSession(id: number, completed: boolean): Promise<void>;
  listKnotAwards(): Promise<KnotAwardRow[]>;
  getKnotAward(sessionId: number): Promise<KnotAwardRow | null>;
  listSessionsWithMood(limit: number): Promise<SessionWithMood[]>;

  addMoodCheck(input: { level: MoodLevel; context: 'before' | 'after'; sessionId: number | null }): Promise<number>;
  attachMoodCheckToSession(checkId: number, sessionId: number): Promise<void>;

  listSavedMethods(): Promise<SavedMethodRow[]>;
  addSavedMethod(input: { title: string; note: string }): Promise<number>;
  deleteSavedMethod(id: number): Promise<void>;

  addWorry(input: { text: string; source: WorrySource }): Promise<number>;
  getWorry(id: number): Promise<WorryRow | null>;
  /** status 별, 넣은 순서(오래된 것 먼저) */
  listWorries(status: WorryStatus): Promise<WorryRow[]>;
  /** 정리한(released / actioned) 걱정, 최근 정리 순 */
  listResolvedWorries(limit: number): Promise<WorryRow[]>;
  updateWorry(id: number, patch: Partial<Pick<WorryRow, 'status' | 'action_text' | 'carried_count' | 'held_at' | 'resolved_at'>>): Promise<void>;

  addUnloadEntry(input: { text: string; knotId: number | null }): Promise<number>;
  getUnloadEntry(id: number): Promise<UnloadEntryRow | null>;
  setUnloadMovedToWorry(entryId: number, worryId: number): Promise<void>;

  getSettings(): Promise<Settings>;
  updateSettings(patch: Partial<Settings>): Promise<Settings>;

  logEvent(name: string, payload: Record<string, unknown>): Promise<void>;
  getStats(): Promise<Stats>;
}
