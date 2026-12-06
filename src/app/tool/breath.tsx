import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';

import { AppText } from '@/components/AppText';
import { BigButton } from '@/components/BigButton';
import { Card } from '@/components/Card';
import { Knot } from '@/components/Knot';
import { Screen } from '@/components/Screen';
import { Segmented } from '@/components/Segmented';
import { ToolPanel } from '@/components/ToolPanel';
import { ToolTopBar } from '@/components/ToolTopBar';
import {
  BREATH_DURATIONS_SEC,
  BREATH_PATTERNS,
  BREATH_PHASE_LABELS,
  DEFAULT_BREATH_DURATION_SEC,
  DEFAULT_BREATH_PATTERN,
  type BreathPatternId,
  type BreathPhase,
} from '@/config/tools';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { useBreathPacer } from '@/hooks/useBreathPacer';
import { useCuePlayer } from '@/hooks/useCuePlayer';
import { useKeepAwakeWhile } from '@/hooks/useKeepAwakeWhile';
import { usePhaseElapsed } from '@/hooks/usePhaseElapsed';
import { formatMmSs } from '@/lib/format';
import { ease, KNOTS, layeredProgress } from '@/lib/knot';
import { finishSession, parseToolParams, startSession, toolParamsForRoute, type ToolRouteParams } from '@/lib/sessionFlow';

/**
 * 숨쉬기 매듭: 세션 전체에 걸쳐 6겹을 차례로 그린다 (1분 4-6 이면 숨 한 번에 한 겹).
 * 한 숨 안에서는 들숨 동안 그 숨 몫의 70%, 나머지 단계(멈춤·날숨)에 30% 를 그린다.
 * 무늬는 숨을 따라 커졌다(들숨) 작아진다(날숨).
 */
const BREATH_LAYERS = KNOTS.breath.length;

function cycleFraction(patternId: BreathPatternId, phase: BreathPhase, t: number) {
  if (phase === 'inhale') return 0.7 * ease(t);
  const rest = BREATH_PATTERNS[patternId].steps.filter((s) => s.phase !== 'inhale');
  const total = rest.reduce((a, s) => a + s.seconds, 0) || 1;
  let before = 0;
  for (const s of rest) {
    if (s.phase === phase) return 0.7 + (0.3 * (before + t * s.seconds)) / total;
    before += s.seconds;
  }
  return 1;
}

function breathOpen(phase: BreathPhase | null, t: number) {
  if (phase === 'inhale') return ease(t);
  if (phase === 'holdIn') return 1;
  if (phase === 'exhale') return 1 - ease(t);
  return 0;
}

