/**
 * Avatare: eigene Figuren im Stil klassischer Fantasy-Abenteuer (keine fremden Figuren).
 * Menschliche Figuren werden aus Bausteinen zusammengesetzt, Wesen sind eigene Zeichnungen.
 */
import type { ReactNode } from 'react';
import { Pipp } from './Mascots';

type Hair = 'short' | 'long' | 'bob' | 'spiky' | 'ponytail' | 'bun' | 'none';
type Hat = 'hood' | 'wizard' | 'helm' | 'pirate' | 'goggles' | 'judge' | 'tiara' | 'icecrown' | 'feather' | 'headband' | 'none';

interface Look {
  bg: [string, string];
  skin: string;
  hair: string;
  hairStyle: Hair;
  eyes: string;
  outfit: string;
  trim: string;
  hat?: Hat;
  hatColor?: string;
  extra?: ReactNode;
  front?: ReactNode;
  lips?: string;
}

function Person({ look }: { look: Look }) {
  const { skin, hair, hairStyle, eyes, outfit, trim, hat = 'none', hatColor = '#555' } = look;
  const faceHidden = hat === 'judge';
  return (
    <g>
      {look.extra}
      {/* Haare hinten */}
      {hairStyle === 'long' && <path d="M28 42 C 24 70, 26 84, 32 92 L68 92 C 74 84, 76 70, 72 42 Z" fill={hair} />}
      {hairStyle === 'ponytail' && <path d="M66 40 C 84 46, 84 70, 76 84 C 74 70, 72 58, 64 50 Z" fill={hair} />}
      {/* Schultern */}
      <path d="M14 100 C 16 80, 30 72, 50 72 C 70 72, 84 80, 86 100 Z" fill={outfit} />
      <path d="M38 73 L50 88 L62 73" fill="none" stroke={trim} strokeWidth="3" />
      <path d="M44 66 L44 76 L56 76 L56 66 Z" fill={skin} />
      {/* Kopf */}
      <ellipse cx="50" cy="48" rx="17" ry="20" fill={skin} />
      {!faceHidden && (
        <>
          <ellipse cx="43" cy="50" rx="2.6" ry="3.2" fill={eyes} />
          <ellipse cx="57" cy="50" rx="2.6" ry="3.2" fill={eyes} />
          <circle cx="43.8" cy="49" r="0.9" fill="#fff" />
          <circle cx="57.8" cy="49" r="0.9" fill="#fff" />
          <path d="M39 44.5 L46 43.5 M54 43.5 L61 44.5" stroke={hair === '#f4f4f4' ? '#999' : hair} strokeWidth="1.6" strokeLinecap="round" />
          <path d="M46.5 59 Q50 61.5 53.5 59" stroke={look.lips ?? '#a0524a'} strokeWidth="1.5" fill="none" strokeLinecap="round" />
          <ellipse cx="40" cy="56" rx="3" ry="1.6" fill="#ff8a8a" opacity="0.3" />
          <ellipse cx="60" cy="56" rx="3" ry="1.6" fill="#ff8a8a" opacity="0.3" />
        </>
      )}
      {/* Haare vorne */}
      {hairStyle === 'short' && <path d="M33 46 C 32 28, 68 26, 67 46 C 62 36, 50 34, 40 38 Z" fill={hair} />}
      {(hairStyle === 'long' || hairStyle === 'ponytail') && <path d="M32 50 C 30 26, 70 24, 68 50 C 64 36, 56 33, 50 38 C 44 33, 36 38, 32 50 Z" fill={hair} />}
      {hairStyle === 'bob' && <path d="M31 58 C 28 26, 72 26, 69 58 L64 58 C 66 42, 58 36, 50 36 C 42 36, 34 42, 36 58 Z" fill={hair} />}
      {hairStyle === 'spiky' && <path d="M32 48 L30 34 L38 38 L38 24 L46 33 L50 20 L55 32 L63 24 L62 38 L70 34 L68 48 C 62 38, 40 38, 32 48 Z" fill={hair} />}
      {hairStyle === 'bun' && (<><circle cx="50" cy="26" r="8" fill={hair} /><path d="M33 46 C 32 28, 68 28, 67 46 C 60 36, 40 36, 33 46 Z" fill={hair} /></>)}
      {/* Kopfbedeckung */}
      {hat === 'hood' && <path d="M28 60 C 24 30, 40 20, 50 20 C 60 20, 76 30, 72 60 C 70 44, 62 34, 50 34 C 38 34, 30 44, 28 60 Z" fill={hatColor} />}
      {hat === 'wizard' && (<><path d="M30 38 L70 38 L56 4 L44 12 Z" fill={hatColor} /><ellipse cx="50" cy="38" rx="24" ry="5" fill={hatColor} /><path d="M33 34 L67 34" stroke={trim} strokeWidth="3" /><circle cx="56" cy="5" r="3" fill="#ffd76a" /></>)}
      {hat === 'helm' && (<><path d="M31 50 C 30 24, 70 24, 69 50 L64 50 L64 42 L36 42 L36 50 Z" fill={hatColor} stroke={trim} strokeWidth="1.5" /><path d="M50 22 L54 10 L50 4 L46 10 Z" fill={trim} /><path d="M36 42 L64 42" stroke={trim} strokeWidth="2" /></>)}
      {hat === 'pirate' && (<><path d="M24 36 C 34 30, 66 30, 76 36 C 70 22, 30 22, 24 36 Z" fill={hatColor} /><path d="M30 32 C 40 14, 60 14, 70 32 Z" fill={hatColor} /><path d="M26 35 C 40 30, 60 30, 74 35" stroke={trim} strokeWidth="2" fill="none" /><path d="M60 20 C 72 10, 82 14, 84 20 C 76 18, 68 22, 62 26 Z" fill="#e8e0c8" /><circle cx="50" cy="24" r="3" fill={trim} /></>)}
      {hat === 'goggles' && (<><path d="M32 40 L68 40" stroke="#6a4a2a" strokeWidth="4" /><circle cx="42" cy="38" r="6" fill="#9fe9ff" stroke="#c9a14a" strokeWidth="2.5" /><circle cx="58" cy="38" r="6" fill="#9fe9ff" stroke="#c9a14a" strokeWidth="2.5" /><circle cx="40" cy="36" r="1.8" fill="#fff" /><circle cx="56" cy="36" r="1.8" fill="#fff" /></>)}
      {hat === 'judge' && (<><path d="M30 58 C 26 22, 74 22, 70 58 L68 66 L32 66 Z" fill={hatColor} stroke={trim} strokeWidth="1.8" /><path d="M38 46 L62 46 M50 46 L50 62" stroke="#120a20" strokeWidth="4" /><path d="M30 34 C 20 22, 22 14, 28 10 C 30 20, 34 26, 38 30 Z M70 34 C 80 22, 78 14, 72 10 C 70 20, 66 26, 62 30 Z" fill={trim} /><path d="M50 22 L50 8" stroke={trim} strokeWidth="3" /></>)}
      {hat === 'tiara' && (<><path d="M36 33 Q50 24 64 33" stroke={hatColor} strokeWidth="2.5" fill="none" /><path d="M50 24 l3 5 l-3 4 l-3 -4 Z" fill="#9fe9ff" stroke={hatColor} /></>)}
      {hat === 'icecrown' && (<><path d="M32 34 L36 18 L41 30 L45 12 L50 28 L55 12 L59 30 L64 18 L68 34 Z" fill="#dff7ff" stroke="#8fd8ff" strokeWidth="1.2" /><circle cx="50" cy="30" r="2.5" fill="#8fd8ff" /></>)}
      {hat === 'feather' && (<><path d="M33 38 Q50 32 67 38" stroke={hatColor} strokeWidth="3" fill="none" /><path d="M64 36 C 74 20, 72 10, 66 6 C 66 16, 62 26, 60 36 Z" fill="#7fd48a" stroke="#3f8f4a" strokeWidth="1" /></>)}
      {hat === 'headband' && (<><path d="M33 40 Q50 34 67 40" stroke={hatColor} strokeWidth="4" fill="none" /><path d="M67 40 C 74 44, 78 50, 80 58 M67 41 C 72 48, 72 54, 74 60" stroke={hatColor} strokeWidth="2.5" fill="none" /></>)}
      {look.front}
    </g>
  );
}

