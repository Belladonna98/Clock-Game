/** Profilrahmen: gekaufte Rahmen und erspielte Stufen-/Timerush-Rahmen. */
import type { ReactNode } from 'react';
import { tierFamily } from '../game/progression';
import { AvatarArt } from './Avatars';

const C = 60;
const R = 44; // Radius des Rahmens um das Bild (Bild hat r = 40)
const pol = (deg: number, r: number) => {
  const a = ((deg - 90) * Math.PI) / 180;
  return { x: C + r * Math.cos(a), y: C + r * Math.sin(a) };
};

const FAMILY_COLORS: Record<string, [string, string, string]> = {
  rekrut: ['#8fa3c0', '#e6eef8', '#4a5a74'],
  bronze: ['#a8652f', '#f2b37a', '#5a3010'],
  silber: ['#8d99aa', '#ffffff', '#4a5466'],
  gold: ['#c69222', '#fff0a0', '#6a4a08'],
  platin: ['#3fa7a0', '#d6fff8', '#16504c'],
  saphir: ['#2f56c8', '#cfe0ff', '#0d1f5a'],
  smaragd: ['#1f9e6a', '#c9ffe5', '#0a3f28'],
  rubin: ['#c8243e', '#ffd0d8', '#4f0614'],
  diamant: ['#7fb2ff', '#f4f9ff', '#1a3270'],
  meister: ['#8a3fd1', '#f0d6ff', '#3a1060'],
  grossmeister: ['#1c1426', '#ffd76a', '#ffd76a'],
};
export const RANK_COLORS = FAMILY_COLORS;
const ROMAN = ['★', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];

/** Kreis als Aussparung (für evenodd-Füllungen), damit das Profilbild sichtbar bleibt */
const hole = (r: number) => `M${C + r} ${C} A ${r} ${r} 0 1 0 ${C - r} ${C} A ${r} ${r} 0 1 0 ${C + r} ${C} Z`;

function Ring({ id, a, b, width = 6 }: { id: string; a: string; b: string; width?: number }) {
  return (
    <>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor={b} /><stop offset="50%" stopColor={a} /><stop offset="100%" stopColor={b} /></linearGradient>
      </defs>
      <circle cx={C} cy={C} r={R} fill="none" stroke={`url(#${id})`} strokeWidth={width} />
    </>
  );
}

function Badge({ text, fill, light, dark }: { text: string; fill: string; light: string; dark: string }) {
  return (
    <g transform={`translate(${C} ${C + R + 2})`}>
      <path d="M-13 -9 L13 -9 L13 3 L0 12 L-13 3 Z" fill={fill} stroke={light} strokeWidth="1.5" />
      <text y="3" textAnchor="middle" fontSize={text.length > 2 ? 8 : 10} fontWeight="800" fill={dark} fontFamily="Georgia, serif">{text}</text>
    </g>
  );
}

