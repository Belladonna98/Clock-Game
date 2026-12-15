/** Profilrahmen: gekaufte Rahmen und erspielte Stufen-/Timerush-Rahmen. */
import type { ReactNode } from 'react';
import { TIER_NAMES, tierFamily } from '../game/progression';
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
  diamant: ['#4c7be6', '#e0ecff', '#1a3270'],
  meister: ['#8a3fd1', '#f0d6ff', '#3a1060'],
  grossmeister: ['#d6364f', '#ffd76a', '#5a0a1a'],
};
const RANK = ['rekrut', 'bronze', 'silber', 'gold', 'platin', 'diamant', 'meister', 'grossmeister'];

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
  const rank = RANK.indexOf(fam);
  const [a, b, dark] = FAMILY_COLORS[fam];
  const roman = TIER_NAMES[tier].split(' ')[1];
  const label = roman ?? (fam === 'grossmeister' ? 'GM' : tier === 0 ? '★' : '★★');
  const gid = `tf-${tier}`;
  return (
    <g className={rank === 7 ? 'frame-glow' : ''}>
      {rank >= 6 && (
        <g fill={a} stroke={b} strokeWidth="1">
          <path d="M18 56 C 2 44, 2 26, 8 18 C 12 30, 18 36, 24 40 C 14 30, 14 20, 18 12 C 22 26, 28 34, 30 40 Z" />
          <path d="M102 56 C 118 44, 118 26, 112 18 C 108 30, 102 36, 96 40 C 106 30, 106 20, 102 12 C 98 26, 92 34, 90 40 Z" />
        </g>
      )}
      {rank >= 5 && [-24, 0, 24].map((d) => { const p = pol(d, R + 4); const q = pol(d, R + (d ? 13 : 18)); return <path key={d} d={`M${p.x - 4} ${p.y} L${q.x} ${q.y} L${p.x + 4} ${p.y} Z`} fill={b} stroke={a} strokeWidth="1" />; })}
      {rank >= 3 && [200, 215, 230, 245, 115, 130, 145, 160].map((d) => { const p = pol(d, R + 5); return <ellipse key={d} cx={p.x} cy={p.y} rx="2.5" ry="5" fill={a} transform={`rotate(${d + (d > 180 ? 40 : -40)} ${p.x} ${p.y})`} />; })}
      <Ring id={gid} a={a} b={b} width={rank >= 4 ? 8 : 6} />
      {rank >= 1 && Array.from({ length: 24 }, (_, k) => { const p = pol(k * 15, R); return <circle key={k} cx={p.x} cy={p.y} r="0.9" fill={dark} opacity="0.6" />; })}
      {rank >= 4 && [45, 135, 225, 315].map((d) => { const p = pol(d, R); return <path key={d} d={`M${p.x} ${p.y - 4} l3 4 l-3 4 l-3 -4 Z`} fill={b} stroke={dark} strokeWidth="0.6" />; })}
      {rank === 7 && <path d={`M${C - 14} 12 L${C - 10} 2 L${C - 4} 9 L${C} 0 L${C + 4} 9 L${C + 10} 2 L${C + 14} 12 Z`} fill="#ffd76a" stroke="#a0521c" strokeWidth="1" />}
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
    case 'frame-zeitkreis':
      return (
        <g className="frame-glow">
          <circle cx={C} cy={C} r={R + 10} fill="none" stroke="#ff9be6" strokeOpacity="0.25" strokeWidth="8" />
          <g className="frame-spin"><circle cx={C} cy={C} r={R + 8} fill="none" stroke="#ff9be6" strokeWidth="2" strokeDasharray="10 5 2 5" /></g>
          <g className="frame-spin-rev"><circle cx={C} cy={C} r={R + 3} fill="none" stroke="#7ff2ff" strokeWidth="2.5" strokeDasharray="3 6" /></g>
          <Ring id="fr-zeit" a="#ffd76a" b="#fff6d8" width={4} />
          {Array.from({ length: 12 }, (_, k) => { const p = pol(k * 30, R); const q = pol(k * 30, R - 4); return <line key={k} x1={p.x} y1={p.y} x2={q.x} y2={q.y} stroke="#6a4a08" strokeWidth="1.5" />; })}
          <g transform={`translate(${C} ${C - R - 6})`}>
            <circle r="8" fill="#1a0b3e" stroke="#ffd76a" strokeWidth="1.5" />
            <path d="M-3.5 -5 L3.5 -5 L0 0 L3.5 5 L-3.5 5 L0 0 Z" fill="#7ff2ff" />
          </g>
        </g>
      );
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
