/**
 * Profilbilder (v3): Brustbild-Porträts im erwachsenen Fantasy-Stil – eigene Figuren.
 * Realistischere Proportionen, Rüstungen und Kleidung mit Ornamenten, Licht und Schatten,
 * edle Farben mit Gold-, Silber- oder Kristallakzenten und ein leicht leuchtender Hintergrund.
 * Legendäre Figuren (Zeit/Chronos) sind animiert.
 */
import type { ReactNode } from 'react';

// ---------- Bausteine ----------

/** Hintergrund mit leuchtendem Schein hinter dem Kopf */
function Backdrop({ id, a, b, glow }: { id: string; a: string; b: string; glow: string }) {
  return (
    <>
      <defs>
        <radialGradient id={`${id}-bg`} cx="50%" cy="38%" r="75%"><stop offset="0%" stopColor={a} /><stop offset="100%" stopColor={b} /></radialGradient>
        <radialGradient id={`${id}-glow`} cx="50%" cy="50%" r="50%"><stop offset="0%" stopColor={glow} stopOpacity="0.75" /><stop offset="100%" stopColor={glow} stopOpacity="0" /></radialGradient>
      </defs>
      <rect width="100" height="100" fill={`url(#${id}-bg)`} />
      <circle cx="50" cy="40" r="38" fill={`url(#${id}-glow)`} />
    </>
  );
}

/** Metall-/Stoffverlauf mit Licht von links oben */
function Grad({ id, light, mid, dark }: { id: string; light: string; mid: string; dark: string }) {
  return (
    <linearGradient id={id} x1="0.1" y1="0" x2="0.9" y2="1">
      <stop offset="0%" stopColor={light} /><stop offset="45%" stopColor={mid} /><stop offset="100%" stopColor={dark} />
    </linearGradient>
  );
}

interface FaceProps {
  skin: string;
  shade: string;
  eye: string;
  brow: string;
  lip: string;
  female?: boolean;
  /** leuchtende Augen (Götter, Magie) */
  glowEyes?: string;
  beard?: string;
  old?: boolean;
  /** Augen geschlossen/gesenkt */
  calm?: boolean;
}

function Face({ skin, shade, eye, brow, lip, female, glowEyes, beard, old, calm }: FaceProps) {
  const head = female
    ? 'M50 19 C 60.5 19, 65 27.5, 64.5 37.5 C 64 46, 59.5 53.5, 50 57.5 C 40.5 53.5, 36 46, 35.5 37.5 C 35 27.5, 39.5 19, 50 19 Z'
    : 'M50 18 C 61 18, 66 27, 65.5 37.5 C 65 46.5, 61 54, 50 59 C 39 54, 35 46.5, 34.5 37.5 C 34 27, 39 18, 50 18 Z';
  const eyeL = 'M40.6 38.6 Q 44 36.2 47.4 38.3 Q 44 40 40.6 38.6 Z';
  const eyeR = 'M52.6 38.3 Q 56 36.2 59.4 38.6 Q 56 40 52.6 38.3 Z';
  return (
    <g>
      {/* Hals mit Schatten unter dem Kinn */}
      <path d="M43.5 52 L56.5 52 L58 72 L42 72 Z" fill={skin} />
      <path d="M43.5 54 C 47 58, 53 58, 56.5 54 L57 60 C 53 62, 47 62, 43 60 Z" fill={shade} opacity="0.55" />
      <path d={head} fill={skin} />
      {/* Ohren */}
      <path d="M35 37 C 32.5 36, 32 42, 35.5 44 Z M65 37 C 67.5 36, 68 42, 64.5 44 Z" fill={skin} />
      {/* Schattenseite und Wangenknochen */}
      <path d={female ? 'M50 19 C 60.5 19, 65 27.5, 64.5 37.5 C 64 46, 59.5 53.5, 50 57.5 C 56 50, 58 41, 56.5 31 C 55.5 25, 53 21, 50 19 Z' : 'M50 18 C 61 18, 66 27, 65.5 37.5 C 65 46.5, 61 54, 50 59 C 56.5 51, 58.5 41, 57 31 C 56 25, 53.5 20.5, 50 18 Z'} fill={shade} opacity="0.32" />
      <path d="M38.5 44 C 41 47, 43 47.5, 45 46.5" stroke={shade} strokeOpacity="0.35" strokeWidth="0.8" fill="none" />
      <ellipse cx="42.5" cy="42.8" rx="3" ry="1.4" fill="#fff" opacity="0.1" />
      {old && <path d="M40 35 Q 44 34 47 35.5 M53 35.5 Q 56 34 60 35 M41 43.5 L44 44.5 M59 43.5 L56 44.5 M45 31 L55 31" stroke={shade} strokeOpacity="0.5" strokeWidth="0.5" fill="none" />}
      {/* Augen */}
      {calm ? (
        <path d="M40.8 38.6 Q 44 40 47.2 38.4 M52.8 38.4 Q 56 40 59.2 38.6" stroke="#2a1a12" strokeWidth="0.9" fill="none" strokeLinecap="round" />
      ) : glowEyes ? (
        <g className="eye-glow">
          <path d={eyeL} fill={glowEyes} /><path d={eyeR} fill={glowEyes} />
          <ellipse cx="44" cy="38.2" rx="5" ry="2.6" fill={glowEyes} opacity="0.35" />
          <ellipse cx="56" cy="38.2" rx="5" ry="2.6" fill={glowEyes} opacity="0.35" />
        </g>
      ) : (
        <g>
          <path d={eyeL} fill="#f2ece4" /><path d={eyeR} fill="#f2ece4" />
          <circle cx="44" cy="38.2" r="1.45" fill={eye} /><circle cx="56" cy="38.2" r="1.45" fill={eye} />
          <circle cx="44" cy="38.2" r="0.6" fill="#0c0806" /><circle cx="56" cy="38.2" r="0.6" fill="#0c0806" />
          <circle cx="44.5" cy="37.7" r="0.35" fill="#fff" /><circle cx="56.5" cy="37.7" r="0.35" fill="#fff" />
          <path d="M40.4 38.5 Q 44 35.9 47.6 38.2 M52.4 38.2 Q 56 35.9 59.6 38.5" stroke="#1e120c" strokeWidth={female ? 1.05 : 0.8} fill="none" strokeLinecap="round" />
        </g>
      )}
      {/* Brauen */}
      {female
        ? <path d="M40.5 35.2 Q 44 33.4 47.4 34.6 M52.6 34.6 Q 56 33.4 59.5 35.2" stroke={brow} strokeWidth="0.9" fill="none" strokeLinecap="round" />
        : <path d="M40 35 L47.6 34 M52.4 34 L60 35" stroke={brow} strokeWidth="1.5" fill="none" strokeLinecap="round" />}
      {/* Nase */}
      <path d="M50.4 39.5 L48.9 45.6 Q 50.2 46.7 51.8 45.9" stroke={shade} strokeOpacity="0.8" strokeWidth="0.75" fill="none" strokeLinecap="round" />
      {/* Mund */}
      {!beard && (
        <>
          <path d={female ? 'M47 50.2 Q 50 51.6 53 50.2' : 'M46.6 50.4 Q 50 51.2 53.4 50.4'} stroke={lip} strokeWidth={female ? 1.1 : 0.85} fill="none" strokeLinecap="round" />
          <path d="M48 51.8 Q 50 52.6 52 51.8" stroke={shade} strokeOpacity="0.35" strokeWidth="0.6" fill="none" />
        </>
      )}
      {beard && (
        <>
          <path d="M37 43 C 38 54, 44 62, 50 63 C 56 62, 62 54, 63 43 C 60 50, 56 52, 50 52.5 C 44 52, 40 50, 37 43 Z" fill={beard} />
          <path d="M45 49.6 Q 50 47.8 55 49.6 Q 50 50.6 45 49.6 Z" fill={beard} />
          <path d="M47 51.4 Q 50 52.2 53 51.4" stroke={lip} strokeWidth="0.7" fill="none" />
          <path d="M44 55 L45 60 M50 56 L50 62 M56 55 L55 60" stroke="#000" strokeOpacity="0.15" strokeWidth="0.5" />
        </>
      )}
    </g>
  );
}

/** Schultern/Oberkörper als Grundform */
const BUST = 'M5 100 C 7 82, 22 72, 50 70 C 78 72, 93 82, 95 100 Z';

