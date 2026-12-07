import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Card } from '@/components/Card';
import { Icon } from '@/components/Icon';
import { ListGroup, ListItem, ListRow } from '@/components/ListGroup';
import { NAV_PILL_HEIGHT } from '@/components/NavPill';
import { Screen } from '@/components/Screen';
import { Segmented } from '@/components/Segmented';
import { ToggleRow } from '@/components/ToggleRow';
import {
  MEDITATION_MINUTES,
  MEDITATION_TAG_LABELS,
  MEDITATIONS,
  type MeditationMinutes,
  type MeditationTag,
} from '@/config/meditations';
import { TOOL_DESCRIPTIONS, TOOL_LABELS } from '@/config/tools';
import { Radius, Spacing } from '@/constants/theme';
import { markToolEntry } from '@/lib/appTiming';
import { useSettings } from '@/lib/SettingsContext';
import { useTheme } from '@/hooks/use-theme';

type MinuteFilter = MeditationMinutes | 0;

export default function CalmScreen() {
  const theme = useTheme();
  const { settings, update } = useSettings();
  const params = useLocalSearchParams<{ before?: string; checkId?: string }>();
  const [minutes, setMinutes] = useState<MinuteFilter>(0);
  const [tag, setTag] = useState<MeditationTag | null>(null);

  const passThrough = {
    entry: 'calm',
    ...(params.before ? { before: params.before } : {}),
    ...(params.checkId ? { checkId: params.checkId } : {}),
  };

  const filtered = MEDITATIONS.filter((m) => (minutes === 0 || m.minutes === minutes) && (!tag || m.tags.includes(tag)));

  return (
    <Screen bottomInset={NAV_PILL_HEIGHT + Spacing.six} fabAware>
      <AppText variant="display" accessibilityRole="header">
        쉬어가기
      </AppText>

      <View style={styles.tiles}>
        {(['breath', 'gonji'] as const).map((t) => (
          <Pressable
            key={t}
            accessibilityRole="button"
            accessibilityLabel={`${TOOL_LABELS[t]}, 1분. ${TOOL_DESCRIPTIONS[t]}`}
            onPress={() => {
              markToolEntry('calm');
              router.push({ pathname: t === 'breath' ? '/tool/breath' : '/tool/gonji', params: passThrough });
            }}
            style={({ pressed }) => [styles.tile, { backgroundColor: theme.surface }, pressed && styles.pressed]}>
            <View style={[styles.tileIcon, { backgroundColor: theme.primary }]}>
              <Icon name={t === 'breath' ? 'breath' : 'hand'} size={22} color={theme.onPrimary} />
            </View>
            <AppText variant="bodyStrong">{TOOL_LABELS[t]}</AppText>
            <AppText variant="caption" color="textSecondary" numberOfLines={2}>
              1분 · {TOOL_DESCRIPTIONS[t]}
            </AppText>
          </Pressable>
        ))}
      </View>

      <Card style={styles.section} onPress={() => router.push('/unload')} accessibilityLabel="하루 한 줄 비우기. 내일로 넘길 것 하나만 적어요">
        <View style={styles.unloadRow}>
          <View style={styles.unloadText}>
            <AppText variant="bodyStrong">하루 한 줄 비우기</AppText>
            <AppText variant="caption" color="textSecondary">
              내일로 넘길 것 하나만 적고 내려놓아요
            </AppText>
          </View>
          <Icon name="chevron" size={18} color={theme.textSecondary} />
        </View>
      </Card>

      <Card style={styles.section}>
        <AppText variant="title" accessibilityRole="header">
          명상
        </AppText>
        <Segmented<MinuteFilter>
          accessibilityLabel="명상 길이"
          value={minutes}
          onChange={setMinutes}
          options={[{ value: 0, label: '전체' }, ...MEDITATION_MINUTES.map((m) => ({ value: m, label: `${m}분` }))]}
        />
        <View style={styles.chips}>
          {(Object.keys(MEDITATION_TAG_LABELS) as MeditationTag[]).map((t) => {
            const on = tag === t;
            return (
              <Pressable
                key={t}
                accessibilityRole="button"
                accessibilityState={{ selected: on }}
                accessibilityLabel={`${MEDITATION_TAG_LABELS[t]} 필터`}
                hitSlop={6}
                onPress={() => setTag(on ? null : t)}
                style={({ pressed }) => [
                  styles.chip,
                  { backgroundColor: on ? theme.ink : theme.glassStrong, borderColor: on ? theme.ink : theme.glassLine },
                  pressed && { opacity: 0.7 },
                ]}>
                <AppText variant="caption" style={{ color: on ? theme.onInk : theme.textSecondary }}>
                  {MEDITATION_TAG_LABELS[t]}
                </AppText>
              </Pressable>
            );
          })}
        </View>
        {filtered.length === 0 ? (
          <AppText color="textSecondary">조건에 맞는 명상이 없어요. 길이나 상황을 바꿔 보세요.</AppText>
        ) : (
          <ListGroup>
            {filtered.map((m) => (
              <ListRow
                key={m.id}
                title={m.title}
                subtitle={m.subtitle}
                detail={`${m.minutes}분`}
                onPress={() => {
                  markToolEntry('calm');
                  router.push({ pathname: '/tool/meditation/[id]', params: { id: m.id, ...passThrough } });
                }}
              />
            ))}
          </ListGroup>
        )}
      </Card>

      <View style={styles.section}>
        <ListGroup>
          <ListItem>
            <ToggleRow
              label="무음 모드"
              description="소리 없이 진동과 화면만으로 안내해요"
              value={settings.silentMode}
              onChange={(v) => update({ silentMode: v })}
            />
          </ListItem>
        </ListGroup>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  tiles: { flexDirection: 'row', gap: Spacing.three },
  tile: { flex: 1, borderRadius: Radius.lg, padding: Spacing.three, gap: Spacing.one },
  tileIcon: { width: 44, height: 44, borderRadius: Radius.pill, alignItems: 'center', justifyContent: 'center', marginBottom: Spacing.two },
  pressed: { transform: [{ scale: 0.97 }] },
  section: { gap: Spacing.two, marginTop: Spacing.three },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
  unloadRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  unloadText: { flex: 1, gap: Spacing.half },
  chip: {
    minHeight: 36,
    paddingHorizontal: Spacing.three,
    borderRadius: Radius.pill,
    borderWidth: 1,
    justifyContent: 'center',
  },
});
