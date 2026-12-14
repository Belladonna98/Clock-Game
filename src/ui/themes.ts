/** Optik der Shop-Artikel: Ziffernblätter, Zeiger und Hintergründe. */

export interface DialTheme {
  faceInner: string;
  faceOuter: string;
  rim: string;
  rimLight: string;
  gem: string;
  gemLight: string;
  gemStroke: string;
  number: string;
  usedGem: string;
  glow: string;
  trail: string;
  ornament: 'deco' | 'engrave' | 'quartz' | 'runes' | 'stars' | 'aether';
}

export const DIAL_THEMES: Record<string, DialTheme> = {
  'dial-messing': {
    faceInner: '#1d2a52', faceOuter: '#0b1230', rim: '#b8862f', rimLight: '#f3d488',
    gem: '#3f7fd6', gemLight: '#bfe3ff', gemStroke: '#f3d488', number: '#fffaf0',
    usedGem: '#2a3350', glow: '#ffd77a', trail: '#f3d488', ornament: 'deco',
  },
  'dial-mondsilber': {
    faceInner: '#28324a', faceOuter: '#11172a', rim: '#9aa6b8', rimLight: '#f1f5fb',
    gem: '#8aa3c8', gemLight: '#eef4ff', gemStroke: '#e5ecf7', number: '#0f1626',
    usedGem: '#2c3446', glow: '#dfe9ff', trail: '#cfdbee', ornament: 'engrave',
  },
  'dial-rosenquarz': {
    faceInner: '#4a2a44', faceOuter: '#24122a', rim: '#d99ab0', rimLight: '#ffe1ea',
    gem: '#f0a7c0', gemLight: '#fff0f5', gemStroke: '#ffd6e3', number: '#3b1230',
    usedGem: '#40263c', glow: '#ffc2d6', trail: '#ffc2d6', ornament: 'quartz',
  },
  'dial-smaragd': {
    faceInner: '#0f3a33', faceOuter: '#061a17', rim: '#2f9c6f', rimLight: '#9ff5c8',
    gem: '#22c58b', gemLight: '#c9ffe7', gemStroke: '#9ff5c8', number: '#03221a',
    usedGem: '#173430', glow: '#5cffb5', trail: '#5cffb5', ornament: 'runes',
  },
  'dial-sternenuhr': {
    faceInner: '#1a1850', faceOuter: '#05051a', rim: '#6b5bd6', rimLight: '#d9d2ff',
    gem: '#7c6cff', gemLight: '#e8e4ff', gemStroke: '#fff3b0', number: '#ffffff',
    usedGem: '#211f45', glow: '#fff3b0', trail: '#b9adff', ornament: 'stars',
  },
  'dial-aether': {
    faceInner: '#10324e', faceOuter: '#050b1c', rim: '#58e1ff', rimLight: '#e9fbff',
    gem: '#6be4ff', gemLight: '#ffffff', gemStroke: '#c58cff', number: '#05142a',
    usedGem: '#132a3e', glow: '#b8f4ff', trail: '#c58cff', ornament: 'aether',
  },
};

export interface HandTheme {
  shape: 'classic' | 'quill' | 'arrow' | 'blade' | 'crescent' | 'flame';
  colorA: string; // Zeiger im Uhrzeigersinn
  colorB: string; // Zeiger gegen den Uhrzeigersinn
  accent: string;
}

export const HAND_THEMES: Record<string, HandTheme> = {
  'hands-klassisch': { shape: 'classic', colorA: '#f3d488', colorB: '#9fd3ff', accent: '#fff6d8' },
  'hands-federkiel': { shape: 'quill', colorA: '#f7efe1', colorB: '#d8c7ff', accent: '#6a4b2e' },
  'hands-pfeil': { shape: 'arrow', colorA: '#e3e9f2', colorB: '#a9c6e8', accent: '#4f6380' },
  'hands-kristall': { shape: 'blade', colorA: '#a6f0ff', colorB: '#d0b3ff', accent: '#ffffff' },
  'hands-mondsichel': { shape: 'crescent', colorA: '#c99bff', colorB: '#7fb4ff', accent: '#f2e6ff' },
  'hands-phoenix': { shape: 'flame', colorA: '#ff9a3c', colorB: '#ff5470', accent: '#ffe28a' },
};

export interface BackgroundTheme {
  css: string;
  layer: 'motes' | 'embers' | 'mist' | 'crystals' | 'aurora' | 'vortex';
  moteColor: string;
}

export const BG_THEMES: Record<string, BackgroundTheme> = {
  'bg-daemmerung': {
    css: 'radial-gradient(ellipse at 50% 0%, #5fa8e8 0%, #2f5fb0 30%, #2a2a74 62%, #170f3a 100%)',
    layer: 'motes', moteColor: '#ffe9a8',
  },
  'bg-abendrot': {
    css: 'linear-gradient(180deg, #ffb56b 0%, #e8645a 35%, #7a2f6b 70%, #2b1640 100%)',
    layer: 'embers', moteColor: '#ffd27a',
  },
  'bg-nebelwald': {
    css: 'linear-gradient(180deg, #7fae9a 0%, #3f6f5c 40%, #1e3b33 75%, #0e1f1b 100%)',
    layer: 'mist', moteColor: '#d6ffd0',
  },
  'bg-kristallhoehle': {
    css: 'radial-gradient(ellipse at 50% 100%, #2b6a8f 0%, #15284a 45%, #070b1a 100%)',
    layer: 'crystals', moteColor: '#8ff0ff',
  },
  'bg-polarlicht': {
    css: 'linear-gradient(180deg, #050a1f 0%, #0b1d3a 50%, #0a2a3a 100%)',
    layer: 'aurora', moteColor: '#b6ffe0',
  },
  'bg-zeitstrom': {
    css: 'radial-gradient(circle at 50% 45%, #3a1c6e 0%, #1a0f3f 40%, #05030f 100%)',
    layer: 'vortex', moteColor: '#ffd98a',
  },
};

export const dialTheme = (id: string) => DIAL_THEMES[id] ?? DIAL_THEMES['dial-messing'];
export const handTheme = (id: string) => HAND_THEMES[id] ?? HAND_THEMES['hands-klassisch'];
export const bgTheme = (id: string) => BG_THEMES[id] ?? BG_THEMES['bg-daemmerung'];
