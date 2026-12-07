import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { BigButton } from '@/components/BigButton';
import { Card } from '@/components/Card';
import { Screen } from '@/components/Screen';
import { HELPLINES, MEDICAL_DISCLAIMER } from '@/config/helplines';
import { Spacing } from '@/constants/theme';
import { callHelpline } from '@/lib/callHelpline';

/**
 * 적은 글에서 위험 신호가 보였을 때, 저장한 뒤 먼저 띄우는 화면.
 * next=unload-done 이면 "계속할게요" 로 하루 한 줄 결과 화면으로, 그 밖에는 이전 화면으로 돌아간다.
 */
type Params = { next?: string; id?: string; knot?: string; suggest?: string; masked?: string };

export default function CheckInScreen() {
  const params = useLocalSearchParams<Params>();

  const proceed = () => {
    if (params.next === 'unload-done' && params.id) {
      router.replace({
        pathname: '/unload-done',
        params: { id: params.id, knot: params.knot ?? '0', suggest: params.suggest ?? '0', masked: params.masked ?? '0' },
      });
      return;
    }
    if (router.canGoBack()) router.back();
    else router.replace('/(tabs)/home');
  };

  return (
    <Screen>
      <View style={styles.top}>
        <AppText variant="display" accessibilityRole="header">
          지금 괜찮으세요?
        </AppText>
        <AppText color="textSecondary">
          적어 주신 말은 잘 넣어 두었어요. 그 말이 마음에 걸려서 먼저 여쭤봐요. 많이 힘들다면 혼자 견디지 않아도 괜찮아요.
        </AppText>
      </View>

      {HELPLINES.map((h) => (
        <Card key={h.id} alt>
          <AppText variant="title">{h.name}</AppText>
          <AppText color="textSecondary">{h.description}</AppText>
          <BigButton title={`${h.number} 전화하기`} onPress={() => callHelpline(h)} style={styles.call} />
        </Card>
      ))}

      <BigButton title="괜찮아요, 계속할게요" tone="secondary" size="md" onPress={proceed} />

      <Card>
        <AppText variant="caption" color="textSecondary">
          {MEDICAL_DISCLAIMER}
        </AppText>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { gap: Spacing.two, marginTop: Spacing.four },
  call: { marginTop: Spacing.one },
});
