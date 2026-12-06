import { Pressable, StyleSheet } from 'react-native';

import { MinTouch, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { withJosa } from '@/lib/josa';

import { AppText } from './AppText';
import { Icon } from './Icon';

/** 화면 맨 위 왼쪽의 뒤로 가기/닫기. 쌓인 화면이면 chevron, 모달이면 글자만 쓴다. */
export function BackBar({ label, onPress, chevron = true }: { label: string; onPress: () => void; chevron?: boolean }) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={chevron ? `${withJosa(label, '으로', '로')} 돌아가기` : label}
      onPress={onPress}
      hitSlop={8}
      style={({ pressed }) => [styles.bar, pressed && { opacity: 0.6 }]}>
      {chevron ? <Icon name="back" size={20} color={theme.text} /> : null}
      <AppText variant="bodyStrong" style={{ color: theme.text }}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bar: {
    minHeight: MinTouch,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.half,
    alignSelf: 'flex-start',
    marginLeft: -Spacing.one,
    paddingRight: Spacing.two,
  },
});
