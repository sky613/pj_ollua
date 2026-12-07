import { KNOT_CATALOG } from './knotCollection';

/**
 * 매듭 무늬 모양 (design-book/v2-glass-field.html 의 '매듭 무늬' 와 같은 도형).
 * react-native-svg 에는 pathLength 가 없어서, 곡선을 점으로 펴서 실제 길이를 미리 재 둔다.
 * 그리는 쪽은 strokeDasharray=[len, len], strokeDashoffset=len*(1-진행) 으로 한 올씩 그린다.
 *
 * 숨쉬기: 4방향 6겹. 숨 한 번(또는 몇 번)에 한 겹.
 * 명상:   8방향 35올. 재생 위치를 따라 한 올씩 이어 그린다.
 * 한 줄 비우기: 3방향의 가벼운 매듭. 다 그려진 상태로만 쓴다.
 */
export interface KnotLine {
  d: string;
  len: number;
}
/** 한 번에 함께 그려지는 묶음 (예: 꽃잎 4장) */
export type KnotStrand = KnotLine[];
export type KnotKind = 'breath' | 'meditation' | 'unload';

type Pt = [number, number];

/** 절대 좌표 M/L/C/Q/Z 만 쓰는 경로를 점으로 편다 */
function sample(path: string, steps = 14): Pt[] {
  const tok = path.match(/[MLCQZ]|-?\d*\.?\d+/g) ?? [];
  const pts: Pt[] = [];
  let i = 0;
  let cur: Pt = [0, 0];
  let start: Pt = [0, 0];
  const num = () => Number(tok[i++]);
  while (i < tok.length) {
    const c = tok[i++];
    if (c === 'M') {
      cur = [num(), num()];
      start = cur;
      pts.push(cur);
    } else if (c === 'L') {
      cur = [num(), num()];
      pts.push(cur);
    } else if (c === 'Z') {
      cur = start;
      pts.push(start);
    } else if (c === 'C') {
      const p1: Pt = [num(), num()];
      const p2: Pt = [num(), num()];
      const p3: Pt = [num(), num()];
      const p0 = cur;
      for (let k = 1; k <= steps; k++) {
        const t = k / steps;
        const u = 1 - t;
        pts.push([
          u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0],
          u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1],
        ]);
      }
      cur = p3;
    } else if (c === 'Q') {
      const p1: Pt = [num(), num()];
      const p2: Pt = [num(), num()];
      const p0 = cur;
      for (let k = 1; k <= steps; k++) {
        const t = k / steps;
        const u = 1 - t;
        pts.push([u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0], u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1]]);
      }
      cur = p2;
    }
  }
  return pts;
}

const rot = (pts: Pt[], deg: number): Pt[] => {
  const a = (deg * Math.PI) / 180;
  const c = Math.cos(a);
  const s = Math.sin(a);
  return pts.map(([x, y]) => [x * c - y * s, x * s + y * c]);
};

function line(pts: Pt[]): KnotLine {
  let len = 0;
  let d = '';
  pts.forEach(([x, y], k) => {
    d += `${k === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`;
    if (k > 0) len += Math.hypot(x - pts[k - 1][0], y - pts[k - 1][1]);
  });
  return { d, len: Math.max(1, len) };
}

/** 위(12시)에서 시작해 시계 방향으로 도는 원 */
function circlePts(cx: number, cy: number, r: number, n = 48): Pt[] {
  return Array.from({ length: n + 1 }, (_, k) => {
    const a = (k / n) * Math.PI * 2 - Math.PI / 2;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)] as Pt;
  });
}
const ringAt = (deg: number, dist: number, r: number) => {
  const a = (deg * Math.PI) / 180;
  return line(circlePts(dist * Math.cos(a), dist * Math.sin(a), r, 36));
};
function scallop(R: number, N: number, bump: number): KnotLine {
  let d = '';
  for (let i = 0; i <= N; i++) {
    const a = (i / N) * Math.PI * 2 - Math.PI / 2;
    const am = ((i - 0.5) / N) * Math.PI * 2 - Math.PI / 2;
    // 지수 표기(1e-15)가 섞이지 않게 소수 둘째 자리로 끊는다
    const p = (v: number) => v.toFixed(2);
    d +=
      i === 0
        ? `M${p(R * Math.cos(a))} ${p(R * Math.sin(a))}`
        : ` Q${p((R + bump) * Math.cos(am))} ${p((R + bump) * Math.sin(am))} ${p(R * Math.cos(a))} ${p(R * Math.sin(a))}`;
  }
  return line(sample(d, 6));
}
const around = (path: string, k: number, n: number) => line(rot(sample(path), (k * 360) / n));
const all = <T,>(n: number, fn: (k: number) => T) => Array.from({ length: n }, (_, k) => fn(k));

const B_PETAL = 'M0 -12 C24 -26 26 -50 0 -66 C-26 -50 -24 -26 0 -12Z';
const B_CURL = 'M0 -84 L0 -93 C-5 -106 -24 -112 -24 -100 C-24 -88 -8 -92 0 -93 C8 -92 24 -88 24 -100 C24 -112 5 -106 0 -93';
const B_DIAMOND = 'M-9 -66 Q0 -76 9 -66 L66 -9 Q76 0 66 9 L9 66 Q0 76 -9 66 L-66 9 Q-76 0 -66 -9Z';

