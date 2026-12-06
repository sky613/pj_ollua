import { createContext, useCallback, useContext, useEffect, useMemo, useState, type PropsWithChildren } from 'react';

import { Appearance, Platform } from 'react-native';

import { DEFAULT_SETTINGS, getRepo, type Settings } from '@/db';

interface SettingsContextValue {
  settings: Settings;
  ready: boolean;
  update: (patch: Partial<Settings>) => Promise<void>;
  refresh: () => Promise<void>;
}

const Ctx = createContext<SettingsContextValue>({
  settings: DEFAULT_SETTINGS,
  ready: false,
  update: async () => {},
  refresh: async () => {},
});

export function SettingsProvider({ children }: PropsWithChildren) {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [ready, setReady] = useState(false);

  const refresh = useCallback(async () => {
    const repo = await getRepo();
    setSettings(await repo.getSettings());
  }, []);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const repo = await getRepo();
        const s = await repo.getSettings();
        if (alive) setSettings(s);
      } finally {
        if (alive) setReady(true);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  // 네이티브 컨트롤(Switch, 알림창, 키보드)도 고른 테마를 따르게 한다. 웹은 use-color-scheme.web 에서 처리
  useEffect(() => {
    if (Platform.OS === 'web') return;
    Appearance.setColorScheme(settings.themeMode === 'system' ? 'unspecified' : settings.themeMode);
  }, [settings.themeMode]);

  const update = useCallback(async (patch: Partial<Settings>) => {
    setSettings((s) => ({ ...s, ...patch }));
    const repo = await getRepo();
    const next = await repo.updateSettings(patch);
    setSettings(next);
  }, []);

  const value = useMemo(() => ({ settings, ready, update, refresh }), [settings, ready, update, refresh]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useSettings() {
  return useContext(Ctx);
}
