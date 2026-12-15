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

export function ClockFace({ puzzle, path, dialId, handsId, onSelect, onInvalid, hints = [], allowed, spotlight = [], disabled, preview, className }: Props) {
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
            aria-label={`Feld ${i + 1}, Wert ${v}${isUsed ? ', verbraucht' : ''}`}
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
              >{v}</text>
            </g>
          </g>
        );
      })}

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
