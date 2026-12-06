import { Pressable, StyleSheet, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';

import { FontFamily, MinTouch, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import { AppText } from './AppText';

/**
 * primary: 꿀빛 주 버튼 / ink: 진한 버튼 / secondary: 유리 버튼 / ghost: 밑줄 글자 버튼 / danger: 위험
 */
type Tone = 'primary' | 'ink' | 'secondary' | 'ghost' | 'danger';

interface BigButtonProps extends Omit<PressableProps, 'style'> {
  title: string;
  subtitle?: string;
  tone?: Tone;
  size?: 'lg' | 'md';
  style?: StyleProp<ViewStyle>;
}

/** 큰 터치 영역의 기본 버튼. 화면당 행동 하나 원칙에서 주 버튼으로 쓴다. */
export function BigButton({ title, subtitle, tone = 'primary', size = 'lg', style, disabled, ...rest }: BigButtonProps) {
  const theme = useTheme();
  const bg =
    tone === 'primary'
      ? theme.primary
      : tone === 'ink'
        ? theme.ink
        : tone === 'danger'
          ? theme.danger
          : tone === 'secondary'
            ? theme.glassStrong
            : 'transparent';
  const border = tone === 'secondary' ? theme.glassLine : bg;
  const fg =
    tone === 'primary' ? theme.onPrimary : tone === 'ink' ? theme.onInk : tone === 'danger' ? '#FFFFFF' : theme.text;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={subtitle ? `${title}, ${subtitle}` : title}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      style={({ pressed }) => [
        styles.base,
        size === 'lg' ? styles.lg : styles.md,
        { backgroundColor: bg, borderColor: border },
        pressed && styles.pressed,
        disabled && styles.disabled,
        style,
      ]}
      {...rest}>
      <AppText
        variant="bodyStrong"
        style={[{ color: fg }, tone === 'ghost' && { ...styles.ghost, textDecorationColor: theme.textSecondary }]}
        center>
        {title}
      </AppText>
      {subtitle ? (
        <AppText variant="caption" style={{ color: fg, opacity: 0.8 }} center>
          {subtitle}
        </AppText>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: MinTouch,
    borderRadius: Radius.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.four,
    gap: 2,
  },
  lg: { paddingVertical: Spacing.three, minHeight: 60 },
  md: { paddingVertical: Spacing.two + 4, minHeight: 52 },
  ghost: { textDecorationLine: 'underline', fontFamily: FontFamily.sansMedium },
  pressed: { transform: [{ scale: 0.97 }], opacity: 0.92 },
  disabled: { opacity: 0.5 },
});
