export type ThemeId =
  | 'rimuru-frost'
  | 'sakura-night'
  | 'tomoe-shrine'
  | 'spring-bloom'
  | 'emerald-rain'
  | 'golden-hour'
  | 'summer-night'
  | 'firefly'
  | 'moonlit'
  | 'autumn-fox'
  | 'misty-lake'
  | 'snow-crystal'
  | 'minimal-soft';

export type ThemeDef = {
  id: ThemeId;
  label: string;
  short: string;
  primary: string;
  secondary: string;
  accent: string;
  bg: string;
  bgTo: string;
  bgMid: string;
  card: string;
  text: string;
  muted: string;
  glow: string;
  particle: string;
};

/**
 * Distinct pastel palettes — each month should feel clearly different
 * when navigating prev/next (not just a tiny hue shift).
 */
export const THEMES: Record<ThemeId, ThemeDef> = {
  'rimuru-frost': {
    id: 'rimuru-frost',
    label: 'Rimuru Frost',
    short: 'Frost',
    primary: '#5eb7e0',
    secondary: '#8ed1f0',
    accent: '#d7f3ff',
    bg: '#dff4ff',
    bgMid: '#c8ebff',
    bgTo: '#b3e0ff',
    card: 'rgba(255,255,255,0.78)',
    text: '#18445f',
    muted: '#5d8aa8',
    glow: 'rgba(94, 183, 224, 0.45)',
    particle: 'cyan',
  },
  'sakura-night': {
    id: 'sakura-night',
    label: 'Sakura Night',
    short: 'Sakura',
    primary: '#f08ab8',
    secondary: '#e6a0de',
    accent: '#ffe0ef',
    bg: '#ffe7f2',
    bgMid: '#ffd6ea',
    bgTo: '#f3d4ff',
    card: 'rgba(255,255,255,0.8)',
    text: '#6a2d4d',
    muted: '#b06d91',
    glow: 'rgba(240, 138, 184, 0.42)',
    particle: 'pink',
  },
  'tomoe-shrine': {
    id: 'tomoe-shrine',
    label: 'Tomoe Shrine',
    short: 'Shrine',
    primary: '#f08c4a',
    secondary: '#ef6f5e',
    accent: '#ffe2cc',
    bg: '#fff0e4',
    bgMid: '#ffe0c8',
    bgTo: '#ffd0b0',
    card: 'rgba(255,255,255,0.8)',
    text: '#6a3418',
    muted: '#b07852',
    glow: 'rgba(240, 140, 74, 0.42)',
    particle: 'ember',
  },
  'spring-bloom': {
    id: 'spring-bloom',
    label: 'Spring Bloom',
    short: 'Spring',
    primary: '#6dcb95',
    secondary: '#f2a39a',
    accent: '#e8ffe8',
    bg: '#e9ffe9',
    bgMid: '#f4ffe8',
    bgTo: '#fff0f2',
    card: 'rgba(255,255,255,0.8)',
    text: '#29523c',
    muted: '#6f9a7d',
    glow: 'rgba(109, 203, 149, 0.4)',
    particle: 'leaf',
  },
  'emerald-rain': {
    id: 'emerald-rain',
    label: 'Emerald Rain',
    short: 'Emerald',
    primary: '#3ecf8e',
    secondary: '#57d4b0',
    accent: '#d9ffef',
    bg: '#dcfff0',
    bgMid: '#c8fce6',
    bgTo: '#b6f5df',
    card: 'rgba(255,255,255,0.8)',
    text: '#185744',
    muted: '#5d9a84',
    glow: 'rgba(62, 207, 142, 0.42)',
    particle: 'rain',
  },
  'golden-hour': {
    id: 'golden-hour',
    label: 'Golden Hour',
    short: 'Golden',
    primary: '#f0b429',
    secondary: '#f08a3a',
    accent: '#fff1c2',
    bg: '#fff6d9',
    bgMid: '#ffefb8',
    bgTo: '#ffe4a3',
    card: 'rgba(255,255,255,0.82)',
    text: '#6a4a10',
    muted: '#b08d42',
    glow: 'rgba(240, 180, 41, 0.45)',
    particle: 'sun',
  },
  'summer-night': {
    // July — soft lilac/blue sky, NOT solid purple wall
    id: 'summer-night',
    label: 'Summer Night',
    short: 'Summer',
    primary: '#7f9cf5',
    secondary: '#a78bfa',
    accent: '#e0e7ff',
    bg: '#eef2ff',
    bgMid: '#e4e9ff',
    bgTo: '#dbe4ff',
    card: 'rgba(255,255,255,0.82)',
    text: '#2f3a6b',
    muted: '#7a84b0',
    glow: 'rgba(127, 156, 245, 0.4)',
    particle: 'star',
  },
  firefly: {
    id: 'firefly',
    label: 'Firefly',
    short: 'Firefly',
    primary: '#8fd14f',
    secondary: '#b5e06a',
    accent: '#f0ffd0',
    bg: '#f2ffd9',
    bgMid: '#e6ffc0',
    bgTo: '#d8f8a8',
    card: 'rgba(255,255,255,0.8)',
    text: '#35521a',
    muted: '#7a9a4a',
    glow: 'rgba(143, 209, 79, 0.42)',
    particle: 'firefly',
  },
  moonlit: {
    id: 'moonlit',
    label: 'Moonlit',
    short: 'Moon',
    primary: '#6ea8fe',
    secondary: '#91b9ff',
    accent: '#e7f0ff',
    bg: '#eaf2ff',
    bgMid: '#dce9ff',
    bgTo: '#cfe0ff',
    card: 'rgba(255,255,255,0.82)',
    text: '#243b63',
    muted: '#6d85a8',
    glow: 'rgba(110, 168, 254, 0.4)',
    particle: 'moon',
  },
  'autumn-fox': {
    id: 'autumn-fox',
    label: 'Autumn Fox',
    short: 'Autumn',
    primary: '#f08a6b',
    secondary: '#e56b6f',
    accent: '#ffe0d4',
    bg: '#ffe9e0',
    bgMid: '#ffd8c8',
    bgTo: '#ffc8b0',
    card: 'rgba(255,255,255,0.82)',
    text: '#6b3228',
    muted: '#b07868',
    glow: 'rgba(240, 138, 107, 0.42)',
    particle: 'leaf',
  },
  'misty-lake': {
    id: 'misty-lake',
    label: 'Misty Lake',
    short: 'Mist',
    primary: '#38bdf8',
    secondary: '#2dd4bf',
    accent: '#d9f7ff',
    bg: '#e3f9ff',
    bgMid: '#d0f3ff',
    bgTo: '#c0ecea',
    card: 'rgba(255,255,255,0.82)',
    text: '#1d4f5c',
    muted: '#5f92a0',
    glow: 'rgba(56, 189, 248, 0.4)',
    particle: 'mist',
  },
  'snow-crystal': {
    id: 'snow-crystal',
    label: 'Snow Crystal',
    short: 'Snow',
    primary: '#94a3b8',
    secondary: '#a5b4fc',
    accent: '#f1f5f9',
    bg: '#f8fafc',
    bgMid: '#eef2ff',
    bgTo: '#e2e8f0',
    card: 'rgba(255,255,255,0.86)',
    text: '#334155',
    muted: '#8492a6',
    glow: 'rgba(148, 163, 184, 0.35)',
    particle: 'snow',
  },
  'minimal-soft': {
    id: 'minimal-soft',
    label: 'Minimal Soft',
    short: 'Soft',
    primary: '#94a3b8',
    secondary: '#a1a1aa',
    accent: '#f4f4f5',
    bg: '#fafafa',
    bgMid: '#f4f4f5',
    bgTo: '#e4e4e7',
    card: 'rgba(255,255,255,0.88)',
    text: '#3f3f46',
    muted: '#8b8b96',
    glow: 'rgba(148, 163, 184, 0.3)',
    particle: 'minimal',
  },
};

export const MONTH_THEME: Record<number, ThemeId> = {
  1: 'rimuru-frost',
  2: 'sakura-night',
  3: 'tomoe-shrine',
  4: 'spring-bloom',
  5: 'emerald-rain',
  6: 'golden-hour',
  7: 'summer-night',
  8: 'firefly',
  9: 'moonlit',
  10: 'autumn-fox',
  11: 'misty-lake',
  12: 'snow-crystal',
};

export function themeForMonth(month: number): ThemeId {
  return MONTH_THEME[month] || 'minimal-soft';
}
