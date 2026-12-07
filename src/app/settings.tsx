import { router } from 'expo-router';
import * as Updates from 'expo-updates';
import { useState } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { BackBar } from '@/components/BackBar';
import { BigButton } from '@/components/BigButton';
import { Card } from '@/components/Card';
import { Screen } from '@/components/Screen';
import { Segmented } from '@/components/Segmented';
import { ToggleRow } from '@/components/ToggleRow';
import { MEDICAL_DISCLAIMER } from '@/config/helplines';
import { GONJI_DEFAULTS } from '@/config/tools';
import { LATE_OPEN_NOTICE, TIME_STEP_MIN } from '@/config/worry';
import { MinTouch, Radius, Spacing } from '@/constants/theme';
import type { ThemeMode } from '@/db';
import { playHaptic, type HapticStrength } from '@/haptics/haptics';
import { useTheme } from '@/hooks/use-theme';
import { formatDateShort } from '@/lib/format';
import { ensureNotificationPermission, refreshReminders } from '@/lib/notifications';
import { useSettings } from '@/lib/SettingsContext';
import { formatHmKorean, isLateOpenTime, shiftHm } from '@/lib/worryLock';

const STEP = 5;

function Stepper({ label, value, onChange, min, max }: { label: string; value: number; onChange: (v: number) => void; min: number; max: number }) {
  const theme = useTheme();
  const btn = (text: string, delta: number, disabled: boolean) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${label} ${delta > 0 ? '늘리기' : '줄이기'}`}
      disabled={disabled}
      onPress={() => onChange(Math.min(max, Math.max(min, value + delta)))}
      style={[styles.stepBtn, { backgroundColor: theme.surfaceAlt, borderColor: theme.border }, disabled && { opacity: 0.4 }]}>
      <AppText variant="title">{text}</AppText>
    </Pressable>
  );
  return (
    <View style={styles.stepRow}>
      <AppText variant="bodyStrong" style={{ flex: 1 }}>
        {label}
      </AppText>
      {btn('−', -STEP, value - STEP < min)}
      <AppText variant="title" style={styles.stepValue} accessibilityLabel={`${label} 분당 ${value}회`}>
        {value}
      </AppText>
      {btn('+', STEP, value + STEP > max)}
    </View>
  );
}

/** 30분 단위 시간 조절. 하루를 넘으면 반대쪽으로 돈다 */
function TimeStepper({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  const theme = useTheme();
  const btn = (text: string, delta: number) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${label} ${TIME_STEP_MIN}분 ${delta > 0 ? '늦추기' : '당기기'}`}
      onPress={() => onChange(shiftHm(value, delta))}
      style={[styles.stepBtn, { backgroundColor: theme.surfaceAlt, borderColor: theme.border }]}>
      <AppText variant="title">{text}</AppText>
    </Pressable>
  );
  return (
    <View style={styles.stepRow}>
      <AppText variant="bodyStrong" style={{ flex: 1 }}>
        {label}
      </AppText>
      {btn('−', -TIME_STEP_MIN)}
      <AppText variant="bodyStrong" style={styles.timeValue} accessibilityLabel={`${label} ${formatHmKorean(value)}`}>
        {formatHmKorean(value)}
      </AppText>
      {btn('+', TIME_STEP_MIN)}
    </View>
  );
}

