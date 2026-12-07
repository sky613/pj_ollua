import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { BigButton } from '@/components/BigButton';
import { Card } from '@/components/Card';
import { Knot } from '@/components/Knot';
import { Screen } from '@/components/Screen';
import { PRIVACY_MASKED_NOTICE } from '@/config/contentFilter';
import { findMeditation } from '@/config/meditations';
import { Spacing } from '@/constants/theme';
import { getRepo } from '@/db';
import { markToolEntry } from '@/lib/appTiming';
import { refreshReminders } from '@/lib/notifications';
import { useSettings } from '@/lib/SettingsContext';
import { formatOpenAt, unlocksAt } from '@/lib/worryLock';
import { moveUnloadToWorry } from '@/lib/worryService';

type Params = { id?: string; knot?: string; suggest?: string; masked?: string };

const SLEEP_MEDITATION_ID = 'before-sleep';

export default function UnloadDoneScreen() {
  const params = useLocalSearchParams<Params>();
  const { settings } = useSettings();
  const [moved, setMoved] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const entryId = Number(params.id);
  const knot = params.knot === '1';
  const sleep = findMeditation(SLEEP_MEDITATION_ID);

  const now = new Date();
  const when = formatOpenAt(unlocksAt(now, settings.worryOpenTime), now, settings.worryOpenTime);

  const move = async () => {
    if (busy || !Number.isFinite(entryId)) return;
    setBusy(true);
    setFailed(false);
    try {
      const id = await moveUnloadToWorry(await getRepo(), entryId);
      if (!id) throw new Error('not saved');
      setMoved(`보관함에 넣었어요. ${when}에 같이 봐요.`);
      void refreshReminders(true);
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen>
      <View style={styles.top}>
        {knot ? <Knot kind="unload" size={120} style={styles.knot} /> : null}
        <AppText variant="display" accessibilityRole="header" center>
          내려놓았어요
        </AppText>
        <AppText color="textSecondary" center>
          {knot ? '오늘의 매듭 하나가 모였어요.' : '적어 둔 것은 내일 다시 꺼내면 돼요.'}
        </AppText>
        {params.masked === '1' ? (
          <AppText variant="caption" color="textSecondary" center>
            {PRIVACY_MASKED_NOTICE}
          </AppText>
        ) : null}
      </View>

      {params.suggest === '1' ? (
        <Card alt>
          {moved ? (
            <AppText color="primaryStrong" accessibilityLiveRegion="polite">
              {moved}
            </AppText>
          ) : (
            <>
              <AppText variant="bodyStrong">이건 보관함에 넣고 {when}에 볼까요?</AppText>
              <BigButton title="보관함에 넣기" size="md" tone="secondary" onPress={move} disabled={busy} />
              {failed ? (
                <AppText variant="caption" color="danger">
                  넣지 못했어요. 잠시 뒤에 다시 눌러 주세요.
                </AppText>
              ) : null}
            </>
          )}
        </Card>
      ) : null}

      <View style={styles.fill} />
      {sleep ? (
        <BigButton
          title="수면 명상 들을까요?"
          subtitle={`${sleep.title} ${sleep.minutes}분`}
          onPress={() => {
            markToolEntry('unload');
            router.replace({ pathname: '/tool/meditation/[id]', params: { id: sleep.id, entry: 'unload' } });
          }}
        />
      ) : null}
      <BigButton title="닫기" size="md" tone="ghost" onPress={() => router.replace('/(tabs)/calm')} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { gap: Spacing.two, marginTop: Spacing.five, alignItems: 'center' },
  knot: { marginBottom: Spacing.three },
  fill: { flex: 1 },
});
