import { Pressable, StyleSheet, View } from 'react-native';

import { MOOD_LABELS, MOOD_LEVELS, type MoodLevel } from '@/config/mood';
import { MinTouch, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import { AppText } from './AppText';

interface MoodPickerProps {
  value: MoodLevel | null;
  onChange: (level: MoodLevel) => void;
}

/** 단계마다 커지는 점. 얼굴 이모지 대신 크기 하나로 강도를 보여 준다. */
const DOT_SIZE: Record<MoodLevel, number> = { 1: 6, 2: 9, 3: 12, 4: 15, 5: 18 };

/** 5단계 마음 체크. 한 번의 탭으로 선택된다. */
export function MoodPicker({ value, onChange }: MoodPickerProps) {
  const theme = useTheme();
  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel="지금 마음 상태"
      style={[styles.wrap, { backgroundColor: theme.glass, borderColor: theme.glassLine }]}>
      {MOOD_LEVELS.map((level) => {
        const selected = value === level;
        const d = DOT_SIZE[level];
        return (
          <Pressable
            key={level}
            accessibilityRole="radio"
            accessibilityState={{ selected }}
            accessibilityLabel={`${level}단계, ${MOOD_LABELS[level]}`}
            onPress={() => onChange(level)}
            style={({ pressed }) => [
              styles.item,
              selected && { backgroundColor: theme.primary },
              pressed && styles.pressed,
            ]}>
            <View style={styles.dotBox}>
              <View
                style={{ width: d, height: d, borderRadius: d / 2, backgroundColor: selected ? theme.onPrimary : theme.textSecondary, opacity: selected ? 1 : 0.5 }}
              />
            </View>
            <AppText
              variant="caption"
              style={{ color: selected ? theme.onPrimary : theme.textSecondary, fontSize: 12, lineHeight: 16 }}
              center
              numberOfLines={2}>
              {MOOD_LABELS[level]}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', gap: Spacing.one, padding: Spacing.one + 2, borderRadius: Radius.lg, borderWidth: 1 },
  item: {
    flex: 1,
    minHeight: MinTouch * 2,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.half,
    gap: Spacing.two,
  },
  dotBox: { height: 24, alignItems: 'center', justifyContent: 'center' },
  pressed: { transform: [{ scale: 0.94 }] },
});
