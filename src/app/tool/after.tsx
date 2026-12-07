import { router, useLocalSearchParams, type Href } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { BigButton } from '@/components/BigButton';
import { Card } from '@/components/Card';
import { EarnedKnot } from '@/components/EarnedKnot';
import { Screen } from '@/components/Screen';
import { ToolRoute } from '@/components/ToolRoute';
import { AFTER_ANSWER_LABELS, nextTool, type AfterAnswer } from '@/config/mood';
import type { ToolId } from '@/config/tools';
import { Spacing } from '@/constants/theme';
import { playHaptic } from '@/haptics/haptics';
import { markToolEntry } from '@/lib/appTiming';
import { retryRoute } from '@/lib/retryRoute';
import { parseToolParams, recordAfterAnswer, toolParamsForRoute, type ToolRouteParams } from '@/lib/sessionFlow';

type Params = ToolRouteParams & { tool?: ToolId; sessionId?: string };

export default function AfterScreen() {
  const raw = useLocalSearchParams<Params>();
  const params = useMemo(() => parseToolParams(raw), [raw]);
  const tool = (raw.tool ?? 'breath') as ToolId;
  const sessionId = Number(raw.sessionId) || null;
  const [busy, setBusy] = useState(false);
  const [exhausted, setExhausted] = useState(false);
  // 지금까지 거친 도구 수(attempt)만큼 거슬러 올라가 경로의 첫 도구를 찾는다
  let first: ToolId = tool;
  for (let i = 0; i < params.attempt % 2; i++) first = nextTool(first);

  const answer = async (a: AfterAnswer) => {
    if (busy) return;
    setBusy(true);
    playHaptic('select');
    try {
      if (sessionId) await recordAfterAnswer({ sessionId, before: params.before, answer: a });
    } catch {
      // 저장 실패는 흐름을 막지 않는다
    }

    if (a === 'better') {
      router.replace({ pathname: '/tool/done', params: { ...toolParamsForRoute(params), tool, sessionId: raw.sessionId ?? '' } });
      return;
    }
    if (a === 'worse') {
      router.replace({ pathname: '/help', params: { from: 'after' } });
      return;
    }
    // 아직이요 → 다른 도구 (두 도구를 모두 거치면 도움받을 곳 안내)
    const route = retryRoute(tool, params);
    if (route.kind === 'exhausted') {
      setExhausted(true);
      setBusy(false);
      return;
    }
    markToolEntry('retry');
    router.replace({ pathname: route.pathname, params: route.params } as Href);
  };

  if (exhausted) {
    return (
      <Screen>
        <View style={styles.top}>
          <AppText variant="display" accessibilityRole="header">
            애써 주셔서 고마워요
          </AppText>
          <AppText color="textSecondary">
            여러 방법을 해봤는데도 가라앉지 않을 때가 있어요. 혼자 버티지 않아도 괜찮아요. 지금 이야기를 들어줄 곳이 있어요.
          </AppText>
        </View>
        <BigButton title="도움받을 곳 보기" onPress={() => router.replace({ pathname: '/help', params: { from: 'after' } })} />
        <BigButton title="홈으로" tone="ghost" size="md" onPress={() => router.replace('/(tabs)/home')} />
      </Screen>
    );
  }

  return (
    <Screen>
      <View style={styles.top}>
        <AppText variant="display" accessibilityRole="header">
          조금 나아졌나요?
        </AppText>
      </View>
      <AppText color="textSecondary">정답은 없어요. 지금 느껴지는 대로 골라 주세요.</AppText>
      <EarnedKnot sessionId={sessionId} />
      <ToolRoute first={first} current={Math.min(params.attempt, 1)} />
      <View style={{ flex: 1 }} />
      <Card style={styles.choices}>
        <BigButton title={AFTER_ANSWER_LABELS.better} onPress={() => answer('better')} disabled={busy} />
        <BigButton title={AFTER_ANSWER_LABELS.notYet} tone="secondary" onPress={() => answer('notYet')} disabled={busy} />
        <BigButton title={AFTER_ANSWER_LABELS.worse} tone="ghost" onPress={() => answer('worse')} disabled={busy} />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { gap: Spacing.two, marginTop: Spacing.four },
  choices: { gap: Spacing.two },
});