function Pauldrons({ fill, trim, spikes }: { fill: string; trim: string; spikes?: boolean }) {
  return (
    <g>
      <path d="M6 92 C 4 78, 14 68, 30 68 C 34 74, 34 82, 28 90 C 20 88, 12 89, 6 92 Z" fill={fill} stroke={trim} strokeWidth="1.2" />
      <path d="M94 92 C 96 78, 86 68, 70 68 C 66 74, 66 82, 72 90 C 80 88, 88 89, 94 92 Z" fill={fill} stroke={trim} strokeWidth="1.2" />
      <path d="M9 86 C 14 80, 22 78, 29 80 M91 86 C 86 80, 78 78, 71 80" stroke={trim} strokeOpacity="0.7" strokeWidth="0.8" fill="none" />
      {spikes && <path d="M12 74 L6 62 L18 70 Z M88 74 L94 62 L82 70 Z" fill={fill} stroke={trim} strokeWidth="0.8" />}
    </g>
  );
}

/** Filigrane Goldranke */
const Filigree = ({ x, y, s = 1, color, flip }: { x: number; y: number; s?: number; color: string; flip?: boolean }) => (
  <path transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`} d="M0 0 C 3 -3, 7 -2, 7 1 C 7 3, 4 4, 3 2 M0 0 C -2 3, 1 7, 5 7" stroke={color} strokeWidth="0.7" fill="none" strokeLinecap="round" />
);

const Gem = ({ x, y, r = 2, color, light = '#fff' }: { x: number; y: number; r?: number; color: string; light?: string }) => (
  <g>
    <path d={`M${x} ${y - r} L${x + r * 0.8} ${y} L${x} ${y + r} L${x - r * 0.8} ${y} Z`} fill={color} stroke={light} strokeOpacity="0.6" strokeWidth="0.4" />
    <path d={`M${x} ${y - r} L${x + r * 0.8} ${y} L${x} ${y} Z`} fill={light} opacity="0.4" />
  </g>
);

const SKIN = {
  hell: { skin: '#f0cfb4', shade: '#b07a5e' },
  warm: { skin: '#dcae88', shade: '#94603e' },
  oliv: { skin: '#c9a07a', shade: '#7e5634' },
  dunkel: { skin: '#8a5a3c', shade: '#4a2a18' },
  blass: { skin: '#e8dcd4', shade: '#9a8a90' },
};

// ---------- Menschen und Götter ----------

function Waldlaeuferin({ id }: { id: string }) {
  return (
    <g>
      <Backdrop id={id} a="#3e6a48" b="#0e1e14" glow="#c8e6a0" />
      <defs><Grad id={`${id}-cloak`} light="#5f7a4a" mid="#3a5230" dark="#1e2c18" /><Grad id={`${id}-lea`} light="#9a6a40" mid="#6a4426" dark="#3a2414" /></defs>
      {/* Bogen über der Schulter */}
      <path d="M78 20 C 98 45, 96 80, 82 100" stroke="#5a3a1e" strokeWidth="2.6" fill="none" />
      <path d="M78 20 L82 100" stroke="#d8d0b8" strokeWidth="0.5" />
      <path d={BUST} fill={`url(#${id}-cloak)`} />
      <path d="M34 72 L50 100 L66 72 C 60 76, 40 76, 34 72 Z" fill={`url(#${id}-lea)`} />
      <path d="M36 78 L64 78 M38 86 L62 86" stroke="#2a180c" strokeWidth="0.8" />
      <path d="M22 100 L40 74" stroke="#7a4a26" strokeWidth="3" />
      <Face {...SKIN.warm} eye="#4a6a3a" brow="#5a3418" lip="#9a4a3a" female />
      {/* Haar: geflochten über die Schulter */}
      <path d="M36 40 C 34 24, 44 17, 52 18 C 62 19, 66 28, 64 40 C 60 30, 54 26, 46 27 C 41 29, 38 34, 36 40 Z" fill="#7a3a1e" />
      <path d="M38 36 C 34 52, 36 64, 30 76 C 34 74, 38 66, 40 56" fill="#7a3a1e" />
      {[62, 67, 72].map((y) => <ellipse key={y} cx={33 - (y - 62) * 0.2} cy={y} rx="2.4" ry="2.8" fill="#8a4626" stroke="#4a2010" strokeWidth="0.4" />)}
      {/* Kapuze */}
      <path d="M26 66 C 22 34, 34 12, 50 11 C 66 12, 78 34, 74 66 C 70 50, 66 30, 50 24 C 34 30, 30 50, 26 66 Z" fill={`url(#${id}-cloak)`} stroke="#1e2c18" strokeWidth="0.6" />
      <path d="M30 60 C 30 40, 38 26, 50 22" stroke="#9ab87a" strokeOpacity="0.4" strokeWidth="0.7" fill="none" />
      <path d="M44 72 L50 76 L56 72" stroke="#c8b070" strokeWidth="1.2" fill="none" />
      <circle cx="50" cy="76" r="2" fill="#c8b070" />
    </g>
  );
}

function Himmelspiratin({ id }: { id: string }) {
  return (
    <g>
      <Backdrop id={id} a="#f0a868" b="#3a2448" glow="#ffd8a0" />
      <defs><Grad id={`${id}-coat`} light="#a83a3a" mid="#7a2028" dark="#3a0c14" /></defs>
      <path d={BUST} fill={`url(#${id}-coat)`} />
      <path d="M38 72 L50 92 L62 72" fill="#f0e6d0" />
      <path d="M44 74 C 46 78, 54 78, 56 74 C 54 82, 46 82, 44 74 Z" fill="#e8dcc0" />
      <path d="M30 74 L40 100 M70 74 L60 100" stroke="#d4a04a" strokeWidth="1.4" />
      {[80, 87, 94].map((y) => <circle key={y} cx={38 - (y - 80) * 0.15} cy={y} r="1.2" fill="#e8c06a" />)}
      <path d="M12 82 C 18 76, 26 74, 30 76 L32 86 C 24 84, 16 86, 12 88 Z" fill="#d4a04a" opacity="0.9" />
      <Face {...SKIN.oliv} eye="#6a4a2a" brow="#2a1810" lip="#8a3a34" female />
      {/* Haar: dunkle Wellen */}
      <path d="M35 42 C 30 54, 32 66, 26 72 C 34 70, 38 62, 38 52 Z M65 42 C 70 54, 68 66, 74 72 C 66 70, 62 62, 62 52 Z" fill="#2a1a14" />
      <path d="M35 40 C 34 28, 42 22, 50 22 C 58 22, 66 28, 65 40 C 60 32, 54 30, 50 33 C 46 30, 40 32, 35 40 Z" fill="#2a1a14" />
      {/* Dreispitz mit Fliegerbrille */}
      <path d="M18 30 C 30 26, 40 12, 50 12 C 60 12, 70 26, 82 30 C 70 31, 60 28, 50 28 C 40 28, 30 31, 18 30 Z" fill="#2a1e24" stroke="#d4a04a" strokeWidth="1" />
      <path d="M34 24 C 38 14, 62 14, 66 24 C 58 22, 42 22, 34 24 Z" fill="#3a2a30" />
      <circle cx="44" cy="23" r="4.2" fill="#9fd8ff" fillOpacity="0.6" stroke="#8a6a3a" strokeWidth="1.4" />
      <circle cx="56" cy="23" r="4.2" fill="#9fd8ff" fillOpacity="0.6" stroke="#8a6a3a" strokeWidth="1.4" />
      <path d="M43 21.5 L45 21" stroke="#fff" strokeWidth="0.7" />
      <path d="M72 22 C 80 14, 86 16, 90 12 C 86 20, 80 24, 74 26 Z" fill="#e8dcc0" />
    </g>
  );
}

function Schwarzmagier({ id }: { id: string }) {
  return (
    <g>
      <Backdrop id={id} a="#4a2a6a" b="#0c0618" glow="#ff8a4a" />
      <defs><Grad id={`${id}-robe`} light="#3a3050" mid="#1e1830" dark="#0a0812" /></defs>
      {/* hoher Kragen */}
      <path d="M24 78 C 24 62, 30 50, 36 46 L40 72 Z M76 78 C 76 62, 70 50, 64 46 L60 72 Z" fill="#2a2040" stroke="#d4a04a" strokeWidth="1" />
      <path d={BUST} fill={`url(#${id}-robe)`} />
      <path d="M40 72 L50 100 L60 72" stroke="#d4a04a" strokeWidth="1.2" fill="none" />
      <Filigree x={30} y={84} color="#d4a04a" /><Filigree x={70} y={84} color="#d4a04a" flip />
      <Face {...SKIN.blass} eye="#c84a2a" brow="#e0e0e8" lip="#7a5a60" />
      <path d="M35 40 C 33 26, 42 19, 50 19 C 60 19, 67 26, 65 40 C 64 32, 60 28, 56 28 C 60 34, 62 44, 64 52 L66 64 C 60 58, 58 46, 54 36 C 50 32, 42 32, 38 40 L36 56 Z" fill="#dcdce4" />
      {/* hoher Spitzhut mit breiter Krempe */}
      <path d="M14 30 C 30 24, 70 24, 86 30 C 70 33, 30 33, 14 30 Z" fill="#1a1428" stroke="#d4a04a" strokeWidth="0.8" />
      <path d="M32 28 C 38 18, 44 6, 58 -2 C 54 8, 60 18, 68 28 C 56 25, 44 25, 32 28 Z" fill="#241c38" />
      <path d="M33 27 C 45 24, 56 24, 67 27" stroke="#d4a04a" strokeWidth="1.8" fill="none" />
      {/* Feuer in der Hand */}
      <g className="flicker">
        <circle cx="82" cy="78" r="10" fill="#ff8a3a" opacity="0.25" />
        <path d="M82 86 C 74 80, 78 72, 82 66 C 83 72, 88 74, 86 80 C 85 84, 84 86, 82 86 Z" fill="#ff9a3a" />
        <path d="M82 84 C 79 80, 81 76, 82 73 C 83 77, 85 79, 82 84 Z" fill="#fff0a0" />
      </g>
    </g>
  );
}

