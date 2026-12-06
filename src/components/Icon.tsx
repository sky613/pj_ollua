import { Ionicons } from '@expo/vector-icons';
import { SymbolView } from 'expo-symbols';
import type { ComponentProps } from 'react';
import { Platform, type ColorValue } from 'react-native';
import type { SFSymbol } from 'sf-symbols-typescript';

/** iOS 는 SF Symbols, 그 외(Android·웹)는 Ionicons 로 같은 뜻의 아이콘을 그린다 */
const ICONS = {
  home: { ios: 'house', other: 'home-outline' },
  calm: { ios: 'water.waves', other: 'water-outline' },
  me: { ios: 'person', other: 'person-outline' },
  chevron: { ios: 'chevron.right', other: 'chevron-forward' },
  back: { ios: 'chevron.left', other: 'chevron-back' },
  close: { ios: 'xmark', other: 'close' },
  pause: { ios: 'pause.fill', other: 'pause' },
  play: { ios: 'play.fill', other: 'play' },
  breath: { ios: 'wind', other: 'leaf-outline' },
  hand: { ios: 'hand.raised', other: 'hand-left-outline' },
  listen: { ios: 'headphones', other: 'headset-outline' },
  gear: { ios: 'gearshape', other: 'settings-outline' },
} satisfies Record<string, { ios: SFSymbol; other: ComponentProps<typeof Ionicons>['name'] }>;

export type IconName = keyof typeof ICONS;

export function Icon({ name, size = 22, color }: { name: IconName; size?: number; color: ColorValue }) {
  const icon = ICONS[name];
  if (Platform.OS === 'ios') {
    return <SymbolView name={icon.ios} size={size} tintColor={color} weight="medium" />;
  }
  return <Ionicons name={icon.other} size={size} color={color as string} />;
}
