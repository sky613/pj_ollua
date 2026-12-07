/**
 * 안내 음성 없이 듣는 테마별 명상 음악. 각 곡의 길이는 테마의 분 수와 같다.
 */
export type MeditationTag = 'commute' | 'beforeTalk' | 'beforeSleep' | 'angry';

export const MEDITATION_TAG_LABELS: Record<MeditationTag, string> = {
  commute: '출근길',
  beforeTalk: '발표 전',
  beforeSleep: '잠들기 전',
  angry: '화가 났을 때',
};

export const MEDITATION_MINUTES = [3, 5, 10] as const;
export type MeditationMinutes = (typeof MEDITATION_MINUTES)[number];

export interface MeditationTrack {
  id: string;
  title: string;
  /** expo-audio 가 재생할 소스 */
  source: number;
}

export interface Meditation {
  id: string;
  title: string;
  subtitle: string;
  minutes: MeditationMinutes;
  tags: MeditationTag[];
  tracks: [MeditationTrack, ...MeditationTrack[]];
}

export const MEDITATIONS: Meditation[] = [
  {
    id: 'body-scan',
    title: '바디스캔',
    subtitle: '머리부터 발끝까지 몸의 감각을 천천히 살펴요',
    minutes: 5,
    tags: ['beforeTalk', 'angry'],
    tracks: [
      { id: 'body-scan', title: '고요한 숨', source: require('@/assets/audio/body-scan.m4a') },
      { id: 'body-scan-dawn', title: '새벽의 온기', source: require('@/assets/audio/body-scan-dawn.m4a') },
      { id: 'body-scan-wave', title: '느린 물결', source: require('@/assets/audio/body-scan-wave.m4a') },
      { id: 'body-scan-rest', title: '편안한 쉼', source: require('@/assets/audio/body-scan-rest.m4a') },
    ],
  },
  {
    id: 'sense-focus',
    title: '감각 집중',
    subtitle: '지금 들리는 소리, 닿는 감촉에 머물러요',
    minutes: 3,
    tags: ['commute', 'beforeTalk', 'angry'],
    tracks: [
      { id: 'sense-focus', title: '맑은 아침', source: require('@/assets/audio/sense-focus.m4a') },
      { id: 'sense-focus-light', title: '빛의 조각', source: require('@/assets/audio/sense-focus-light.m4a') },
      { id: 'sense-focus-dew', title: '이슬 맺힌 숲', source: require('@/assets/audio/sense-focus-dew.m4a') },
      { id: 'sense-focus-breeze', title: '산들바람', source: require('@/assets/audio/sense-focus-breeze.m4a') },
    ],
  },
  {
    id: 'before-sleep',
    title: '잠들기 전',
    subtitle: '하루를 내려놓고 몸을 느슨하게 풀어요',
    minutes: 10,
    tags: ['beforeSleep'],
    tracks: [
      { id: 'before-sleep', title: '고요한 밤', source: require('@/assets/audio/before-sleep.m4a') },
      { id: 'before-sleep-moon', title: '달빛 아래', source: require('@/assets/audio/before-sleep-moon.m4a') },
      { id: 'before-sleep-cloud', title: '구름 이불', source: require('@/assets/audio/before-sleep-cloud.m4a') },
      { id: 'before-sleep-dream', title: '꿈의 문턱', source: require('@/assets/audio/before-sleep-dream.m4a') },
    ],
  },
];

/** 홈 추천이나 "아직이요" 로 명상에 바로 들어갈 때 여는 명상 (가장 짧은 것) */
export const QUICK_MEDITATION: Meditation = [...MEDITATIONS].sort((a, b) => a.minutes - b.minutes)[0];

export function findMeditation(id: string | undefined): Meditation | undefined {
  return MEDITATIONS.find((m) => m.id === id);
}