const LOOKS: Record<string, Look> = {
  'avatar-wanderer': {
    bg: ['#4a6a9a', '#1a2440'], skin: '#e8c4a0', hair: '#5a3a22', hairStyle: 'short', eyes: '#2a3a5a',
    outfit: '#6a5a3a', trim: '#c9a14a', hat: 'hood', hatColor: '#3d4a6a',
  },
  'avatar-lehrling': {
    bg: ['#6a5ad6', '#221a5a'], skin: '#f3d2b8', hair: '#c98a3a', hairStyle: 'bob', eyes: '#3a2a6a',
    outfit: '#3a4ab8', trim: '#ffd76a', hat: 'wizard', hatColor: '#2a3a9a',
  },
  'avatar-uhrmacher': {
    bg: ['#b0673a', '#3a1a0a'], skin: '#d9a07a', hair: '#2a1a10', hairStyle: 'bun', eyes: '#2a1a10',
    outfit: '#5a3a2a', trim: '#f2b98a', hat: 'goggles',
    front: <circle cx="62" cy="86" r="6" fill="none" stroke="#f2b98a" strokeWidth="2" strokeDasharray="2 2" />,
  },
  'avatar-luftpiratin': {
    bg: ['#5fb4ff', '#1a3a6a'], skin: '#e9b48e', hair: '#c0392b', hairStyle: 'ponytail', eyes: '#1f5a3a',
    outfit: '#2a2a3a', trim: '#e0b04a', hat: 'pirate', hatColor: '#3a2418', lips: '#b4453a',
    front: <path d="M30 88 L70 82" stroke="#e0b04a" strokeWidth="3" />,
  },
  'avatar-kristallritter': {
    bg: ['#7fd0ff', '#1a3a5a'], skin: '#f0cdb0', hair: '#d9c58a', hairStyle: 'short', eyes: '#2a5a8a',
    outfit: '#9fd8ff', trim: '#ffffff', hat: 'helm', hatColor: '#bfe8ff',
    extra: <path d="M12 100 L18 74 L30 70 L26 100 Z M88 100 L82 74 L70 70 L74 100 Z" fill="#7fc6f0" stroke="#fff" strokeWidth="1" />,
  },
  'avatar-sternmagierin': {
    bg: ['#3a2a8a', '#0a0a2a'], skin: '#f6dcc8', hair: '#3f6fe0', hairStyle: 'long', eyes: '#6a3ab8',
    outfit: '#2a1a6a', trim: '#ffe28a', hat: 'tiara', hatColor: '#ffe28a', lips: '#c0607a',
    extra: <g fill="#fff">{[[18, 20], [82, 26], [14, 60], [86, 64], [76, 12]].map(([x, y], k) => <path key={k} className="twinkle" d={`M${x} ${y - 4} L${x + 1.2} ${y - 1.2} L${x + 4} ${y} L${x + 1.2} ${y + 1.2} L${x} ${y + 4} L${x - 1.2} ${y + 1.2} L${x - 4} ${y} L${x - 1.2} ${y - 1.2} Z`} />)}</g>,
  },
  'avatar-jaegerin': {
    bg: ['#4f9a5a', '#12301a'], skin: '#c98e66', hair: '#f0f0e0', hairStyle: 'long', eyes: '#8a5a1a',
    outfit: '#3f5a2a', trim: '#c9a14a', hat: 'feather', hatColor: '#6a4a2a', lips: '#8a3a3a',
    extra: <path d="M80 10 C 96 40, 96 70, 80 98" stroke="#8a5a2a" strokeWidth="3" fill="none" />,
  },
  'avatar-richterin': {
    bg: ['#4a4a5a', '#0a0a12'], skin: '#d9b8a0', hair: '#222', hairStyle: 'none', eyes: '#000',
    outfit: '#2a2a34', trim: '#c9a14a', hat: 'judge', hatColor: '#3a3a48',
    extra: <path d="M10 100 L20 70 L40 74 L50 100 Z M90 100 L80 70 L60 74 L50 100 Z" fill="#5a1a2a" />,
  },
  'avatar-lyra': {
    bg: ['#6a49c9', '#1a0f4a'], skin: '#f3d2b8', hair: '#e9ecff', hairStyle: 'long', eyes: '#3a2a8a',
    outfit: '#e6ebff', trim: '#c9a14a', hat: 'tiara', hatColor: '#c9a14a', lips: '#b56a6a',
    front: <circle cx="50" cy="86" r="5" fill="#9fe9ff" stroke="#c9a14a" strokeWidth="1.5" />,
  },
  'avatar-eisgoettin': {
    bg: ['#bfefff', '#2a6a9a'], skin: '#dff4ff', hair: '#f4f4f4', hairStyle: 'long', eyes: '#2a8ad8',
    outfit: '#8fd8ff', trim: '#ffffff', hat: 'icecrown', lips: '#5a9ad8',
    extra: <g fill="#ffffff" opacity="0.7">{[[16, 30], [84, 40], [20, 80], [82, 84]].map(([x, y], k) => <path key={k} className="twinkle" style={{ animationDelay: `${k * 0.4}s` }} d={`M${x} ${y - 5} L${x} ${y + 5} M${x - 5} ${y} L${x + 5} ${y} M${x - 3.5} ${y - 3.5} L${x + 3.5} ${y + 3.5} M${x - 3.5} ${y + 3.5} L${x + 3.5} ${y - 3.5}`} stroke="#fff" strokeWidth="1.2" />)}</g>,
  },
  'avatar-schwertsammler': {
    bg: ['#9a2a2a', '#2a0808'], skin: '#d9a07a', hair: '#1a1a1a', hairStyle: 'spiky', eyes: '#2a1a1a',
    outfit: '#3a2a4a', trim: '#e0b04a', hat: 'headband', hatColor: '#c03a3a',
    extra: (
      <g stroke="#cfd6e0" strokeWidth="2.5" strokeLinecap="round">
        {[-60, -40, -20, 20, 40, 60, -75, 75].map((a) => (
          <g key={a} transform={`rotate(${a} 50 74)`}>
            <line x1="50" y1="74" x2="50" y2="18" />
            <line x1="45" y1="30" x2="55" y2="30" stroke="#c9a14a" strokeWidth="3" />
          </g>
        ))}
      </g>
    ),
  },
};