function Weissmagierin({ id }: { id: string }) {
  return (
    <g>
      <Backdrop id={id} a="#f6efe4" b="#7a8aa8" glow="#ffffff" />
      <defs><Grad id={`${id}-robe`} light="#ffffff" mid="#e6e2dc" dark="#a8a4a8" /></defs>
      <path d={BUST} fill={`url(#${id}-robe)`} />
      {/* rote Zackenornamente */}
      <path d="M18 88 L24 82 L30 88 L36 82 L42 88 M58 88 L64 82 L70 88 L76 82 L82 88" stroke="#b8283a" strokeWidth="1.6" fill="none" />
      <path d="M40 72 L50 82 L60 72" stroke="#b8283a" strokeWidth="1.4" fill="none" />
      <Face {...SKIN.hell} eye="#4a6a9a" brow="#a87a4a" lip="#b05a5a" female />
      <path d="M36 42 C 32 56, 34 66, 30 74 L38 70 C 38 60, 38 50, 39 42 Z M64 42 C 68 56, 66 66, 70 74 L62 70 C 62 60, 62 50, 61 42 Z" fill="#c89a5a" />
      {/* Kapuze mit Katzenohren-Spitzen und Ornamentband */}
      <path d="M26 66 C 22 36, 32 16, 50 15 C 68 16, 78 36, 74 66 C 70 46, 64 32, 50 30 C 36 32, 30 46, 26 66 Z" fill={`url(#${id}-robe)`} stroke="#b0aab0" strokeWidth="0.6" />
      <path d="M30 26 L28 12 L38 20 Z M70 26 L72 12 L62 20 Z" fill="#f4f0ea" stroke="#b0aab0" strokeWidth="0.6" />
      <path d="M30 54 C 32 38, 40 30, 50 29 C 60 30, 68 38, 70 54" stroke="#b8283a" strokeWidth="1.4" fill="none" strokeDasharray="3 2" />
      {/* Heillicht */}
      <g className="twinkle"><circle cx="20" cy="80" r="7" fill="#fffbe0" opacity="0.5" /><path d="M20 74 L21 79 L26 80 L21 81 L20 86 L19 81 L14 80 L19 79 Z" fill="#fff" /></g>
    </g>
  );
}

function Soeldner({ id }: { id: string }) {
  return (
    <g>
      <Backdrop id={id} a="#5a6270" b="#14161c" glow="#a8c0e0" />
      <defs><Grad id={`${id}-jacket`} light="#4a4a50" mid="#2a2a30" dark="#121216" /><Grad id={`${id}-steel`} light="#ffffff" mid="#a8b0bc" dark="#4a525e" /></defs>
      {/* Klingenrevolver über der Schulter */}
      <path d="M70 100 L86 12 L91 13 L78 100 Z" fill={`url(#${id}-steel)`} stroke="#2a2e36" strokeWidth="0.6" />
      <path d="M72 96 L76 92 L82 94 L80 100 Z" fill="#2a2a2e" />
      <circle cx="77" cy="91" r="2.6" fill="#3a3a40" stroke="#a8b0bc" strokeWidth="0.6" />
      <path d={BUST} fill={`url(#${id}-jacket)`} />
      <path d="M26 72 C 30 80, 36 84, 42 84 L44 72 Z M74 72 C 70 80, 64 84, 58 84 L56 72 Z" fill="#e8e4dc" />
      <path d="M40 74 L50 70 L60 74 L56 100 L44 100 Z" fill="#1a1a1e" />
      <path d="M46 78 L54 78" stroke="#a8b0bc" strokeWidth="0.8" />
      <circle cx="50" cy="82" r="2" fill="#a8b0bc" />
      <Face {...SKIN.hell} eye="#4a7aa8" brow="#5a4a3a" lip="#9a6a5a" />
      {/* Narbe */}
      <path d="M46 31 L54 42" stroke="#b06a5a" strokeWidth="0.9" />
      <path d="M34 42 C 30 26, 40 15, 52 16 C 62 17, 68 26, 66 40 L63 34 L60 38 L58 30 L54 34 L52 26 L48 33 L44 27 L42 34 L38 30 Z" fill="#6a5a48" />
      <path d="M36 42 L34 50 M64 42 L66 50" stroke="#6a5a48" strokeWidth="3" />
    </g>
  );
}

function Klingensammler({ id }: { id: string }) {
  const blades = [-50, -36, -22, 22, 36, 50, -8, 8];
  return (
    <g>
      <Backdrop id={id} a="#8a2a2a" b="#1a0606" glow="#ffb84a" />
      <defs><Grad id={`${id}-st`} light="#ffffff" mid="#b8c0cc" dark="#5a6270" /><Grad id={`${id}-arm`} light="#e8c06a" mid="#a8762a" dark="#4a2a08" /></defs>
      {/* Fächer aus Schwertern hinter dem Rücken */}
      {blades.map((a, k) => (
        <g key={k} transform={`rotate(${a} 50 78)`}>
          <path d="M48.2 78 L48.8 6 L50 2 L51.2 6 L51.8 78 Z" fill={`url(#${id}-st)`} stroke="#3a3e46" strokeWidth="0.3" />
          <rect x="45" y="70" width="10" height="2.4" fill={k % 2 ? '#c8923a' : '#6a2a8a'} />
        </g>
      ))}
      <path d={BUST} fill={`url(#${id}-arm)`} />
      <Pauldrons fill={`url(#${id}-arm)`} trim="#fff0b0" spikes />
      <path d="M34 74 C 40 82, 60 82, 66 74 L62 100 L38 100 Z" fill="#7a1a1a" />
      <Filigree x={42} y={86} color="#fff0b0" /><Filigree x={58} y={86} color="#fff0b0" flip />
      <Face {...SKIN.warm} eye="#3a2a1a" brow="#1a0e08" lip="#7a3a2a" />
      <path d="M35 38 C 33 24, 42 16, 50 16 C 60 16, 67 24, 65 38 C 62 30, 56 26, 50 26 C 44 26, 38 30, 35 38 Z" fill="#1a1410" />
      {/* Kopftuch mit langen Bändern */}
      <path d="M34 30 C 40 24, 60 24, 66 30 L66 34 C 60 30, 40 30, 34 34 Z" fill="#c8283a" />
      <path d="M66 32 C 74 34, 82 42, 88 52 C 80 46, 74 42, 66 36 Z" fill="#c8283a" />
      <Gem x={50} y={28.6} r={1.6} color="#ffd76a" />
    </g>
  );
}

function Drachenreiterin({ id }: { id: string }) {
  return (
    <g>
      <Backdrop id={id} a="#3a5a8a" b="#0a1424" glow="#9ad0ff" />
      <defs><Grad id={`${id}-sc`} light="#8ab0e0" mid="#3a5a9a" dark="#14244a" /></defs>
      {/* Lanze */}
      <path d="M14 100 L28 4" stroke="#8a6a3a" strokeWidth="2.4" />
      <path d="M28 4 L31 -4 L33 6 Z" fill="#d8e0ea" />
      <path d={BUST} fill={`url(#${id}-sc)`} />
      {/* Schuppenmuster */}
      {Array.from({ length: 18 }, (_, k) => { const x = 14 + (k % 6) * 14 + (Math.floor(k / 6) % 2) * 7; const y = 80 + Math.floor(k / 6) * 7; return <path key={k} d={`M${x - 5} ${y} Q ${x} ${y + 6} ${x + 5} ${y}`} stroke="#c8d8f0" strokeOpacity="0.45" strokeWidth="0.7" fill="none" />; })}
      <Pauldrons fill={`url(#${id}-sc)`} trim="#c8d8f0" />
      <Face {...SKIN.hell} eye="#5a7a9a" brow="#c8b090" lip="#a05a5a" female />
      <path d="M36 44 C 34 58, 30 66, 26 72 C 34 68, 38 60, 39 50 Z" fill="#e8d8b0" />
      {/* Helm mit Drachenkamm und Wangenschutz */}
      <path d="M33 44 C 30 24, 40 13, 50 13 C 60 13, 70 24, 67 44 L64 50 C 64 38, 60 30, 50 29 C 40 30, 36 38, 36 50 Z" fill={`url(#${id}-sc)`} stroke="#c8d8f0" strokeWidth="0.8" />
      <path d="M50 13 L48 4 L54 -2 L52 6 L58 2 L54 12" fill="#c8d8f0" stroke="#14244a" strokeWidth="0.5" />
      <path d="M33 30 C 24 24, 18 16, 16 6 C 24 14, 30 20, 36 24 Z M67 30 C 76 24, 82 16, 84 6 C 76 14, 70 20, 64 24 Z" fill="#3a5a9a" stroke="#c8d8f0" strokeWidth="0.6" />
      <Gem x={50} y={22} r={2.2} color="#9ad0ff" />
    </g>
  );
}

