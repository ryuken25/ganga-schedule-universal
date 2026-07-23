export type SeasonKey = 'spring' | 'tsuyu' | 'summer' | 'autumn' | 'winter';

export type SeasonTheme = {
  bg1: string;
  bg2: string;
  card: string;
  soft: string;
  text: string;
  tsoft: string;
  acc: string;
  acc2: string;
  bord: string;
  sh: string;
  char: string;
};

export const THEMES: Record<SeasonKey, SeasonTheme> = {
  spring: {
    bg1: '#FFF7F9', bg2: '#FFE3EC',
    card: 'rgba(255,255,255,.80)', soft: '#FFF0F3',
    text: '#5D4E5E', tsoft: '#9B8A9C',
    acc: '#FF8FAB', acc2: '#FFB7C5',
    bord: 'rgba(255,183,197,.5)', sh: '0 8px 32px rgba(255,143,171,.16)',
    char: '/assets/characters/spring-bunny.svg',
  },
  tsuyu: {
    bg1: '#EDF1FE', bg2: '#DDE5FA',
    card: 'rgba(255,255,255,.78)', soft: '#EAEEFB',
    text: '#454E70', tsoft: '#7E88AD',
    acc: '#7E92DE', acc2: '#A7B6EC',
    bord: 'rgba(160,176,232,.55)', sh: '0 8px 32px rgba(120,140,220,.18)',
    char: '/assets/characters/tsuyu-frog.svg',
  },
  summer: {
    bg1: '#FFFBEB', bg2: '#FFEFC6',
    card: 'rgba(255,255,255,.80)', soft: '#FEF3C7',
    text: '#5C4A20', tsoft: '#A08A4A',
    acc: '#F0B03A', acc2: '#FBD34D',
    bord: 'rgba(250,200,80,.5)', sh: '0 8px 32px rgba(250,190,50,.18)',
    char: '/assets/characters/summer-sunflower.svg',
  },
  autumn: {
    bg1: '#FFF6ED', bg2: '#FFE4CA',
    card: 'rgba(255,255,255,.80)', soft: '#FFEDD5',
    text: '#5C3A22', tsoft: '#A07A58',
    acc: '#F0863F', acc2: '#FDBA74',
    bord: 'rgba(252,180,110,.5)', sh: '0 8px 32px rgba(250,140,60,.16)',
    char: '/assets/characters/autumn-kitsune.svg',
  },
  winter: {
    bg1: '#F1F8FF', bg2: '#DEECFB',
    card: 'rgba(255,255,255,.82)', soft: '#E9F3FC',
    text: '#3D5266', tsoft: '#7B93A9',
    acc: '#6FAEE4', acc2: '#A5CEF0',
    bord: 'rgba(160,202,238,.6)', sh: '0 8px 32px rgba(110,170,225,.18)',
    char: '/assets/characters/winter-bunny.svg',
  },
};

export const SEASON_OF: SeasonKey[] = [
  'winter', 'winter', 'spring', 'spring', 'summer', 'tsuyu',
  'summer', 'summer', 'autumn', 'autumn', 'autumn', 'winter',
];

export function seasonForMonth(month: number): SeasonKey {
  return SEASON_OF[month] ?? 'spring';
}
