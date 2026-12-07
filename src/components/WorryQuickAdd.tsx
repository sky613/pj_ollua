import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { BigButton } from '@/components/BigButton';
import { Card } from '@/components/Card';
import { PRIVACY_MASKED_NOTICE } from '@/config/contentFilter';
import { WORRY_MAX_LENGTH } from '@/config/worry';
import { MinTouch, Radius, Spacing, TextSizes } from '@/constants/theme';
import { getRepo } from '@/db';
import { useTheme } from '@/hooks/use-theme';
import { refreshReminders } from '@/lib/notifications';
import { useSettings } from '@/lib/SettingsContext';
import { formatOpenAt, nextOpenAt, summarizeLock, unlocksAt } from '@/lib/worryLock';
import { putWorry } from '@/lib/worryService';

interface Summary {
  stored: number;
  open: number;
}

/** 홈의 "걱정 넣어두기": 입력창을 눌러 적고 → 넣어두기. 분류·제목·감정은 묻지 않는다 */
export function WorryQuickAdd() {
  const theme = useTheme();
  const { settings } = useSettings();
  const openTime = settings.worryOpenTime;
  const [text, setText] = useState('');
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const [summary, setSummary] = useState<Summary>({ stored: 0, open: 0 });

  const load = useCallback(
    async (isAlive: () => boolean = () => true) => {
      try {
        const repo = await getRepo();
        const stored = await repo.listWorries('stored');
        const s = summarizeLock(stored, new Date(), openTime);
        if (isAlive()) setSummary({ stored: stored.length, open: s.open.length });
      } catch {
        // 요약을 못 불러와도 넣기는 된다
      }
    },
    [openTime],
  );

  useFocusEffect(
    useCallback(() => {
      let alive = true;
      load(() => alive);
      return () => {
        alive = false;
      };
    }, [load]),
  );

  const save = async () => {
    if (!text.trim() || saving) return;
    setSaving(true);
    setFailed(false);
    try {
      const repo = await getRepo();
      const now = new Date();
      const r = await putWorry(repo, text, 'home');
      if (!r) return;
      setText('');
      const when = formatOpenAt(unlocksAt(now, openTime), now, openTime);
      setNotice(`${when}에 같이 봐요.${r.filter.masked.length ? ` ${PRIVACY_MASKED_NOTICE}` : ''}`);
      await load();
      void refreshReminders(true);
      if (r.filter.risk) router.push({ pathname: '/check-in', params: { next: 'back' } });
    } catch {
      setFailed(true);
    } finally {
      setSaving(false);
    }
  };

  const now = new Date();
  const nextLabel = formatOpenAt(nextOpenAt(now, openTime), now, openTime);

  return (
    <Card>
      <AppText variant="title" accessibilityRole="header">
        걱정 넣어두기
      </AppText>
      <AppText variant="caption" color="textSecondary">
        맴도는 생각을 한 줄로 넣어 두면, 정해 둔 시간에 같이 꺼내 봐요. 나만 볼 수 있어요.
      </AppText>
      <View style={styles.row}>
        <TextInput
          accessibilityLabel="걱정 한 줄"
          placeholder="예: 내일 발표에서 말이 막힐까 봐"
          placeholderTextColor={theme.textSecondary}
          value={text}
          onChangeText={(v) => {
            setText(v);
            if (notice) setNotice(null);
          }}
          maxLength={WORRY_MAX_LENGTH}
          returnKeyType="done"
          submitBehavior="blurAndSubmit"
          onSubmitEditing={save}
          maxFontSizeMultiplier={1.6}
          style={[styles.input, { color: theme.text, borderColor: theme.border, backgroundColor: theme.surface }]}
        />
        <BigButton title="넣어두기" size="md" onPress={save} disabled={saving || !text.trim()} style={styles.btn} />
      </View>
      {notice ? (
        <AppText color="primaryStrong" accessibilityLiveRegion="polite">
          {notice}
        </AppText>
      ) : null}
      {failed ? (
        <AppText variant="caption" color="danger" accessibilityLiveRegion="polite">
          넣어 두지 못했어요. 잠시 뒤에 다시 눌러 주세요.
        </AppText>
      ) : null}
      {summary.stored > 0 ? (
        <View style={styles.summary}>
          <AppText variant="caption" color="textSecondary" style={styles.summaryText}>
            보관함 {summary.stored}개 · {summary.open > 0 ? `${summary.open}개는 지금 볼 수 있어요` : `다음 열림 ${nextLabel}`}
          </AppText>
          <BigButton title={summary.open > 0 ? '열어 보기' : '보관함'} size="md" tone="ghost" onPress={() => router.push('/worry')} />
        </View>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'stretch', gap: Spacing.two },
  input: {
    flex: 1,
    minHeight: MinTouch + 8,
    borderWidth: 1,
    borderRadius: Radius.sm,
    paddingHorizontal: Spacing.three,
    ...TextSizes.body,
  },
  btn: { paddingHorizontal: Spacing.four },
  summary: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  summaryText: { flex: 1 },
});
