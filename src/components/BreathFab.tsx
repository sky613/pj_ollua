import { router } from 'expo-router';
import { Pressable, StyleSheet } from 'react-native';
import Animated, { FadeIn, FadeOut, LinearTransition } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { playHaptic } from '@/haptics/haptics';
import { markToolEntry } from '@/lib/appTiming';
import { useFabCompact } from '@/lib/fabState';

import { AppText } from './AppText';
import { CupMark } from './CupMark';

/** 플로팅 버튼 "지금 숨쉬기" — 어느 탭에서든 1탭으로 1분 숨쉬기 시작 */
export const FAB_HEIGHT = 60;

export function BreathFab({ bottomOffset }: { bottomOffset: number }) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  // 목록을 내려 읽는 동안에는 컵 아이콘만 남겨 내용을 덜 가린다
  const compact = useFabCompact();
  return (
    <Animated.View
      layout={LinearTransition.duration(200)}
      style={[styles.wrap, { bottom: bottomOffset + insets.bottom + Spacing.three }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="지금 숨쉬기, 1분 숨쉬기를 바로 시작합니다"
        onPress={() => {
          playHaptic('select');
          markToolEntry('fab');
          router.push({ pathname: '/tool/breath', params: { entry: 'fab', autostart: '1' } });
        }}
        style={({ pressed }) => [
          styles.fab,
          compact && styles.compact,
          { backgroundColor: theme.primary, shadowColor: '#000' },
          pressed && styles.pressed,
        ]}>
        <CupMark size={20} color={theme.onPrimary} />
        {compact ? null : (
          <Animated.View entering={FadeIn.duration(160)} exiting={FadeOut.duration(80)}>
            <AppText variant="bodyStrong" style={{ color: theme.onPrimary }} numberOfLines={1}>
              지금 숨쉬기
            </AppText>
          </Animated.View>
        )}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', right: Spacing.four },
  fab: {
    height: FAB_HEIGHT,
    paddingHorizontal: Spacing.four,
    borderRadius: Radius.pill,
    flexDirection: 'row',
    gap: Spacing.two,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOpacity: 0.18,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  compact: { width: FAB_HEIGHT, paddingHorizontal: 0 },
  pressed: { opacity: 0.85 },
});
