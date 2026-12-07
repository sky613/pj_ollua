import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Circle, Defs, G, Path, RadialGradient, Stop } from 'react-native-svg';

import { useTheme } from '@/hooks/use-theme';
import { getKnotDesign, KNOT_STARS, KNOTS, type KnotKind } from '@/lib/knot';

interface KnotProps {
  kind?: KnotKind;
  /** 수집 매듭의 고정 번호. 없으면 도구의 기본 무늬 */
  designId?: number;
  size: number;
  /** 묶음(strand)마다 0~1. 없으면 다 그려진 상태 */
  progress?: number[];
  /** 무늬 크기 (원판은 그대로). 숨쉬기는 숨을 따라 커졌다 작아진다 */
  artScale?: number;
  /** 아직 안 그려진 무늬를 흐리게 미리 보여 준다 */
  ghost?: boolean;
  /** 작은 썸네일: 홈선(가는 안쪽 선)을 빼서 가볍게 */
  mini?: boolean;
  style?: StyleProp<ViewStyle>;
}

/** 어두운 원판 위에 크림색 선으로 한 올씩 그려지는 매듭 */
export function Knot({ kind = 'breath', designId, size, progress, artScale = 0.9, ghost = false, mini = false, style }: KnotProps) {
  const theme = useTheme();
  const strands = designId === undefined ? KNOTS[kind] : getKnotDesign(designId);
  return (
    <View
      style={[{ width: size, height: size, borderRadius: size / 2 }, !mini && styles.shadow, style]}
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden>
      <Svg width={size} height={size} viewBox="-118 -118 236 236">
        <Defs>
          <RadialGradient id="disc" cx="50%" cy="42%" r="60%">
            <Stop offset="0" stopColor={theme.knotDiscHighlight} />
            <Stop offset="1" stopColor={theme.knotDisc} />
          </RadialGradient>
        </Defs>
        <Circle r={118} fill="url(#disc)" />
        <G opacity={mini ? 0.6 : 1}>
          {KNOT_STARS.map((s, i) => (
            <Circle key={i} cx={s.x} cy={s.y} r={s.r} fill={theme.knotLine} opacity={s.o} />
          ))}
        </G>
        <G scale={artScale}>
          {ghost
            ? strands.flat().map((l, i) => (
                <Path key={`g${i}`} d={l.d} fill="none" stroke={theme.knotLine} strokeWidth={6} opacity={0.07} />
              ))
            : null}
          {strands.map((strand, si) => {
            const v = progress ? (progress[si] ?? 0) : 1;
            if (v <= 0.001) return null; // 둥근 끝점이 점으로 남지 않게 아직 안 그린 올은 빼 둔다
            return strand.map((l, li) => {
              const dash = v >= 0.999 ? undefined : [l.len, l.len];
              const offset = v >= 0.999 ? undefined : l.len * (1 - v);
              return (
                <G key={`${si}-${li}`}>
                  <Path
                    d={l.d}
                    fill="none"
                    stroke={theme.knotLine}
                    strokeWidth={6.5}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeDasharray={dash}
                    strokeDashoffset={offset}
                  />
                  {mini ? null : (
                    <Path
                      d={l.d}
                      fill="none"
                      stroke={theme.knotGroove}
                      strokeWidth={1.1}
                      strokeLinecap="round"
                      strokeDasharray={dash}
                      strokeDashoffset={offset}
                    />
                  )}
                </G>
              );
            });
          })}
        </G>
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  shadow: {
    shadowColor: '#192C21',
    shadowOpacity: 0.45,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 18 },
    elevation: 10,
  },
});
