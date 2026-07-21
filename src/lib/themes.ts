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
  card: string;
  text: string;
  muted: string;
  glow: string;
  particle: string;
};

/** Soft pastel monthly themes (auto-only). */
export const THEMES: Record<ThemeId, ThemeDef> = {
  'rimuru-frost': {
    id: 'rimuru-frost',
    label: 'Rimuru Frost',
    short: 'Frost',
    primary: '#8ecae6',
    secondary: '#bde0fe',
    accent: '#caf0f8',
    bg: '#e8f6ff',
    bgTo: '#d4ecff',
    card: 'rgba(255,255,255,0.72)',
    text: '#1e3a5f',
    muted: '#6b8cae',
    glow: 'rgba(142, 202, 230, 0.45)',
    particle: 'cyan',
  },
  'sakura-night': {
    id: 'sakura-night',
    label: 'Sakura Night',
    short: 'Sakura',
    primary: '#f4a6c1',
    secondary: '#e8b4f0',
    accent: '#ffd6e0',
    bg: '#fff0f6',
    bgTo: '#f3e8ff',
    card: 'rgba(255,255,255,0.74)',
    text: '#5b2a45',
    muted: '#a87898',
    glow: 'rgba(244, 166, 193, 0.4)',
    particle: 'pink',
  },
  'tomoe-shrine': {
    id: 'tomoe-shrine',
    label: 'Tomoe Shrine',
    short: 'Shrine',
    primary: '#f4a261',
    secondary: '#e76f51',
    accent: '#ffe5d0',
    bg: '#fff4ec',
    bgTo: '#ffe8d6',
    card: 'rgba(255,255,255,0.74)',
    text: '#5c2e1b',
    muted: '#b07d62',
    glow: 'rgba(244, 162, 97, 0.4)',
    particle: 'ember',
  },
  'spring-bloom': {
    id: 'spring-bloom',
    label: 'Spring Bloom',
    short: 'Spring',
    primary: '#95d5b2',
    secondary: '#f8ad9d',
    accent: '#ffe8d6',
    bg: '#f3fff7',
    bgTo: '#fff5f7',
    card: 'rgba(255,255,255,0.74)',
    text: '#2d4a3e',
    muted: '#7a9a8a',
    glow: 'rgba(149, 213, 178, 0.4)',
    particle: 'leaf',
  },
  'emerald-rain': {
    id: 'emerald-rain',
    label: 'Emerald Rain',
    short: 'Emerald',
    primary: '#80ed99',
    secondary: '#57cc99',
    accent: '#c7f9cc',
    bg: '#edfff4',
    bgTo: '#e6faf3',
    card: 'rgba(255,255,255,0.74)',
    text: '#1f4d3a',
    muted: '#6f9f8a',
    glow: 'rgba(87, 204, 153, 0.4)',
    particle: 'rain',
  },
  'golden-hour': {
    id: 'golden-hour',
    label: 'Golden Hour',
    short: 'Golden',
    primary: '#ffd166',
    secondary: '#f4a261',
    accent: '#fff3bf',
    bg: '#fff9eb',
    bgTo: '#fff1d6',
    card: 'rgba(255,255,255,0.74)',
    text: '#5c4317',
    muted: '#a8894f',
    glow: 'rgba(255, 209, 102, 0.45)',
    particle: 'sun',
  },
  'summer-night': {
    id: 'summer-night',
    label: 'Summer Night',
    short: 'Summer',
    primary: '#b8c0ff',
    secondary: '#c8b6ff',
    accent: '#e7c6ff',
    bg: '#f3f0ff',
    bgTo: '#ebe4ff',
    card: 'rgba(255,255,255,0.74)',
    text: '#3b2f63',
    muted: '#8b7db5',
    glow: 'rgba(184, 192, 255, 0.45)',
    particle: 'star',
  },
  firefly: {
    id: 'firefly',
    label: 'Firefly',
    short: 'Firefly',
    primary: '#b5e48c',
    secondary: '#99d98c',
    accent: '#d9ed92',
    bg: '#f5ffe8',
    bgTo: '#ecffd9',
    card: 'rgba(255,255,255,0.74)',
    text: '#35521f',
    muted: '#7a9a55',
    glow: 'rgba(181, 228, 140, 0.45)',
    particle: 'firefly',
  },
  moonlit: {
    id: 'moonlit',
    label: 'Moonlit',
    short: 'Moon',
    primary: '#a0c4ff',
    secondary: '#bdb2ff',
    accent: '#e2eafc',
    bg: '#f0f4ff',
    bgTo: '#e8eeff',
    card: 'rgba(255,255,255,0.74)',
    text: '#2f3b5c',
    muted: '#7d89a8',
    glow: 'rgba(160, 196, 255, 0.4)',
    particle: 'moon',
  },
  'autumn-fox': {
    id: 'autumn-fox',
    label: 'Autumn Fox',
    short: 'Autumn',
    primary: '#ffb4a2',
    secondary: '#e5989b',
    accent: '#ffcdb2',
    bg: '#fff1ec',
    bgTo: '#ffe4dc',
    card: 'rgba(255,255,255,0.74)',
    text: '#5c2f2a',
    muted: '#a87870',
    glow: 'rgba(255, 180, 162, 0.4)',
    particle: 'leaf',
  },
  'misty-lake': {
    id: 'misty-lake',
    label: 'Misty Lake',
    short: 'Mist',
    primary: '#90e0ef',
    secondary: '#48cae4',
    accent: '#caf0f8',
    bg: '#eefbff',
    bgTo: '#e0f7fa',
    card: 'rgba(255,255,255,0.74)',
    text: '#1f4a55',
    muted: '#6d97a1',
    glow: 'rgba(72, 202, 228, 0.4)',
    particle: 'mist',
  },
  'snow-crystal': {
    id: 'snow-crystal',
    label: 'Snow Crystal',
    short: 'Snow',
    primary: '#cddafd',
    secondary: '#dfe7fd',
    accent: '#edf2fb',
    bg: '#f7f9ff',
    bgTo: '#eef2ff',
    card: 'rgba(255,255,255,0.78)',
    text: '#334155',
    muted: '#8b97ab',
    glow: 'rgba(205, 218, 253, 0.45)',
    particle: 'snow',
  },
  'minimal-soft': {
    id: 'minimal-soft',
    label: 'Minimal Soft',
    short: 'Soft',
    primary: '#b8c1ec',
    secondary: '#c9d1f0',
    accent: '#e8ebf7',
    bg: '#f6f7fc',
    bgTo: '#eef0f8',
    card: 'rgba(255,255,255,0.8)',
    text: '#3f3f46',
    muted: '#8b8b96',
    glow: 'rgba(184, 193, 236, 0.35)',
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
