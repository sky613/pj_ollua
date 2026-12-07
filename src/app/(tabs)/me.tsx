import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Card } from '@/components/Card';
import { Icon } from '@/components/Icon';
import { Knot } from '@/components/Knot';
import { ListGroup, ListItem, ListRow } from '@/components/ListGroup';
import { NAV_PILL_HEIGHT } from '@/components/NavPill';
import { Screen } from '@/components/Screen';
import { MOOD_LABELS } from '@/config/mood';
import { TOOL_LABELS } from '@/config/tools';
import { FontFamily, MaxContentWidth, Spacing } from '@/constants/theme';
import { getRepo, type KnotAwardRow, type SessionTool, type SessionWithMood, type Stats, type WorryRow } from '@/db';
import { useTheme } from '@/hooks/use-theme';
import { formatDateShort } from '@/lib/format';
import { useSettings } from '@/lib/SettingsContext';
import { formatHmKorean } from '@/lib/worryLock';

const KNOT_COLS = 5;
const KNOT_MAX = 9;

/** 매듭을 남기는 기록 (곤지곤지는 매듭 대신 손 표시) */
function hasKnot(tool: SessionTool): tool is 'breath' | 'meditation' | 'unload' {
  return tool === 'breath' || tool === 'meditation' || tool === 'unload';
}

const SESSION_LABELS: Record<SessionTool, string> = { ...TOOL_LABELS, gonji: '손 곤지곤지', unload: '하루 한 줄 비우기' };

function isSameDay(iso: string, now: Date) {
  const d = new Date(iso);
  return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth() && d.getDate() === now.getDate();
}

function isSameMonth(iso: string, now: Date) {
  const d = new Date(iso);
  return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
}