export default function SettingsScreen() {
  const { settings, update } = useSettings();
  const [permissionOff, setPermissionOff] = useState(false);

  const updateReminders = async (patch: Partial<typeof settings>, ask = false) => {
    await update(patch);
    await refreshReminders(ask);
    if (ask && Platform.OS !== 'web') setPermissionOff(!(await ensureNotificationPermission(false)));
  };

  const setStart = (v: number) => update({ gonjiStartBpm: v, gonjiEndBpm: Math.min(settings.gonjiEndBpm, v) });
  const setEnd = (v: number) => update({ gonjiEndBpm: v, gonjiStartBpm: Math.max(settings.gonjiStartBpm, v) });

  return (
    <Screen>
      <BackBar label="나" onPress={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)/me'))} />
      <AppText variant="display" accessibilityRole="header">
        설정
      </AppText>

      <Card>
        <AppText variant="bodyStrong">걱정 보관함 열림 시간</AppText>
        <AppText variant="caption" color="textSecondary">
          이 시간에 넣어 둔 걱정이 열리고, 보관함에 걱정이 있을 때만 알림이 한 번 와요.
        </AppText>
        <TimeStepper label="열림" value={settings.worryOpenTime} onChange={(v) => void updateReminders({ worryOpenTime: v })} />
        {isLateOpenTime(settings.worryOpenTime) ? (
          <AppText variant="caption" color="primaryStrong" accessibilityLiveRegion="polite">
            {LATE_OPEN_NOTICE}
          </AppText>
        ) : null}
      </Card>

      <Card>
        <ToggleRow
          label="하루 한 줄 비우기 알림"
          description="정한 시간에 하루 한 번만 알려 드려요."
          value={settings.unloadReminderEnabled}
          onChange={(v) => void updateReminders({ unloadReminderEnabled: v }, v)}
        />
        {settings.unloadReminderEnabled ? (
          <TimeStepper label="알림" value={settings.unloadReminderTime} onChange={(v) => void updateReminders({ unloadReminderTime: v })} />
        ) : null}
        {permissionOff && settings.unloadReminderEnabled ? (
          <AppText variant="caption" color="danger">
            알림 권한이 꺼져 있어요. 기기 설정에서 OLLUA 알림을 켜 주세요.
          </AppText>
        ) : null}
      </Card>

      <Card>
        <ToggleRow
          label="무음 모드 기본값"
          description="앱을 열 때 무음 모드로 시작해요. 쉬어가기 탭에서 그때그때 바꿀 수 있어요."
          value={settings.silentDefault}
          onChange={(v) => update({ silentDefault: v, silentMode: v })}
        />
      </Card>

      <Card>
        <AppText variant="bodyStrong">화면 테마</AppText>
        <Segmented<ThemeMode>
          accessibilityLabel="화면 테마"
          value={settings.themeMode}
          onChange={(v) => void update({ themeMode: v })}
          options={[
            { value: 'system', label: '시스템' },
            { value: 'light', label: '라이트' },
            { value: 'dark', label: '다크' },
          ]}
        />
        <AppText variant="caption" color="textSecondary">
          시스템을 고르면 기기의 밝게/어둡게 설정을 따라요.
        </AppText>
      </Card>

      <Card>
        <AppText variant="bodyStrong">진동 세기</AppText>
        <Segmented<HapticStrength>
          accessibilityLabel="진동 세기"
          value={settings.hapticStrength}
          onChange={(v) => {
            void update({ hapticStrength: v });
            setTimeout(() => playHaptic('inhaleStart', v), 50);
          }}
          options={[
            { value: 'soft', label: '약하게' },
            { value: 'normal', label: '보통' },
            { value: 'strong', label: '강하게' },
          ]}
        />
        <AppText variant="caption" color="textSecondary">
          iOS 는 기기 특성상 세 단계로만 구분돼요.
        </AppText>
      </Card>

      <Card>
        <AppText variant="bodyStrong">곤지곤지 박자 (분당 횟수)</AppText>
        <AppText variant="caption" color="textSecondary">
          시작 박자에서 끝 박자로 전체 시간에 걸쳐 천천히 느려져요.
        </AppText>
        <Stepper label="시작" value={settings.gonjiStartBpm} onChange={setStart} min={GONJI_DEFAULTS.minBpm} max={GONJI_DEFAULTS.maxBpm} />
        <Stepper label="끝" value={settings.gonjiEndBpm} onChange={setEnd} min={GONJI_DEFAULTS.minBpm} max={GONJI_DEFAULTS.maxBpm} />
        <BigButton
          title="기본값으로"
          size="md"
          tone="ghost"
          onPress={() => update({ gonjiStartBpm: GONJI_DEFAULTS.startBpm, gonjiEndBpm: GONJI_DEFAULTS.endBpm })}
        />
      </Card>

      <Card>
        <BigButton
          title="처음 안내 다시 보기"
          size="md"
          tone="secondary"
          onPress={async () => {
            await update({ onboardingDone: false });
            router.replace('/onboarding');
          }}
        />
      </Card>

      <Card>
        <AppText variant="caption" color="textSecondary">
          {MEDICAL_DISCLAIMER}
        </AppText>
        <AppText variant="caption" color="textSecondary">
          모든 기록은 이 기기 안에만 저장되며 서버로 전송되지 않아요.
        </AppText>
        <AppText variant="caption" color="textSecondary">
          {codeVersionLabel()}
        </AppText>
      </Card>

    </Screen>
  );
}

/** 지금 실행 중인 코드: 앱에 들어 있던 것인지, EAS Update 로 받은 것인지 */
function codeVersionLabel(): string {
  if (!Updates.isEnabled) return '코드 버전: 개발 모드';
  if (Updates.isEmbeddedLaunch || !Updates.createdAt) return '코드 버전: 앱에 들어 있던 버전';
  return `코드 버전: 업데이트 ${formatDateShort(Updates.createdAt.toISOString())}`;
}

const styles = StyleSheet.create({
  stepRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  stepBtn: { width: MinTouch, height: MinTouch, borderRadius: Radius.sm, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  stepValue: { width: 56, textAlign: 'center' },
  timeValue: { minWidth: 110, textAlign: 'center' },
});
