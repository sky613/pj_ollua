import { useRef, type PropsWithChildren } from 'react';
import { ScrollView, StyleSheet, View, type NativeScrollEvent, type NativeSyntheticEvent, type ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { MaxContentWidth, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { setFabCompact } from '@/lib/fabState';

import { Landscape } from './Landscape';

interface ScreenProps extends PropsWithChildren {
  scroll?: boolean;
  contentStyle?: ViewStyle;
  /** 탭 화면이면 하단 탭 막대만큼 여백 */
  bottomInset?: number;
  /** 아래로 스크롤하면 플로팅 버튼을 작게 줄인다 (탭 화면) */
  fabAware?: boolean;
  edges?: ('top' | 'bottom')[];
  /** 뒤에 안개빛 그라데이션을 깐다 (기본). 끄면 단색 배경 */
  landscape?: boolean;
}

/** 이 거리 이내(맨 위 근처)에서는 플로팅 버튼을 항상 펼쳐 둔다 */
const FAB_EXPAND_ZONE = 48;

export function Screen({
  children,
  scroll = true,
  contentStyle,
  bottomInset = 0,
  fabAware,
  edges = ['top', 'bottom'],
  landscape = true,
}: ScreenProps) {
  const theme = useTheme();
  const lastY = useRef(0);

  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const y = e.nativeEvent.contentOffset.y;
    const dy = y - lastY.current;
    if (y <= FAB_EXPAND_ZONE || dy < -4) setFabCompact(false);
    else if (dy > 4) setFabCompact(true);
    lastY.current = y;
  };

  const inner = (
    <View style={[styles.content, { paddingBottom: Spacing.four + bottomInset }, contentStyle]}>{children}</View>
  );
  return (
    <View style={[styles.safe, { backgroundColor: theme.background }]}>
      {landscape ? <Landscape /> : null}
      <SafeAreaView edges={edges} style={styles.safe}>
        {scroll ? (
          <ScrollView
            contentContainerStyle={styles.scroll}
            keyboardShouldPersistTaps="handled"
            onScroll={fabAware ? onScroll : undefined}
            scrollEventThrottle={fabAware ? 32 : undefined}>
            {inner}
          </ScrollView>
        ) : (
          <View style={styles.scroll}>{inner}</View>
        )}
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { flexGrow: 1, alignItems: 'center' },
  content: {
    flex: 1,
    width: '100%',
    maxWidth: MaxContentWidth,
    paddingHorizontal: Spacing.three,
    paddingTop: Spacing.two,
    gap: Spacing.three,
  },
});
