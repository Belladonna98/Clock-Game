import { useMemo, useRef } from 'react';
import { type Puzzle, legalMoves, status as puzzleStatus, targets } from '../game/rules';
import { dialTheme, handTheme, type DialTheme, type HandTheme } from './themes';

interface Props {
  puzzle: Puzzle;
  path: number[];
  dialId: string;
  handsId: string;
  onSelect?: (pos: number) => void;
  onInvalid?: (pos: number) => void;
  /** Felder, die per Hinweis markiert sind */
  hints?: number[];
  /** Tutorial: nur diese Felder sind antippbar (undefined = alle legalen) */
  allowed?: number[];
  /** Tutorial: Felder mit Scheinwerfer */
  spotlight?: number[];
  disabled?: boolean;
  /** kleine Vorschau ohne Interaktion */
  preview?: boolean;
  /** Großmeister: Propeller mit 3 Armen, der 3 Zahlen verdeckt */
  propeller?: { visible: boolean; step: number };
  className?: string;
}

const C = 200;
const RING = 148;

export const posAngle = (i: number, n: number) => (i / n) * 360;
const polar = (deg: number, r: number) => {
  const a = ((deg - 90) * Math.PI) / 180;
  return { x: C + r * Math.cos(a), y: C + r * Math.sin(a) };
};

/** Zeigerwinkel ohne „Umweg“-Drehungen: wählt den nächstgelegenen gleichwertigen Winkel. */
function useUnwrapped(target: number) {
  const prev = useRef(target);
  let d = ((target - prev.current) % 360 + 540) % 360 - 180;
  if (d === -180) d = 180;
  const next = prev.current + d;
  prev.current = next;
  return next;
}

