/** v1 번호는 저장된 모양의 식별자다. 기존 번호의 조합 규칙은 변경하지 않는다. */
const FAMILIES = ['새싹', '이슬', '꽃잎', '물결', '바람', '햇살', '별빛', '달빛', '숲길', '온기'] as const;

export const KNOT_CATALOG = FAMILIES.flatMap((family, familyIndex) =>
  Array.from({ length: 10 }, (_, variant) => ({
    id: familyIndex * 10 + variant + 1,
    name: `${family} ${String(variant + 1).padStart(2, '0')}`,
    family: familyIndex,
    variant,
  })),
);

export const KNOT_COLLECTION_SIZE = KNOT_CATALOG.length;

export function earnsKnot(tool: string): boolean {
  return tool === 'breath' || tool === 'meditation' || tool === 'unload';
}

/** 수집 완료 뒤에는 null. 난수는 테스트에서 주입한다. */
export function drawKnotId(owned: readonly number[], random: () => number = Math.random): number | null {
  const collected = new Set(owned);
  const remaining = KNOT_CATALOG.filter(({ id }) => !collected.has(id));
  if (!remaining.length) return null;
  const value = random();
  if (!Number.isFinite(value) || value < 0 || value >= 1) throw new RangeError('invalid random value');
  return remaining[Math.floor(value * remaining.length)].id;
}
