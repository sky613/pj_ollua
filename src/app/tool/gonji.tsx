import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { BigButton } from '@/components/BigButton';
import { Card } from '@/components/Card';
import { GonjiDisc, GonjiDiscStatic } from '@/components/GonjiDisc';
import { Screen } from '@/components/Screen';
import { Segmented } from '@/components/Segmented';
import { ToolPanel } from '@/components/ToolPanel';
import { ToolTopBar } from '@/components/ToolTopBar';
import { DEFAULT_GONJI_DURATION_SEC, GONJI_DURATIONS_SEC } from '@/config/tools';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { useCuePlayer } from '@/hooks/useCuePlayer';
import { useKeepAwakeWhile } from '@/hooks/useKeepAwakeWhile';
import { useGonjiPacer } from '@/hooks/useGonjiPacer';
import { finishSession, parseToolParams, startSession, toolParamsForRoute, type ToolRouteParams } from '@/lib/sessionFlow';
import { useSettings } from '@/lib/SettingsContext';

export default function GonjiScreen() {
  const raw = useLocalSearchParams<ToolRouteParams>();
  const params = useMemo(() => parseToolParams(raw), [raw]);
  const { settings } = useSettings();
  const playCue = useCuePlayer();

  const [durationSec, setDurationSec] = useState<number>(DEFAULT_GONJI_DURATION_SEC);
  const sessionIdRef = useRef<number | null>(null);
  const finishedRef = useRef(false);

  const goAfter = useCallback(() => {
    const sessionId = sessionIdRef.current;
    router.replace({
      pathname: '/tool/after',
      params: { ...toolParamsForRoute(params), tool: 'gonji', sessionId: sessionId ? String(sessionId) : '' },
    });
  }, [params]);

  const { state, start, pause, resume, cancel, registerTap } = useGonjiPacer({
    durationSec,
    startBpm: settings.gonjiStartBpm,
    endBpm: settings.gonjiEndBpm,
    onCue: playCue,
    onDone: () => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      playCue('complete');
      const id = sessionIdRef.current;
      (id ? finishSession(id, true, { tapCount: state.tapCount }) : Promise.resolve()).finally(goAfter);
    },
  });

  const begin = useCallback(async () => {
    finishedRef.current = false;
    try {
      sessionIdRef.current = await startSession({ tool: 'gonji', variant: `jamjam:${durationSec}`, durationSec, params });
    } catch {
      sessionIdRef.current = null;
    }
    start();
  }, [durationSec, params, start]);

  const autoStarted = useRef(false);
  useEffect(() => {
    if (params.autostart && !autoStarted.current) {
      autoStarted.current = true;
      void begin();
    }
  }, [params.autostart, begin]);

  // 진행 중에는 화면 자동 잠금을 막는다 (잠기면 진동이 멈춘다)
  useKeepAwakeWhile(state.status === 'running', 'shimpyo-gonji');

  const onClose = () => {
    cancel();
    const id = sessionIdRef.current;
    if (id && !finishedRef.current) void finishSession(id, false, { elapsedMs: state.elapsedMs, tapCount: state.tapCount });
    if (router.canGoBack()) router.back();
    else router.replace('/(tabs)/home');
  };

  const running = state.status === 'running' || state.status === 'paused';
  const remaining = state.totalMs - state.elapsedMs;
  const { width } = useWindowDimensions();
  const discSize = Math.min(280, Math.min(width, MaxContentWidth) - Spacing.six * 2 + 16);

  const guide = state.status === 'paused' ? '잠시 멈췄어요' : state.motion === 'release' ? '손을 펴요' : '꼭 쥐어요';
  const hint = state.motion === 'release' ? '빛이 점선까지 퍼져요' : '센 진동에 쥐고, 약한 진동에 펴요';

  return (
    <Screen scroll={false}>
      <ToolTopBar title="손 곤지곤지" chip={`${durationSec / 60}분`} onClose={onClose} />

      {!running && state.status !== 'done' ? (
        <View style={styles.setup}>
          <View style={styles.stage}>
            <GonjiDiscStatic size={Math.round(discSize * 0.78)} />
          </View>
          <Card style={styles.controls}>
            <View style={styles.texts}>
              <AppText variant="title" center accessibilityRole="header">
                얼마나 할까요?
              </AppText>
              <AppText color="textSecondary" center>
                진동에 맞춰 두 손을 꼭 쥐었다가 천천히 펴요. 쥐면 빛이 모이고, 펴면 퍼져요.
              </AppText>
            </View>
            <Segmented<number>
              accessibilityLabel="길이"
              value={durationSec}
              onChange={setDurationSec}
              options={GONJI_DURATIONS_SEC.map((d) => ({ value: d, label: `${d / 60}분` }))}
            />
            <AppText variant="caption" color="textSecondary" center>
              박자가 처음보다 점점 느려져요
            </AppText>
            <BigButton title="시작" subtitle="원판을 두드려도 괜찮아요" onPress={begin} />
          </Card>
        </View>
      ) : (
        <View style={styles.live}>
          <View style={styles.stage}>
            <GonjiDisc
              size={discSize}
              motion={state.status === 'paused' ? null : state.motion}
              beatKey={state.beatKey}
              beatMs={state.bpm ? 60000 / state.bpm : 750}
              onPress={registerTap}
            />
            <Card style={styles.guide}>
              <AppText variant="phase" center accessibilityLiveRegion="polite">
                {guide}
              </AppText>
              <AppText variant="caption" color="textSecondary" center>
                {hint}
              </AppText>
            </Card>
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
  live: { flex: 1, alignItems: 'center', gap: Spacing.three },
  stage: { flex: 1, width: '100%', alignItems: 'center', justifyContent: 'center', gap: Spacing.four },
  texts: { gap: Spacing.one, alignItems: 'center' },
  guide: { gap: Spacing.one, alignItems: 'center', paddingVertical: Spacing.two, paddingHorizontal: Spacing.four },
});
