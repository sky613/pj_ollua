import { PRIVACY_RULES, RISK_KEYWORDS, type PrivacyRule } from '@/config/contentFilter';

export interface FilterResult {
  /** 저장할 글 (앞뒤 공백 제거, 개인정보 가림) */
  text: string;
  /** 위험 신호가 있으면 저장 뒤 "지금 괜찮으세요?" 화면을 먼저 보여 준다 */
  risk: boolean;
  /** 가린 개인정보 종류 */
  masked: PrivacyRule['id'][];
}

const compact = (s: string) => s.replace(/\s+/g, '').toLowerCase();

export function hasRiskSignal(text: string): boolean {
  const c = compact(text);
  return RISK_KEYWORDS.some((k) => c.includes(k));
}

export function maskPrivacy(text: string): { text: string; masked: PrivacyRule['id'][] } {
  let out = text;
  const masked: PrivacyRule['id'][] = [];
  for (const rule of PRIVACY_RULES) {
    const next = out.replace(rule.pattern, rule.mask);
    if (next !== out) masked.push(rule.id);
    out = next;
  }
  return { text: out, masked };
}

/** 사용자가 적은 글은 저장 전에 반드시 이 함수를 거친다 */
export function filterText(raw: string): FilterResult {
  const trimmed = raw.trim();
  const { text, masked } = maskPrivacy(trimmed);
  // 위험 신호는 가리기 전 원문으로 판단한다
  return { text, risk: hasRiskSignal(trimmed), masked };
}