function Creature({ id }: { id: string }) {
  switch (id) {
    case 'avatar-pipp':
      return <svg x="8" y="10" width="84" height="84" viewBox="0 0 120 120"><Pipp mood="happy" size={120} /></svg>;
    case 'avatar-kueken':
      return (
        <g>
          <ellipse cx="50" cy="70" rx="26" ry="24" fill="#ffd23f" />
          <circle cx="50" cy="44" r="20" fill="#ffe27a" />
          {[0, 1, 2].map((k) => <path key={k} d={`M${44 + k * 5} 26 C ${40 + k * 5} 14, ${46 + k * 6} 10, ${50 + k * 4} 16`} stroke="#5fb4ff" strokeWidth="3" fill="none" strokeLinecap="round" />)}
          <circle cx="43" cy="42" r="3.2" fill="#2a2140" /><circle cx="57" cy="42" r="3.2" fill="#2a2140" />
          <circle cx="44" cy="41" r="1" fill="#fff" /><circle cx="58" cy="41" r="1" fill="#fff" />
          <path d="M45 50 L50 56 L55 50 Z" fill="#f08a33" />
          <ellipse cx="38" cy="50" rx="3" ry="2" fill="#ff9c7a" opacity="0.6" /><ellipse cx="62" cy="50" rx="3" ry="2" fill="#ff9c7a" opacity="0.6" />
          <path d="M26 70 C 18 66, 18 78, 26 80" fill="#f4bb22" />
        </g>
      );
    case 'avatar-kristallfuchs':
      return (
        <g>
          <path d="M22 26 L36 46 L30 50 Z M78 26 L64 46 L70 50 Z" fill="#e8743a" stroke="#fff3e0" strokeWidth="1" />
          <path d="M26 48 C 26 30, 74 30, 74 48 L62 74 L50 82 L38 74 Z" fill="#f08a4a" />
          <path d="M34 60 L50 82 L66 60 C 60 66, 40 66, 34 60 Z" fill="#fff3e0" />
          <circle cx="42" cy="52" r="3" fill="#1a1a2a" /><circle cx="58" cy="52" r="3" fill="#1a1a2a" />
          <circle cx="50" cy="74" r="3" fill="#1a1a2a" />
          <path d="M50 30 l5 -10 l5 10 l-5 6 Z M36 34 l3 -7 l4 6 Z M62 33 l4 -6 l3 7 Z" fill="#9ff0ff" stroke="#fff" strokeWidth="0.8" className="twinkle" />
          <path d="M20 96 C 30 82, 70 82, 80 96 Z" fill="#e8743a" />
        </g>
      );
    case 'avatar-brisko-ritter':
      return (
        <g>
          <path d="M30 100 C 30 80, 46 72, 58 72 C 70 72, 76 84, 76 100 Z" fill="#9aa8c0" stroke="#e6ebff" strokeWidth="1.5" />
          <path d="M46 74 C 44 60, 46 52, 48 44 L64 46 C 62 58, 62 66, 64 76 Z" fill="#ffd23f" />
          <circle cx="56" cy="38" r="19" fill="#ffd23f" />
          <path d="M37 36 C 37 16, 75 16, 75 36 L70 36 L70 30 L42 30 L42 36 Z" fill="#b8c4dc" stroke="#e6ebff" strokeWidth="1.5" />
          <path d="M56 18 C 50 4, 40 6, 36 12 C 44 12, 50 16, 54 22 Z" fill="#c03a6b" />
          <path d="M74 36 L94 42 L74 48 Z" fill="#f08a33" stroke="#c4621c" />
          <ellipse cx="64" cy="38" rx="4" ry="5" fill="#2a2140" /><circle cx="65.5" cy="36.5" r="1.5" fill="#fff" />
        </g>
      );
    case 'avatar-himmelsdrache':
      return (
        <g>
          <path d="M28 30 L22 8 L38 24 Z M72 30 L78 8 L62 24 Z" fill="#ffd36a" />
          <path d="M24 50 C 24 26, 76 26, 76 50 C 76 66, 66 82, 50 84 C 34 82, 24 66, 24 50 Z" fill="#e0603a" />
          <path d="M36 66 C 40 80, 60 80, 64 66 C 58 72, 42 72, 36 66 Z" fill="#ffb07a" />
          <ellipse cx="40" cy="48" rx="5" ry="6" fill="#fff6c0" /><ellipse cx="60" cy="48" rx="5" ry="6" fill="#fff6c0" />
          <ellipse cx="40" cy="48" rx="1.6" ry="5" fill="#2a1a0a" /><ellipse cx="60" cy="48" rx="1.6" ry="5" fill="#2a1a0a" />
          <circle cx="45" cy="70" r="1.8" fill="#6a1a0a" /><circle cx="55" cy="70" r="1.8" fill="#6a1a0a" />
          <path d="M50 28 L46 36 L54 36 Z M50 36 L47 42 L53 42 Z" fill="#ffd36a" />
          <path d="M8 60 C 14 50, 22 52, 24 58 M92 60 C 86 50, 78 52, 76 58" stroke="#e0603a" strokeWidth="4" fill="none" />
        </g>
      );
    case 'avatar-phoenix':
      return (
        <g>
          <g className="flame-av">
            <path d="M50 92 C 20 86, 10 60, 20 36 C 26 54, 32 60, 38 62 C 30 44, 34 22, 50 8 C 66 22, 70 44, 62 62 C 68 60, 74 54, 80 36 C 90 60, 80 86, 50 92 Z" fill="#ff7a2e" />
            <path d="M50 88 C 32 82, 28 64, 34 50 C 40 62, 46 66, 50 66 C 54 66, 60 62, 66 50 C 72 64, 68 82, 50 88 Z" fill="#ffd36a" />
          </g>
          <circle cx="50" cy="48" r="12" fill="#ff5a3a" />
          <path d="M60 46 L72 50 L60 54 Z" fill="#ffd36a" />
          <circle cx="53" cy="46" r="2.6" fill="#2a0a0a" /><circle cx="54" cy="45" r="0.9" fill="#fff" />
          <path d="M44 36 C 40 26, 46 20, 50 18 C 50 26, 52 30, 54 36 Z" fill="#ffd36a" />
        </g>
      );
    case 'avatar-chronos':
      return (
        <g>
          <g className="chronos-ring">
            <circle cx="50" cy="50" r="40" fill="none" stroke="#ffd76a" strokeWidth="1.5" strokeDasharray="3 4" />
            {Array.from({ length: 12 }, (_, k) => { const a = (k / 12) * Math.PI * 2; return <circle key={k} cx={50 + Math.cos(a) * 40} cy={50 + Math.sin(a) * 40} r={k % 3 ? 1.5 : 3} fill="#fff3b0" />; })}
          </g>
          <path d="M22 100 C 24 76, 36 70, 50 70 C 64 70, 76 76, 78 100 Z" fill="#2a1a5a" />
          <path d="M30 40 C 30 16, 70 16, 70 40 L72 72 C 64 80, 36 80, 28 72 Z" fill="#e9ecff" />
          <ellipse cx="50" cy="46" rx="14" ry="17" fill="#c9b8ff" />
          <ellipse cx="44" cy="44" rx="3" ry="2" fill="#fff" className="twinkle" /><ellipse cx="56" cy="44" rx="3" ry="2" fill="#fff" className="twinkle" />
          <path d="M36 60 C 40 78, 60 78, 64 60 C 58 66, 42 66, 36 60 Z" fill="#f4f4ff" />
          <circle cx="50" cy="28" r="6" fill="#14204a" stroke="#ffd76a" strokeWidth="1.5" />
          <path d="M50 24 L50 28 L53 30" stroke="#ffd76a" strokeWidth="1.2" fill="none" />
        </g>
      );
  }
  return null;
}

