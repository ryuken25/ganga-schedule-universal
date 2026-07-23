import type { SeasonKey } from './themes';

export type PaletteSlot = 'early' | 'late' | 'day' | 'off';
export type ShiftColor = [bg: string, text: string, underline: string];

const SHIFT_PALETTES: Record<SeasonKey, Record<PaletteSlot, ShiftColor>> = {
  spring: {
    early: ['#FFDCE7', '#D2679A', '#F7A8C4'],
    late:  ['#EDE4FA', '#8A6FC0', '#C9B6EE'],
    day:   ['#DFF3E9', '#3E8C64', '#9CD9B8'],
    off:   ['#F4EFF4', '#A89CB2', '#E2D9E6'],
  },
  tsuyu: {
    early: ['#DCE6FB', '#5A73C4', '#AABCF0'],
    late:  ['#E8E1FA', '#7B62B8', '#C4B4EA'],
    day:   ['#D9F1F0', '#3D8F8A', '#9EDAD5'],
    off:   ['#EDEEF6', '#9AA0B8', '#DCDEEB'],
  },
  summer: {
    early: ['#FFE4D9', '#D2694A', '#F8B79E'],
    late:  ['#FCEFC8', '#B08A1E', '#F3D372'],
    day:   ['#E1F3DA', '#4E9444', '#ACDB9E'],
    off:   ['#F3F0E6', '#A69F86', '#E3DDC8'],
  },
  autumn: {
    early: ['#FCE2D2', '#C05A2E', '#F0AE84'],
    late:  ['#F4E4EA', '#A05A78', '#DAACC0'],
    day:   ['#ECEFD6', '#7A8430', '#C6D08A'],
    off:   ['#F2EDE6', '#A79880', '#E1D7C9'],
  },
  winter: {
    early: ['#DCEDFB', '#4E82B4', '#AACFF0'],
    late:  ['#E7E5F9', '#7A72B8', '#C6C0EC'],
    day:   ['#DFF3ED', '#3E8C78', '#A4DACB'],
    off:   ['#EDF1F5', '#93A0AE', '#D9E0E7'],
  },
};

const SHIFT_ID_TO_SLOT: Record<string, PaletteSlot> = {
  day:        'day',
  night_in:   'late',
  night_out:  'early',
  off:        'off',
  paid_leave: 'off',
};

export function shiftSlot(shiftId: string): PaletteSlot {
  return SHIFT_ID_TO_SLOT[shiftId] ?? 'off';
}

export function shiftColors(season: SeasonKey, shiftId: string): ShiftColor {
  return SHIFT_PALETTES[season][shiftSlot(shiftId)];
}

export function isPaidLeave(shiftId: string): boolean {
  return shiftId === 'paid_leave';
}

export { SHIFT_PALETTES };