export default function MeScreen() {
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const [awards, setAwards] = useState<KnotAwardRow[]>([]);
  const [rows, setRows] = useState<SessionWithMood[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [resolved, setResolved] = useState<WorryRow[]>([]);
  const { settings } = useSettings();

  useFocusEffect(
    useCallback(() => {
      let alive = true;
      (async () => {
        try {
          const repo = await getRepo();
          const [list, s, done, collected] = await Promise.all([repo.listSessionsWithMood(30), repo.getStats(), repo.listResolvedWorries(5), repo.listKnotAwards()]);
          if (alive) {
            setRows(list);
            setAwards(collected);
            setStats(s);
            setResolved(done);
            setLoadFailed(false);
          }
        } catch {
          if (alive) setLoadFailed(true);
        }
      })();
      return () => {
        alive = false;
      };
    }, []),
  );

  // 기존 월별 패널에 새로 받은 무늬만 연결한다.
  const now = new Date();
  const knots = rows.filter((r) => r.session.completed && hasKnot(r.session.tool) && isSameMonth(r.session.started_at, now));
  const todayDone = knots.some((r) => isSameDay(r.session.started_at, now));
  const shown = knots.slice(0, todayDone ? KNOT_MAX : KNOT_MAX - 1);
  const earnedBySession = new Map(awards.map((a) => [a.session_id, a.design_id]));
  const cell = Math.floor((Math.min(width, MaxContentWidth) - Spacing.three * 2 - 40 - Spacing.two * (KNOT_COLS - 1)) / KNOT_COLS);

  return (
    <Screen bottomInset={NAV_PILL_HEIGHT + Spacing.six} fabAware>
      <AppText variant="display" accessibilityRole="header">
        나
      </AppText>

      <Card>
        <View style={styles.rowBetween}>
          <AppText variant="title" accessibilityRole="header">
            모은 매듭
          </AppText>
          <AppText variant="caption" color="textSecondary">
            이번 달 {knots.length}개
          </AppText>
        </View>
        {loadFailed ? (
          <AppText color="danger">기록을 불러오지 못했어요. 다른 탭에 다녀오면 다시 불러와요.</AppText>
        ) : (
          <View style={styles.knots} accessible accessibilityLabel={`이번 달 모은 매듭 ${knots.length}개`}>
            {shown.map((r) => (
              <Knot key={r.session.id} kind={r.session.tool as 'breath' | 'meditation' | 'unload'} designId={earnedBySession.get(r.session.id)} size={cell} mini />
            ))}
            {todayDone ? null : (
              <View style={[styles.today, { width: cell, height: cell, borderRadius: cell / 2, borderColor: theme.textSecondary }]}>
                <AppText variant="caption" color="textSecondary">오늘</AppText>
              </View>
            )}
          </View>
        )}
        <AppText variant="caption" color="textSecondary">
          숨쉬기와 명상을 끝까지 마치거나 하루 한 줄을 비우면 매듭이 하나씩 모여요.
        </AppText>
      </Card>

      {stats && stats.totalSessions > 0 ? (
        <Card style={styles.stats}>
          <Stat value={`${Math.round((stats.completionRate ?? 0) * 100)}%`} label="끝까지 마침" />
          <Stat value={stats.avgSecondsToStart !== null ? `${Math.round(stats.avgSecondsToStart)}초` : '–'} label="시작까지" />
          <Stat
            value={stats.avgDelta !== null ? `${Math.abs(stats.avgDelta).toFixed(1)}단계` : '–'}
            label={stats.avgDelta !== null && stats.avgDelta > 0 ? '더 긴장됨' : '편안해짐'}
          />
        </Card>
      ) : null}

      {rows.length > 0 ? (
        <View style={styles.list}>
          <AppText variant="title" accessibilityRole="header">
            최근 사용
          </AppText>
          <ListGroup>
            {rows.slice(0, 8).map((r) => (
              <ListItem key={r.session.id}>
                <View style={styles.recent}>
                  {hasKnot(r.session.tool) && r.session.completed ? (
                    <Knot kind={r.session.tool} designId={earnedBySession.get(r.session.id)} size={40} mini />
                  ) : (
                    <View style={[styles.thumb, { backgroundColor: theme.surfaceAlt }]}>
                      <Icon name={r.session.tool === 'gonji' ? 'hand' : r.session.tool === 'breath' ? 'breath' : 'listen'} size={18} color={theme.textSecondary} />
                    </View>
                  )}
                  <View style={styles.recentText}>
                    <View style={styles.rowBetween}>
                      <AppText variant="bodyStrong">{SESSION_LABELS[r.session.tool]}</AppText>
                      <AppText variant="caption" color="textSecondary" style={styles.time}>
                        {formatDateShort(r.session.started_at)}
                      </AppText>
                    </View>
                    <AppText variant="caption" color="textSecondary">
                      {r.session.completed ? (earnedBySession.has(r.session.id) ? '새 매듭 하나' : '끝까지 마침') : '중간에 멈춤 · 매듭 없음'}
                      {r.before ? ` · 전: ${MOOD_LABELS[r.before]}` : ''}
                      {r.after ? ` → 후: ${MOOD_LABELS[r.after]}` : ''}
                    </AppText>
                  </View>
                </View>
              </ListItem>
            ))}
          </ListGroup>
        </View>
      ) : null}

      <View style={styles.list}>
        <AppText variant="title" accessibilityRole="header">
          걱정 보관함
        </AppText>
        <ListGroup>
          <ListRow title="보관함 열기" subtitle={`매일 ${formatHmKorean(settings.worryOpenTime)}에 열려요`} onPress={() => router.push('/worry')} />
          <ListRow title="열림 · 알림 시간" subtitle="설정에서 바꿀 수 있어요" onPress={() => router.push('/settings')} />
          {resolved.map((w) => (
            <ListItem key={w.id}>
              <View style={styles.recentText}>
                <View style={styles.rowBetween}>
                  <AppText variant="bodyStrong" style={styles.recentText} numberOfLines={2}>
                    {w.text}
                  </AppText>
                  <AppText variant="caption" color="textSecondary" style={styles.time}>
                    {w.resolved_at ? formatDateShort(w.resolved_at) : ''}
                  </AppText>
                </View>
                <AppText variant="caption" color="textSecondary">
                  {w.status === 'released' ? '이제 괜찮아요' : `할 수 있는 일: ${w.action_text ?? ''}`}
                </AppText>
              </View>
            </ListItem>
          ))}
        </ListGroup>
        {resolved.length === 0 ? (
          <AppText variant="caption" color="textSecondary">
            정리한 걱정은 여기에 남아요.
          </AppText>
        ) : null}
      </View>

      <ListGroup>
        <ListRow title="설정" onPress={() => router.push('/settings')} />
        <ListRow title="도움받을 곳" onPress={() => router.push({ pathname: '/help', params: { from: 'me' } })} />
      </ListGroup>
    </Screen>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <View style={styles.stat}>
      <AppText variant="title" style={styles.statNum}>
        {value}
      </AppText>
      <AppText variant="caption" color="textSecondary">
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  knots: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two, marginTop: Spacing.one },
  today: { borderWidth: 1.5, borderStyle: 'dashed', alignItems: 'center', justifyContent: 'center' },
  stats: { flexDirection: 'row', justifyContent: 'space-between' },
  stat: { flex: 1, alignItems: 'center', gap: Spacing.half },
  statNum: { fontFamily: FontFamily.numeral, fontVariant: ['tabular-nums'] },
  list: { gap: Spacing.two },
  recent: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three },
  recentText: { flex: 1, gap: Spacing.half },
  thumb: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: Spacing.two },
  time: { fontVariant: ['tabular-nums'] },
});
