import { useColorScheme as useRNColorScheme } from 'react-native';

import { useSettings } from '@/lib/SettingsContext';

/** 설정의 테마(라이트/다크)를 우선하고, '시스템' 이면 기기 설정을 따른다. */
export function useColorScheme() {
  const system = useRNColorScheme();
  const { settings } = useSettings();
  return settings.themeMode === 'system' ? system : settings.themeMode;
}