function Kristallritter({ id }: { id: string }) {
  return (
    <g>
      <Backdrop id={id} a="#4a8ab8" b="#08162a" glow="#c8f4ff" />
      <defs>
        <linearGradient id={`${id}-cr`} x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" /><stop offset="40%" stopColor="#9fe0ff" stopOpacity="0.85" /><stop offset="100%" stopColor="#2a5a9a" stopOpacity="0.9" /></linearGradient>
      </defs>
      <path d={BUST} fill={`url(#${id}-cr)`} stroke="#e8faff" strokeWidth="0.6" />
      <path d="M50 70 L36 100 M50 70 L64 100 M22 80 L36 100 M78 80 L64 100" stroke="#ffffff" strokeOpacity="0.5" strokeWidth="0.6" />
      <Pauldrons fill={`url(#${id}-cr)`} trim="#ffffff" />
      <path d="M8 74 L4 58 L14 68 Z M92 74 L96 58 L86 68 Z M20 70 L18 56 L26 66 Z M80 70 L82 56 L74 66 Z" fill={`url(#${id}-cr)`} stroke="#fff" strokeWidth="0.4" />
      {/* Geschlossener Helm aus Kristall, Sehschlitz leuchtet */}
      <path d="M50 56 L58 72 L42 72 Z" fill="#3a6a9a" />
      <path d="M34 40 C 32 22, 40 12, 50 12 C 60 12, 68 22, 66 40 C 66 50, 60 58, 50 62 C 40 58, 34 50, 34 40 Z" fill={`url(#${id}-cr)`} stroke="#ffffff" strokeWidth="0.8" />
      <path d="M50 12 L50 62 M34 40 L66 40" stroke="#ffffff" strokeOpacity="0.4" strokeWidth="0.6" />
      <path d="M38 37 L62 37 L60 41 L40 41 Z" fill="#0a1a2e" />
      <path d="M40 38.5 L60 38.5" stroke="#9ff6ff" strokeWidth="1.2" className="twinkle" />
      <path d="M50 12 L46 0 L50 4 L54 -4 L54 8 Z" fill={`url(#${id}-cr)`} />
      {[46, 50, 54].map((x) => <path key={x} d={`M${x} 46 L${x} 54`} stroke="#0a1a2e" strokeOpacity="0.6" strokeWidth="0.9" />)}
    </g>
  );
}

function Schattengott({ id }: { id: string }) {
  return (
    <g>
      <Backdrop id={id} a="#3a1a5a" b="#020004" glow="#a04aff" />
      <defs><Grad id={`${id}-dk`} light="#3a2a4a" mid="#18101e" dark="#040208" /></defs>
      {/* Schattenflügel */}
      <path d="M50 60 C 30 50, 8 50, -4 30 C 10 36, 20 34, 26 28 C 22 40, 30 46, 40 48 Z M50 60 C 70 50, 92 50, 104 30 C 90 36, 80 34, 74 28 C 78 40, 70 46, 60 48 Z" fill="#14081e" stroke="#a04aff" strokeOpacity="0.5" strokeWidth="0.6" />
      <path d={BUST} fill={`url(#${id}-dk)`} />
      <path d="M30 74 C 40 90, 60 90, 70 74" stroke="#a04aff" strokeWidth="1" fill="none" className="rune-glow" />
      {Array.from({ length: 5 }, (_, k) => <circle key={k} cx={34 + k * 8} cy={86 - Math.abs(k - 2) * 2} r="0.9" fill="#d0a0ff" className="twinkle" style={{ animationDelay: `${k * 0.3}s` }} />)}
      <Face skin="#2a2030" shade="#000" eye="#000" brow="#000" lip="#4a3a5a" glowEyes="#c88aff" />
      {/* Krone aus Hörnern */}
      <path d="M36 28 C 30 18, 30 8, 34 0 C 36 10, 40 16, 44 22 Z M64 28 C 70 18, 70 8, 66 0 C 64 10, 60 16, 56 22 Z" fill="#1a1020" stroke="#a04aff" strokeWidth="0.7" />
      <path d="M40 24 L42 10 L46 20 L50 4 L54 20 L58 10 L60 24 C 54 22, 46 22, 40 24 Z" fill="#241830" stroke="#c88aff" strokeWidth="0.6" />
      <Gem x={50} y={20} r={2} color="#c88aff" />
      <path d="M35 40 C 32 52, 28 62, 22 70 L36 62 Z M65 40 C 68 52, 72 62, 78 70 L64 62 Z" fill="#14081e" />
    </g>
  );
}

function Uhrmacher({ id }: { id: string }) {
  return (
    <g>
      <Backdrop id={id} a="#8a6a3a" b="#1e1408" glow="#ffd88a" />
      <defs><Grad id={`${id}-vest`} light="#6a4a7a" mid="#3e2a4a" dark="#1a1020" /><Grad id={`${id}-br`} light="#fff0c0" mid="#c8923a" dark="#6b4316" /></defs>
      {/* langsam drehende Zahnräder im Hintergrund */}
      <g className="av-spin" style={{ transformOrigin: '18px 24px' }}><path d={gearD(18, 24, 12, 10)} fill={`url(#${id}-br)`} opacity="0.55" /></g>
      <g className="av-spin-rev" style={{ transformOrigin: '84px 30px' }}><path d={gearD(84, 30, 9, 8)} fill={`url(#${id}-br)`} opacity="0.55" /></g>
      <path d={BUST} fill="#e8e0d0" />
      <path d="M22 74 C 30 78, 38 80, 44 80 L44 100 L12 100 C 12 88, 16 80, 22 74 Z M78 74 C 70 78, 62 80, 56 80 L56 100 L88 100 C 88 88, 84 80, 78 74 Z" fill={`url(#${id}-vest)`} />
      <path d="M44 74 L50 80 L56 74 L52 72 L50 74 L48 72 Z" fill="#7a1a2a" />
      {/* Taschenuhr an Kette */}
      <path d="M30 88 C 38 94, 46 92, 52 88" stroke={`url(#${id}-br)`} strokeWidth="0.9" fill="none" />
      <circle cx="28" cy="88" r="4.5" fill={`url(#${id}-br)`} /><circle cx="28" cy="88" r="3.2" fill="#fff8e8" />
      <path d="M28 88 L28 85.6 M28 88 L29.8 88.8" stroke="#3a2410" strokeWidth="0.5" />
      <Face {...SKIN.hell} eye="#5a7a8a" brow="#e8e8e8" lip="#9a6a5a" old beard="#e8e4e0" />
      {/* Halbglatze mit weißem Haarkranz */}
      <path d="M34 42 C 32 32, 34 26, 38 24 C 36 30, 36 36, 38 42 Z M66 42 C 68 32, 66 26, 62 24 C 64 30, 64 36, 62 42 Z" fill="#e8e4e0" />
      {/* Lupenbrille */}
      <circle cx="56" cy="38" r="5" fill="#9fd8ff" fillOpacity="0.35" stroke={`url(#${id}-br)`} strokeWidth="1.6" />
      <circle cx="44" cy="38" r="3.4" fill="none" stroke={`url(#${id}-br)`} strokeWidth="1" />
      <path d="M47.4 38 L51 38 M61 37 L66 35" stroke="#c8923a" strokeWidth="0.8" />
      <path d="M54 36 L56 35" stroke="#fff" strokeWidth="0.6" />
    </g>
  );
}

