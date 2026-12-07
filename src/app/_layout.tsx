import { GowunBatang_400Regular } from '@expo-google-fonts/gowun-batang';
import { Newsreader_400Regular } from '@expo-google-fonts/newsreader';
import { useFonts } from 'expo-font';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { AppState } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { initAppTiming } from '@/lib/appTiming';
import { initNotifications, listenNotificationTaps, refreshReminders } from '@/lib/notifications';
import { SettingsProvider, useSettings } from '@/lib/SettingsContext';

SplashScreen.preventAutoHideAsync();
initAppTiming();
initNotifications();

/** 글꼴 '다': 제목 고운바탕, 숫자 Newsreader, 본문 Pretendard (이름은 constants/theme FontFamily) */
const FONTS = {
  GowunBatang_400Regular,
  Newsreader_400Regular,
  'Pretendard-Regular': require('pretendard/dist/public/static/Pretendard-Regular.otf'),
  'Pretendard-Medium': require('pretendard/dist/public/static/Pretendard-Medium.otf'),
  'Pretendard-SemiBold': require('pretendard/dist/public/static/Pretendard-SemiBold.otf'),
};

function Root() {
  const scheme = useColorScheme();
  const { ready: settingsReady } = useSettings();
  // 글꼴을 못 불러와도(fontError) 시스템 글꼴로 계속 연다
  const [fontsLoaded, fontError] = useFonts(FONTS);
  const ready = settingsReady && (fontsLoaded || !!fontError);
  const colors = Colors[scheme === 'dark' ? 'dark' : 'light'];

  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);

  // 알림: 앱을 열 때마다 예약을 다시 맞추고(다음 열림 1회), 알림을 눌러 들어오면 해당 화면으로
  useEffect(() => {
    if (!ready) return;
    void refreshReminders();
    const stopTaps = listenNotificationTaps();
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') void refreshReminders();
    });
    return () => {
      stopTaps();
      sub.remove();
    };
  }, [ready]);

  const navTheme = scheme === 'dark' ? DarkTheme : DefaultTheme;
  const theme = {
    ...navTheme,
    colors: {
      ...navTheme.colors,
      background: colors.background,
      card: colors.surface,
      text: colors.text,
      primary: colors.primary,
      border: colors.border,
    },
  };

  if (!ready) return null;

  return (
    <ThemeProvider value={theme}>
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
        }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="onboarding" options={{ gestureEnabled: false }} />
        <Stack.Screen name="tool/breath" options={{ gestureEnabled: false }} />
        <Stack.Screen name="tool/gonji" options={{ gestureEnabled: false }} />
        <Stack.Screen name="tool/meditation/[id]" />
        <Stack.Screen name="tool/after" options={{ gestureEnabled: false }} />
        <Stack.Screen name="tool/done" options={{ gestureEnabled: false }} />
        <Stack.Screen name="help" options={{ presentation: 'modal' }} />
        <Stack.Screen name="settings" />
        <Stack.Screen name="worry" options={{ gestureEnabled: false }} />
        <Stack.Screen name="unload" />
        <Stack.Screen name="unload-done" options={{ gestureEnabled: false }} />
        <Stack.Screen name="check-in" options={{ presentation: 'modal', gestureEnabled: false }} />
      </Stack>
    </ThemeProvider>
  );
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SettingsProvider>
        <Root />
      </SettingsProvider>
    </GestureHandlerRootView>
  );
}