const CREATURE_BG: Record<string, [string, string]> = {
  'avatar-pipp': ['#9fdcff', '#4a5fb8'],
  'avatar-kueken': ['#9fe9a8', '#2f7a4a'],
  'avatar-kristallfuchs': ['#3a4a8a', '#101830'],
  'avatar-brisko-ritter': ['#e0b04a', '#6a3a10'],
  'avatar-himmelsdrache': ['#ffb07a', '#6a1a3a'],
  'avatar-phoenix': ['#6a1a0a', '#1a0505'],
  'avatar-chronos': ['#3a1c6e', '#05030f'],
};

export function AvatarArt({ id, size = 64 }: { id: string; size?: number }) {
  const look = LOOKS[id];
  const bg = look?.bg ?? CREATURE_BG[id] ?? ['#666', '#222'];
  const gid = `avbg-${id}`;
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} className="avatar-art" aria-hidden>
      <defs>
        <radialGradient id={gid} cx="50%" cy="35%" r="70%"><stop offset="0%" stopColor={bg[0]} /><stop offset="100%" stopColor={bg[1]} /></radialGradient>
        <clipPath id={`clip-${id}`}><circle cx="50" cy="50" r="50" /></clipPath>
      </defs>
      <g clipPath={`url(#clip-${id})`}>
        <rect width="100" height="100" fill={`url(#${gid})`} />
        {look ? <Person look={look} /> : <Creature id={id} />}
      </g>
    </svg>
  );
}
