import { Children, Fragment, type PropsWithChildren, type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { MinTouch, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import { AppText } from './AppText';
import { Icon } from './Icon';

/** 행 사이에 가는 구분선을 둔 한 묶음 목록 (iOS 그룹 목록) */
export function ListGroup({ children }: PropsWithChildren) {
  const theme = useTheme();
  const items = Children.toArray(children);
  return (
    <View style={[styles.group, { backgroundColor: theme.surface }]}>
      {items.map((child, i) => (
        <Fragment key={i}>
          {i > 0 ? <View style={[styles.separator, { backgroundColor: theme.border }]} /> : null}
          {child}
        </Fragment>
      ))}
    </View>
  );
}

interface ListRowProps {
  title: string;
  subtitle?: string;
  /** 오른쪽에 붙는 짧은 값 (예: "3분") */
  detail?: string;
  onPress: () => void;
  accessibilityLabel?: string;
}

export function ListRow({ title, subtitle, detail, onPress, accessibilityLabel }: ListRowProps) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? [title, detail, subtitle].filter(Boolean).join(', ')}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && { backgroundColor: theme.surfaceAlt }]}>
      <View style={styles.text}>
        <AppText variant="bodyStrong">{title}</AppText>
        {subtitle ? (
          <AppText variant="caption" color="textSecondary">
            {subtitle}
          </AppText>
        ) : null}
      </View>
      {detail ? (
        <AppText variant="caption" color="textSecondary" style={styles.detail}>
          {detail}
        </AppText>
      ) : null}
      <Icon name="chevron" size={16} color={theme.tabInactive} />
    </Pressable>
  );
}

/** 누를 수 없는 행 (토글 등) */
export function ListItem({ children }: { children: ReactNode }) {
  return <View style={styles.item}>{children}</View>;
}

const styles = StyleSheet.create({
  group: { borderRadius: Radius.lg, overflow: 'hidden' },
  separator: { height: StyleSheet.hairlineWidth, marginLeft: Spacing.three },
  row: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
  },
  text: { flex: 1, gap: Spacing.half },
  detail: { fontVariant: ['tabular-nums'] },
  item: { minHeight: MinTouch, paddingHorizontal: Spacing.three, paddingVertical: Spacing.two, justifyContent: 'center' },
});