function Zeitwaechterin({ id }: { id: string }) {
  return (
    <g>
      <Backdrop id={id} a="#5a6aa8" b="#0e1230" glow="#c8e0ff" />
      <defs><Grad id={`${id}-sil`} light="#ffffff" mid="#b8c4d8" dark="#5a6680" /><Grad id={`${id}-go`} light="#fff4c8" mid="#e6b84a" dark="#7a4a10" /></defs>
      {/* Stundenglas-Stab */}
      <path d="M84 100 L84 30" stroke={`url(#${id}-go)`} strokeWidth="2" />
      <g transform="translate(84 22)">
        <path d="M-6 -10 L6 -10 L0 0 L6 10 L-6 10 L0 0 Z" fill="#c8f0ff" fillOpacity="0.5" stroke={`url(#${id}-go)`} strokeWidth="1.4" />
        <path d="M-4 -8 L4 -8 L0 -1 Z" fill="#ffe08a" className="sand-top" />
        <path d="M0 2 L0 9" stroke="#ffe08a" strokeWidth="0.8" className="sand-fall" />
        <path d="M-4 9 L4 9 L0 5 Z" fill="#ffe08a" />
      </g>
      <path d={BUST} fill={`url(#${id}-sil)`} />
      <Pauldrons fill={`url(#${id}-sil)`} trim="#e6b84a" />
      <path d="M36 72 C 42 80, 58 80, 64 72 L60 100 L40 100 Z" fill="#2a3a7a" />
      <circle cx="50" cy="86" r="6" fill="none" stroke={`url(#${id}-go)`} strokeWidth="1.2" />
      <path d="M50 82 L50 86 L53 88" stroke="#e6b84a" strokeWidth="0.8" fill="none" />
      <Filigree x={26} y={82} color="#e6b84a" /><Filigree x={74} y={82} color="#e6b84a" flip />
      <Face {...SKIN.hell} eye="#6a8ac8" brow="#c8c8d8" lip="#a86a74" female />
      <path d="M36 40 C 32 56, 30 70, 24 80 C 34 76, 38 64, 39 50 Z M64 40 C 68 56, 70 70, 76 80 C 66 76, 62 64, 61 50 Z" fill="#e8ecf4" />
      <path d="M35 40 C 34 26, 42 19, 50 19 C 58 19, 66 26, 65 40 C 60 30, 54 28, 50 28 C 46 28, 40 30, 35 40 Z" fill="#f0f2f8" />
      {/* Diadem mit Zifferblatt */}
      <path d="M36 28 C 42 24, 58 24, 64 28" stroke={`url(#${id}-go)`} strokeWidth="1.6" fill="none" />
      <circle cx="50" cy="24.5" r="3.4" fill="#1a2a5a" stroke={`url(#${id}-go)`} strokeWidth="1" />
      <path d="M50 24.5 L50 22.4 M50 24.5 L51.6 25.2" stroke="#ffe08a" strokeWidth="0.5" />
    </g>
  );
}

function Chronomantin({ id }: { id: string }) {
  return (
    <g>
      <Backdrop id={id} a="#5a2a8a" b="#0a0418" glow="#ffd27a" />
      <defs><Grad id={`${id}-rb`} light="#7a4ab0" mid="#4a2470" dark="#1a0a2e" /></defs>
      {/* kreisende Ziffernringe */}
      <g className="av-spin" style={{ transformOrigin: '50px 40px' }}>
        <circle cx="50" cy="40" r="34" fill="none" stroke="#ffd27a" strokeOpacity="0.55" strokeWidth="0.8" strokeDasharray="2 2" />
        {['XII', 'III', 'VI', 'IX'].map((r, k) => { const a = (k * Math.PI) / 2 - Math.PI / 2; return <text key={r} x={50 + Math.cos(a) * 34} y={42 + Math.sin(a) * 34} textAnchor="middle" fontSize="5" fill="#ffe8a0" fontFamily="Georgia, serif">{r}</text>; })}
      </g>
      <g className="av-spin-rev" style={{ transformOrigin: '50px 40px' }}>
        <ellipse cx="50" cy="40" rx="42" ry="12" fill="none" stroke="#9ff2ff" strokeOpacity="0.45" strokeWidth="0.7" />
      </g>
      <path d={BUST} fill={`url(#${id}-rb)`} />
      <path d="M38 72 L50 96 L62 72" stroke="#ffd27a" strokeWidth="1.2" fill="none" />
      <Filigree x={28} y={82} color="#ffd27a" s={1.3} /><Filigree x={72} y={82} color="#ffd27a" s={1.3} flip />
      <Face {...SKIN.oliv} eye="#d8a83a" brow="#1a0e1a" lip="#8a3a5a" female />
      <path d="M36 40 C 30 58, 30 72, 22 84 L40 74 C 38 62, 38 52, 38 42 Z M64 40 C 70 58, 70 72, 78 84 L60 74 C 62 62, 62 52, 62 42 Z" fill="#1a0e1e" />
      <path d="M35 40 C 33 24, 42 18, 50 18 C 58 18, 67 24, 65 40 C 62 30, 56 27, 50 31 C 44 27, 38 30, 35 40 Z" fill="#1a0e1e" />
      <path d="M44 27 C 46 24, 54 24, 56 27" stroke="#ffd27a" strokeWidth="1" fill="none" />
      {/* leuchtende Uhr über der Hand */}
      <g className="eye-glow">
        <circle cx="18" cy="74" r="7" fill="#ffd27a" opacity="0.3" />
        <circle cx="18" cy="74" r="4.5" fill="none" stroke="#fff0b0" strokeWidth="0.9" />
        <path d="M18 74 L18 71 M18 74 L20 75" stroke="#fff0b0" strokeWidth="0.7" />
      </g>
    </g>
  );
}

function Schicksalsweberin({ id }: { id: string }) {
  const threads = ['#9ad0ff', '#ffe08a', '#ff9ad0'];
  return (
    <g>
      <Backdrop id={id} a="#2a4a5a" b="#06101a" glow="#e0f0ff" />
      <defs><Grad id={`${id}-veil`} light="#e8f0f8" mid="#a8b8c8" dark="#4a5a6a" /></defs>
      {/* Drei Schicksalsfäden: Vergangenheit, Gegenwart, Zukunft */}
      {threads.map((c, k) => (
        <path key={c} className="thread" style={{ animationDelay: `${k * 0.6}s` }} d={`M-4 ${30 + k * 14} C 20 ${10 + k * 18}, 40 ${70 - k * 10}, 60 ${40 + k * 8} S 96 ${20 + k * 16}, 106 ${36 + k * 10}`} stroke={c} strokeWidth="1.1" fill="none" strokeDasharray="4 3" />
      ))}
      <path d={BUST} fill="#2a3a4a" />
      <path d="M30 72 C 38 84, 62 84, 70 72 L74 100 L26 100 Z" fill="#3a4e60" />
      <path d="M30 76 C 40 88, 60 88, 70 76" stroke="#ffe08a" strokeWidth="0.8" fill="none" />
      <Face {...SKIN.blass} eye="#5a7a9a" brow="#8a8a9a" lip="#9a6a7a" female calm />
      {/* Schleier */}
      <path d="M26 80 C 20 48, 30 16, 50 14 C 70 16, 80 48, 74 80 C 70 60, 66 38, 62 30 C 58 26, 42 26, 38 30 C 34 38, 30 60, 26 80 Z" fill={`url(#${id}-veil)`} opacity="0.85" />
      <path d="M38 30 C 42 26, 58 26, 62 30 L60 33 C 56 30, 44 30, 40 33 Z" fill="#ffe08a" />
      {[40, 45, 50, 55, 60].map((x, k) => <circle key={x} cx={x} cy={31 - (k === 2 ? 1 : 0)} r="0.9" fill="#fff8d0" />)}
      {/* Spindel in den Händen */}
      <g transform="translate(50 92)">
        <path d="M-12 0 L12 0" stroke="#c8a06a" strokeWidth="1.6" />
        <ellipse cx="0" cy="0" rx="5" ry="3.4" fill="#ffe08a" stroke="#8a6a2a" strokeWidth="0.5" />
      </g>
    </g>
  );
}

