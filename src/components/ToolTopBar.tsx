import { Pressable, StyleSheet, View } from 'react-native';

import { MinTouch, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import { AppText } from './AppText';
import { Icon } from './Icon';

interface ToolTopBarProps {
  title?: string;
  /** 오른쪽 작은 칩 (예: "기본 3-5", "1분") */
  chip?: string;
  onClose: () => void;
  /** 닫기 대신 뒤로 화살표 */
  back?: boolean;
}

/** 도구 화면 맨 위: 둥근 유리 닫기 버튼 · 제목 · 정보 칩 */
export function ToolTopBar({ title, chip, onClose, back }: ToolTopBarProps) {
  const theme = useTheme();
  return (
    <View style={styles.bar}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={back ? '뒤로' : '그만하기'}
        onPress={onClose}
        hitSlop={6}
        style={({ pressed }) => [
          styles.round,
          { backgroundColor: theme.glassStrong, borderColor: theme.glassLine },
          pressed && styles.pressed,
        ]}>
        <Icon name={back ? 'back' : 'close'} size={18} color={theme.text} />
      </Pressable>
      {title ? (
        <AppText variant="bodyStrong" accessibilityRole="header" style={styles.title} numberOfLines={1}>
          {title}
        </AppText>
      ) : null}
      {chip ? (
        <View style={[styles.chip, { backgroundColor: theme.glassStrong, borderColor: theme.glassLine }]}>
          <AppText variant="caption">{chip}</AppText>
        </View>
      ) : (
        <View style={styles.spacer} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: Spacing.two },
  round: {
    width: MinTouch,
    height: MinTouch,
    borderRadius: Radius.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { flex: 1, textAlign: 'center', fontSize: 15 },
  chip: {
    minWidth: MinTouch,
    height: 40,
    paddingHorizontal: Spacing.three,
    borderRadius: Radius.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  spacer: { width: MinTouch },
  pressed: { transform: [{ scale: 0.93 }] },
});
