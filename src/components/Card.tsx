import type { PropsWithChildren } from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

interface CardProps extends PropsWithChildren {
  onPress?: () => void;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
  /** 불투명 흰 카드 (유리 카드 안에 한 번 더 얹을 때, 목록) */
  alt?: boolean;
}

/** 풍경 위에 뜨는 젖빛 유리 카드. alt 는 불투명 카드 */
export function Card({ children, onPress, accessibilityLabel, style, alt }: CardProps) {
  const theme = useTheme();
  const base = [
    styles.card,
    alt
      ? { backgroundColor: theme.surface, borderColor: theme.surface, borderRadius: Radius.lg }
      : { backgroundColor: theme.glass, borderColor: theme.glassLine },
    style,
  ];
  if (!onPress) return <View style={base}>{children}</View>;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={({ pressed }) => [base, pressed && styles.pressed]}>
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: Radius.xl,
    borderWidth: 1,
    padding: Spacing.three + 4,
    gap: Spacing.two,
  },
  pressed: { transform: [{ scale: 0.98 }] },
});