function TierFrame({ tier }: { tier: number }) {
  const fam = tierFamily(tier);
  const rank = tier;
  const [a, b, dark] = FAMILY_COLORS[fam];
  const label = ROMAN[tier];
  const gid = `tf-${tier}`;
  const gemCol = fam === 'saphir' || fam === 'smaragd' || fam === 'rubin' ? b : '#ffffff';
  return (
    <g className={rank === 10 ? 'frame-glow' : ''}>
      {rank >= 9 && (
        <g fill={a} stroke={b} strokeWidth="1">
          <path d="M18 56 C 2 44, 2 26, 8 18 C 12 30, 18 36, 24 40 C 14 30, 14 20, 18 12 C 22 26, 28 34, 30 40 Z" />
          <path d="M102 56 C 118 44, 118 26, 112 18 C 108 30, 102 36, 96 40 C 106 30, 106 20, 102 12 C 98 26, 92 34, 90 40 Z" />
        </g>
      )}
      {rank >= 8 && [-24, 0, 24].map((d) => { const p = pol(d, R + 4); const q = pol(d, R + (d ? 13 : 18)); return <path key={d} d={`M${p.x - 4} ${p.y} L${q.x} ${q.y} L${p.x + 4} ${p.y} Z`} fill={b} stroke={a} strokeWidth="1" />; })}
      {rank >= 3 && [200, 215, 230, 245, 115, 130, 145, 160].map((d) => { const p = pol(d, R + 5); return <ellipse key={d} cx={p.x} cy={p.y} rx="2.5" ry="5" fill={a} transform={`rotate(${d + (d > 180 ? 40 : -40)} ${p.x} ${p.y})`} />; })}
      <Ring id={gid} a={a} b={b} width={rank >= 4 ? 8 : 6} />
      {rank >= 1 && Array.from({ length: 24 }, (_, k) => { const p = pol(k * 15, R); return <circle key={k} cx={p.x} cy={p.y} r="0.9" fill={dark} opacity="0.6" />; })}
      {rank >= 4 && [45, 135, 225, 315].map((d) => { const p = pol(d, R); return <path key={d} d={`M${p.x} ${p.y - 4} l3 4 l-3 4 l-3 -4 Z`} fill={b} stroke={dark} strokeWidth="0.6" />; })}
      {rank >= 5 && [90, 270].map((d) => { const p = pol(d, R); return <g key={d}><circle cx={p.x} cy={p.y} r="5" fill={a} stroke={gemCol} strokeWidth="1.2" /><circle cx={p.x - 1.5} cy={p.y - 1.5} r="1.5" fill="#fff" opacity="0.8" /></g>; })}
      {rank === 10 && <circle cx={C} cy={C} r={R - 5} fill="none" stroke="#ffd76a" strokeOpacity="0.7" strokeWidth="1" />}
      {rank === 10 && <path d={`M${C - 14} 12 L${C - 10} 2 L${C - 4} 9 L${C} 0 L${C + 4} 9 L${C + 10} 2 L${C + 14} 12 Z`} fill="#ffd76a" stroke="#a0521c" strokeWidth="1" />}
      <Badge text={label} fill={a} light={b} dark={dark} />
    </g>
  );
}

function TrFrame({ mode }: { mode: string }) {
  const col = { leicht: ['#4fd18a', '#d8ffe6', '#0f4a2a'], mittel: ['#ff9a2e', '#fff0c8', '#5a2a00'], schwer: ['#e0384f', '#ffd0d8', '#4a0010'] }[mode] ?? ['#888', '#fff', '#222'];
  return (
    <g>
      <Ring id={`trf-${mode}`} a={col[0]} b={col[1]} width={6} />
      {Array.from({ length: 12 }, (_, k) => { const p = pol(k * 30, R); const q = pol(k * 30, R - 5); return <line key={k} x1={p.x} y1={p.y} x2={q.x} y2={q.y} stroke={col[2]} strokeWidth="1.5" />; })}
      {[-1, 1].map((s) => <path key={s} className="bolt-frame" d={`M${C + s * 50} 34 L${C + s * 44} 52 L${C + s * 52} 52 L${C + s * 45} 72`} stroke={col[0]} strokeWidth="3" fill="none" strokeLinejoin="round" />)}
      <g transform={`translate(${C} ${C + R + 2})`}>
        <circle r="10" fill={col[0]} stroke={col[1]} strokeWidth="1.5" />
        <path d="M-4 -6 L4 -6 L0 0 L4 6 L-4 6 L0 0 Z" fill={col[1]} stroke={col[2]} strokeWidth="1" />
      </g>
    </g>
  );
}

