import { useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';

import { useTheme } from '@/hooks/use-theme';
import type { GonjiMotion } from '@/pacer/gonjiSchedule';

interface GonjiDiscProps {
  size: number;
  /** 지금 박자의 동작. null 이면 쥔 모양으로 멈춰 있다 */
  motion: GonjiMotion | null;
  /** 박자마다 바뀌는 값. 같은 동작이 이어져도 다시 움직이게 */
  beatKey: number;
  /** 지금 박자 간격(ms). 펴기 애니메이션 길이를 정한다 */
  beatMs: number;
  onPress?: () => void;
  accessibilityLabel?: string;
}

/**
 * 곤지곤지 원판(시안 B): 숨쉬기·명상과 같은 어두운 원판 안의 빛.
 * 쥐면 빛이 작고 단단하게 모이고, 펴면 점선 고리까지 퍼진다. 숫자·손 그림 없이 박자를 보여 준다.
 */
export function GonjiDisc({ size, motion, beatKey, beatMs, onPress, accessibilityLabel }: GonjiDiscProps) {
  const theme = useTheme();
  const reduced = useReducedMotion();
  const spread = useSharedValue(0); // 0 쥠 → 1 폄
  const tap = useSharedValue(1);

  useEffect(() => {
    const open = motion === 'release' ? 1 : 0;
    const duration = reduced ? 0 : open ? Math.min(700, beatMs * 0.8) : 200;
    spread.set(withTiming(open, { duration, easing: open ? Easing.out(Easing.cubic) : Easing.in(Easing.quad) }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [motion, beatKey]);

  const spreadStyle = useAnimatedStyle(() => ({
    opacity: 0.35 + 0.6 * spread.value,
    transform: [{ scale: 0.36 + 0.64 * spread.value }],
  }));
  const coreStyle = useAnimatedStyle(() => ({
    opacity: 1 - spread.value,
    transform: [{ scale: (1 + 0.5 * spread.value) * tap.value }],
  }));

  const light = size * 0.79;
  const core = size * 0.27;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? '빛을 쥐는 원판. 박자에 맞춰 눌러도 괜찮아요'}
      onPress={() => {
        if (!reduced) tap.set(withTiming(0.9, { duration: 60 }, () => tap.set(withTiming(1, { duration: 140 }))));
        onPress?.();
      }}
      style={[styles.disc, { width: size, height: size, borderRadius: size / 2 }]}>
      <Svg width={size} height={size} viewBox="-124 -124 248 248" style={StyleSheet.absoluteFill}>
        <Defs>
          <RadialGradient id="gdisc" cx="50%" cy="42%" r="60%">
            <Stop offset="0" stopColor="#4A3A2D" />
            <Stop offset="1" stopColor={theme.knotDisc} />
          </RadialGradient>
        </Defs>
        <Circle r={124} fill="url(#gdisc)" />
        <Circle r={98} fill="none" stroke="rgba(243,230,210,0.32)" strokeWidth={1.5} strokeDasharray={[4, 5]} />
      </Svg>
      <Animated.View style={[styles.center, { width: light, height: light }, spreadStyle]} pointerEvents="none">
        <Svg width={light} height={light} viewBox="-50 -50 100 100">
          <Defs>
            <RadialGradient id="gspread" cx="50%" cy="50%" r="50%">
              <Stop offset="0" stopColor="#FFF7E6" stopOpacity="0.95" />
              <Stop offset="0.45" stopColor="#EBD3A6" stopOpacity="0.55" />
              <Stop offset="1" stopColor="#EBD3A6" stopOpacity="0" />
            </RadialGradient>
          </Defs>
          <Circle r={50} fill="url(#gspread)" />
        </Svg>
      </Animated.View>
      <Animated.View style={[styles.center, { width: core, height: core }, coreStyle]} pointerEvents="none">
        <Svg width={core} height={core} viewBox="-50 -50 100 100">
          <Defs>
            <RadialGradient id="gcore" cx="45%" cy="40%" r="60%">
              <Stop offset="0" stopColor="#FFF7E6" />
              <Stop offset="0.6" stopColor="#EBD3A6" />
              <Stop offset="1" stopColor="#D9B47C" />
            </RadialGradient>
          </Defs>
          <Circle r={47} fill="url(#gcore)" stroke={theme.knotLine} strokeWidth={3} />
        </Svg>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  disc: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.5)',
    shadowColor: '#1E1610',
    shadowOpacity: 0.45,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 18 },
    elevation: 10,
  },
  center: { position: 'absolute' },
});

/** 원판만 쓰는 곳(시작 전 미리보기)에서 쓰는 정적 버전 */
export function GonjiDiscStatic({ size }: { size: number }) {
  return (
    <View pointerEvents="none">
      <GonjiDisc size={size} motion={null} beatKey={0} beatMs={750} accessibilityLabel="빛을 쥐는 원판" />
    </View>
  );
}
