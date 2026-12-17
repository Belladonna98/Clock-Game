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
  ornament: 'deco' | 'engrave' | 'quartz' | 'runes' | 'stars' | 'aether' | 'gears' | 'frost' | 'sun' | 'cosmos' | 'sapphire' | 'ruby' | 'skyclock' | 'chronosphere';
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
  'dial-bronzezahnrad': {
    faceInner: '#3a2416', faceOuter: '#1a0f08', rim: '#b0673a', rimLight: '#f2b98a',
    gem: '#d9864a', gemLight: '#ffe0c2', gemStroke: '#f2b98a', number: '#2a1408',
    usedGem: '#3a2a20', glow: '#ffc08a', trail: '#f2b98a', ornament: 'gears',
  },
  'dial-eisbluete': {
    faceInner: '#1c3e5c', faceOuter: '#0a1a2c', rim: '#a9d8f0', rimLight: '#ffffff',
    gem: '#9fe0ff', gemLight: '#ffffff', gemStroke: '#e8f8ff', number: '#0b2a44',
    usedGem: '#1e3448', glow: '#d6f4ff', trail: '#d6f4ff', ornament: 'frost',
  },
  'dial-sonnenfeuer': {
    faceInner: '#5a1e08', faceOuter: '#1e0702', rim: '#ff9a2e', rimLight: '#fff1b0',
    gem: '#ffb347', gemLight: '#fff6d0', gemStroke: '#fff1b0', number: '#3a0f00',
    usedGem: '#4a2010', glow: '#ffd36a', trail: '#ffb347', ornament: 'sun',
  },
  'dial-saphir': {
    faceInner: '#13286a', faceOuter: '#050c2e', rim: '#c9d6ee', rimLight: '#ffffff',
    gem: '#2f63e0', gemLight: '#cfe0ff', gemStroke: '#e8efff', number: '#ffffff',
    usedGem: '#1a2448', glow: '#8fb6ff', trail: '#8fb6ff', ornament: 'sapphire',
  },
  'dial-rubin': {
    faceInner: '#4a0a1a', faceOuter: '#14020a', rim: '#d4a04a', rimLight: '#ffe6a8',
    gem: '#e0284a', gemLight: '#ffd0da', gemStroke: '#ffe6a8', number: '#fff4f0',
    usedGem: '#3a1420', glow: '#ff6a86', trail: '#ff8aa0', ornament: 'ruby',
  },
  'dial-himmelsuhrwerk': {
    faceInner: '#2a3a5a', faceOuter: '#0c1220', rim: '#c8923a', rimLight: '#fff0c0',
    gem: '#e8b04a', gemLight: '#fff4d0', gemStroke: '#fff0c0', number: '#2a1a08',
    usedGem: '#2a2a34', glow: '#ffe08a', trail: '#9fd8ff', ornament: 'skyclock',
  },
  'dial-chronosphaere': {
    faceInner: '#1c1048', faceOuter: '#03010c', rim: '#e6b84a', rimLight: '#fff4c8',
    gem: '#8a7dff', gemLight: '#ffffff', gemStroke: '#ffe08a', number: '#ffffff',
    usedGem: '#1a1438', glow: '#ffe08a', trail: '#9ff2ff', ornament: 'chronosphere',
  },
  'dial-aether': {
    faceInner: '#10324e', faceOuter: '#050b1c', rim: '#58e1ff', rimLight: '#e9fbff',
    gem: '#6be4ff', gemLight: '#ffffff', gemStroke: '#c58cff', number: '#05142a',
    usedGem: '#132a3e', glow: '#b8f4ff', trail: '#c58cff', ornament: 'aether',
  },
};

export interface HandTheme {
  shape: 'classic' | 'quill' | 'arrow' | 'blade' | 'crescent' | 'flame' | 'runesword' | 'lightning' | 'comet' | 'needle' | 'compass' | 'clockwork' | 'eternity';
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
  'hands-runenschwert': { shape: 'runesword', colorA: '#dfe6f2', colorB: '#c9d3e6', accent: '#7affc4' },
  'hands-blitzspeer': { shape: 'lightning', colorA: '#fff27a', colorB: '#9ee8ff', accent: '#ffffff' },
  'hands-sternschnuppe': { shape: 'comet', colorA: '#ff9be6', colorB: '#7ff2ff', accent: '#ffffff' },
  'hands-phoenix': { shape: 'flame', colorA: '#ff9a3c', colorB: '#ff5470', accent: '#ffe28a' },
  'hands-smaragd': { shape: 'needle', colorA: '#e8f0e0', colorB: '#cfe0d8', accent: '#22c58b' },
  'hands-kompass': { shape: 'compass', colorA: '#e0384f', colorB: '#dfe6f2', accent: '#c8923a' },
  'hands-uhrwerk': { shape: 'clockwork', colorA: '#e2b25a', colorB: '#c9a06a', accent: '#5a3a14' },
  'hands-ewigkeit': { shape: 'eternity', colorA: '#ffd76a', colorB: '#bfefff', accent: '#fff8dc' },
};

export interface BackgroundTheme {
  css: string;
  layer: 'motes' | 'embers' | 'mist' | 'crystals' | 'aurora' | 'vortex' | 'clouds' | 'desert' | 'skycity' | 'core' | 'gemmine' | 'skyport' | 'starclock';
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
  'bg-wolkenmeer': {
    css: 'linear-gradient(180deg, #7ec8ff 0%, #b9e2ff 45%, #f3e9ff 75%, #d9c9f5 100%)',
    layer: 'clouds', moteColor: '#ffffff',
  },
  'bg-wuestensterne': {
    css: 'linear-gradient(180deg, #0b0a2a 0%, #2a1d52 50%, #6b3f5a 80%, #c98a5a 100%)',
    layer: 'desert', moteColor: '#fff3c4',
  },
  'bg-himmelsstadt': {
    css: 'linear-gradient(180deg, #2b5fb8 0%, #6f9fe0 35%, #f2b98a 75%, #e07a6a 100%)',
    layer: 'skycity', moteColor: '#fff6d8',
  },
  'bg-kristallkern': {
    css: 'radial-gradient(circle at 50% 50%, #1b4a7a 0%, #0c1a3e 40%, #03030c 100%)',
    layer: 'core', moteColor: '#9ff6ff',
  },
  'bg-edelsteinmine': {
    css: 'radial-gradient(ellipse at 50% 80%, #3a2a4a 0%, #1a1424 45%, #08060c 100%)',
    layer: 'gemmine', moteColor: '#ffe0a0',
  },
  'bg-luftschiffhafen': {
    css: 'linear-gradient(180deg, #1c2a5a 0%, #4a5a9a 30%, #e8a070 70%, #f6c890 100%)',
    layer: 'skyport', moteColor: '#ffe8b0',
  },
  'bg-sternenuhrwerk': {
    css: 'radial-gradient(circle at 50% 40%, #241a5a 0%, #0e0a2e 45%, #020108 100%)',
    layer: 'starclock', moteColor: '#ffe08a',
  },
  'bg-zeitstrom': {
    css: 'radial-gradient(circle at 50% 45%, #3a1c6e 0%, #1a0f3f 40%, #05030f 100%)',
    layer: 'vortex', moteColor: '#ffd98a',
  },
};

export const dialTheme = (id: string) => DIAL_THEMES[id] ?? DIAL_THEMES['dial-messing'];
export const handTheme = (id: string) => HAND_THEMES[id] ?? HAND_THEMES['hands-klassisch'];
export const bgTheme = (id: string) => BG_THEMES[id] ?? BG_THEMES['bg-daemmerung'];
