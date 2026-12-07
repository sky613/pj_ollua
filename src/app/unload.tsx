import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { BackBar } from '@/components/BackBar';
import { BigButton } from '@/components/BigButton';
import { Card } from '@/components/Card';
import { Screen } from '@/components/Screen';
import { ToggleRow } from '@/components/ToggleRow';
import { UNLOAD_MAX_LENGTH } from '@/config/worry';
import { MinTouch, Radius, Spacing, TextSizes } from '@/constants/theme';
import { getRepo } from '@/db';
import { useTheme } from '@/hooks/use-theme';
import { saveUnload } from '@/lib/worryService';

/** 하루 한 줄 비우기: 내일로 넘길 것 하나 */
export default function UnloadScreen() {
  const theme = useTheme();
  const [text, setText] = useState('');
  const [isWorry, setIsWorry] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  const save = async () => {
    if (!text.trim() || busy) return;
    setBusy(true);
    setFailed(false);
    try {
      const r = await saveUnload(await getRepo(), text, isWorry);
      if (!r) return;
      const params = {
        id: String(r.id),
        knot: r.knotGranted ? '1' : '0',
        suggest: r.suggestWorry ? '1' : '0',
        masked: r.filter.masked.length ? '1' : '0',
      };
      // 위험 신호면 저장은 하고, 결과 화면보다 "지금 괜찮으세요?" 를 먼저
      if (r.filter.risk) router.replace({ pathname: '/check-in', params: { next: 'unload-done', ...params } });
      else router.replace({ pathname: '/unload-done', params });
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  };

  const close = () => (router.canGoBack() ? router.back() : router.replace('/(tabs)/calm'));

  return (
    <Screen>
      <BackBar label="닫기" chevron={false} onPress={close} />
      <View style={styles.top}>
        <AppText variant="display" accessibilityRole="header">
          내일로 넘길 것 하나만 적어볼까요?
        </AppText>
        <AppText color="textSecondary">한 줄이면 충분해요. 적은 글은 이 기기에만 남아요.</AppText>
      </View>

      <Card>
        <TextInput
          accessibilityLabel="내일로 넘길 것 한 줄"
          placeholder="예: 답장 못 한 메일"
          placeholderTextColor={theme.textSecondary}
          value={text}
          onChangeText={setText}
          maxLength={UNLOAD_MAX_LENGTH}
          returnKeyType="done"
          submitBehavior="blurAndSubmit"
          onSubmitEditing={save}
          maxFontSizeMultiplier={1.6}
          autoFocus
          style={[styles.input, { color: theme.text, borderColor: theme.border, backgroundColor: theme.surface }]}
        />
        <AppText variant="caption" color="textSecondary" style={styles.count}>
          {text.length}/{UNLOAD_MAX_LENGTH}
        </AppText>
        <ToggleRow label="이건 걱정이에요" description="켜 두면 걱정 보관함에 옮길지 물어볼게요." value={isWorry} onChange={setIsWorry} />
      </Card>

      {failed ? (
        <AppText variant="caption" color="danger" accessibilityLiveRegion="polite">
          저장하지 못했어요. 잠시 뒤에 다시 눌러 주세요.
        </AppText>
      ) : null}
      <BigButton title="내려놓기" onPress={save} disabled={busy || !text.trim()} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { gap: Spacing.two, marginTop: Spacing.two },
  input: {
    minHeight: MinTouch + 8,
    borderWidth: 1,
    borderRadius: Radius.sm,
    paddingHorizontal: Spacing.three,
    ...TextSizes.body,
  },
  count: { textAlign: 'right', fontVariant: ['tabular-nums'] },
});
