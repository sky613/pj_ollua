/**
 * 들판의 유리창: 시간대에 따라 바뀌는 들판 풍경 위에 젖빛 유리 카드를 얹는다.
 * 카멜 + 화이트 계열을 유지하고, 주 행동은 꿀빛 카멜(primary), 글자는 짙은 잉크.
 * - glass / glassStrong / glassLine: 풍경 위에 뜨는 반투명 카드와 그 테두리
 * - ink / onInk: 진한 버튼·선택 상태(멈춤 버튼, 선택된 태그)
 * - knotDisc / knotLine: 숨쉬기·명상 매듭과 곤지곤지 원판이 그려지는 어두운 원판과 그 위 선
 * 디자인 시안: design-book/v2-glass-field.html
 */
const light = {
  background: '#F4EFE8',
  surface: '#FFFFFF',
  surfaceAlt: '#F6F0E7',
  glass: 'rgba(255,255,255,0.58)',
  glassStrong: 'rgba(255,255,255,0.82)',
  glassLine: 'rgba(255,255,255,0.75)',
  border: 'rgba(46,36,28,0.1)',
  text: '#2E241C',
  textSecondary: '#6F5E4F',
  primary: '#EBD3A6',
  onPrimary: '#2E241C',
  primaryStrong: '#7A5532',
  accent: '#D9B47C',
  ink: '#2E241C',
  onInk: '#F4EFE8',
  danger: '#A4473A',
  knotDisc: '#2A2019',
  knotLine: '#F3E6D2',
  tabInactive: '#6F5E4F',
} as const;

export type ThemeColors = { [K in keyof typeof light]: string };

const dark: ThemeColors = {
  background: '#1E1814',
  surface: '#2A221C',
  surfaceAlt: '#332A23',
  glass: 'rgba(38,30,25,0.66)',
  glassStrong: 'rgba(38,30,25,0.84)',
  glassLine: 'rgba(255,255,255,0.12)',
  border: 'rgba(255,255,255,0.12)',
  text: '#F3EADF',
  textSecondary: '#C9B8A6',
  primary: '#E2C48F',
  onPrimary: '#2E241C',
  primaryStrong: '#E2C48F',
  accent: '#C9A56E',
  ink: '#F3EADF',
  onInk: '#2E241C',
  danger: '#E08A76',
  knotDisc: '#16110D',
  knotLine: '#F3E6D2',
  tabInactive: '#B5A493',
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
