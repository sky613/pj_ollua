import { MAX_RETRY_ATTEMPTS, nextTool } from '@/config/mood';
import { QUICK_MEDITATION } from '@/config/meditations';
import type { ToolId } from '@/config/tools';

import type { ParsedToolParams } from './sessionFlow';

export type RetryRoute =
  | { kind: 'exhausted' }
  | { kind: 'tool'; pathname: '/tool/breath' | '/tool/gonji' | '/tool/meditation/[id]'; params: Record<string, string> };

/**
 * "아직이요" 다음 경로.
 * attempt 를 반드시 다음 도구 화면까지 그대로 넘겨야 MAX_RETRY_ATTEMPTS 에서 도움받을 곳 안내로 끝난다.
 * (명상은 목록 탭을 거치면 attempt 가 사라지므로 명상 화면으로 바로 보낸다)
 */
export function retryRoute(current: ToolId, params: ParsedToolParams): RetryRoute {
  const attempt = params.attempt + 1;
  if (attempt >= MAX_RETRY_ATTEMPTS) return { kind: 'exhausted' };

  const out: Record<string, string> = { entry: 'retry', attempt: String(attempt), autostart: '1' };
  if (params.before) out.before = String(params.before);
  // checkId 는 첫 세션에 이미 붙었으므로 넘기지 않는다 (다음 세션에는 before 값으로 새 체크가 저장된다)

  const next = nextTool(current);
  if (next === 'meditation') {
    return { kind: 'tool', pathname: '/tool/meditation/[id]', params: { ...out, id: QUICK_MEDITATION.id } };
  }
  return { kind: 'tool', pathname: next === 'breath' ? '/tool/breath' : '/tool/gonji', params: out };
}
