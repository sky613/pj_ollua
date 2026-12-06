import { useReducedMotion } from 'react-native-reanimated';

import { useSettings } from '@/lib/SettingsContext';

/** 3D 장면을 쓸지: 설정의 '입체 효과' 가 켜져 있고, 동작 줄이기가 꺼져 있을 때만. */
export function useThreeEnabled(): boolean {
  const { settings } = useSettings();
  const reducedMotion = useReducedMotion();
  return settings.effects3d && !reducedMotion;
}
