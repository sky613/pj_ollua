import { Fragment } from 'react';
import { StyleSheet, View } from 'react-native';

import { nextTool } from '@/config/mood';
import { TOOL_LABELS, type ToolId } from '@/config/tools';
import { FontFamily, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import { AppText } from './AppText';

interface ToolRouteProps {
  /** 경로의 첫 도구 */
  first: ToolId;
  /** 지금 정거장 (0부터) */
  current: number;
}

const SHORT: Record<ToolId, string> = { breath: '숨쉬기', gonji: '곤지곤지', meditation: '명상' };

/** "아직이요" 를 누르면 이어지는 세 도구를 한 줄 노선처럼 보여 준다. 지난 정거장은 줄을 긋고, 지금 정거장은 진하게. */
export function ToolRoute({ first, current }: ToolRouteProps) {
  const theme = useTheme();
  const stops: ToolId[] = [first, nextTool(first), nextTool(nextTool(first))];
  return (
    <View
      style={styles.row}
      accessible
      accessibilityLabel={`순서: ${stops.map((t) => TOOL_LABELS[t]).join(', ')}. 지금 ${TOOL_LABELS[stops[current]]}`}>
      {stops.map((t, i) => {
        const on = i === current;
        const passed = i < current;
        return (
          <Fragment key={t}>
            {i > 0 ? <View style={[styles.dash, { backgroundColor: theme.textSecondary }]} /> : null}
            <View
              style={[
                styles.stop,
                on
                  ? { backgroundColor: theme.ink, borderColor: theme.ink }
                  : { backgroundColor: theme.glassStrong, borderColor: theme.glassLine },
              ]}>
              <AppText
                variant="caption"
                numberOfLines={1}
                style={[
                  { color: on ? theme.onInk : theme.textSecondary, fontFamily: FontFamily.sansMedium },
                  passed && styles.passed,
                ]}>
                {SHORT[t]}
              </AppText>
            </View>
          </Fragment>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  stop: { height: 36, paddingHorizontal: Spacing.three - 2, borderRadius: Radius.pill, borderWidth: 1, justifyContent: 'center' },
  dash: { flex: 1, minWidth: 10, height: StyleSheet.hairlineWidth * 2, opacity: 0.4 },
  passed: { textDecorationLine: 'line-through', opacity: 0.7 },
});
