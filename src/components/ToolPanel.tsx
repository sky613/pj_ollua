import { Pressable, StyleSheet, View } from 'react-native';

import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { formatMmSs } from '@/lib/format';

import { AppText } from './AppText';
import { Card } from './Card';
import { Icon } from './Icon';
import { ProgressBar } from './ProgressBar';

interface ToolPanelProps {
  remainingMs: number;
  progress: number;
  paused: boolean;
  onPause: () => void;
  onResume: () => void;
  label?: string;
}

/** 도구 화면 아래 유리 카드: 남은 시간(큰 숫자) · 멈춤/이어서 버튼 · 진행 막대 */
export function ToolPanel({ remainingMs, progress, paused, onPause, onResume, label = '남은 시간' }: ToolPanelProps) {
  const theme = useTheme();
  return (
    <Card style={styles.card}>
      <View style={styles.row}>
        <View>
          <AppText variant="caption" color="textSecondary">
            {paused ? '잠시 멈췄어요' : label}
          </AppText>
          <AppText variant="numeral" style={styles.num} accessibilityLabel={`남은 시간 ${formatMmSs(remainingMs)}`}>
            {formatMmSs(remainingMs)}
          </AppText>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={paused ? '이어서' : '잠시 멈춤'}
          onPress={paused ? onResume : onPause}
          hitSlop={6}
          style={({ pressed }) => [styles.btn, { backgroundColor: theme.ink }, pressed && styles.pressed]}>
          <Icon name={paused ? 'play' : 'pause'} size={22} color={theme.onInk} />
        </Pressable>
      </View>
      <ProgressBar progress={progress} label="진행" />
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { width: '100%', gap: Spacing.three },
  row: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' },
  num: { marginTop: Spacing.one, fontVariant: ['tabular-nums'] },
  btn: { width: 60, height: 60, borderRadius: Radius.pill, alignItems: 'center', justifyContent: 'center' },
  pressed: { transform: [{ scale: 0.93 }] },
});
