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
  card: string;
  text: string;
  muted: string;
  glow: string;
  particle: string;
};

export const THEMES: Record<ThemeId, ThemeDef> = {
  'rimuru-frost': {
    id: 'rimuru-frost',
    label: 'Rimuru Frost',
    short: 'Frost',
    primary: '#7dd3fc',
    secondary: '#38bdf8',
    accent: '#a5f3fc',
    bg: 'linear-gradient(160deg, #0b1b2b 0%, #12324a 45%, #1a4b63 100%)',
    card: 'rgba(15, 35, 55, 0.72)',
    text: '#e0f2fe',
    muted: '#94a3b8',
    glow: 'rgba(125, 211, 252, 0.35)',
    particle: 'cyan',
  },
  'sakura-night': {
    id: 'sakura-night',
    label: 'Sakura Night',
    short: 'Sakura',
    primary: '#f9a8d4',
    secondary: '#e879f9',
    accent: '#fda4af',
    bg: 'linear-gradient(160deg, #1a1024 0%, #2a1840 50%, #3b1d4a 100%)',
    card: 'rgba(40, 20, 55, 0.75)',
    text: '#fdf2f8',
    muted: '#c4b5fd',
    glow: 'rgba(249, 168, 212, 0.3)',
    particle: 'pink',
  },
  'tomoe-shrine': {
    id: 'tomoe-shrine',
    label: 'Tomoe Shrine',
    short: 'Shrine',
    primary: '#fb923c',
    secondary: '#f87171',
    accent: '#fde68a',
    bg: 'linear-gradient(160deg, #1f120c 0%, #3b1d12 50%, #4a2416 100%)',
    card: 'rgba(45, 22, 14, 0.78)',
    text: '#fff7ed',
    muted: '#fdba74',
    glow: 'rgba(251, 146, 60, 0.3)',
    particle: 'ember',
  },
  'spring-bloom': {
    id: 'spring-bloom',
    label: 'Spring Bloom',
    short: 'Spring',
    primary: '#86efac',
    secondary: '#f9a8d4',
    accent: '#fde68a',
    bg: 'linear-gradient(160deg, #102018 0%, #1d3a28 50%, #2f4d38 100%)',
    card: 'rgba(18, 40, 28, 0.75)',
    text: '#ecfdf5',
    muted: '#a7f3d0',
    glow: 'rgba(134, 239, 172, 0.28)',
    particle: 'leaf',
  },
  'emerald-rain': {
    id: 'emerald-rain',
    label: 'Emerald Rain',
    short: 'Emerald',
    primary: '#34d399',
    secondary: '#2dd4bf',
    accent: '#6ee7b7',
    bg: 'linear-gradient(160deg, #052e2b 0%, #0f3d36 50%, #115e59 100%)',
    card: 'rgba(8, 45, 40, 0.78)',
    text: '#ecfdf5',
    muted: '#99f6e4',
    glow: 'rgba(52, 211, 153, 0.28)',
    particle: 'rain',
  },
  'golden-hour': {
    id: 'golden-hour',
    label: 'Golden Hour',
    short: 'Golden',
    primary: '#fbbf24',
    secondary: '#fb923c',
    accent: '#fde68a',
    bg: 'linear-gradient(160deg, #2a1608 0%, #4a2c0f 50%, #6b3f12 100%)',
    card: 'rgba(50, 28, 10, 0.78)',
    text: '#fffbeb',
    muted: '#fcd34d',
    glow: 'rgba(251, 191, 36, 0.3)',
    particle: 'sun',
  },
  'summer-night': {
    id: 'summer-night',
    label: 'Summer Night',
    short: 'Summer',
    primary: '#c4b5fd',
    secondary: '#818cf8',
    accent: '#f0abfc',
    bg: 'linear-gradient(160deg, #0b0a1a 0%, #17133a 45%, #2a1f55 100%)',
    card: 'rgba(20, 16, 48, 0.78)',
    text: '#f5f3ff',
    muted: '#c4b5fd',
    glow: 'rgba(167, 139, 250, 0.35)',
    particle: 'star',
  },
  firefly: {
    id: 'firefly',
    label: 'Firefly',
    short: 'Firefly',
    primary: '#bef264',
    secondary: '#a3e635',
    accent: '#fde047',
    bg: 'linear-gradient(160deg, #0c1408 0%, #1a2e12 50%, #243b18 100%)',
    card: 'rgba(18, 32, 12, 0.78)',
    text: '#f7fee7',
    muted: '#d9f99d',
    glow: 'rgba(190, 242, 100, 0.3)',
    particle: 'firefly',
  },
  moonlit: {
    id: 'moonlit',
    label: 'Moonlit',
    short: 'Moon',
    primary: '#93c5fd',
    secondary: '#c4b5fd',
    accent: '#e2e8f0',
    bg: 'linear-gradient(160deg, #0b1220 0%, #152238 50%, #1e293b 100%)',
    card: 'rgba(15, 23, 42, 0.78)',
    text: '#f8fafc',
    muted: '#94a3b8',
    glow: 'rgba(147, 197, 253, 0.28)',
    particle: 'moon',
  },
  'autumn-fox': {
    id: 'autumn-fox',
    label: 'Autumn Fox',
    short: 'Autumn',
    primary: '#fdba74',
    secondary: '#f87171',
    accent: '#fbbf24',
    bg: 'linear-gradient(160deg, #1c100a 0%, #3b1f12 50%, #5b2c14 100%)',
    card: 'rgba(42, 20, 12, 0.78)',
    text: '#fff7ed',
    muted: '#fdba74',
    glow: 'rgba(253, 186, 116, 0.28)',
    particle: 'leaf',
  },
  'misty-lake': {
    id: 'misty-lake',
    label: 'Misty Lake',
    short: 'Mist',
    primary: '#67e8f9',
    secondary: '#5eead4',
    accent: '#a5b4fc',
    bg: 'linear-gradient(160deg, #0c1a22 0%, #16323a 50%, #1e464e 100%)',
    card: 'rgba(14, 32, 40, 0.78)',
    text: '#ecfeff',
    muted: '#a5f3fc',
    glow: 'rgba(103, 232, 249, 0.28)',
    particle: 'mist',
  },
  'snow-crystal': {
    id: 'snow-crystal',
    label: 'Snow Crystal',
    short: 'Snow',
    primary: '#e2e8f0',
    secondary: '#bae6fd',
    accent: '#f8fafc',
    bg: 'linear-gradient(160deg, #0f172a 0%, #1e293b 50%, #334155 100%)',
    card: 'rgba(15, 23, 42, 0.8)',
    text: '#f8fafc',
    muted: '#cbd5e1',
    glow: 'rgba(226, 232, 240, 0.25)',
    particle: 'snow',
  },
  'minimal-soft': {
    id: 'minimal-soft',
    label: 'Minimal Soft',
    short: 'Soft',
    primary: '#a5b4fc',
    secondary: '#94a3b8',
    accent: '#e2e8f0',
    bg: 'linear-gradient(160deg, #111827 0%, #1f2937 50%, #374151 100%)',
    card: 'rgba(17, 24, 39, 0.8)',
    text: '#f9fafb',
    muted: '#9ca3af',
    glow: 'rgba(165, 180, 252, 0.22)',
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
