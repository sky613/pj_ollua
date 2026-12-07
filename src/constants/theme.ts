/**
 * 포레스트 리트리트: 안개빛 그라데이션 위에 불투명한 세이지 카드를 얹는다.
 * 주 행동은 짙은 숲색(primary), 글자는 깊은 숲색 잉크.
 * - glass / glassStrong / glassLine: 세이지 카드와 밝은 면, 그 테두리
 * - ink / onInk: 진한 버튼·선택 상태(멈춤 버튼, 선택된 태그)
 * - knotDisc / knotLine: 숨쉬기·명상 매듭과 곤지곤지 원판이 그려지는 어두운 원판과 그 위 선
 * 디자인 시안: design-book/index.html
 */
const light = {
  background: '#F1F4EB',
  backgroundStart: '#F9FAF4',
  backgroundEnd: '#E5EEE5',
  backgroundGlow: '#D1DFC7',
  backgroundHaze: '#E3E9D6',
  surface: '#F9FBF5',
  surfaceAlt: '#E0E8D7',
  glass: '#E0E8D7',
  glassStrong: '#F9FBF5',
  glassLine: '#CCD6C4',
  border: 'rgba(38,63,48,0.12)',
  text: '#263F30',
  textSecondary: '#5C705D',
  primary: '#36583E',
  onPrimary: '#F9FBF5',
  primaryStrong: '#36583E',
  accent: '#A2B58F',
  ink: '#263F30',
  onInk: '#F1F4EB',
  danger: '#A4473A',
  knotDisc: '#192C21',
  knotDiscHighlight: '#36583E',
  knotLine: '#E0E8D7',
  knotGroove: 'rgba(54,88,62,0.55)',
  tabInactive: '#5C705D',
} as const;

export type ThemeColors = { [K in keyof typeof light]: string };

const dark: ThemeColors = {
  background: '#17251C',
  backgroundStart: '#17251C',
  backgroundEnd: '#21382A',
  backgroundGlow: '#354C32',
  backgroundHaze: '#2A3C2B',
  surface: '#24382A',
  surfaceAlt: '#2E4432',
  glass: '#2E4432',
  glassStrong: '#24382A',
  glassLine: '#455B45',
  border: 'rgba(224,232,215,0.14)',
  text: '#F1F4EB',
  textSecondary: '#BBCAB0',
  primary: '#B5CCA4',
  onPrimary: '#192C21',
  primaryStrong: '#C9DABB',
  accent: '#A2B58F',
  ink: '#F1F4EB',
  onInk: '#192C21',
  danger: '#E08A76',
  knotDisc: '#101E16',
  knotDiscHighlight: '#294634',
  knotLine: '#E0E8D7',
  knotGroove: 'rgba(54,88,62,0.55)',
  tabInactive: '#A4B69B',
};

export const Colors: Record<'light' | 'dark', ThemeColors> = { light, dark };
export type ThemeColor = keyof ThemeColors;

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 48,
  seven: 64,
} as const;

export const Radius = {
  sm: 12,
  md: 18,
  lg: 24,
  xl: 32,
  pill: 999,
} as const;

/** 최소 터치 영역 48dp */
export const MinTouch = 48;

/**
 * 글꼴(시안 '다 · 책 같은 명조'): 제목은 고운바탕, 숫자는 Newsreader, 본문·버튼은 Pretendard.
 * React Native 는 글꼴 묶음(fallback stack)을 못 쓰므로 굵기마다 글꼴 이름을 따로 쓰고 fontWeight 는 쓰지 않는다.
 * 영어 화면을 붙일 때는 제목 글꼴을 Newsreader 로 바꾼다 (고운바탕의 영문은 약하다).
 */
export const FontFamily = {
  sans: 'Pretendard-Regular',
  sansMedium: 'Pretendard-Medium',
  sansStrong: 'Pretendard-SemiBold',
  serif: 'GowunBatang_400Regular',
  numeral: 'Newsreader_400Regular',
} as const;

/** iOS 텍스트 스타일 기준: Large Title 34 / Title2 22 / Body 17 / Footnote 13. numeral 은 타이머 같은 큰 숫자 */
export const TextSizes = {
  caption: { fontSize: 13, lineHeight: 18, fontFamily: FontFamily.sans },
  body: { fontSize: 17, lineHeight: 25, fontFamily: FontFamily.sans },
  bodyStrong: { fontSize: 17, lineHeight: 25, fontFamily: FontFamily.sansStrong },
  title: { fontSize: 22, lineHeight: 30, fontFamily: FontFamily.serif },
  display: { fontSize: 34, lineHeight: 44, fontFamily: FontFamily.serif, letterSpacing: -0.4 },
  phase: { fontSize: 22, lineHeight: 30, fontFamily: FontFamily.serif },
  numeral: { fontSize: 52, lineHeight: 58, fontFamily: FontFamily.numeral, letterSpacing: -0.8 },
} as const;

export const MaxContentWidth = 560;
