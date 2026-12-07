import { router, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { BackBar } from '@/components/BackBar';
import { BigButton } from '@/components/BigButton';
import { Card } from '@/components/Card';
import { ProgressBar } from '@/components/ProgressBar';
import { Screen } from '@/components/Screen';
import { PRIVACY_MASKED_NOTICE } from '@/config/contentFilter';
import { WORRY_MAX_LENGTH, WORRY_REVIEW_SECONDS } from '@/config/worry';
import { MinTouch, Radius, Spacing, TextSizes } from '@/constants/theme';
import { getRepo, type WorryRow } from '@/db';
import { useTheme } from '@/hooks/use-theme';
import { markToolEntry } from '@/lib/appTiming';
import { formatMmSs } from '@/lib/format';
import { refreshReminders } from '@/lib/notifications';
import { useSettings } from '@/lib/SettingsContext';
import { formatOpenAt, summarizeLock } from '@/lib/worryLock';
import { resolveAction, resolveCarry, resolveRelease } from '@/lib/worryService';

type Phase = 'intro' | 'review' | 'finished';

interface Loaded {
  open: WorryRow[];
  lockedCount: number;
  nextOpen: Date;
}

export default function WorryBoxScreen() {
  const theme = useTheme();
  const { settings } = useSettings();
  const openTime = settings.worryOpenTime;
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [phase, setPhase] = useState<Phase>('intro');
  // 정리 시작 때 열려 있던 걱정만 차례로 본다
  const [queue, setQueue] = useState<WorryRow[]>([]);
  const [asking, setAsking] = useState(false);
  const [action, setAction] = useState('');
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const [endsAt, setEndsAt] = useState(0);
  const [remainingMs, setRemainingMs] = useState(WORRY_REVIEW_SECONDS * 1000);

  const load = useCallback(async () => {
    try {
      const repo = await getRepo();
      const stored = await repo.listWorries('stored');
      setLoaded(summarizeLock(stored, new Date(), openTime));
      setLoadFailed(false);
    } catch {
      setLoadFailed(true);
    }
  }, [openTime]);

  useFocusEffect(
    useCallback(() => {
      if (phase === 'intro') load();
    }, [load, phase]),
  );

  // 10분 타이머: 끝나면 남은 걱정은 그대로 두고 마무리 제안
  useEffect(() => {
    if (phase !== 'review') return;
    const tick = () => {
      const left = endsAt - Date.now();
      setRemainingMs(Math.max(0, left));
      if (left <= 0) setPhase('finished');
    };
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, [phase, endsAt]);

  const start = () => {
    if (!loaded?.open.length) return;
    setQueue(loaded.open);
    setEndsAt(Date.now() + WORRY_REVIEW_SECONDS * 1000);
    setPhase('review');
  };

  const current = queue[0];

  const next = () => {
    setAsking(false);
    setAction('');
    const rest = queue.slice(1);
    setQueue(rest);
    if (rest.length === 0) setPhase('finished');
    void refreshReminders();
  };

  const run = async (fn: () => Promise<void>) => {
    if (busy) return;
    setBusy(true);
    setNote(null);
    try {
      await fn();
    } catch {
      setNote('저장하지 못했어요. 잠시 뒤에 다시 눌러 주세요.');
    } finally {
      setBusy(false);
    }
  };

  const release = () =>
    run(async () => {
      await resolveRelease(await getRepo(), current);
      next();
    });

  const saveAction = () =>
    run(async () => {
      const r = await resolveAction(await getRepo(), current, action);
      if (!r.saved) return;
      if (r.filter.masked.length) setNote(PRIVACY_MASKED_NOTICE);
      next();
      if (r.filter.risk) router.push({ pathname: '/check-in', params: { next: 'back' } });
    });

  const carry = () =>
    run(async () => {
      await resolveCarry(await getRepo(), current);
      next();
    });

  const close = () => (router.canGoBack() ? router.back() : router.replace('/(tabs)/home'));
  const now = new Date();
  const nextLabel = loaded ? formatOpenAt(loaded.nextOpen, now, openTime) : '';

  return (
    <Screen>
      <BackBar label="닫기" chevron={false} onPress={close} />

      {phase === 'intro' ? (
        <>
          <AppText variant="display" accessibilityRole="header">
            걱정 보관함
          </AppText>
          {loadFailed ? (
            <AppText color="danger">보관함을 불러오지 못했어요. 잠시 뒤에 다시 열어 주세요.</AppText>
          ) : !loaded ? null : loaded.open.length === 0 ? (
            <Card alt style={styles.center}>
              <AppText variant="title" center>
                {loaded.lockedCount === 0 ? '보관함이 비어 있어요' : `${loaded.lockedCount}개를 잘 넣어 두었어요`}
              </AppText>
              <AppText color="textSecondary" center>
                {loaded.lockedCount === 0
                  ? '맴도는 생각이 생기면 홈에서 한 줄로 넣어 두세요.'
                  : `${nextLabel}에 열려요. 그때까지는 꺼내 보지 않아도 괜찮아요.`}
              </AppText>
            </Card>
          ) : (
            <>
              <AppText color="textSecondary">
                넣어 둔 걱정 {loaded.open.length}개를 하나씩 볼 시간이에요. 10분만 같이 봐요.
                {loaded.lockedCount > 0 ? ` 나중에 넣은 ${loaded.lockedCount}개는 ${nextLabel}에 열려요.` : ''}
              </AppText>
              <BigButton title="같이 보기" subtitle="10분" onPress={start} />
            </>
          )}
        </>
      ) : null}

      {phase === 'review' && current ? (
        <>
          <View style={styles.timer}>
            <AppText variant="caption" color="textSecondary">
              {queue.length}개 남음
            </AppText>
            <AppText variant="bodyStrong" style={styles.num} accessibilityLabel={`남은 시간 ${formatMmSs(remainingMs)}`}>
              {formatMmSs(remainingMs)}
            </AppText>
          </View>
          <ProgressBar progress={1 - remainingMs / (WORRY_REVIEW_SECONDS * 1000)} label="정리 시간" />

          <Card alt style={styles.worry}>
            <AppText variant="caption" color="textSecondary">
              넣어 둔 걱정
            </AppText>
            <AppText variant="title">{current.text}</AppText>
            {current.carried_count > 0 ? (
              <AppText variant="caption" color="textSecondary">
                {current.carried_count}번 넘겨 온 걱정이에요
              </AppText>
            ) : null}
          </Card>

          {asking ? (
            <Card>
              <AppText variant="bodyStrong">내가 할 수 있는 일 하나는?</AppText>
              <TextInput
                accessibilityLabel="내가 할 수 있는 일 하나"
                placeholder="예: 내일 아침에 첫 장만 소리 내어 읽기"
                placeholderTextColor={theme.textSecondary}
                value={action}
                onChangeText={setAction}
                maxLength={WORRY_MAX_LENGTH}
                returnKeyType="done"
                submitBehavior="blurAndSubmit"
                onSubmitEditing={saveAction}
                maxFontSizeMultiplier={1.6}
                autoFocus
                style={[styles.input, { color: theme.text, borderColor: theme.border, backgroundColor: theme.surface }]}
              />
              <BigButton title="적어두기" size="md" onPress={saveAction} disabled={busy || !action.trim()} />
              <BigButton title="다음 보관함으로 넘기기" size="md" tone="ghost" onPress={carry} disabled={busy} />
            </Card>
          ) : (
            <View style={styles.actions}>
              <BigButton title="이제 괜찮아요" onPress={release} disabled={busy} />
              <BigButton title="아직 걱정돼요" tone="secondary" size="md" onPress={() => setAsking(true)} disabled={busy} />
            </View>
          )}
          {note ? (
            <AppText variant="caption" color="textSecondary" accessibilityLiveRegion="polite">
              {note}
            </AppText>
          ) : null}
        </>
      ) : null}

      {phase === 'finished' ? (
        <>
          <AppText variant="display" accessibilityRole="header">
            {queue.length === 0 ? '다 같이 봤어요' : '오늘은 여기까지'}
          </AppText>
          <AppText color="textSecondary">
            {queue.length === 0
              ? '걱정을 꺼내 본 것만으로도 충분해요.'
              : `남은 ${queue.length}개는 보관함에 그대로 있어요. 언제든 다시 열 수 있어요.`}
          </AppText>
          <Card alt>
            <AppText variant="bodyStrong">숨쉬기 1분으로 마무리할까요?</AppText>
            <BigButton
              title="숨쉬기 1분"
              onPress={() => {
                markToolEntry('worry');
                router.replace({ pathname: '/tool/breath', params: { entry: 'worry', autostart: '1' } });
              }}
            />
            <BigButton title="괜찮아요" size="md" tone="ghost" onPress={close} />
          </Card>
        </>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', paddingVertical: Spacing.five, gap: Spacing.two },
  timer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: Spacing.two },
  num: { fontVariant: ['tabular-nums'] },
  worry: { gap: Spacing.two, paddingVertical: Spacing.four },
  actions: { gap: Spacing.two },
  input: {
    minHeight: MinTouch + 8,
    borderWidth: 1,
    borderRadius: Radius.sm,
    paddingHorizontal: Spacing.three,
    ...TextSizes.body,
  },
});
