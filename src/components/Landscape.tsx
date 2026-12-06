import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

import { useIsDark } from '@/hooks/use-theme';
import { DARK_LAND, landPaletteAt, type LandPalette } from '@/lib/landscape';

/**
 * 화면 전체 뒤에 깔리는 들판 풍경: 겹 산 · 안개 · 언덕 위 오두막과 나무.
 * 모양은 고정 시드라 매번 같고, 색만 시각(라이트)이나 다크 모드에 따라 바뀐다.
 */
const W = 400;
const H = 800;
const HZ = 360;

const f = (n: number) => n.toFixed(1);
const rng = (seed: number) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

function ridge(base: number, amp: number, waves: number, seed: number, bottom: number, sharp = 1) {
  const r = rng(seed);
  const ph = [r() * 6.3, r() * 6.3, r() * 6.3];
  const y = (x: number) => {
    const u = (x / W) * Math.PI * 2 * waves;
    const v = 0.55 * Math.sin(u + ph[0]) + 0.3 * Math.sin(u * 2.3 + ph[1]) + 0.15 * Math.sin(u * 5.1 + ph[2]);
    return base - amp * Math.sign(v) * Math.abs(v) ** sharp;
  };
  let d = `M0 ${bottom}`;
  for (let i = 0; i <= 90; i++) {
    const x = (W * i) / 90;
    d += ` L${f(x)} ${f(y(x))}`;
  }
  return { d: `${d} L${W} ${bottom}Z`, y };
}

// 장면 모양은 한 번만 계산한다
const SEED = 11;
const far = ridge(HZ - 95, 70, 1.6, SEED, HZ + 10);
const mid = ridge(HZ - 38, 40, 2.4, SEED + 7, HZ + 20, 1.4);
const hill = ridge(HZ + 6, 16, 1.1, SEED + 13, H);
const near = ridge(HZ + 70, 24, 0.8, SEED + 21, H);
const CX = W * 0.66;
const CY = hill.y(CX) + 3;
const CLOUDS = [
  [0.18, 0.16, 90, 16],
  [0.42, 0.1, 120, 14],
  [0.7, 0.2, 100, 18],
  [0.88, 0.12, 70, 12],
] as const;

/** 지금 시각(소수 시). 1분마다 갱신 */
function useHourOfDay() {
  const now = () => {
    const d = new Date();
    return d.getHours() + d.getMinutes() / 60;
  };
  const [hour, setHour] = useState(now);
  useEffect(() => {
    const id = setInterval(() => setHour(now()), 60_000);
    return () => clearInterval(id);
  }, []);
  return hour;
}

export function useLandPalette(): LandPalette {
  const dark = useIsDark();
  const hour = useHourOfDay();
  return dark ? DARK_LAND : landPaletteAt(hour);
}

export function Landscape() {
  const p = useLandPalette();
  const s = 1;
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
      <Svg width="100%" height="100%" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice">
        <Defs>
          <LinearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={p.sky[0]} />
            <Stop offset="0.55" stopColor={p.sky[1]} />
            <Stop offset="1" stopColor={p.sky[2]} />
          </LinearGradient>
          <LinearGradient id="field" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={p.field[0]} />
            <Stop offset="0.45" stopColor={p.field[1]} />
            <Stop offset="1" stopColor={p.field[2]} />
          </LinearGradient>
          <LinearGradient id="haze" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={p.sky[2]} stopOpacity="0" />
            <Stop offset="0.7" stopColor={p.sky[2]} stopOpacity="0.85" />
            <Stop offset="1" stopColor={p.sky[2]} stopOpacity="0" />
          </LinearGradient>
        </Defs>
        <Rect width={W} height={H} fill="url(#sky)" />
        {CLOUDS.map(([x, y, rx, ry]) => (
          <Ellipse key={x} cx={W * x} cy={H * y} rx={rx * s} ry={ry * s} fill={p.cloud} opacity={0.45} />
        ))}
        <Circle cx={(W * p.sx) / 100} cy={(H * p.sy) / 100} r={22 * s} fill={p.sun} opacity={p.sa} />
        <Path d={far.d} fill={p.m[0]} opacity={0.75} />
        <Path d={mid.d} fill={p.m[1]} opacity={0.9} />
        <Rect y={HZ - 70 * s} width={W} height={90 * s} fill="url(#haze)" />
        <Path d={hill.d} fill={p.field[0]} />
        <G fill={p.sil}>
          <Rect x={CX - 15} y={CY - 15} width={30} height={17} />
          <Path d={`M${CX - 18} ${CY - 14} L${CX} ${CY - 29} L${CX + 18} ${CY - 14}Z`} />
          <Rect x={CX + 7} y={CY - 27} width={4} height={8} />
          <Rect x={CX - 46} y={CY - 20} width={3} height={22} />
          <Circle cx={CX - 44.5} cy={CY - 30} r={11} />
          <Circle cx={CX - 51} cy={CY - 22} r={8} />
          <Circle cx={CX - 38} cy={CY - 23} r={8.5} />
          <Circle cx={CX + 40} cy={CY - 8} r={6} />
          <Rect x={CX + 39.2} y={CY - 6} width={1.6} height={8} />
        </G>
        <Rect x={CX - 8} y={CY - 10} width={5} height={5} fill="#F6D7A0" opacity={p.win} />
        <Rect x={CX + 2} y={CY - 10} width={5} height={5} fill="#F6D7A0" opacity={p.win} />
        <Rect y={HZ - 10 * s} width={W} height={60 * s} fill="url(#haze)" opacity={0.35} />
        <Path d={near.d} fill="url(#field)" />
        <Path
          d={`M0 ${HZ + 150} Q${W / 2} ${HZ + 110} ${W} ${HZ + 160}`}
          stroke={p.glow}
          strokeWidth={34}
          opacity={0.16}
          fill="none"
        />
      </Svg>
    </View>
  );
}
