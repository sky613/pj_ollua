import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Spacing } from '@/constants/theme';
import { getRepo, type KnotAwardRow } from '@/db';
import { KNOT_CATALOG, KNOT_COLLECTION_SIZE } from '@/lib/knotCollection';

import { AppText } from './AppText';
import { Card } from './Card';
import { Knot } from './Knot';

/** 표시만 담당한다. 화면을 다시 열어도 지급은 Repo의 완료 처리에서만 일어난다. */
export function EarnedKnot({ sessionId, unloadEntryId }: { sessionId?: number | null; unloadEntryId?: number }) {
  const requestKey = `${sessionId ?? ''}:${unloadEntryId ?? ''}`;
  const [result, setResult] = useState<{ key: string; award: KnotAwardRow | null; allCollected: boolean } | null>(null);
  useEffect(() => {
    let alive = true;
    (async () => {
      const repo = await getRepo();
      const id = sessionId ?? (unloadEntryId ? (await repo.getUnloadEntry(unloadEntryId))?.knot_id : null);
      if (!id) return;
      const earned = await repo.getKnotAward(id);
      const full = !earned && (await repo.listKnotAwards()).length === KNOT_COLLECTION_SIZE;
      if (alive) setResult({ key: requestKey, award: earned, allCollected: full });
    })().catch(() => {});
    return () => { alive = false; };
  }, [sessionId, unloadEntryId, requestKey]);

  const award = result?.key === requestKey ? result.award : null;
  const allCollected = result?.key === requestKey && result.allCollected;
  if (!award && !allCollected) return null;
  const design = award ? KNOT_CATALOG[award.design_id - 1] : null;
  return (
    <Card>
      <View style={styles.reward}>
        {award ? <Knot designId={award.design_id} size={112} /> : null}
        <View style={styles.text}>
          <AppText variant="bodyStrong">{design ? '새 매듭이 모였어요' : '100종을 모두 모았어요'}</AppText>
          <AppText variant="caption" color="textSecondary">
            {design ? `No.${String(award!.design_id).padStart(3, '0')} · ${design.name}` : '완료한 기록은 계속 남아요.'}
          </AppText>
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  reward: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three },
  text: { flex: 1, gap: Spacing.one },
});