/** Belohnung „Legende von Chronara“: der Zeitgott, mit leuchtenden Augen und rotierender Ring-Aureole */
function Chronos({ id }: { id: string }) {
  return (
    <g>
      <Backdrop id={id} a="#3a2a7a" b="#020008" glow="#ffe08a" />
      <defs><Grad id={`${id}-go`} light="#fff4c8" mid="#e6b84a" dark="#6a3a08" /><Grad id={`${id}-rb`} light="#4a3a8a" mid="#241a50" dark="#0a0620" /></defs>
      {Array.from({ length: 14 }, (_, k) => <circle key={k} className="twinkle" style={{ animationDelay: `${(k % 5) * 0.4}s` }} cx={(k * 37) % 100} cy={(k * 23) % 70} r={k % 4 ? 0.5 : 0.9} fill="#fff" />)}
      {/* Ring-Aureole hinter dem Kopf */}
      <g className="av-spin" style={{ transformOrigin: '50px 38px' }}>
        <circle cx="50" cy="38" r="30" fill="none" stroke={`url(#${id}-go)`} strokeWidth="2.2" />
        {Array.from({ length: 12 }, (_, k) => { const a = (k / 12) * Math.PI * 2; return <path key={k} d={`M${50 + Math.cos(a) * 26.5} ${38 + Math.sin(a) * 26.5} L${50 + Math.cos(a) * 33.5} ${38 + Math.sin(a) * 33.5}`} stroke="#ffe08a" strokeWidth={k % 3 ? 0.8 : 1.6} />; })}
      </g>
      <g className="av-spin-rev" style={{ transformOrigin: '50px 38px' }}>
        <circle cx="50" cy="38" r="37" fill="none" stroke="#9ff2ff" strokeOpacity="0.6" strokeWidth="0.8" strokeDasharray="5 3 1 3" />
        <ellipse cx="50" cy="38" rx="44" ry="10" fill="none" stroke="#ffe08a" strokeOpacity="0.5" strokeWidth="0.7" />
      </g>
      <path d={BUST} fill={`url(#${id}-rb)`} />
      <Pauldrons fill={`url(#${id}-go)`} trim="#fff4c8" />
      <path d="M36 72 C 42 82, 58 82, 64 72 L60 100 L40 100 Z" fill="#14103a" />
      <circle cx="50" cy="86" r="7" fill="#0a0620" stroke={`url(#${id}-go)`} strokeWidth="1.4" />
      {Array.from({ length: 12 }, (_, k) => { const a = (k / 12) * Math.PI * 2; return <circle key={k} cx={50 + Math.cos(a) * 5} cy={86 + Math.sin(a) * 5} r="0.4" fill="#ffe08a" />; })}
      <g className="av-spin" style={{ transformOrigin: '50px 86px' }}><path d="M50 86 L50 81.5" stroke="#9ff2ff" strokeWidth="0.8" /></g>
      <Filigree x={22} y={84} color="#fff4c8" s={1.3} /><Filigree x={78} y={84} color="#fff4c8" s={1.3} flip />
      <Face skin="#d8c8b8" shade="#6a5a6a" eye="#000" brow="#f4f0e8" lip="#7a6a6a" glowEyes="#9ff6ff" beard="#f4f0e8" old />
      {/* langes silbernes Haar und Krone aus Zeigern */}
      <path d="M35 40 C 30 56, 28 70, 22 80 L38 66 Z M65 40 C 70 56, 72 70, 78 80 L62 66 Z" fill="#f0ece4" />
      <path d="M35 40 C 33 24, 42 17, 50 17 C 58 17, 67 24, 65 40 C 60 30, 55 27, 50 27 C 45 27, 40 30, 35 40 Z" fill="#f0ece4" />
      <path d="M38 26 L40 14 L44 22 L50 6 L56 22 L60 14 L62 26 C 56 24, 44 24, 38 26 Z" fill={`url(#${id}-go)`} stroke="#6a3a08" strokeWidth="0.5" />
      <Gem x={50} y={20} r={2.2} color="#9ff6ff" />
    </g>
  );
}

// ---------- Wesen ----------

function Wolkenwicht({ id }: { id: string }) {
  return (
    <g>
      <Backdrop id={id} a="#9ab8e0" b="#2a3a6a" glow="#ffffff" />
      <defs><radialGradient id={`${id}-fur`} cx="40%" cy="35%" r="70%"><stop offset="0%" stopColor="#ffffff" /><stop offset="60%" stopColor="#d8dce8" /><stop offset="100%" stopColor="#8a90a8" /></radialGradient></defs>
      {/* elegante Flügel wie bei einer Eule */}
      <path d="M36 56 C 18 50, 6 34, 8 18 C 16 30, 24 34, 32 36 C 22 28, 20 18, 24 10 C 30 24, 36 32, 42 40 Z" fill="#c8b8e8" stroke="#6a5a9a" strokeWidth="0.6" />
      <path d="M64 56 C 82 50, 94 34, 92 18 C 84 30, 76 34, 68 36 C 78 28, 80 18, 76 10 C 70 24, 64 32, 58 40 Z" fill="#c8b8e8" stroke="#6a5a9a" strokeWidth="0.6" />
      <path d="M16 26 C 22 32, 28 36, 34 40 M84 26 C 78 32, 72 36, 66 40" stroke="#6a5a9a" strokeOpacity="0.6" strokeWidth="0.6" fill="none" />
      {/* Körper: schlankes Fellwesen, Brustbild */}
      <path d="M26 100 C 26 76, 36 62, 50 62 C 64 62, 74 76, 74 100 Z" fill={`url(#${id}-fur)`} />
      <path d="M40 70 C 44 78, 56 78, 60 70 M38 80 C 44 86, 56 86, 62 80" stroke="#8a90a8" strokeOpacity="0.5" strokeWidth="0.7" fill="none" />
      <ellipse cx="50" cy="44" rx="17" ry="18" fill={`url(#${id}-fur)`} />
      {/* spitze Ohren mit Pinseln */}
      <path d="M36 34 L30 14 L42 28 Z M64 34 L70 14 L58 28 Z" fill="#d8dce8" stroke="#8a90a8" strokeWidth="0.6" />
      <path d="M30 14 L28 8 M70 14 L72 8" stroke="#8a90a8" strokeWidth="1" />
      {/* Augen: schmal, wach, mit Glanz – kein Kindchenschema */}
      <path d="M38 43 Q 43 39.5 47 42.6 Q 43 45 38 43 Z M53 42.6 Q 57 39.5 62 43 Q 57 45 53 42.6 Z" fill="#5a4aa8" />
      <circle cx="43" cy="42.4" r="1" fill="#0a0820" /><circle cx="57" cy="42.4" r="1" fill="#0a0820" />
      <circle cx="43.6" cy="41.8" r="0.4" fill="#fff" /><circle cx="57.6" cy="41.8" r="0.4" fill="#fff" />
      <path d="M48.5 48 L50 49.6 L51.5 48 Z" fill="#6a5a7a" />
      <path d="M47 51 Q 50 52.6 53 51" stroke="#6a5a7a" strokeWidth="0.7" fill="none" />
      {/* Kristall-Bommel */}
      <path d="M50 26 C 52 18, 56 12, 60 8" stroke="#8a90a8" strokeWidth="0.9" fill="none" />
      <path d="M60 2 L64 8 L60 14 L56 8 Z" fill="#c8a8ff" stroke="#fff" strokeWidth="0.5" className="twinkle" />
    </g>
  );
}

function Federlaeufer({ id }: { id: string }) {
  return (
    <g>
      <Backdrop id={id} a="#e8b85a" b="#5a3010" glow="#fff0b0" />
      <defs><radialGradient id={`${id}-fe`} cx="35%" cy="30%" r="75%"><stop offset="0%" stopColor="#fff2a0" /><stop offset="55%" stopColor="#f0c030" /><stop offset="100%" stopColor="#a8701a" /></radialGradient></defs>
      {/* Hals und Brust */}
      <path d="M22 100 C 24 80, 34 66, 42 52 C 46 44, 58 44, 62 54 C 68 68, 78 82, 80 100 Z" fill={`url(#${id}-fe)`} />
      {Array.from({ length: 12 }, (_, k) => <path key={k} d={`M${30 + (k % 4) * 12} ${78 + Math.floor(k / 4) * 7} q 4 4 8 0`} stroke="#a8701a" strokeOpacity="0.6" strokeWidth="0.7" fill="none" />)}
      {/* Zaumzeug mit Ornamenten */}
      <path d="M36 70 C 46 76, 60 76, 70 70" stroke="#6a2a1a" strokeWidth="3" fill="none" />
      <path d="M36 70 C 46 76, 60 76, 70 70" stroke="#d4a04a" strokeWidth="0.8" fill="none" strokeDasharray="2 2" />
      <Gem x={53} y={74.5} r={2.4} color="#c8283a" />
      {/* Kopf im Profil, aufrecht und stolz: schmaler Schädel, langer Schnabel */}
      <path d="M40 56 C 35 42, 38 26, 50 21 C 60 18, 68 23, 69 31 C 69 38, 64 44, 58 50 Z" fill={`url(#${id}-fe)`} />
      <path d="M66 27 C 76 27.5, 86 30, 92 33.5 C 84 35, 74 35.5, 66 34.5 Z" fill="#d89a3a" stroke="#7a4a10" strokeWidth="0.7" />
      <path d="M67 31.5 C 76 32, 84 33, 92 33.5" stroke="#7a4a10" strokeWidth="0.6" />
      <path d="M55.5 28 Q 59.5 26.3 63 28.2 Q 59.5 29.4 55.5 28 Z" fill="#2a1a08" />
      <circle cx="60" cy="27.9" r="0.5" fill="#fff" />
      <path d="M54 25.6 L64 25.2" stroke="#7a4a10" strokeWidth="1.1" />
      {/* Kopffedern und Gefiederlagen am Hals */}
      <path d="M46 23 C 38 14, 30 12, 22 14 C 30 16, 36 20, 41 26 Z M50 21 C 46 10, 40 4, 32 2 C 38 8, 42 14, 45 22 Z" fill="#e0a828" stroke="#8a5a10" strokeWidth="0.6" />
      <path d="M42 34 q 5 3 9 0 M40 40 q 6 4 11 0 M40 46 q 6 4 12 0" stroke="#a8701a" strokeOpacity="0.55" strokeWidth="0.7" fill="none" />
      <path d="M38 44 C 44 50, 50 52, 56 50" stroke="#a8701a" strokeOpacity="0.5" strokeWidth="0.7" fill="none" />
    </g>
  );
}

