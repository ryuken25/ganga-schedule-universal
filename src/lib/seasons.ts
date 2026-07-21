export type SeasonId = 'spring' | 'tsuyu' | 'summer' | 'autumn' | 'winter';

export type SeasonTheme = {
  id: SeasonId;
  label: string;
  emoji: string;
  character: string;
  characterName: string;
  bg: string;
  bgSoft: string;
  card: string;
  text: string;
  textSoft: string;
  accent: string;
  accentSoft: string;
  border: string;
  shadow: string;
  particles: string[];
  edgeDecor: string[];
};

/** Pastel Japanese seasons — seasonal-imut v2 + autumn kitsune. */
export const SEASONS: Record<SeasonId, SeasonTheme> = {
  spring: {
    id: 'spring',
    label: '春',
    emoji: '🌸',
    character: '/assets/characters/spring-bunny.svg',
    characterName: '桜うさぎ',
    bg: '#FFF5F7',
    bgSoft: '#FFF0F3',
    card: '#FFFFFF',
    text: '#5D4E5E',
    textSoft: '#9B8A9C',
    accent: '#FF8FAB',
    accentSoft: '#FFB7C5',
    border: 'rgba(255, 183, 197, 0.35)',
    shadow: '0 8px 32px rgba(255, 143, 171, 0.12)',
    particles: [
      '/assets/particles/sakura/sakura-01.svg',
      '/assets/particles/sakura/sakura-02.svg',
      '/assets/particles/sakura/sakura-03.svg',
      '/assets/particles/sakura/sakura-04.svg',
    ],
    edgeDecor: [
      '/assets/particles/sakura/sakura-01.svg',
      '/assets/particles/sakura/sakura-03.svg',
    ],
  },
  tsuyu: {
    id: 'tsuyu',
    label: '梅雨',
    emoji: '☔',
    character: '/assets/characters/tsuyu-frog.svg',
    characterName: 'つゆガエル',
    bg: '#F0F9FF',
    bgSoft: '#E0F2FE',
    card: '#FFFFFF',
    text: '#3D4F5F',
    textSoft: '#7A90A0',
    accent: '#38BDF8',
    accentSoft: '#7DD3FC',
    border: 'rgba(125, 211, 252, 0.4)',
    shadow: '0 8px 32px rgba(56, 189, 248, 0.12)',
    particles: [
      '/assets/particles/rain/rain-01.svg',
      '/assets/particles/rain/rain-02.svg',
      '/assets/particles/rain/rain-03.svg',
      '/assets/particles/tsuyu/umbrella-01.svg',
    ],
    edgeDecor: ['/assets/particles/tsuyu/umbrella-01.svg'],
  },
  summer: {
    id: 'summer',
    label: '夏',
    emoji: '☀️',
    character: '/assets/characters/summer-sun.svg',
    characterName: 'ひまわり',
    bg: '#FFFBEB',
    bgSoft: '#FEF3C7',
    card: '#FFFFFF',
    text: '#5C4A20',
    textSoft: '#A08A4A',
    accent: '#FBBF24',
    accentSoft: '#FCD34D',
    border: 'rgba(252, 211, 77, 0.4)',
    shadow: '0 8px 32px rgba(251, 191, 36, 0.12)',
    particles: [
      '/assets/particles/summer/firefly-01.svg',
      '/assets/particles/summer/firefly-02.svg',
      '/assets/particles/summer/leaf-01.svg',
      '/assets/particles/summer/crab-01.svg',
    ],
    edgeDecor: ['/assets/particles/summer/crab-01.svg'],
  },
  autumn: {
    id: 'autumn',
    label: '秋',
    emoji: '🍁',
    // Autumn character: kitsune (fox spirit) — classic JP autumn vibe (Inari / momiji)
    character: '/assets/characters/autumn-kitsune.svg',
    characterName: 'もみじきつね',
    bg: '#FFF7ED',
    bgSoft: '#FFEDD5',
    card: '#FFFFFF',
    text: '#5C3A22',
    textSoft: '#A07A58',
    accent: '#FB923C',
    accentSoft: '#FDBA74',
    border: 'rgba(253, 186, 116, 0.4)',
    shadow: '0 8px 32px rgba(251, 146, 60, 0.12)',
    particles: [
      '/assets/particles/maple/maple-01.svg',
      '/assets/particles/maple/maple-02.svg',
      '/assets/particles/maple/maple-03.svg',
      '/assets/particles/autumn/acorn-leaf.svg',
    ],
    edgeDecor: [
      '/assets/particles/maple/maple-01.svg',
      '/assets/particles/autumn/acorn-leaf.svg',
    ],
  },
  winter: {
    id: 'winter',
    label: '冬',
    emoji: '❄️',
    character: '/assets/characters/winter-bunny.svg',
    characterName: 'ゆきうさぎ',
    bg: '#F0F9FF',
    bgSoft: '#E0F2FE',
    card: '#FFFFFF',
    text: '#334155',
    textSoft: '#7A90A8',
    accent: '#60A5FA',
    accentSoft: '#93C5FD',
    border: 'rgba(147, 197, 253, 0.4)',
    shadow: '0 8px 32px rgba(96, 165, 250, 0.12)',
    particles: [
      '/assets/particles/snow/snow-01.svg',
      '/assets/particles/snow/snow-02.svg',
      '/assets/particles/snow/snow-03.svg',
    ],
    edgeDecor: ['/assets/particles/snow/snow-01.svg', '/assets/particles/snow/snow-02.svg'],
  },
};

/** month 1-12 — fully automatic */
export function seasonForMonth(month: number): SeasonId {
  if (month === 12 || month === 1 || month === 2) return 'winter';
  if (month >= 3 && month <= 5) return 'spring';
  if (month === 6) return 'tsuyu';
  if (month === 7 || month === 8) return 'summer';
  return 'autumn'; // 9-11
}
