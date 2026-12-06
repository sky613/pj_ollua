/**
 * 단어의 마지막 글자 받침에 맞춰 조사를 고른다.
 * 예: withJosa('숨쉬기', '이', '가') → '숨쉬기가', withJosa('명상', '으로', '로') → '명상으로'
 */
function finalConsonant(word: string): number | null {
  const last = word.trim().slice(-1);
  const code = last.charCodeAt(0) - 0xac00;
  if (code < 0 || code > 11171) return null; // 한글 음절이 아니면 판별하지 않는다
  return code % 28; // 0 이면 받침 없음, 8 이면 ㄹ 받침
}

export function withJosa(word: string, withBatchim: string, withoutBatchim: string): string {
  const jong = finalConsonant(word);
  // "(으)로" 는 받침이 없거나 ㄹ 받침이면 "로"
  const isRo = withoutBatchim === '로';
  const useWithout = jong === null ? false : jong === 0 || (isRo && jong === 8);
  return word + (useWithout ? withoutBatchim : withBatchim);
}
