import type { SeasonKey } from './themes';

export type GomiKind = 'burn' | 'plastic' | 'can' | 'nonburn';
export type GomiColor = [bg: string, text: string, underline: string];

const GOMI_PALETTES: Record<SeasonKey, Record<GomiKind, GomiColor>> = {
  spring: {
    burn:    ['#FDE0E4', '#D25A6A', '#F5A0AC'],
    plastic: ['#E3E9FA', '#5F7EC9', '#AFC3F2'],
    can:     ['#DDF2EC', '#3E9C82', '#9EDCC8'],
    nonburn: ['#F7EDD6', '#A8862A', '#E8CC82'],
  },
  tsuyu: {
    burn:    ['#F6E0EA', '#C05A80', '#E8A8C4'],
    plastic: ['#DCE6FB', '#5A73C4', '#AABCF0'],
    can:     ['#D9F1F0', '#3D8F8A', '#9EDAD5'],
    nonburn: ['#F0EBD8', '#9A8430', '#DCCB8E'],
  },
  summer: {
    burn:    ['#FDE1D6', '#CC5A3A', '#F2A788'],
    plastic: ['#DFEBF8', '#4E7EB8', '#A8C8EC'],
    can:     ['#DEF2E2', '#3E945C', '#A2D8B4'],
    nonburn: ['#FAEECC', '#AA861E', '#EED382'],
  },
  autumn: {
    burn:    ['#FBDFD2', '#C05430', '#EFA582'],
    plastic: ['#E6E7F2', '#5F6BB0', '#B4BCE4'],
    can:     ['#E4EFDA', '#5E8A3A', '#B4D494'],
    nonburn: ['#F6EAD0', '#A5821F', '#E6C980'],
  },
  winter: {
    burn:    ['#F6E1E6', '#BE5A74', '#E6A6B8'],
    plastic: ['#DCEDFB', '#4E82B4', '#AACFF0'],
    can:     ['#DEF2EE', '#3E8C7A', '#A2D8C8'],
    nonburn: ['#F0ECDA', '#968030', '#DCCC90'],
  },
};

export type GomiRule = {
  kind: GomiKind;
  dayOfWeek: number;
  weekOfMonth: number | null;
};

const DEFAULT_GOMI_RULES: GomiRule[] = [
  { kind: 'burn', dayOfWeek: 1, weekOfMonth: null },
  { kind: 'burn', dayOfWeek: 4, weekOfMonth: null },
  { kind: 'plastic', dayOfWeek: 3, weekOfMonth: null },
  { kind: 'can', dayOfWeek: 2, weekOfMonth: 2 },
  { kind: 'can', dayOfWeek: 2, weekOfMonth: 4 },
  { kind: 'nonburn', dayOfWeek: 5, weekOfMonth: 4 },
];

let _rules: GomiRule[] | null = null;

export function setGomiRules(rules: GomiRule[]) {
  _rules = rules;
}

export function gomiForDate(date: Date): { kind: GomiKind; colors: GomiColor } | null {
  const rules = _rules ?? DEFAULT_GOMI_RULES;
  const dow = date.getDay();
  const wom = Math.ceil(date.getDate() / 7);

  for (const rule of rules) {
    if (rule.dayOfWeek !== dow) continue;
    if (rule.weekOfMonth !== null && rule.weekOfMonth !== wom) continue;
    return { kind: rule.kind, colors: ['#000', '#000', '#000'] };
  }
  return null;
}

export function gomiColors(season: SeasonKey, kind: GomiKind): GomiColor {
  return GOMI_PALETTES[season][kind];
}

export { GOMI_PALETTES, DEFAULT_GOMI_RULES };
