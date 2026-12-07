/**
 * 사용자가 적는 모든 글(걱정, 하루 한 줄, 할 수 있는 일)에 적용하는 필터 규칙.
 * 위험 신호: 저장은 하되 "지금 괜찮으세요?" 화면과 도움받을 곳을 먼저 보여 준다.
 * 개인정보: 가려서(마스킹) 저장한다.
 */

/** 위험 신호 표현. 띄어쓰기를 지운 뒤 포함 여부로 비교한다 */
export const RISK_KEYWORDS = [
  '자살',
  '죽고싶',
  '죽고십',
  '죽을래',
  '죽어버리',
  '죽어야',
  '죽는게나',
  '살기싫',
  '살고싶지않',
  '사라지고싶',
  '없어지고싶',
  '끝내고싶',
  '자해',
  '손목을긋',
  '손목긋',
  '뛰어내리',
  '목을매',
  '목매',
  '극단적선택',
  '유서',
];

export interface PrivacyRule {
  id: 'rrn' | 'card' | 'phone' | 'email';
  pattern: RegExp;
  /** 찾은 문자열을 가린 문자열로 바꾼다 */
  mask: (found: string) => string;
}

const keepSeparators = (s: string) => s.replace(/[0-9]/g, '*');

/** 순서가 중요하다: 주민번호·카드번호를 전화번호보다 먼저 찾는다 */
export const PRIVACY_RULES: PrivacyRule[] = [
  {
    id: 'rrn',
    pattern: /\b\d{6}\s?-\s?[1-8]\d{6}\b/g,
    mask: keepSeparators,
  },
  {
    id: 'card',
    pattern: /\b\d{4}[\s-]\d{4}[\s-]\d{4}[\s-]\d{4}\b/g,
    mask: keepSeparators,
  },
  {
    id: 'phone',
    pattern: /\b01[016789][\s.-]?\d{3,4}[\s.-]?\d{4}\b/g,
    // 앞 세 자리는 남긴다: 010-****-****
    mask: (s) => s.slice(0, 3) + keepSeparators(s.slice(3)),
  },
  {
    id: 'email',
    pattern: /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g,
    mask: (s) => {
      const [local, domain] = s.split('@');
      return `${local.slice(0, 1)}***@${domain}`;
    },
  },
];

export const PRIVACY_MASKED_NOTICE = '연락처 같은 개인정보는 가려서 저장했어요.';
