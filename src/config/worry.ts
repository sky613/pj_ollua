/**
 * 걱정 보관함 · 하루 한 줄 비우기 설정값. 문구와 키워드는 이 파일만 고치면 된다.
 */

/** 보관함 열림 시간 기본값 (HH:MM, 기기 시간대 기준) */
export const DEFAULT_WORRY_OPEN_TIME = '18:00';

/** 하루 한 줄 비우기 알림 시간 기본값 (알림 자체는 기본 꺼짐) */
export const DEFAULT_UNLOAD_REMINDER_TIME = '22:00';

/**
 * 이 시각 이후(포함) ~ 새벽 LATE_UNTIL 전으로 열림 시간을 고르면
 * "자기 직전보다는 이른 시간을 권해요" 안내만 띄운다. 막지는 않는다.
 */
export const LATE_OPEN_FROM = '21:30';
export const LATE_OPEN_UNTIL = '05:00';
export const LATE_OPEN_NOTICE = '자기 직전보다는 이른 시간을 권해요';

/** 설정 화면의 시간 조절 단위 (분) */
export const TIME_STEP_MIN = 30;

/** 정리 화면 타이머 */
export const WORRY_REVIEW_SECONDS = 10 * 60;

/** 걱정 한 줄, 하루 한 줄 최대 글자 수 */
export const WORRY_MAX_LENGTH = 100;
export const UNLOAD_MAX_LENGTH = 100;

/**
 * 하루 한 줄 입력에서 "이건 걱정 같아요" 를 제안할 표현.
 * 띄어쓰기를 지운 뒤 포함 여부로 비교한다.
 */
export const WORRY_KEYWORDS = [
  '걱정',
  '불안',
  '무서',
  '두려',
  '긴장',
  '초조',
  '조마조마',
  '어떡하',
  '어떻게하지',
  '어쩌지',
  '못하면',
  '안되면',
  '망하',
  '혹시',
  '신경쓰',
  '마음에걸',
  '잠이안',
  '스트레스',
];