const M_PETAL = 'M0 -10 C14 -22 15 -40 0 -54 C-15 -40 -14 -22 0 -10Z';
const M_LOOP = 'M0 -58 C16 -62 22 -80 8 -86 C0 -89 -4 -80 0 -74 C4 -80 0 -89 -8 -86 C-22 -80 -16 -62 0 -58Z';
const M_CURL = 'M0 -98 L0 -103 C-3 -111 -14 -114 -14 -107 C-14 -100 -4 -102 0 -103 C4 -102 14 -100 14 -107 C14 -114 3 -111 0 -103';

export const KNOTS: Record<KnotKind, KnotStrand[]> = {
  breath: [
    [line(circlePts(0, 0, 7))],
    all(4, (k) => around(B_PETAL, k, 4)),
    all(4, (k) => ringAt(45 + 90 * k, 44, 17)),
    [line(sample(B_DIAMOND, 8))],
    [scallop(84, 16, 13)],
    all(4, (k) => around(B_CURL, k, 4)),
  ],
  meditation: [
    [line(circlePts(0, 0, 6))],
    ...all(8, (k) => [around(M_PETAL, k, 8)]),
    [scallop(60, 24, 7)],
    ...all(8, (k) => [ringAt(22.5 + 45 * k, 40, 11)]),
    ...all(8, (k) => [around(M_LOOP, k, 8)]),
    [scallop(94, 32, 6)],
    ...all(8, (k) => [around(M_CURL, k, 8)]),
  ],
  unload: [
    [line(circlePts(0, 0, 8))],
    all(3, (k) => around(B_PETAL, k, 3)),
    all(3, (k) => ringAt(90 + 120 * k, 50, 15)),
    [scallop(80, 12, 12)],
  ],
};

const collectionCache = new Map<number, KnotStrand[]>();

/** v1 수집 매듭. 번호별 조합은 고정하고 필요한 무늬만 생성한다. */
export function getKnotDesign(id: number): KnotStrand[] {
  const spec = KNOT_CATALOG[id - 1];
  if (!Number.isInteger(id) || !spec) throw new RangeError('unknown knot design');
  const cached = collectionCache.get(id);
  if (cached) return cached;
  const { family, variant } = spec;
  const symmetry = [3, 4, 5, 6, 8][Math.floor(family / 2)];
  const pointed = family % 2 === 1;
  const width = (pointed ? 14 : 23) + (variant % 3) * 2;
  const reach = 54 + (variant % 5) * 3;
  const petal = pointed
    ? `M0 -12 Q${width} -34 0 -${reach} Q-${width} -34 0 -12Z`
    : `M0 -12 C${width} -24 ${width + 4} -48 0 -${reach} C-${width + 4} -48 -${width} -24 0 -12Z`;
  const offset = variant % 2 ? 180 / symmetry : 0;
  const petals = all(symmetry, (k) => line(rot(sample(petal), (k * 360) / symmetry + offset)));
  const strands: KnotStrand[] = [
    [line(circlePts(0, 0, 5 + variant % 4))],
    petals,
    all(symmetry, (k) => ringAt((k * 360) / symmetry + offset + 180 / symmetry, 43 + variant % 3 * 3, 9 + variant % 5 * 2)),
    [scallop(79 + variant % 3 * 3, symmetry * (variant % 2 ? 4 : 3), 8 + variant % 4 * 2)],
  ];
  if (variant >= 5) {
    strands.push(all(symmetry, (k) => line(rot(sample(M_LOOP), (k * 360) / symmetry + offset))));
  }
  strands.push(all(symmetry, (k) => line(rot(sample(pointed ? M_CURL : B_CURL), (k * 360) / symmetry + offset))));
  collectionCache.set(id, strands);
  return strands;
}

/** 원판 뒤에 흩어진 작은 별 (고정 시드) */
export const KNOT_STARS = (() => {
  let seed = 7;
  const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  return Array.from({ length: 70 }, () => {
    const a = r() * Math.PI * 2;
    const d = Math.sqrt(r()) * 112;
    return { x: d * Math.cos(a), y: d * Math.sin(a), r: 0.3 + r() * 0.8, o: 0.15 + r() * 0.45 };
  });
})();

export const ease = (x: number) => (x < 0.5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2);
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));

/** 숨쉬기: 전체 진행(0~1)을 6겹에 고르게 나눈 각 겹의 진행 */
export function layeredProgress(total: number, n: number): number[] {
  return Array.from({ length: n }, (_, i) => clamp01(total * n - i));
}

/** 명상: 한 올이 끝나기 전에 다음 올이 시작되도록 겹쳐서 이어 그린다 */
export function overlappedProgress(total: number, n: number): number[] {
  const span = 2.2 / n;
  return Array.from({ length: n }, (_, i) => clamp01((total - (i / n) * (1 - span)) / span));
}