export default function BreathScreen() {
  const raw = useLocalSearchParams<ToolRouteParams>();
  const params = useMemo(() => parseToolParams(raw), [raw]);
  const reducedMotion = useReducedMotion();
  const playCue = useCuePlayer();

  const [patternId, setPatternId] = useState<BreathPatternId>(DEFAULT_BREATH_PATTERN);
  const [durationSec, setDurationSec] = useState<number>(DEFAULT_BREATH_DURATION_SEC);
  const sessionIdRef = useRef<number | null>(null);
  const finishedRef = useRef(false);

  const goAfter = useCallback(() => {
    const sessionId = sessionIdRef.current;
    router.replace({
      pathname: '/tool/after',
      params: {
        ...toolParamsForRoute(params),
        tool: 'breath',
        sessionId: sessionId ? String(sessionId) : '',
      },
    });
  }, [params]);

  const { state, schedule, start, pause, resume, cancel } = useBreathPacer({
    patternId,
    durationSec,
    onCue: playCue,
    onDone: () => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      playCue('complete');
      const id = sessionIdRef.current;
      (id ? finishSession(id, true) : Promise.resolve()).finally(goAfter);
    },
  });

  const begin = useCallback(async () => {
    finishedRef.current = false;
    try {
      sessionIdRef.current = await startSession({
        tool: 'breath',
        variant: `${patternId}:${durationSec}`,
        durationSec,
        params,
      });
    } catch {
      sessionIdRef.current = null;
    }
    start();
  }, [patternId, durationSec, params, start]);

  // 플로팅 버튼/홈 추천에서 들어오면 바로 시작 (3탭 원칙)
  const autoStarted = useRef(false);
  useEffect(() => {
    if (params.autostart && !autoStarted.current) {
      autoStarted.current = true;
      void begin();
    }
  }, [params.autostart, begin]);

  const onClose = () => {
    cancel();
    const id = sessionIdRef.current;
    if (id && !finishedRef.current) void finishSession(id, false, { elapsedMs: state.elapsedMs });
    if (router.canGoBack()) router.back();
    else router.replace('/(tabs)/home');
  };

  // 진행 중에는 화면 자동 잠금을 막는다 (잠기면 진동이 멈춘다)
  useKeepAwakeWhile(state.status === 'running', 'shimpyo-breath');

  const running = state.status === 'running' || state.status === 'paused';
  const remaining = state.totalMs - state.elapsedMs;
  const pattern = BREATH_PATTERNS[patternId];

  // 매듭: 단계 안의 경과 시간으로 부드럽게 그린다 (멈추면 함께 멈춤)
  const phaseMs = usePhaseElapsed(state.phaseKey, state.status === 'running');
  const t = state.phaseDurationMs ? Math.min(1, phaseMs / state.phaseDurationMs) : 0;
  const total =
    state.status === 'done'
      ? 1
      : state.phase && state.cycles
        ? Math.min(1, (state.cycleIndex + cycleFraction(patternId, state.phase, t)) / state.cycles)
        : 0;
  const artScale = reducedMotion ? 0.9 : 0.8 + 0.14 * breathOpen(state.phase, t);
  const { width } = useWindowDimensions();
  const knotSize = Math.min(300, Math.min(width, MaxContentWidth) - Spacing.six * 2 + 24);
  const phaseLabel = state.status === 'paused' ? '잠시 멈췄어요' : state.phase ? BREATH_PHASE_LABELS[state.phase] : '';

  return (
    <Screen scroll={false}>
      <ToolTopBar title="숨쉬기" chip={pattern.label} onClose={onClose} />

      {!running && state.status !== 'done' ? (
        <View style={styles.setup}>
          <View style={styles.stage}>
            <Knot kind="breath" size={Math.round(knotSize * 0.78)} progress={[]} ghost />
          </View>
          <Card style={styles.controls}>
            <View style={styles.texts}>
              <AppText variant="title" center accessibilityRole="header">
                어떻게 쉴까요?
              </AppText>
              <AppText color="textSecondary" center>
                숨 한 번에 매듭이 한 겹씩 그려져요.
              </AppText>
            </View>
            <Segmented<BreathPatternId>
              accessibilityLabel="호흡 패턴"
              value={patternId}
              onChange={setPatternId}
              options={Object.values(BREATH_PATTERNS).map((p) => ({ value: p.id, label: p.label }))}
            />
            <AppText variant="caption" color="textSecondary" center>
              {pattern.short}
            </AppText>
            <Segmented<number>
              accessibilityLabel="길이"
              value={durationSec}
              onChange={setDurationSec}
              options={BREATH_DURATIONS_SEC.map((d) => ({ value: d, label: `${d / 60}분` }))}
            />
            <AppText variant="caption" color="textSecondary" center>
              실제 길이 약 {formatMmSs(schedule.totalMs)} ({schedule.cycles}번 반복)
            </AppText>
            <BigButton title="시작" subtitle="진동을 따라 숨을 고르세요" onPress={begin} />
          </Card>
        </View>
      ) : (
        <View style={styles.live}>
          <View style={styles.stage}>
            <View accessible accessibilityLabel={`숨쉬기 매듭, ${phaseLabel}. ${state.cycleIndex + 1}번째 숨, 모두 ${state.cycles}번`}>
              <Knot kind="breath" size={knotSize} progress={layeredProgress(total, BREATH_LAYERS)} artScale={artScale} ghost />
            </View>
            <AppText variant="phase" center accessibilityLiveRegion="polite">
              {phaseLabel}
            </AppText>
          </View>
          <ToolPanel
            remainingMs={remaining}
            progress={state.totalMs ? state.elapsedMs / state.totalMs : 0}
            paused={state.status === 'paused'}
            onPause={pause}
            onResume={resume}
          />
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  setup: { flex: 1, gap: Spacing.three },
  controls: { gap: Spacing.three },
  texts: { gap: Spacing.one },
  live: { flex: 1, alignItems: 'center', gap: Spacing.three },
  stage: { flex: 1, width: '100%', alignItems: 'center', justifyContent: 'center', gap: Spacing.four },
});