function Juwelfuchs({ id }: { id: string }) {
  return (
    <g>
      <Backdrop id={id} a="#3a6a8a" b="#0a1622" glow="#9ff0ff" />
      <defs><linearGradient id={`${id}-fx`} x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#ffd6a0" /><stop offset="50%" stopColor="#d8783a" /><stop offset="100%" stopColor="#7a3410" /></linearGradient></defs>
      {/* buschiger Schweif hinter dem Körper */}
      <path d="M70 100 C 92 86, 98 60, 86 44 C 92 64, 82 80, 66 88 Z" fill={`url(#${id}-fx)`} />
      <path d="M86 44 C 90 50, 92 56, 90 62 C 88 54, 86 50, 82 48 Z" fill="#fff4e8" />
      <path d="M24 100 C 26 80, 36 66, 50 66 C 64 66, 74 80, 76 100 Z" fill={`url(#${id}-fx)`} />
      <path d="M40 70 C 44 84, 56 84, 60 70 C 56 76, 44 76, 40 70 Z" fill="#fff4e8" />
      {/* schlanker Kopf mit langer Schnauze */}
      <path d="M30 40 C 30 30, 38 24, 50 24 C 62 24, 70 30, 70 40 C 70 48, 60 58, 50 64 C 40 58, 30 48, 30 40 Z" fill={`url(#${id}-fx)`} />
      <path d="M40 48 C 44 56, 56 56, 60 48 C 58 56, 54 62, 50 64 C 46 62, 42 56, 40 48 Z" fill="#fff4e8" />
      <path d="M32 32 L26 8 L44 26 Z M68 32 L74 8 L56 26 Z" fill={`url(#${id}-fx)`} stroke="#7a3410" strokeWidth="0.6" />
      <path d="M33 28 L30 14 L40 25 Z M67 28 L70 14 L60 25 Z" fill="#3a1a0a" />
      <path d="M37 40 Q 42 37 46 40 Q 42 42 37 40 Z M54 40 Q 58 37 63 40 Q 58 42 54 40 Z" fill="#2ad0a0" />
      <circle cx="42" cy="39.8" r="0.7" fill="#04140e" /><circle cx="58" cy="39.8" r="0.7" fill="#04140e" />
      <path d="M48 59 L50 61 L52 59 Z" fill="#1a0a04" />
      {/* Edelstein auf der Stirn */}
      <g className="eye-glow">
        <circle cx="50" cy="32" r="5" fill="#5fe0ff" opacity="0.35" />
        <path d="M50 28 L53.4 32 L50 36 L46.6 32 Z" fill="#5fe0ff" stroke="#fff" strokeWidth="0.6" />
      </g>
    </g>
  );
}

function Urdrache({ id }: { id: string }) {
  return (
    <g>
      <Backdrop id={id} a="#4a2a3a" b="#06020a" glow="#ff7a3a" />
      <defs><Grad id={`${id}-sc`} light="#5a5a7a" mid="#2a2a40" dark="#0a0a14" /></defs>
      {/* Schwingen */}
      <path d="M30 60 C 10 50, 0 30, 2 10 L10 22 L12 8 L20 24 L24 12 L28 30 Z M70 60 C 90 50, 100 30, 98 10 L90 22 L88 8 L80 24 L76 12 L72 30 Z" fill="#1a1a2a" stroke="#6a6a9a" strokeWidth="0.6" />
      <path d={BUST} fill={`url(#${id}-sc)`} />
      {Array.from({ length: 6 }, (_, k) => <path key={k} d={`M${38} ${76 + k * 4} L62 ${76 + k * 4}`} stroke="#8a6a4a" strokeOpacity="0.6" strokeWidth="2.2" />)}
      {/* Kopf frontal, mächtig */}
      <path d="M30 34 C 30 20, 40 14, 50 14 C 60 14, 70 20, 70 34 C 70 46, 62 58, 56 66 L44 66 C 38 58, 30 46, 30 34 Z" fill={`url(#${id}-sc)`} stroke="#6a6a9a" strokeWidth="0.6" />
      <path d="M36 24 C 30 14, 22 8, 14 6 C 22 12, 26 18, 32 30 Z M64 24 C 70 14, 78 8, 86 6 C 78 12, 74 18, 68 30 Z" fill="#c8b8a0" stroke="#3a2a1a" strokeWidth="0.5" />
      <path d="M42 18 L44 10 L46 17 M54 17 L56 10 L58 18" fill="#c8b8a0" stroke="#3a2a1a" strokeWidth="0.4" />
      <path d="M36 34 L46 37 L44 39 L35 36 Z M64 34 L54 37 L56 39 L65 36 Z" fill="#ff9a3a" className="eye-glow" />
      {/* glühendes Maul */}
      <path d="M42 54 C 46 60, 54 60, 58 54 L56 62 C 52 64, 48 64, 44 62 Z" fill="#ff6a1a" className="flicker" />
      <path d="M43 55 L44 58 M47 57 L47.6 60 M53 57 L52.4 60 M57 55 L56 58" stroke="#fff" strokeWidth="0.6" />
      <circle cx="46" cy="48" r="0.9" fill="#0a0a14" /><circle cx="54" cy="48" r="0.9" fill="#0a0a14" />
    </g>
  );
}

function Sturmgreif({ id }: { id: string }) {
  return (
    <g>
      <Backdrop id={id} a="#4a5a7a" b="#0a1020" glow="#c8e8ff" />
      <defs><Grad id={`${id}-fe`} light="#f4f0e8" mid="#b8a890" dark="#5a4a3a" /><Grad id={`${id}-li`} light="#e8c07a" mid="#b8823a" dark="#5a3a14" /></defs>
      {/* Schwingen mit Blitzen */}
      <path d="M34 62 C 14 56, 2 40, 4 18 C 12 30, 18 32, 24 32 C 16 24, 16 14, 20 6 C 26 20, 32 28, 40 40 Z M66 62 C 86 56, 98 40, 96 18 C 88 30, 82 32, 76 32 C 84 24, 84 14, 80 6 C 74 20, 68 28, 60 40 Z" fill={`url(#${id}-fe)`} stroke="#5a4a3a" strokeWidth="0.5" />
      <path className="bolt-av" d="M10 20 L16 30 L12 30 L18 42 M90 20 L84 30 L88 30 L82 42" stroke="#bfefff" strokeWidth="1.3" fill="none" strokeLinejoin="round" />
      {/* Löwenbrust */}
      <path d={BUST} fill={`url(#${id}-li)`} />
      <path d="M30 72 C 36 80, 44 82, 50 82 C 56 82, 64 80, 70 72 C 64 76, 56 78, 50 78 C 44 78, 36 76, 30 72 Z" fill={`url(#${id}-fe)`} />
      {/* Adlerkopf */}
      <path d="M34 42 C 32 26, 40 16, 50 16 C 62 16, 68 26, 66 40 C 64 52, 58 62, 50 70 C 42 62, 36 52, 34 42 Z" fill={`url(#${id}-fe)`} />
      <path d="M44 42 C 46 36, 54 36, 56 42 C 56 50, 52 56, 50 62 C 48 56, 44 50, 44 42 Z" fill="#e8b040" stroke="#7a5010" strokeWidth="0.6" />
      <path d="M50 62 C 48 58, 46 56, 46 54" stroke="#7a5010" strokeWidth="0.6" fill="none" />
      <path d="M37 36 Q 41 33.5 45 36.4 Q 41 38 37 36 Z M55 36.4 Q 59 33.5 63 36 Q 59 38 55 36.4 Z" fill="#ffcf3a" />
      <circle cx="41" cy="35.8" r="0.8" fill="#0a0a0a" /><circle cx="59" cy="35.8" r="0.8" fill="#0a0a0a" />
      <path d="M36 33 L45 34 M55 34 L64 33" stroke="#5a4a3a" strokeWidth="1" />
      <path d="M40 18 L36 6 L44 14 M60 18 L64 6 L56 14" fill={`url(#${id}-fe)`} stroke="#5a4a3a" strokeWidth="0.5" />
    </g>
  );
}

