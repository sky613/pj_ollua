/**
 * 진정 도구 공통 상수. 박자, 길이, 패턴은 모두 여기서 조정한다.
 */
export type ToolId = 'breath' | 'meditation';

export const TOOL_LABELS: Record<ToolId, string> = {
  breath: '숨쉬기',
  meditation: '명상',
};

export const TOOL_DESCRIPTIONS: Record<ToolId, string> = {
  breath: '원을 따라 천천히 숨을 고르세요',
  meditation: '잔잔한 음악으로 마음을 가라앉혀요',
};

// ---------- 숨쉬기 ----------
export type BreathPhase = 'inhale' | 'holdIn' | 'exhale' | 'holdOut';

export interface BreathPatternStep {
  phase: BreathPhase;
  seconds: number;
}

export type BreathPatternId = 'relax35' | 'box' | 'calm367';

export interface BreathPattern {
  id: BreathPatternId;
  label: string;
  short: string;
  steps: BreathPatternStep[];
}

export const BREATH_PATTERNS: Record<BreathPatternId, BreathPattern> = {
  relax35: {
    id: 'relax35',
    label: '기본 3-5',
    short: '들숨 3초 · 날숨 5초',
    steps: [
      { phase: 'inhale', seconds: 3 },
      { phase: 'exhale', seconds: 5 },
    ],
  },
  box: {
    id: 'box',
    label: '박스 3-3-3-3',
    short: '들숨 · 멈춤 · 날숨 · 멈춤 각 3초',
    steps: [
      { phase: 'inhale', seconds: 3 },
      { phase: 'holdIn', seconds: 3 },
      { phase: 'exhale', seconds: 3 },
      { phase: 'holdOut', seconds: 3 },
    ],
  },
  calm367: {
    id: 'calm367',
    label: '3-6-7',
    short: '들숨 3초 · 멈춤 6초 · 날숨 7초',
    steps: [
      { phase: 'inhale', seconds: 3 },
      { phase: 'holdIn', seconds: 6 },
      { phase: 'exhale', seconds: 7 },
    ],
  },
};

export const DEFAULT_BREATH_PATTERN: BreathPatternId = 'relax35';
export const BREATH_DURATIONS_SEC = [60, 180] as const;
export const DEFAULT_BREATH_DURATION_SEC = 60;

export const BREATH_PHASE_LABELS: Record<BreathPhase, string> = {
  inhale: '들이쉬세요',
  holdIn: '잠시 멈춰요',
  exhale: '내쉬세요',
  holdOut: '잠시 멈춰요',
};

// ---------- 손 곤지곤지 (두 손 쥐었다 펴기) ----------
export const GONJI_DEFAULTS = {
  /** 시작 박자 (분당 횟수) */
  startBpm: 80,
  /** 종료 박자 (분당 횟수). 전체 길이에 걸쳐 선형으로 느려진다. */
  endBpm: 50,
  /** 설정 화면에서 허용하는 박자 범위 */
  minBpm: 30,
  maxBpm: 120,
} as const;

export const GONJI_DURATIONS_SEC = [60, 120] as const;
export const DEFAULT_GONJI_DURATION_SEC = 60;
