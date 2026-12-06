/**
 * 풍경 색: 하루 시각(시)마다 키프레임을 두고 그 사이를 선형 보간한다 (design-book/v2-glass-field.html 과 같은 값).
 * 다크 모드는 시각과 상관없이 깊은 밤 풍경을 쓴다.
 */
export interface LandPalette {
  sky: [string, string, string];
  field: [string, string, string];
  m: [string, string];
  glow: string;
  sun: string;
  /** 해·달의 투명도와 위치(화면 비율 %) */
  sa: number;
  sx: number;
  sy: number;
  /** 오두막 실루엣, 구름, 창 불빛(0~1) */
  sil: string;
  cloud: string;
  win: number;
}

type Key = Omit<LandPalette, 'sil' | 'cloud' | 'win'> & { h: number };
type Tones = Pick<LandPalette, 'sky' | 'field' | 'm' | 'glow' | 'sun'>;

const NIGHT: Tones = { sky: ['#A89382', '#C8B5A3', '#D8C7B5'], field: ['#A98761', '#8A6A47', '#6B5035'], m: ['#9A8576', '#8C7768'], glow: '#C9B49A', sun: '#FFFBF2' };
const DAY: Tones = { sky: ['#E9E4DD', '#F6F1EA', '#FBF6EE'], field: ['#D8BC90', '#C19A6B', '#9C774C'], m: ['#CBBFB2', '#B7A796'], glow: '#E6CFA6', sun: '#FFF8EC' };

const KEYS: Key[] = [
  { h: 0, ...NIGHT, sa: 0.85, sx: 62, sy: 16 },
  { h: 4.6, ...NIGHT, sa: 0.85, sx: 82, sy: 22 },
  { h: 5.3, ...NIGHT, sa: 0, sx: 82, sy: 22 },
  { h: 5.4, ...NIGHT, sa: 0, sx: 14, sy: 46 },
  { h: 6.3, sky: ['#B9A79B', '#E8CDB8', '#F4DCC4'], field: ['#C9A57A', '#A9835A', '#7E5E3E'], m: ['#A8968A', '#9A8676'], glow: '#F0C9A0', sun: '#F7D9B0', sa: 0.95, sx: 18, sy: 40 },
  { h: 8.5, ...DAY, sa: 0.6, sx: 30, sy: 12 },
  { h: 15, ...DAY, sa: 0.6, sx: 66, sy: 12 },
  { h: 17.6, sky: ['#B98A66', '#E7B78A', '#F3D3A8'], field: ['#D2A66E', '#AC7C4A', '#734F2E'], m: ['#A07E68', '#8A6A55'], glow: '#F2C185', sun: '#FBE3B8', sa: 1, sx: 80, sy: 38 },
  { h: 19, sky: ['#9E8070', '#C9A288', '#DDBB98'], field: ['#B48A5C', '#93693F', '#6E4C2D'], m: ['#8E7262', '#7E6454'], glow: '#D8A878', sun: '#F3C99B', sa: 0.7, sx: 86, sy: 46 },
  { h: 19.9, ...NIGHT, sa: 0, sx: 86, sy: 46 },
  { h: 20, ...NIGHT, sa: 0, sx: 22, sy: 20 },
  { h: 20.8, ...NIGHT, sa: 0.85, sx: 28, sy: 18 },
  { h: 24, ...NIGHT, sa: 0.85, sx: 62, sy: 16 },
];

const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const mix = (a: string, b: string, t: number) =>
  '#' +
  hex(a)
    .map((v, i) => Math.round(v + (hex(b)[i] - v) * t).toString(16).padStart(2, '0'))
    .join('');

function windowLight(h: number) {
  if (h >= 19) return Math.min(1, h - 19);
  if (h < 5) return 1;
  if (h < 6.5) return (6.5 - h) / 1.5;
  return 0;
}

/** 시각(0~24, 소수 가능)의 풍경 색 */
export function landPaletteAt(hour: number): LandPalette {
  const h = ((hour % 24) + 24) % 24;
  let i = KEYS.findIndex((k) => k.h > h);
  if (i < 1) i = 1;
  const a = KEYS[i - 1];
  const b = KEYS[i];
  const t = (h - a.h) / (b.h - a.h);
  const sky = a.sky.map((c, j) => mix(c, b.sky[j], t)) as LandPalette['sky'];
  const field = a.field.map((c, j) => mix(c, b.field[j], t)) as LandPalette['field'];
  const m = a.m.map((c, j) => mix(c, b.m[j], t)) as LandPalette['m'];
  return {
    sky,
    field,
    m,
    glow: mix(a.glow, b.glow, t),
    sun: mix(a.sun, b.sun, t),
    sa: a.sa + (b.sa - a.sa) * t,
    sx: a.sx + (b.sx - a.sx) * t,
    sy: a.sy + (b.sy - a.sy) * t,
    sil: mix(m[1], '#3A2C22', 0.5),
    cloud: mix(sky[2], '#FFFFFF', 0.55),
    win: windowLight(h),
  };
}

/** 다크 모드: 깊은 밤 들판. 유리 카드(어두운 반투명)와 밝은 글자가 읽히도록 전체 명도를 낮춘다 */
export const DARK_LAND: LandPalette = {
  sky: ['#1F1915', '#2B231D', '#3A2F27'],
  field: ['#4A3A2A', '#3B2D20', '#2B2018'],
  m: ['#3A302A', '#322923'],
  glow: '#5A4636',
  sun: '#E9DCC6',
  sa: 0.55,
  sx: 70,
  sy: 14,
  sil: '#1E1712',
  cloud: '#4A3E35',
  win: 1,
};