export function ClockFace({ puzzle, path, dialId, handsId, onSelect, onInvalid, hints = [], allowed, spotlight = [], disabled, preview, className, propeller }: Props) {
  const { n, values } = puzzle;
  const dial = dialTheme(dialId);
  const hands = handTheme(handsId);
  const used = useMemo(() => new Set(path), [path]);
  const cur = path.length ? path[path.length - 1] : null;
  const st = puzzleStatus(puzzle, { path });
  const legal = useMemo(() => new Set(legalMoves(puzzle, { path })), [puzzle, path]);
  const clickable = (i: number) => !disabled && !preview && legal.has(i) && (!allowed || allowed.includes(i));
  const gemR = Math.min(25, ((2 * Math.PI * RING) / n) * 0.36);
  const hitR = Math.min(34, ((2 * Math.PI * RING) / n) * 0.5);
  const [ta, tb] = cur !== null ? targets(puzzle, cur) : [0, 0];
  const idleA = st === 'won' ? 720 : 0;
  const angA = useUnwrapped(cur !== null && st !== 'won' ? posAngle(ta, n) : idleA);
  const angB = useUnwrapped(cur !== null && st !== 'won' ? posAngle(tb, n) : st === 'won' ? -720 : 0);
  const handLen = RING - gemR - 10;
  const uid = useMemo(() => Math.random().toString(36).slice(2, 8), []);
  const covered = useMemo(() => {
    if (!propeller?.visible) return new Set<number>();
    return new Set([0, 1, 2].map((j) => (((propeller.step + Math.round((j * n) / 3)) % n) + n) % n));
  }, [propeller?.visible, propeller?.step, n]);

  return (
    <svg
      viewBox="0 0 400 400"
      className={`clock ${st} ${preview ? 'preview' : ''} ${className ?? ''}`}
      role="img"
      aria-label={`Ziffernblatt mit ${n} Feldern`}
    >
      <defs>
        <radialGradient id={`face-${uid}`} cx="50%" cy="45%" r="60%">
          <stop offset="0%" stopColor={dial.faceInner} />
          <stop offset="100%" stopColor={dial.faceOuter} />
        </radialGradient>
        <linearGradient id={`rim-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={dial.rimLight} />
          <stop offset="45%" stopColor={dial.rim} />
          <stop offset="100%" stopColor={dial.rimLight} />
        </linearGradient>
        <linearGradient id={`gem-${uid}`} x1="0.2" y1="0" x2="0.8" y2="1">
          <stop offset="0%" stopColor={dial.gemLight} />
          <stop offset="55%" stopColor={dial.gem} />
          <stop offset="100%" stopColor={dial.gem} stopOpacity="0.85" />
        </linearGradient>
        <filter id={`glow-${uid}`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="4" result="b" />
          <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>

      {/* Gehäuse */}
      <circle cx={C} cy={C} r={196} fill={`url(#rim-${uid})`} />
      <circle cx={C} cy={C} r={188} fill={dial.faceOuter} />
      <circle cx={C} cy={C} r={184} fill={`url(#face-${uid})`} />
      <Ornament dial={dial} />
      <circle cx={C} cy={C} r={RING} fill="none" stroke={dial.rim} strokeOpacity="0.35" strokeWidth="1.2" />

      {/* Spur des bisherigen Weges */}
      {path.length > 1 && (
        <polyline
          className="trail"
          points={path.map((p) => { const q = polar(posAngle(p, n), RING); return `${q.x},${q.y}`; }).join(' ')}
          fill="none" stroke={dial.trail} strokeOpacity="0.45" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round"
        />
      )}

      {/* Zeiger */}
      <g className="hands" opacity={cur === null && st !== 'won' ? 0.55 : 1}>
        <Hand theme={hands} color={hands.colorB} angle={angB} len={handLen} uid={uid} />
        <Hand theme={hands} color={hands.colorA} angle={angA} len={handLen} uid={uid} />
      </g>
      <circle cx={C} cy={C} r={14} fill={`url(#rim-${uid})`} />
      <circle cx={C} cy={C} r={7} fill={dial.gem} stroke={dial.gemLight} strokeWidth="1.5" />

      {/* Felder */}
      {values.map((v, i) => {
        const { x, y } = polar(posAngle(i, n), RING);
        const isUsed = used.has(i) && i !== cur;
        const isCur = i === cur;
        const isLegal = clickable(i);
        const isHint = hints.includes(i);
        const isSpot = spotlight.includes(i);
        const cls = ['gem', isUsed && 'used', isCur && 'current', isLegal && 'legal', isHint && 'hint', isSpot && 'spot', st === 'start' && isLegal && 'startable'].filter(Boolean).join(' ');
        const shape = `M0 ${-gemR * 1.18} L${gemR * 0.88} ${-gemR * 0.32} L${gemR * 0.88} ${gemR * 0.38} L0 ${gemR * 1.1} L${-gemR * 0.88} ${gemR * 0.38} L${-gemR * 0.88} ${-gemR * 0.32} Z`;
        return (
          <g
            key={i}
            className={cls}
            transform={`translate(${x} ${y})`}
            onClick={() => (isLegal ? onSelect?.(i) : !preview && !disabled ? onInvalid?.(i) : undefined)}
            style={{ cursor: isLegal ? 'pointer' : 'default' }}
            role={isLegal ? 'button' : undefined}
            aria-label={`Feld ${i + 1}, ${covered.has(i) ? 'verdeckt' : `Wert ${v}`}${isUsed ? ', verbraucht' : ''}`}
          >
            <circle r={hitR} fill="transparent" />
            {isCur && st !== 'won' && (
              <>
                <circle r={gemR * 1.55} fill={dial.glow} opacity="0.22" />
                <circle className="cur-ring" r={gemR * 1.5} fill="none" stroke={dial.glow} strokeWidth="2.5" strokeDasharray="5 4" />
              </>
            )}
            {(isLegal || isHint || isSpot) && (
              <circle className="halo" r={gemR * 1.35} fill="none" stroke={isHint ? '#ffe680' : dial.gemLight} strokeWidth={2.2} filter={`url(#glow-${uid})`} />
            )}
            <g className="gem-body">
              <path d={shape} fill={isUsed ? dial.usedGem : `url(#gem-${uid})`} stroke={isUsed ? dial.rim : dial.gemStroke} strokeOpacity={isUsed ? 0.4 : 1} strokeWidth="1.6" />
              {!isUsed && <path d={`M0 ${-gemR * 1.18} L${gemR * 0.88} ${-gemR * 0.32} L0 ${-gemR * 0.1} Z`} fill="#fff" opacity="0.28" />}
              {isUsed && <path d={`M${-gemR * 0.5} ${-gemR * 0.6} L${-gemR * 0.05} ${-gemR * 0.05} L${-gemR * 0.3} ${gemR * 0.25} L${gemR * 0.35} ${gemR * 0.7}`} stroke={dial.rim} strokeOpacity="0.5" strokeWidth="1" fill="none" />}
              <text
                y={gemR * 0.36}
                textAnchor="middle"
                fontSize={gemR * 1.05}
                fontWeight="700"
                fill={isUsed ? dial.rimLight : dial.number}
                opacity={isUsed ? 0.35 : 1}
                className="gem-num"
              >{covered.has(i) ? '' : v}</text>
            </g>
          </g>
        );
      })}

      {propeller && <Propeller n={n} step={propeller.step} visible={propeller.visible} discR={gemR * 1.32} dial={dial} uid={uid} />}

      {st === 'won' && !preview && (
        <g className="burst">
          {Array.from({ length: 24 }, (_, k) => {
            const p = polar((k / 24) * 360, 175);
            return <circle key={k} cx={C} cy={C} r={3 + (k % 3)} fill={k % 2 ? dial.glow : dial.gemLight} style={{ ['--tx' as string]: `${p.x - C}px`, ['--ty' as string]: `${p.y - C}px`, animationDelay: `${(k % 6) * 40}ms` }} />;
          })}
        </g>
      )}
    </svg>
  );
}

function Hand({ theme, color, angle, len, uid }: { theme: HandTheme; color: string; angle: number; len: number; uid: string }) {
  const L = len;
  const acc = theme.accent;
  let body: React.ReactNode;
  switch (theme.shape) {
    case 'quill':
      body = (
        <>
          <path d={`M0 18 L0 ${-L * 0.35}`} stroke={acc} strokeWidth="2.5" />
          <path d={`M0 ${-L} C 14 ${-L * 0.8}, 12 ${-L * 0.45}, 0 ${-L * 0.3} C -12 ${-L * 0.45}, -10 ${-L * 0.8}, 0 ${-L} Z`} fill={color} stroke={acc} strokeWidth="1" />
          <path d={`M0 ${-L} L0 ${-L * 0.3}`} stroke={acc} strokeWidth="1" />
          {[0.45, 0.55, 0.65, 0.75].map((f) => <path key={f} d={`M0 ${-L * f} L8 ${-L * f - 8} M0 ${-L * f} L-8 ${-L * f - 8}`} stroke={acc} strokeOpacity="0.5" strokeWidth="0.8" />)}
        </>
      );
      break;
    case 'arrow':
      body = (
        <>
          <path d={`M0 22 L0 ${-L + 16}`} stroke={color} strokeWidth="3" />
          <path d={`M0 ${-L} L9 ${-L + 20} L0 ${-L + 15} L-9 ${-L + 20} Z`} fill={color} stroke={acc} strokeWidth="1" />
          <path d="M0 22 L7 34 L0 30 L-7 34 Z M0 12 L7 24 L0 20 L-7 24 Z" fill={acc} />
        </>
      );
      break;
    case 'blade':
      body = (
        <>
          <path d={`M0 ${-L} L8 ${-L * 0.6} L5 14 L0 20 L-5 14 L-8 ${-L * 0.6} Z`} fill={color} fillOpacity="0.8" stroke={acc} strokeWidth="1.2" />
          <path d={`M0 ${-L} L3 ${-L * 0.6} L0 10 Z`} fill={acc} opacity="0.7" />
          <rect x="-10" y="10" width="20" height="5" rx="2" fill={acc} />
        </>
      );
      break;
    case 'crescent':
      body = (
        <>
          <path d={`M-2 16 L-1.5 ${-L + 20} L1.5 ${-L + 20} L2 16 Z`} fill={color} />
          <path d={`M-15 ${-L + 8} A 15 15 0 1 0 15 ${-L + 8} A 12 12 0 1 1 -15 ${-L + 8} Z`} fill={color} stroke={acc} strokeWidth="1" transform={`rotate(180 0 ${-L + 8})`} />
          <circle cx="0" cy={-L + 22} r="3" fill={acc} />
        </>
      );
      break;
    case 'flame':
      body = (
        <g className="flame">
          <path d={`M0 ${-L - 4} C 10 ${-L * 0.7}, 9 ${-L * 0.35}, 5 12 L0 20 L-5 12 C -9 ${-L * 0.35}, -10 ${-L * 0.7}, 0 ${-L - 4} Z`} fill={`url(#flame-${uid}-${color.slice(1)})`} />
          <path d={`M0 ${-L * 0.8} C 4 ${-L * 0.55}, 3 ${-L * 0.3}, 0 0 C -3 ${-L * 0.3}, -4 ${-L * 0.55}, 0 ${-L * 0.8} Z`} fill={acc} opacity="0.85" />
          <defs>
            <linearGradient id={`flame-${uid}-${color.slice(1)}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={acc} />
              <stop offset="40%" stopColor={color} />
              <stop offset="100%" stopColor={color} stopOpacity="0.4" />
            </linearGradient>
          </defs>
        </g>
      );
      break;
    case 'runesword':
      body = (
        <>
          <path d={`M0 ${-L} L6 ${-L + 14} L5 -2 L-5 -2 L-6 ${-L + 14} Z`} fill={color} stroke="#5d6a80" strokeWidth="1" />
          <path d={`M0 ${-L + 6} L0 -4`} stroke="#8a96ad" strokeWidth="1" />
          {[0.25, 0.4, 0.55, 0.7].map((f) => <path key={f} className="rune-glow" d={`M-2.5 ${-L * f} l2.5 -4 l2.5 4`} stroke={acc} strokeWidth="1.4" fill="none" />)}
          <rect x="-13" y="-4" width="26" height="5" rx="2.5" fill="#c9a14a" stroke="#7a5a1a" strokeWidth="0.8" />
          <rect x="-2.5" y="1" width="5" height="16" rx="2" fill="#5a3a1e" />
          <circle cx="0" cy="20" r="4" fill={acc} />
        </>
      );
      break;
    case 'lightning': {
      const pts = [[0, 18], [0, 0], [-7, -L * 0.25], [6, -L * 0.42], [-6, -L * 0.62], [5, -L * 0.8], [0, -L]];
      const d = pts.map((q, i) => `${i ? 'L' : 'M'}${q[0]} ${q[1]}`).join(' ');
      body = (
        <g className="bolt">
          <path d={d} stroke={color} strokeWidth="7" strokeOpacity="0.35" fill="none" strokeLinejoin="round" />
          <path d={d} stroke={color} strokeWidth="3.5" fill="none" strokeLinejoin="round" />
          <path d={d} stroke={acc} strokeWidth="1.2" fill="none" strokeLinejoin="round" />
          <path d={`M0 ${-L - 6} L6 ${-L + 6} L0 ${-L + 2} L-6 ${-L + 6} Z`} fill={acc} />
        </g>
      );
      break;
    }
    case 'comet':
      body = (
        <>
          <defs>
            <linearGradient id={`comet-${uid}-${color.slice(1)}`} x1="0" y1="1" x2="0" y2="0">
              <stop offset="0%" stopColor={color} stopOpacity="0" />
              <stop offset="100%" stopColor={color} stopOpacity="0.95" />
            </linearGradient>
          </defs>
          <path d={`M0 ${-L - 9} C 10 ${-L}, 4 ${-L * 0.4}, 0 10 C -4 ${-L * 0.4}, -10 ${-L}, 0 ${-L - 9} Z`} fill={`url(#comet-${uid}-${color.slice(1)})`} />
          {[0.3, 0.45, 0.6, 0.72, 0.85].map((f, k) => <circle key={f} className="twinkle" style={{ animationDelay: `${k * 0.2}s` }} cx={(k % 2 ? 4 : -4) * f} cy={-L * f} r={1.4} fill={acc} />)}
          <circle cx="0" cy={-L} r="8" fill={color} opacity="0.5" />
          <circle cx="0" cy={-L} r="5" fill={acc} />
        </>
      );
      break;
    case 'needle':
      body = (
        <>
          <defs>
            <linearGradient id={`emer-${uid}-${color.slice(1)}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#c9ffe7" /><stop offset="50%" stopColor={acc} /><stop offset="100%" stopColor="#0a5a3a" /></linearGradient>
          </defs>
          <path d={`M0 ${-L + 18} L2.2 -4 L0 24 L-2.2 -4 Z`} fill={color} stroke="#5a6a60" strokeWidth="0.6" />
          <path d={`M-6 ${-L * 0.45} C -2 ${-L * 0.5}, 2 ${-L * 0.5}, 6 ${-L * 0.45} M-5 ${-L * 0.3} C -2 ${-L * 0.34}, 2 ${-L * 0.34}, 5 ${-L * 0.3}`} stroke={color} strokeWidth="1" fill="none" />
          <path d={`M0 ${-L - 4} L7 ${-L + 9} L0 ${-L + 22} L-7 ${-L + 9} Z`} fill={`url(#emer-${uid}-${color.slice(1)})`} stroke={color} strokeWidth="1" />
          <path d={`M0 ${-L - 4} L0 ${-L + 22} M-7 ${-L + 9} L7 ${-L + 9}`} stroke="#fff" strokeOpacity="0.45" strokeWidth="0.6" />
          <circle cx="0" cy="24" r="5" fill="none" stroke={color} strokeWidth="2" />
          <circle cx="0" cy="24" r="2" fill={acc} />
        </>
      );
      break;
    case 'compass': {
      const star = Array.from({ length: 16 }, (_, k) => { const a = (k / 16) * Math.PI * 2; const r = k % 4 === 0 ? 11 : k % 2 === 0 ? 7 : 3.5; return `${(Math.sin(a) * r).toFixed(1)},${(28 - Math.cos(a) * r).toFixed(1)}`; }).join(' ');
      body = (
        <>
          <path d={`M0 ${-L} L6 -2 L0 6 L-6 -2 Z`} fill={color} stroke={acc} strokeWidth="1" />
          <path d={`M0 ${-L} L0 6 L-6 -2 Z`} fill="#000" opacity="0.18" />
          <path d={`M0 6 L5 14 L0 17 L-5 14 Z`} fill="#3a4250" stroke={acc} strokeWidth="0.8" />
          <polygon points={star} fill={acc} stroke="#5a3a14" strokeWidth="0.6" />
          <circle cx="0" cy="28" r="2.2" fill={color} />
          <circle cx="0" cy="0" r="4" fill={acc} stroke="#5a3a14" strokeWidth="0.8" />
        </>
      );
      break;
    }
    case 'clockwork':
      body = (
        <>
          <path fillRule="evenodd" d={`M0 ${-L} L8 ${-L + 16} L4 ${-L + 22} L6 ${-L * 0.5} L3 8 L-3 8 L-6 ${-L * 0.5} L-4 ${-L + 22} L-8 ${-L + 16} Z M0 ${-L + 8} L3 ${-L + 15} L0 ${-L + 19} L-3 ${-L + 15} Z M0 ${-L * 0.62} m-2.6 0 a2.6 2.6 0 1 0 5.2 0 a2.6 2.6 0 1 0 -5.2 0 M0 ${-L * 0.4} m-2 0 a2 2 0 1 0 4 0 a2 2 0 1 0 -4 0`} fill={color} stroke={acc} strokeWidth="1" />
          <g className="hand-gear" style={{ transform: `rotate(${angle * 4}deg)` }}>
            <path d={gearPath(0, -L * 0.22, 9, 9)} fill={color} stroke={acc} strokeWidth="0.8" fillRule="evenodd" />
          </g>
          <g className="hand-gear" style={{ transform: `rotate(${-angle * 7}deg)` }}>
            <path d={gearPath(7, -L * 0.22 + 11, 5, 7)} fill={color} stroke={acc} strokeWidth="0.6" fillRule="evenodd" />
          </g>
          <circle cx="0" cy="18" r="6" fill="none" stroke={color} strokeWidth="2.5" />
          <circle cx="0" cy="18" r="2" fill={acc} />
        </>
      );
      break;
    case 'eternity': {
      const crystal = `cry-${uid}-${color.slice(1)}`;
      body = (
        <g className="eternity-hand">
          <defs>
            <linearGradient id={crystal} x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#ffffff" /><stop offset="45%" stopColor="#bfefff" /><stop offset="100%" stopColor="#8a7dff" /></linearGradient>
            <linearGradient id={`${crystal}-g`} x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stopColor="#a8761e" /><stop offset="50%" stopColor={color} /><stop offset="100%" stopColor="#a8761e" /></linearGradient>
          </defs>
          {/* Leuchtspur */}
          <path d={`M0 ${-L - 6} L0 14`} stroke={acc} strokeOpacity="0.35" strokeWidth="9" strokeLinecap="round" className="rune-glow" />
          {/* verschnörkelter, durchbrochener Schaft */}
          <path fillRule="evenodd" d={`M0 ${-L * 0.68} C 9 ${-L * 0.58}, 9 ${-L * 0.42}, 3 ${-L * 0.3} L4 6 L-4 6 L-3 ${-L * 0.3} C -9 ${-L * 0.42}, -9 ${-L * 0.58}, 0 ${-L * 0.68} Z M0 ${-L * 0.6} C 4 ${-L * 0.54}, 4 ${-L * 0.44}, 0 ${-L * 0.38} C -4 ${-L * 0.44}, -4 ${-L * 0.54}, 0 ${-L * 0.6} Z`} fill={`url(#${crystal}-g)`} stroke="#5a3a10" strokeWidth="0.8" />
          {[-1, 1].map((sd) => (
            <path key={sd} d={`M${sd * 3} ${-L * 0.26} c ${sd * 10} -2, ${sd * 12} -12, ${sd * 4} -14 c ${sd * -5} -1, ${sd * -6} 5, ${sd * -2} 6 M${sd * 3} ${-L * 0.72} c ${sd * 9} 2, ${sd * 10} 10, ${sd * 3} 12`} stroke={color} strokeWidth="1.4" fill="none" strokeLinecap="round" />
          ))}
          {/* Kristallspitze */}
          <path d={`M0 ${-L - 8} L7 ${-L + 8} L0 ${-L * 0.7} L-7 ${-L + 8} Z`} fill={`url(#${crystal})`} stroke={color} strokeWidth="1.2" />
          <path d={`M0 ${-L - 8} L2 ${-L + 8} L0 ${-L * 0.7}`} fill="#fff" opacity="0.6" />
          {/* eingebaute Zahnräder, drehen sich bei jeder Bewegung mit */}
          <g className="hand-gear" style={{ transform: `rotate(${angle * 4}deg)` }}>
            <path d={gearPath(0, -L * 0.16, 10, 10)} fill={`url(#${crystal}-g)`} stroke="#5a3a10" strokeWidth="0.8" fillRule="evenodd" />
          </g>
          <g className="hand-gear" style={{ transform: `rotate(${-angle * 6}deg)` }}>
            <path d={gearPath(-9, -L * 0.16 + 12, 6, 8)} fill={color} stroke="#5a3a10" strokeWidth="0.6" fillRule="evenodd" />
          </g>
          <g className="hand-gear" style={{ transform: `rotate(${-angle * 6}deg)` }}>
            <path d={gearPath(9, -L * 0.16 + 12, 6, 8)} fill={color} stroke="#5a3a10" strokeWidth="0.6" fillRule="evenodd" />
          </g>
          <circle cx="0" cy="22" r="7" fill="none" stroke={color} strokeWidth="2.5" />
          <path d="M0 15 L4 22 L0 29 L-4 22 Z" fill={`url(#${crystal})`} />
        </g>
      );
      break;
    }
    default:
      body = (
        <>
          <path d={`M0 ${-L + 14} L5 -6 L0 22 L-5 -6 Z`} fill={color} stroke={acc} strokeWidth="0.8" />
          <path d={`M0 ${-L} L7 ${-L + 12} L0 ${-L + 24} L-7 ${-L + 12} Z`} fill={color} stroke={acc} strokeWidth="1" />
          <circle cx="0" cy="22" r="5" fill="none" stroke={color} strokeWidth="2" />
        </>
      );
  }
  return (
    <g className="hand" style={{ transform: `rotate(${angle}deg)` }}>
      <g transform={`translate(${C} ${C})`} filter="drop-shadow(0 0 3px rgba(0,0,0,.5))">{body}</g>
    </g>
  );
}

function gearPath(cx: number, cy: number, r: number, teeth: number): string {
  const pts: string[] = [];
  for (let i = 0; i < teeth * 4; i++) {
    const a = (i / (teeth * 4)) * Math.PI * 2;
    const rr = i % 4 === 1 || i % 4 === 2 ? r : r * 0.82;
    pts.push(`${cx + rr * Math.cos(a)},${cy + rr * Math.sin(a)}`);
  }
  return `M${pts.join(' L')} Z M${cx + r * 0.35} ${cy} A ${r * 0.35} ${r * 0.35} 0 1 0 ${cx - r * 0.35} ${cy} A ${r * 0.35} ${r * 0.35} 0 1 0 ${cx + r * 0.35} ${cy}`;
}

function Ornament({ dial }: { dial: DialTheme }) {
  const ticks = Array.from({ length: 60 }, (_, k) => {
    const a = polar(k * 6, 178);
    const b = polar(k * 6, k % 5 === 0 ? 168 : 173);
    return <line key={k} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={dial.rimLight} strokeOpacity={k % 5 === 0 ? 0.7 : 0.35} strokeWidth={k % 5 === 0 ? 2 : 1} />;
  });
  switch (dial.ornament) {
    case 'deco':
      return (
        <g>
          {ticks}
          {Array.from({ length: 24 }, (_, k) => {
            const a = polar(k * 15, 40);
            const b = polar(k * 15, k % 2 ? 105 : 120);
            return <line key={k} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={dial.rim} strokeOpacity="0.28" strokeWidth={k % 2 ? 1 : 2} />;
          })}
          <circle cx={C} cy={C} r={40} fill="none" stroke={dial.rim} strokeOpacity="0.45" strokeWidth="1.5" />
          <circle cx={C} cy={C} r={112} fill="none" stroke={dial.rim} strokeOpacity="0.25" strokeDasharray="2 6" />
        </g>
      );
    case 'engrave':
      return (
        <g>
          {ticks}
          {[30, 60, 90, 118].map((r) => <circle key={r} cx={C} cy={C} r={r} fill="none" stroke={dial.rimLight} strokeOpacity="0.15" />)}
          {Array.from({ length: 12 }, (_, k) => {
            const p = polar(k * 30, 95);
            return <path key={k} d={`M${p.x - 6} ${p.y} q 6 -8 12 0 q -6 8 -12 0`} fill="none" stroke={dial.rimLight} strokeOpacity="0.3" />;
          })}
        </g>
      );
    case 'quartz':
      return (
        <g>
          {ticks}
          {Array.from({ length: 18 }, (_, k) => {
            const p = polar(k * 47, 30 + ((k * 37) % 90));
            return <path key={k} d={`M${p.x} ${p.y - 7} l5 7 l-5 7 l-5 -7 Z`} fill={dial.gem} opacity="0.25" />;
          })}
        </g>
      );
    case 'runes':
      return (
        <g>
          {ticks}
          <g className="spin-slow">
            {Array.from({ length: 16 }, (_, k) => {
              const p = polar(k * 22.5, 108);
              const g = ['M-4 -6 L4 6 M-4 6 L0 -6', 'M-4 -6 L-4 6 L4 0', 'M0 -6 L0 6 M-4 -2 L4 2', 'M-4 6 L0 -6 L4 6 M-2 1 L2 1'][k % 4];
              return <path key={k} d={g} transform={`translate(${p.x} ${p.y}) rotate(${k * 22.5})`} stroke={dial.glow} strokeOpacity="0.55" strokeWidth="1.5" fill="none" />;
            })}
          </g>
          <circle cx={C} cy={C} r={100} fill="none" stroke={dial.glow} strokeOpacity="0.2" />
          <circle cx={C} cy={C} r={116} fill="none" stroke={dial.glow} strokeOpacity="0.2" />
        </g>
      );
    case 'stars':
      return (
        <g>
          {ticks}
          {Array.from({ length: 40 }, (_, k) => {
            const p = polar(k * 137.5, 12 + ((k * 53) % 112));
            return <circle key={k} className="twinkle" style={{ animationDelay: `${(k % 7) * 0.4}s` }} cx={p.x} cy={p.y} r={k % 5 === 0 ? 1.8 : 0.9} fill="#fff" />;
          })}
          <polyline points={[[150, 150], [175, 130], [210, 140], [232, 118], [250, 150]].map((q) => q.join(',')).join(' ')} fill="none" stroke={dial.glow} strokeOpacity="0.35" />
          <polyline points={[[160, 250], [185, 265], [215, 255], [240, 270]].map((q) => q.join(',')).join(' ')} fill="none" stroke={dial.glow} strokeOpacity="0.35" />
        </g>
      );
    case 'gears':
      return (
        <g>
          {ticks}
          {[[200, 200, 62, 16, 'gear-spin'], [128, 150, 30, 10, 'gear-spin-rev'], [262, 262, 36, 12, 'gear-spin-rev'], [250, 128, 22, 8, 'gear-spin'], [140, 262, 24, 9, 'gear-spin']].map(([cx, cy, r, t, cls], k) => (
            <path key={k} className={cls as string} d={gearPath(cx as number, cy as number, r as number, t as number)} fill="none" stroke={dial.rimLight} strokeOpacity="0.28" strokeWidth="2" />
          ))}
        </g>
      );
    case 'frost':
      return (
        <g>
          {ticks}
          {Array.from({ length: 9 }, (_, k) => {
            const p = polar(k * 40 + 10, k % 3 === 0 ? 40 : 95);
            const sz = k % 3 === 0 ? 18 : 11;
            return (
              <g key={k} transform={`translate(${p.x} ${p.y})`} className="twinkle" style={{ animationDelay: `${k * 0.3}s` }} stroke={dial.gemLight} strokeOpacity="0.5" strokeWidth="1.2">
                {[0, 60, 120].map((a) => (
                  <g key={a} transform={`rotate(${a})`}>
                    <line x1={-sz} y1="0" x2={sz} y2="0" />
                    <path d={`M${sz * 0.55} 0 l${sz * 0.25} ${-sz * 0.25} M${sz * 0.55} 0 l${sz * 0.25} ${sz * 0.25} M${-sz * 0.55} 0 l${-sz * 0.25} ${-sz * 0.25} M${-sz * 0.55} 0 l${-sz * 0.25} ${sz * 0.25}`} />
                  </g>
                ))}
              </g>
            );
          })}
          <polygon points={Array.from({ length: 6 }, (_, k) => { const q = polar(k * 60, 120); return `${q.x},${q.y}`; }).join(' ')} fill="none" stroke={dial.gemLight} strokeOpacity="0.18" />
        </g>
      );
    case 'sun':
      return (
        <g>
          <defs>
            <radialGradient id="sun-core"><stop offset="0%" stopColor="#fff6c0" stopOpacity="0.9" /><stop offset="60%" stopColor="#ff9a2e" stopOpacity="0.35" /><stop offset="100%" stopColor="#ff5a1a" stopOpacity="0" /></radialGradient>
          </defs>
          <g className="spin-slow">
            {Array.from({ length: 24 }, (_, k) => {
              const a = polar(k * 15 - 3, 46); const b = polar(k * 15, k % 2 ? 112 : 128); const c = polar(k * 15 + 3, 46);
              return <path key={k} d={`M${a.x} ${a.y} L${b.x} ${b.y} L${c.x} ${c.y} Z`} fill={k % 2 ? '#ffb347' : '#ff7a2e'} opacity="0.35" />;
            })}
          </g>
          <circle className="sun-pulse" cx={C} cy={C} r={70} fill="url(#sun-core)" />
          {ticks}
        </g>
      );
    case 'cosmos':
      return (
        <g>
          <defs>
            <radialGradient id="cosmos-core"><stop offset="0%" stopColor="#ffffff" stopOpacity="0.9" /><stop offset="30%" stopColor="#ff9be6" stopOpacity="0.5" /><stop offset="100%" stopColor="#3a1c8e" stopOpacity="0" /></radialGradient>
          </defs>
          {Array.from({ length: 50 }, (_, k) => {
            const p = polar(k * 137.5, 8 + ((k * 61) % 120));
            return <circle key={k} className="twinkle" style={{ animationDelay: `${(k % 9) * 0.3}s` }} cx={p.x} cy={p.y} r={k % 7 === 0 ? 1.6 : 0.8} fill="#fff" />;
          })}
          <g className="spin-slow" style={{ animationDuration: '40s' }}>
            {[0, 120, 240].map((a) => (
              <path key={a} transform={`rotate(${a} ${C} ${C})`} d={`M${C} ${C} C ${C + 40} ${C - 10}, ${C + 70} ${C + 40}, ${C + 30} ${C + 90} C ${C + 10} ${C + 110}, ${C - 40} ${C + 100}, ${C - 60} ${C + 70}`} fill="none" stroke="#ff9be6" strokeOpacity="0.35" strokeWidth="10" strokeLinecap="round" />
            ))}
          </g>
          <circle className="sun-pulse" cx={C} cy={C} r={48} fill="url(#cosmos-core)" />
          {[[70, 14, '#7ff2ff', 12], [100, 22, '#ffd36a', 20], [124, 30, '#ff9be6', 9]].map(([r, dur, col, pr], k) => (
            <g key={k}>
              <circle cx={C} cy={C} r={r as number} fill="none" stroke={dial.trail} strokeOpacity="0.2" strokeDasharray="2 5" />
              <g className="orbit" style={{ animationDuration: `${dur}s`, animationDirection: k % 2 ? 'reverse' : 'normal' }}>
                <circle cx={C} cy={C - (r as number)} r={(pr as number) / 2.5} fill={col as string} />
                <circle cx={C} cy={C - (r as number)} r={(pr as number) / 1.4} fill={col as string} opacity="0.25" />
              </g>
            </g>
          ))}
          {ticks}
        </g>
      );
    case 'sapphire':
      return (
        <g>
          {ticks}
          <polygon points={Array.from({ length: 16 }, (_, k) => { const q = polar(k * 22.5, k % 2 ? 70 : 112); return `${q.x},${q.y}`; }).join(' ')} fill="none" stroke={dial.gemLight} strokeOpacity="0.16" strokeWidth="1.2" />
          {Array.from({ length: 12 }, (_, k) => {
            const p = polar(k * 30 + 15, 116);
            return (
              <g key={k} transform={`translate(${p.x} ${p.y}) rotate(${k * 30 + 15})`}>
                <path d="M0 -9 L6 -3 L6 4 L0 9 L-6 4 L-6 -3 Z" fill={dial.gem} opacity="0.55" stroke={dial.rimLight} strokeOpacity="0.6" strokeWidth="0.8" />
                <path d="M0 -9 L0 9 M-6 -3 L6 4 M6 -3 L-6 4" stroke="#fff" strokeOpacity="0.25" strokeWidth="0.6" />
                <circle className="twinkle" style={{ animationDelay: `${k * 0.25}s` }} cx="-2" cy="-4" r="1.3" fill="#fff" />
              </g>
            );
          })}
          <circle cx={C} cy={C} r={60} fill="none" stroke={dial.gemLight} strokeOpacity="0.2" strokeDasharray="1 4" />
        </g>
      );
    case 'ruby': {
      const oct = (r: number) => Array.from({ length: 8 }, (_, k) => { const q = polar(k * 45 + 22.5, r); return `${q.x},${q.y}`; }).join(' ');
      return (
        <g>
          <defs>
            <radialGradient id="ruby-core" cx="45%" cy="40%"><stop offset="0%" stopColor="#ffb0c0" stopOpacity="0.8" /><stop offset="55%" stopColor="#c8143a" stopOpacity="0.5" /><stop offset="100%" stopColor="#4a0010" stopOpacity="0.1" /></radialGradient>
          </defs>
          {Array.from({ length: 16 }, (_, k) => {
            const a = polar(k * 22.5, 66); const b = polar(k * 22.5 + 11, 118); const c = polar(k * 22.5 - 11, 118);
            return <path key={k} d={`M${a.x} ${a.y} Q ${b.x} ${b.y} ${polar(k * 22.5, 128).x} ${polar(k * 22.5, 128).y} Q ${c.x} ${c.y} ${a.x} ${a.y}`} fill="none" stroke={dial.rimLight} strokeOpacity="0.22" strokeWidth="1" />;
          })}
          <g className="sun-pulse">
            <polygon points={oct(58)} fill="url(#ruby-core)" stroke={dial.rim} strokeOpacity="0.6" strokeWidth="1.5" />
            <polygon points={oct(34)} fill="none" stroke="#ffd0da" strokeOpacity="0.35" />
            {Array.from({ length: 8 }, (_, k) => { const a = polar(k * 45 + 22.5, 34); const b = polar(k * 45 + 22.5, 58); return <line key={k} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#ffd0da" strokeOpacity="0.3" />; })}
          </g>
          {ticks}
        </g>
      );
    }
    case 'skyclock':
      return (
        <g>
          <defs>
            <linearGradient id="brass-sky" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#fff0c0" stopOpacity="0.55" /><stop offset="50%" stopColor="#c8923a" stopOpacity="0.45" /><stop offset="100%" stopColor="#6b4316" stopOpacity="0.5" /></linearGradient>
          </defs>
          {/* hintere Ebene */}
          {[[118, 128, 58, 18, 'gear-spin'], [290, 150, 46, 14, 'gear-spin-rev'], [150, 300, 50, 16, 'gear-spin-rev']].map(([cx, cy, r, t, cls], k) => (
            <path key={k} className={cls as string} style={{ animationDuration: '50s' }} d={gearPath(cx as number, cy as number, r as number, t as number)} fill="none" stroke={dial.rimLight} strokeOpacity="0.14" strokeWidth="3" />
          ))}
          {/* mittlere Ebene */}
          {[[200, 200, 70, 20, 'gear-spin'], [272, 268, 32, 11, 'gear-spin-rev'], [124, 210, 26, 9, 'gear-spin-rev']].map(([cx, cy, r, t, cls], k) => (
            <path key={k} className={cls as string} d={gearPath(cx as number, cy as number, r as number, t as number)} fill="url(#brass-sky)" fillRule="evenodd" stroke={dial.rim} strokeOpacity="0.5" strokeWidth="1" />
          ))}
          {/* vordere Ebene: kleine schnelle Räder */}
          {[[250, 110, 16, 8], [96, 262, 14, 7], [306, 214, 12, 7]].map(([cx, cy, r, t], k) => (
            <path key={k} className={k % 2 ? 'gear-spin' : 'gear-spin-rev'} style={{ animationDuration: '9s' }} d={gearPath(cx, cy, r, t)} fill={dial.rim} fillOpacity="0.55" fillRule="evenodd" stroke={dial.rimLight} strokeOpacity="0.6" />
          ))}
          {/* Pendel mit Kristall */}
          <g className="pendulum">
            <line x1={C} y1={C} x2={C} y2={C + 118} stroke={dial.rimLight} strokeOpacity="0.5" strokeWidth="2" />
            <path d={`M${C} ${C + 108} l9 12 l-9 16 l-9 -16 Z`} fill="#9fd8ff" fillOpacity="0.7" stroke={dial.rimLight} strokeWidth="1" />
          </g>
          {/* Dampfschwaden */}
          {[0, 1, 2].map((k) => <circle key={k} className="steam" style={{ animationDelay: `${k * 1.3}s` }} cx={258 + k * 6} cy={96} r={7} fill="#fff" />)}
          {Array.from({ length: 24 }, (_, k) => { const q = polar(k * 15, 181); return <circle key={k} cx={q.x} cy={q.y} r="1.6" fill={dial.rimLight} opacity="0.7" />; })}
          {ticks}
        </g>
      );
    case 'chronosphere': {
      const roman = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
      const constel = [[[-20, -40], [0, -52], [18, -38], [30, -50]], [[-44, 10], [-30, 26], [-40, 40]], [[34, 14], [46, 30], [28, 42], [40, 54]]];
      return (
        <g>
          <defs>
            <radialGradient id="chrono-core"><stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" /><stop offset="35%" stopColor="#ffe08a" stopOpacity="0.55" /><stop offset="100%" stopColor="#6a3cff" stopOpacity="0" /></radialGradient>
          </defs>
          {/* Sternenstaub */}
          {Array.from({ length: 40 }, (_, k) => { const p = polar(k * 137.5, 20 + ((k * 53) % 150)); return <circle key={k} className="twinkle" style={{ animationDelay: `${(k % 8) * 0.3}s` }} cx={p.x} cy={p.y} r={k % 6 === 0 ? 1.4 : 0.7} fill="#fff" />; })}
          {/* Ring 1: römische Ziffern */}
          <g className="spin-slow" style={{ animationDuration: '120s' }}>
            <circle cx={C} cy={C} r={170} fill="none" stroke={dial.rim} strokeOpacity="0.5" />
            {roman.map((r, k) => { const q = polar(k * 30, 170); return <text key={k} x={q.x} y={q.y + 3} textAnchor="middle" fontSize="9" fontFamily="Georgia, serif" fill={dial.rimLight} opacity="0.75" transform={`rotate(${k * 30} ${q.x} ${q.y})`}>{r}</text>; })}
          </g>
          {/* Ring 2: leuchtende Runen */}
          <g className="spin-rev" style={{ animationDuration: '70s' }}>
            <circle cx={C} cy={C} r={124} fill="none" stroke="#9ff2ff" strokeOpacity="0.3" strokeWidth="9" />
            {Array.from({ length: 18 }, (_, k) => { const q = polar(k * 20, 124); return <path key={k} className="rune-glow" style={{ animationDelay: `${(k % 6) * 0.25}s` }} d={['M-3 -3 L3 3 M-3 3 L0 -3', 'M-3 -3 L-3 3 L3 0', 'M0 -3 L0 3 M-3 -1 L3 1', 'M-3 3 L0 -3 L3 3'][k % 4]} transform={`translate(${q.x} ${q.y}) rotate(${k * 20})`} stroke="#c8f7ff" strokeWidth="1.3" fill="none" />; })}
          </g>
          {/* Ring 3: Zahnkranz */}
          <g className="spin-slow" style={{ animationDuration: '45s' }}>
            <path d={gearPath(C, C, 100, 36)} fill="none" stroke={dial.rim} strokeOpacity="0.55" strokeWidth="1.5" fillRule="evenodd" />
          </g>
          {/* Ring 4: Sternbilder */}
          <g className="spin-rev" style={{ animationDuration: '90s' }}>
            <circle cx={C} cy={C} r={76} fill="none" stroke={dial.trail} strokeOpacity="0.25" strokeDasharray="2 4" />
            {constel.map((pts, k) => (
              <g key={k}>
                <polyline points={pts.map(([x, y]) => `${C + x},${C + y}`).join(' ')} fill="none" stroke="#ffe08a" strokeOpacity="0.45" strokeWidth="0.8" />
                {pts.map(([x, y], j) => <circle key={j} className="twinkle" style={{ animationDelay: `${j * 0.4}s` }} cx={C + x} cy={C + y} r="1.8" fill="#fff8d0" />)}
              </g>
            ))}
          </g>
          {/* kleine Zahnräder zwischen den Ringen */}
          {[45, 135, 225, 315].map((a, k) => { const q = polar(a, 146); return <path key={a} className={k % 2 ? 'gear-spin' : 'gear-spin-rev'} style={{ animationDuration: '12s' }} d={gearPath(q.x, q.y, 11, 8)} fill={dial.rim} fillOpacity="0.5" fillRule="evenodd" stroke={dial.rimLight} strokeOpacity="0.7" />; })}
          {/* Armillarsphäre im Zentrum */}
          <g className="orbit" style={{ animationDuration: '16s' }}><ellipse cx={C} cy={C} rx={46} ry={16} fill="none" stroke="#ffe08a" strokeOpacity="0.5" /></g>
          <g className="orbit" style={{ animationDuration: '22s', animationDirection: 'reverse' }}><ellipse cx={C} cy={C} rx={16} ry={46} fill="none" stroke="#9ff2ff" strokeOpacity="0.45" /></g>
          <circle className="sun-pulse" cx={C} cy={C} r={44} fill="url(#chrono-core)" />
          {ticks}
        </g>
      );
    }
    case 'aether':
      return (
        <g>
          {ticks}
          <g className="spin-slow"><circle cx={C} cy={C} r={112} fill="none" stroke={dial.glow} strokeOpacity="0.45" strokeDasharray="14 8 2 8" strokeWidth="2" /></g>
          <g className="spin-rev"><circle cx={C} cy={C} r={92} fill="none" stroke={dial.trail} strokeOpacity="0.45" strokeDasharray="3 10" strokeWidth="3" /></g>
          <g className="spin-slow">
            {Array.from({ length: 6 }, (_, k) => {
              const p = polar(k * 60 + 30, 60);
              return <path key={k} className="float" style={{ animationDelay: `${k * 0.5}s` }} d={`M${p.x} ${p.y - 10} l6 10 l-6 10 l-6 -10 Z`} fill={dial.gem} opacity="0.55" />;
            })}
          </g>
        </g>
      );
  }
}

/** Großmeister-Hindernis: Uhrwerk-Propeller mit 3 Armen, fährt aus dem Zentrum aus und rastet alle 10 s weiter */
function Propeller({ n, step, visible, discR, dial, uid }: { n: number; step: number; visible: boolean; discR: number; dial: DialTheme; uid: string }) {
  if (!visible) return null;
  const teeth = (r: number, count: number, depth: number) => {
    const pts: string[] = [];
    for (let k = 0; k < count * 2; k++) {
      const a = (k / (count * 2)) * Math.PI * 2;
      const rr = k % 2 === 0 ? r : r - depth;
      pts.push(`${(Math.cos(a) * rr).toFixed(2)},${(Math.sin(a) * rr).toFixed(2)}`);
    }
    return pts.join(' ');
  };
  return (
    <g className="propeller" pointerEvents="none">
      <defs>
        <linearGradient id={`prop-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fff0c0" />
          <stop offset="40%" stopColor="#c8923a" />
          <stop offset="100%" stopColor="#6b4316" />
        </linearGradient>
        <radialGradient id={`propdisc-${uid}`} cx="40%" cy="35%" r="70%">
          <stop offset="0%" stopColor="#5a4a3a" />
          <stop offset="100%" stopColor="#1e140c" />
        </radialGradient>
      </defs>
      <g className="prop-rot" style={{ transform: `rotate(${(step / n) * 360}deg)`, transformOrigin: `${C}px ${C}px` }}>
        <g className="prop-extend" style={{ transformOrigin: `${C}px ${C}px` }}>
          {[0, 1, 2].map((j) => {
            const deg = (Math.round((j * n) / 3) / n) * 360;
            const end = polar(deg, RING);
            const mid = polar(deg, RING * 0.55);
            return (
              <g key={j}>
                {/* Strebe mit Aussparungen */}
                <line x1={C} y1={C} x2={end.x} y2={end.y} stroke="#3a2510" strokeWidth="15" strokeLinecap="round" opacity="0.6" />
                <line x1={C} y1={C} x2={end.x} y2={end.y} stroke={`url(#prop-${uid})`} strokeWidth="11" strokeLinecap="round" />
                <line x1={C} y1={C} x2={end.x} y2={end.y} stroke="#3a2510" strokeWidth="3" strokeDasharray="10 7" strokeLinecap="round" opacity="0.55" />
                <g transform={`translate(${mid.x} ${mid.y})`}>
                  <polygon points={teeth(9, 8, 3)} fill={`url(#prop-${uid})`} stroke="#3a2510" strokeWidth="1" className="prop-cog" />
                  <circle r="3" fill="#3a2510" />
                </g>
                {/* Abdeckscheibe */}
                <g transform={`translate(${end.x} ${end.y})`}>
                  <polygon points={teeth(discR + 4, 14, 4)} fill={`url(#prop-${uid})`} stroke="#3a2510" strokeWidth="1.2" className="prop-cog" />
                  <circle r={discR} fill={`url(#propdisc-${uid})`} stroke={dial.rimLight} strokeWidth="1.5" />
                  <circle r={discR * 0.62} fill="none" stroke={dial.rim} strokeOpacity="0.7" strokeWidth="1.2" strokeDasharray="2 3" />
                  {[0, 1, 2, 3].map((k) => (
                    <circle key={k} r="1.8" cx={Math.cos((k * Math.PI) / 2 + Math.PI / 4) * discR * 0.8} cy={Math.sin((k * Math.PI) / 2 + Math.PI / 4) * discR * 0.8} fill={dial.rimLight} opacity="0.8" />
                  ))}
                  <text y={discR * 0.28} textAnchor="middle" fontSize={discR * 0.8} fill={dial.rimLight} opacity="0.75">?</text>
                </g>
              </g>
            );
          })}
        </g>
      </g>
      {/* Nabe */}
      <g transform={`translate(${C} ${C})`}>
        <polygon points={teeth(24, 12, 5)} fill={`url(#prop-${uid})`} stroke="#3a2510" strokeWidth="1.2" className="prop-hub" />
        <circle r="13" fill="#2a1a0c" stroke={dial.rimLight} strokeWidth="1.5" />
        <circle r="5" fill={dial.gem} stroke={dial.gemLight} />
      </g>
    </g>
  );
}
