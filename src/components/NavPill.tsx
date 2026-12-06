import { router, type Tabs } from 'expo-router';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeOut, LinearTransition } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FontFamily, Radius, Spacing } from '@/constants/theme';
import { playHaptic } from '@/haptics/haptics';
import { useTheme } from '@/hooks/use-theme';
import { markToolEntry } from '@/lib/appTiming';
import { useFabCompact } from '@/lib/fabState';

import { AppText } from './AppText';
import { Icon, type IconName } from './Icon';

type TabBarProps = Parameters<NonNullable<ComponentProps<typeof Tabs>['tabBar']>>[0];

/** 탭바에 보이는 탭과 아이콘. 여기에 없는 탭(이겨낸 이야기)은 숨긴다 */
const TABS: Record<string, { label: string; icon: IconName }> = {
  home: { label: '홈', icon: 'home' },
  calm: { label: '쉬어가기', icon: 'calm' },
  me: { label: '나', icon: 'me' },
};

export const NAV_PILL_HEIGHT = 64;

/**
 * 화면 아래에 뜨는 유리 알약 탭바. 고른 탭만 이름을 펼치고, 오른쪽 끝에 "숨쉬기" 바로 시작 버튼을 둔다.
 * 목록을 내려 읽는 동안에는 숨쉬기 버튼의 글자를 접어 내용을 덜 가린다.
 */
export function NavPill({ state, emitter, navigateToTab }: TabBarProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const compact = useFabCompact();
  const routes = state.routes.filter((r) => TABS[r.name]);
  const focusedName = state.routes[state.index]?.name;

  return (
    <View pointerEvents="box-none" style={[styles.wrap, { bottom: insets.bottom + Spacing.three }]}>
      <Animated.View
        layout={LinearTransition.duration(200)}
        style={[styles.pill, { backgroundColor: theme.glassStrong, borderColor: theme.glassLine }]}>
        {routes.map((route) => {
          const tab = TABS[route.name];
          const on = route.name === focusedName;
          return (
            <Pressable
              key={route.key}
              accessibilityRole="tab"
              accessibilityState={{ selected: on }}
              accessibilityLabel={`${tab.label} 탭`}
              onPress={() => {
                const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
                if (!on && !event.defaultPrevented) {
                  playHaptic('select');
                  navigateToTab(route.key);
                }
              }}
              style={({ pressed }) => [
                styles.item,
                on && [styles.itemOn, { backgroundColor: theme.primary }],
                pressed && styles.pressed,
              ]}>
              <Icon name={tab.icon} size={20} color={on ? theme.onPrimary : theme.tabInactive} />
              {on ? (
                <Animated.View entering={FadeIn.duration(160)}>
                  <AppText variant="caption" style={[styles.label, { color: theme.onPrimary }]} numberOfLines={1}>
                    {tab.label}
                  </AppText>
                </Animated.View>
              ) : null}
            </Pressable>
          );
        })}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="지금 숨쉬기, 1분 숨쉬기를 바로 시작합니다"
          onPress={() => {
            playHaptic('select');
            markToolEntry('fab');
            router.push({ pathname: '/tool/breath', params: { entry: 'fab', autostart: '1' } });
          }}
          style={({ pressed }) => [styles.breath, { backgroundColor: theme.ink }, compact && styles.breathCompact, pressed && styles.pressed]}>
          <Icon name="breath" size={18} color={theme.onInk} />
          {compact ? null : (
            <Animated.View entering={FadeIn.duration(160)} exiting={FadeOut.duration(80)}>
              <AppText variant="caption" style={[styles.label, { color: theme.onInk }]} numberOfLines={1}>
                숨쉬기
              </AppText>
            </Animated.View>
          )}
        </Pressable>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  pill: {
    height: NAV_PILL_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
    paddingHorizontal: 8,
    borderRadius: Radius.pill,
    borderWidth: 1,
    shadowColor: '#2E241C',
    shadowOpacity: 0.14,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 6,
  },
  item: { height: 48, minWidth: 48, borderRadius: Radius.pill, alignItems: 'center', justifyContent: 'center', flexDirection: 'row' },
  itemOn: { paddingLeft: 14, paddingRight: 18, gap: Spacing.two },
  breath: { height: 48, paddingLeft: 14, paddingRight: 18, gap: Spacing.two, borderRadius: Radius.pill, flexDirection: 'row', alignItems: 'center', marginLeft: Spacing.one },
  breathCompact: { width: 48, paddingLeft: 0, paddingRight: 0, justifyContent: 'center' },
  label: { fontFamily: FontFamily.sansStrong, fontSize: 15, lineHeight: 20 },
  pressed: { transform: [{ scale: 0.93 }] },
});
