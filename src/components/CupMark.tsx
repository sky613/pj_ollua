import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { useTheme } from '@/hooks/use-theme';

interface CupMarkProps {
  size: number;
  /** 테두리·거품 색을 직접 지정 (예: 카멜 버튼 위 흰색) */
  color?: string;
  style?: StyleProp<ViewStyle>;
}

/** 위에서 본 컵: 테두리 링 + 가운데 거품 원. OLLUA의 표식으로 쓴다. */
export function CupMark({ size, color, style }: CupMarkProps) {
  const theme = useTheme();
  const rim = color ?? theme.primaryStrong;
  const stroke = Math.max(2, Math.round(size * 0.11));
  const foam = size * 0.42;
  return (
    <View
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      style={[
        styles.ring,
        { width: size, height: size, borderRadius: size / 2, borderWidth: stroke, borderColor: rim },
        style,
      ]}>
      <View style={{ width: foam, height: foam, borderRadius: foam / 2, backgroundColor: rim }} />
    </View>
  );
}

const styles = StyleSheet.create({
  ring: { alignItems: 'center', justifyContent: 'center' },
});
