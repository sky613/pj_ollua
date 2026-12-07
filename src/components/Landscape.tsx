import { useEffect, useId, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient, RadialGradient, Rect, Stop } from 'react-native-svg';

import { useIsDark, useTheme } from '@/hooks/use-theme';
import { DARK_LAND, landPaletteAt, type LandPalette } from '@/lib/landscape';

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

/** 화면 뒤에 깔리는 정적인 안개빛 그라데이션. 기존 배경 컴포넌트의 호출부를 유지한다. */
export function Landscape() {
  const theme = useTheme();
  const id = useId().replace(/:/g, '');
  const baseId = `${id}-base`;
  const glowId = `${id}-glow`;
  const hazeId = `${id}-haze`;

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
      <Svg width="100%" height="100%" viewBox="0 0 400 800" preserveAspectRatio="none">
        <Defs>
          <LinearGradient id={baseId} x1="0" y1="0" x2="0.34" y2="1">
            <Stop offset="0" stopColor={theme.backgroundStart} />
            <Stop offset="1" stopColor={theme.backgroundEnd} />
          </LinearGradient>
          <RadialGradient id={hazeId} cx="0%" cy="75%" r="85%">
            <Stop offset="0" stopColor={theme.backgroundHaze} />
            <Stop offset="0.7" stopColor={theme.backgroundHaze} stopOpacity="0" />
          </RadialGradient>
          <RadialGradient id={glowId} cx="90%" cy="10%" r="80%">
            <Stop offset="0" stopColor={theme.backgroundGlow} />
            <Stop offset="0.7" stopColor={theme.backgroundGlow} stopOpacity="0" />
          </RadialGradient>
        </Defs>
        <Rect width="400" height="800" fill={`url(#${baseId})`} />
        <Rect width="400" height="800" fill={`url(#${hazeId})`} />
        <Rect width="400" height="800" fill={`url(#${glowId})`} />
      </Svg>
    </View>
  );
}