function ShopFrame({ id }: { id: string }) {
  switch (id) {
    case 'frame-silberranke':
      return (
        <g>
          <Ring id="fr-silber" a="#aeb8c8" b="#ffffff" width={4} />
          {Array.from({ length: 16 }, (_, k) => { const p = pol(k * 22.5, R + 3); return <ellipse key={k} cx={p.x} cy={p.y} rx="2.4" ry="5" fill="#dfe6f2" stroke="#8d99aa" strokeWidth="0.6" transform={`rotate(${k * 22.5 + 35} ${p.x} ${p.y})`} />; })}
        </g>
      );
    case 'frame-blattgold':
      return (
        <g>
          <Ring id="fr-blattgold" a="#c69222" b="#fff0a0" width={10} />
          {Array.from({ length: 16 }, (_, k) => { const p = pol(k * 22.5, R - 5); const q = pol(k * 22.5, R + 5); return <line key={k} x1={p.x} y1={p.y} x2={q.x} y2={q.y} stroke="#7a5410" strokeWidth="1.2" />; })}
        </g>
      );
    case 'frame-runenring':
      return (
        <g>
          <circle cx={C} cy={C} r={R} fill="none" stroke="#14303a" strokeWidth="10" />
          <g className="frame-spin">
            {Array.from({ length: 12 }, (_, k) => { const p = pol(k * 30, R); return <path key={k} d={['M-3 -3 L3 3 M-3 3 L0 -3', 'M-3 -3 L-3 3 L3 0', 'M0 -3 L0 3 M-3 -1 L3 1'][k % 3]} transform={`translate(${p.x} ${p.y}) rotate(${k * 30})`} stroke="#5cffb5" strokeWidth="1.4" fill="none" />; })}
          </g>
          <circle cx={C} cy={C} r={R + 5} fill="none" stroke="#5cffb5" strokeOpacity="0.5" />
          <circle cx={C} cy={C} r={R - 5} fill="none" stroke="#5cffb5" strokeOpacity="0.5" />
        </g>
      );
    case 'frame-sternkranz':
      return (
        <g>
          <Ring id="fr-stern" a="#3a2a8a" b="#8a7dff" width={6} />
          {Array.from({ length: 12 }, (_, k) => { const p = pol(k * 30, R + 2); return <path key={k} className="twinkle" style={{ animationDelay: `${k * 0.2}s` }} d={`M${p.x} ${p.y - 5} L${p.x + 1.5} ${p.y - 1.5} L${p.x + 5} ${p.y} L${p.x + 1.5} ${p.y + 1.5} L${p.x} ${p.y + 5} L${p.x - 1.5} ${p.y + 1.5} L${p.x - 5} ${p.y} L${p.x - 1.5} ${p.y - 1.5} Z`} fill="#fff3b0" />; })}
        </g>
      );
    case 'frame-kristallkranz':
      return (
        <g className="frame-glow-cyan">
          {Array.from({ length: 14 }, (_, k) => { const d = k * (360 / 14); const p1 = pol(d - 6, R); const p2 = pol(d, R + (k % 2 ? 11 : 16)); const p3 = pol(d + 6, R); return <path key={k} d={`M${p1.x} ${p1.y} L${p2.x} ${p2.y} L${p3.x} ${p3.y} Z`} fill={k % 2 ? '#8ff0ff' : '#c8f7ff'} stroke="#ffffff" strokeWidth="0.6" />; })}
          <Ring id="fr-kristall" a="#5fd6ff" b="#ffffff" width={5} />
        </g>
      );
    case 'frame-phoenix':
      return (
        <g>
          <g className="frame-flicker">
            <path d="M22 70 C 0 60, -2 30, 10 12 C 12 30, 20 38, 26 40 C 16 26, 18 10, 26 0 C 28 20, 34 30, 38 36 Z" fill="#ff7a2e" />
            <path d="M98 70 C 120 60, 122 30, 110 12 C 108 30, 100 38, 94 40 C 104 26, 102 10, 94 0 C 92 20, 86 30, 82 36 Z" fill="#ff7a2e" />
            <path d="M24 64 C 10 56, 8 36, 14 26 C 18 38, 24 44, 30 46 Z M96 64 C 110 56, 112 36, 106 26 C 102 38, 96 44, 90 46 Z" fill="#ffd36a" />
          </g>
          <Ring id="fr-phoenix" a="#ff5a3a" b="#ffd36a" width={7} />
          <path d={`M${C} ${C + R - 6} C ${C - 8} ${C + R + 6}, ${C + 8} ${C + R + 6}, ${C} ${C + R + 16} C ${C + 2} ${C + R + 8}, ${C - 6} ${C + R + 6}, ${C} ${C + R - 6} Z`} fill="#ffd36a" />
        </g>
      );
    case 'frame-kompass': {
      const star = Array.from({ length: 32 }, (_, k) => { const p = pol(k * 11.25, k % 8 === 0 ? R + 15 : k % 4 === 0 ? R + 10 : k % 2 === 0 ? R + 5 : R + 1); return `${p.x},${p.y}`; }).join(' ');
      return (
        <g>
          <path d={`M${star.split(' ').join(' L')} Z ${hole(R - 1)}`} fillRule="evenodd" fill="#e8d6a8" stroke="#6a4a1a" strokeWidth="0.8" />
          <Ring id="fr-kompass" a="#8a5a2a" b="#e8c27a" width={6} />
          {['N', 'O', 'S', 'W'].map((l, k) => { const p = pol(k * 90, R); return <text key={l} x={p.x} y={p.y + 2.5} textAnchor="middle" fontSize="7" fontWeight="800" fill={l === 'N' ? '#b8202e' : '#3a2410'} fontFamily="Georgia, serif">{l}</text>; })}
        </g>
      );
    }
    case 'frame-edelstein':
      return (
        <g>
          <Ring id="fr-edel" a="#b8862f" b="#fff0b0" width={8} />
          {Array.from({ length: 24 }, (_, k) => { const p = pol(k * 15 + 7.5, R); return <circle key={k} cx={p.x} cy={p.y} r="0.9" fill="#6a4a08" />; })}
          {[['#2f56c8', '#cfe0ff'], ['#1f9e6a', '#c9ffe5'], ['#c8243e', '#ffd0d8']].flatMap(([a, b], j) => [0, 1].map((h) => {
            const d = j * 120 + h * 60 + 30; const p = pol(d, R);
            return (
              <g key={`${j}-${h}`} transform={`translate(${p.x} ${p.y}) rotate(${d})`} className="twinkle" style={{ animationDelay: `${(j * 2 + h) * 0.3}s` }}>
                <path d="M0 -7 L5 -2 L5 3 L0 7 L-5 3 L-5 -2 Z" fill={a} stroke="#fff0b0" strokeWidth="1" />
                <path d="M0 -7 L0 7 M-5 -2 L5 3" stroke={b} strokeOpacity="0.6" strokeWidth="0.6" />
              </g>
            );
          }))}
          {[0, 120, 240].map((d) => { const p = pol(d, R + 4); return <path key={d} d={`M${p.x} ${p.y - 5} l4 5 l-4 5 l-4 -5 Z`} fill="#fff0b0" stroke="#8a6a1a" strokeWidth="0.6" />; })}
        </g>
      );
    case 'frame-uhrwerk': {
      const gear = (cx: number, cy: number, r: number, t: number) => {
        const pts: string[] = [];
        for (let i = 0; i < t * 4; i++) { const an = (i / (t * 4)) * Math.PI * 2; const rr = i % 4 === 1 || i % 4 === 2 ? r : r * 0.8; pts.push(`${(cx + rr * Math.cos(an)).toFixed(1)},${(cy + rr * Math.sin(an)).toFixed(1)}`); }
        return `M${pts.join(' L')} Z`;
      };
      return (
        <g>
          <defs>
            <linearGradient id="fr-uw-b" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#fff0c0" /><stop offset="50%" stopColor="#c8923a" /><stop offset="100%" stopColor="#6b4316" /></linearGradient>
          </defs>
          <g className="frame-spin" style={{ animationDuration: '24s' }}><path d={`${gear(C, C, R + 8, 30)} ${hole(R - 1)}`} fillRule="evenodd" fill="url(#fr-uw-b)" stroke="#3a2410" strokeWidth="0.8" /></g>
          <circle cx={C} cy={C} r={R + 1} fill="none" stroke="#2a1a0c" strokeWidth="5" />
          {[[22, 26, 11, 9, 'frame-spin-rev'], [98, 26, 11, 9, 'frame-spin-rev'], [16, 84, 8, 7, 'frame-spin']].map(([cx, cy, r, t, cls], k) => (
            <g key={k} className={cls as string} style={{ transformOrigin: `${cx}px ${cy}px`, animationDuration: '6s' }}>
              <path d={gear(cx as number, cy as number, r as number, t as number)} fill="url(#fr-uw-b)" stroke="#3a2410" strokeWidth="0.8" />
              <circle cx={cx as number} cy={cy as number} r="2" fill="#3a2410" />
            </g>
          ))}
          <g className="frame-pendulum" style={{ transformOrigin: `${C}px ${C + R}px` }}>
            <line x1={C} y1={C + R} x2={C} y2={C + R + 12} stroke="#c8923a" strokeWidth="1.5" />
            <path d={`M${C} ${C + R + 10} l5 5 l-5 6 l-5 -6 Z`} fill="#9fd8ff" stroke="#fff0c0" strokeWidth="0.8" />
          </g>
          <Ring id="fr-uw" a="#c8923a" b="#fff0c0" width={3} />
        </g>
      );
    }
    case 'frame-zeitkreis': {
      // Legenden-Belohnung: rotierender Ring aus Runen und Ziffern, Ouroboros-Drache, goldene Akzente
      const roman = ['XII', 'III', 'VI', 'IX'];
      const body = Array.from({ length: 41 }, (_, k) => { const p = pol(k * 8.5 + 20, R + 9); return `${p.x.toFixed(1)},${p.y.toFixed(1)}`; }).join(' ');
      const head = pol(368, R + 9);
      const tail = pol(20, R + 9);
      return (
        <g className="frame-glow">
          <defs>
            <linearGradient id="fr-ouro" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#fff4c8" /><stop offset="45%" stopColor="#e6b84a" /><stop offset="100%" stopColor="#7a4a10" /></linearGradient>
          </defs>
          <circle cx={C} cy={C} r={R + 9} fill="none" stroke="#ffe08a" strokeOpacity="0.2" strokeWidth="12" />
          <g className="frame-spin" style={{ animationDuration: '30s' }}>
            {/* Ouroboros: Körper mit Schuppen, Kopf beißt in den Schwanz */}
            <polyline points={body} fill="none" stroke="#5a3408" strokeWidth="7.5" strokeLinecap="round" />
            <polyline points={body} fill="none" stroke="url(#fr-ouro)" strokeWidth="5.5" strokeLinecap="round" />
            <polyline points={body} fill="none" stroke="#7a4a10" strokeWidth="1" strokeDasharray="1.5 3" />
            <path d={`M${tail.x} ${tail.y} l-3 -6 l3 2 l2 -5 Z`} fill="#e6b84a" stroke="#5a3408" strokeWidth="0.6" />
            <g transform={`translate(${head.x} ${head.y}) rotate(8)`}>
              <path d="M-7 -5 C -2 -8, 6 -6, 8 0 C 6 6, -2 8, -7 5 Z" fill="url(#fr-ouro)" stroke="#5a3408" strokeWidth="0.8" />
              <path d="M-4 -6 l-4 -5 l6 3 Z" fill="#e6b84a" stroke="#5a3408" strokeWidth="0.5" />
              <circle cx="2" cy="-2" r="1.3" fill="#ff3a5a" />
            </g>
          </g>
          <g className="frame-spin-rev" style={{ animationDuration: '18s' }}>
            <circle cx={C} cy={C} r={R + 1} fill="none" stroke="#1a0b3e" strokeWidth="6" />
            {Array.from({ length: 12 }, (_, k) => {
              const p = pol(k * 30 + 15, R + 1);
              return <path key={k} className="rune-glow" d={['M-2 -2 L2 2 M-2 2 L0 -2', 'M-2 -2 L-2 2 L2 0', 'M0 -2 L0 2 M-2 -1 L2 1'][k % 3]} transform={`translate(${p.x} ${p.y}) rotate(${k * 30 + 15})`} stroke="#9ff2ff" strokeWidth="1" fill="none" />;
            })}
            {roman.map((r, k) => { const p = pol(k * 90, R + 1); return <text key={r} x={p.x} y={p.y + 2} textAnchor="middle" fontSize="5.5" fontWeight="700" fill="#ffe08a" fontFamily="Georgia, serif" transform={`rotate(${k * 90} ${p.x} ${p.y})`}>{r}</text>; })}
          </g>
          <circle cx={C} cy={C} r={R - 3} fill="none" stroke="#ffe08a" strokeWidth="1.2" />
        </g>
      );
    }
    default:
      return <Ring id="fr-schlicht" a="#c69222" b="#fff0a0" width={4} />;
  }
}

export function FrameArt({ id }: { id: string }): ReactNode {
  if (id.startsWith('frame-stufe-')) return <TierFrame tier={Number(id.slice('frame-stufe-'.length))} />;
  if (id.startsWith('frame-tr-')) return <TrFrame mode={id.slice('frame-tr-'.length)} />;
  return <ShopFrame id={id} />;
}

/** Profilbild: Avatar im Rahmen. */
export function ProfilePicture({ avatarId, frameId, size = 56 }: { avatarId: string; frameId: string; size?: number }) {
  const inner = (size * 80) / 120;
  return (
    <div className="profile-pic" style={{ width: size, height: size }}>
      <div className="profile-pic-avatar" style={{ width: inner, height: inner }}><AvatarArt id={avatarId} size={inner} /></div>
      <svg viewBox="0 0 120 120" width={size} height={size} className="profile-pic-frame" aria-hidden>
        <FrameArt id={frameId} />
      </svg>
    </div>
  );
}