function Ewigkeitsdrache({ id }: { id: string }) {
  const n = 40;
  const pts = Array.from({ length: n }, (_, k) => {
    const a = (k / n) * Math.PI * 1.85 + Math.PI * 0.62;
    return `${(50 + Math.cos(a) * 32).toFixed(1)},${(50 + Math.sin(a) * 32).toFixed(1)}`;
  }).join(' ');
  const ha = Math.PI * 0.62 + Math.PI * 1.85;
  const hx = 50 + Math.cos(ha) * 32;
  const hy = 50 + Math.sin(ha) * 32;
  return (
    <g>
      <Backdrop id={id} a="#1a4a4a" b="#020a0c" glow="#7affd8" />
      <defs><Grad id={`${id}-sc`} light="#c8fff0" mid="#2aa88a" dark="#0a3a30" /><Grad id={`${id}-go`} light="#fff4c8" mid="#e6b84a" dark="#6a3a08" /></defs>
      <g className="av-spin" style={{ transformOrigin: '50px 50px', animationDuration: '40s' }}>
        {/* Körper als Ring: Anfang und Ende zugleich */}
        <polyline points={pts} fill="none" stroke="#04201a" strokeWidth="12" strokeLinecap="round" />
        <polyline points={pts} fill="none" stroke={`url(#${id}-sc)`} strokeWidth="10" strokeLinecap="round" />
        <polyline points={pts} fill="none" stroke={`url(#${id}-go)`} strokeWidth="1.2" strokeDasharray="1 3" />
        <polyline points={pts} fill="none" stroke="#c8fff0" strokeOpacity="0.4" strokeWidth="2" transform="translate(-1 -1)" strokeDasharray="6 4" />
        {/* Kopf beißt in den Schwanz */}
        <g transform={`translate(${hx} ${hy}) rotate(${(ha * 180) / Math.PI + 95})`}>
          <path d="M-7 -4 C -2 -10, 9 -8, 12 0 C 9 6, -2 8, -7 4 Z" fill={`url(#${id}-sc)`} stroke="#04201a" strokeWidth="0.7" />
          <path d="M-4 -6 L-10 -14 L-1 -8 Z M0 -7 L-2 -16 L4 -8 Z" fill={`url(#${id}-go)`} />
          <circle cx="4" cy="-2.5" r="1.3" fill="#fff0a0" className="eye-glow" />
        </g>
      </g>
      {/* Sanduhr im Zentrum */}
      <g transform="translate(50 50)">
        <path d="M-7 -11 L7 -11 L0 0 L7 11 L-7 11 L0 0 Z" fill="#c8fff0" fillOpacity="0.35" stroke={`url(#${id}-go)`} strokeWidth="1.4" />
        <path d="M-4.5 -9 L4.5 -9 L0 -1.5 Z" fill="#ffe08a" />
        <path d="M0 1 L0 9" stroke="#ffe08a" strokeWidth="0.8" className="sand-fall" />
        <path d="M-4.5 9.5 L4.5 9.5 L0 5 Z" fill="#ffe08a" />
      </g>
    </g>
  );
}

function Phoenix({ id }: { id: string }) {
  return (
    <g>
      <Backdrop id={id} a="#c84a1a" b="#1a0402" glow="#ffd27a" />
      <defs><linearGradient id={`${id}-fl`} x1="0" y1="1" x2="0" y2="0"><stop offset="0%" stopColor="#c8141a" /><stop offset="55%" stopColor="#ff8a1a" /><stop offset="100%" stopColor="#fff2a0" /></linearGradient></defs>
      {/* aufsteigende Funken */}
      {Array.from({ length: 10 }, (_, k) => <circle key={k} className="ember-av" style={{ animationDelay: `${k * 0.35}s` }} cx={10 + k * 9} cy={96} r={0.9 + (k % 3) * 0.4} fill="#ffd27a" />)}
      <g className="flicker">
        {/* Flammenschwingen */}
        <path d="M44 60 C 20 58, 4 40, 2 14 C 10 26, 18 30, 24 30 C 14 20, 14 10, 18 0 C 26 18, 34 30, 46 44 Z" fill={`url(#${id}-fl)`} />
        <path d="M56 60 C 80 58, 96 40, 98 14 C 90 26, 82 30, 76 30 C 86 20, 86 10, 82 0 C 74 18, 66 30, 54 44 Z" fill={`url(#${id}-fl)`} />
      </g>
      <path d="M30 100 C 32 80, 40 66, 50 64 C 60 66, 68 80, 70 100 Z" fill={`url(#${id}-fl)`} />
      <path d="M40 76 q 10 8 20 0 M38 86 q 12 8 24 0" stroke="#fff2a0" strokeOpacity="0.6" strokeWidth="0.8" fill="none" />
      {/* eleganter Vogelkopf */}
      <path d="M40 58 C 36 46, 40 32, 50 28 C 60 26, 66 34, 64 44 C 62 52, 56 58, 50 62 Z" fill={`url(#${id}-fl)`} />
      <path d="M60 36 C 68 37, 74 40, 76 43 C 70 44, 64 43, 60 41 Z" fill="#ffd27a" stroke="#8a2a08" strokeWidth="0.6" />
      <path d="M50 37 Q 54.5 34.5 59 37 Q 54.5 39 50 37 Z" fill="#fff8d0" className="eye-glow" />
      <circle cx="55" cy="36.8" r="0.8" fill="#8a1a08" />
      {/* Federkrone */}
      <path d="M48 30 C 44 18, 38 12, 32 10 C 38 16, 40 22, 44 30 Z M52 28 C 52 16, 50 8, 46 2 C 50 10, 50 18, 50 28 Z M56 30 C 60 20, 64 14, 70 12 C 64 18, 60 24, 58 32 Z" fill={`url(#${id}-fl)`} />
    </g>
  );
}

function gearD(cx: number, cy: number, r: number, teeth: number): string {
  const pts: string[] = [];
  for (let i = 0; i < teeth * 4; i++) {
    const a = (i / (teeth * 4)) * Math.PI * 2;
    const rr = i % 4 === 1 || i % 4 === 2 ? r : r * 0.78;
    pts.push(`${(cx + rr * Math.cos(a)).toFixed(1)},${(cy + rr * Math.sin(a)).toFixed(1)}`);
  }
  return `M${pts.join(' L')} Z`;
}

const ART: Record<string, (p: { id: string }) => ReactNode> = {
  'avatar-wolkenwicht': Wolkenwicht,
  'avatar-waldlaeuferin': Waldlaeuferin,
  'avatar-federlaeufer': Federlaeufer,
  'avatar-juwelfuchs': Juwelfuchs,
  'avatar-himmelspiratin': Himmelspiratin,
  'avatar-schwarzmagier': Schwarzmagier,
  'avatar-weissmagierin': Weissmagierin,
  'avatar-soeldner': Soeldner,
  'avatar-klingensammler': Klingensammler,
  'avatar-urdrache': Urdrache,
  'avatar-schattengott': Schattengott,
  'avatar-drachenreiterin': Drachenreiterin,
  'avatar-kristallritter': Kristallritter,
  'avatar-sturmgreif': Sturmgreif,
  'avatar-uhrmacher': Uhrmacher,
  'avatar-zeitwaechter': Zeitwaechterin,
  'avatar-chronomantin': Chronomantin,
  'avatar-schicksalsweberin': Schicksalsweberin,
  'avatar-ewigkeitsdrache': Ewigkeitsdrache,
  'avatar-phoenix': Phoenix,
  'avatar-chronos': Chronos,
};

/** Legendäre und mythische Figuren bekommen einen leuchtenden, animierten Rand */
const SPECIAL = new Set(['avatar-uhrmacher', 'avatar-zeitwaechter', 'avatar-chronomantin', 'avatar-schicksalsweberin', 'avatar-ewigkeitsdrache', 'avatar-phoenix', 'avatar-chronos']);

export function AvatarArt({ id, size = 64 }: { id: string; size?: number }) {
  const Draw = ART[id] ?? Wolkenwicht;
  const key = id.replace('avatar-', 'av-');
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} className={`avatar-art ${SPECIAL.has(id) ? 'avatar-legend' : ''}`} aria-hidden>
      <defs><clipPath id={`clip-${key}`}><circle cx="50" cy="50" r="50" /></clipPath></defs>
      <g clipPath={`url(#clip-${key})`}>
        <Draw id={key} />
        {/* weiches Licht von oben links, Vignette unten */}
        <rect width="100" height="100" fill={`url(#vig-${key})`} />
        <defs>
          <radialGradient id={`vig-${key}`} cx="40%" cy="30%" r="80%"><stop offset="60%" stopColor="#000" stopOpacity="0" /><stop offset="100%" stopColor="#000" stopOpacity="0.45" /></radialGradient>
        </defs>
      </g>
      {SPECIAL.has(id) && <circle cx="50" cy="50" r="48.5" fill="none" stroke="#ffe08a" strokeWidth="1.5" className="legend-rim" />}
    </svg>
  );
}
