import { type ReactNode, useEffect, useMemo } from 'react';
import { audio, type SfxKind } from '../audio/engine';
import { getSave, setSettings, useSave } from '../state/store';
import { bgTheme } from './themes';
import { Pipp, type Mood } from '../art/Mascots';
import { ProfilePicture } from '../art/Frames';
import { useNav } from './nav';

export function sfx(kind: SfxKind, progress = 0) {
  audio.sfx(kind, getSave().equipped.sfx, progress);
}

export function vibrate(pattern: number | number[]) {
  if (getSave().settings.vibration && typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    try { navigator.vibrate(pattern); } catch { /* nicht unterstützt */ }
  }
}

export const fmt = (n: number) => n.toLocaleString('de-DE');

export function Button({ children, onClick, variant = 'primary', disabled, className = '', small }: {
  children: ReactNode; onClick?: () => void; variant?: 'primary' | 'ghost' | 'gold' | 'danger'; disabled?: boolean; className?: string; small?: boolean;
}) {
  return (
    <button
      className={`btn btn-${variant} ${small ? 'btn-small' : ''} ${className}`}
      disabled={disabled}
      onClick={() => { sfx('tap'); onClick?.(); }}
    >{children}</button>
  );
}

export function PointsBadge() {
  const s = useSave();
  return (
    <div className="points" title="Deine Punkte">
      <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden><path d="M10 1 L13 7 L19 10 L13 13 L10 19 L7 13 L1 10 L7 7 Z" fill="#ffd76a" stroke="#fff6d0" strokeWidth="1" /></svg>
      <span>{fmt(s.points)}</span>
    </div>
  );
}

/** Profil oben rechts: Avatar im Rahmen mit Titel. Antippen öffnet das Profil. */
export function ProfileBadge({ size = 44, showTitle = true }: { size?: number; showTitle?: boolean }) {
  const s = useSave();
  const go = useNav();
  return (
    <button className="profile-badge" onClick={() => { sfx('tap'); go({ name: 'profile' }); }} aria-label="Profil öffnen">
      <ProfilePicture avatarId={s.equipped.avatar} frameId={s.equipped.frame} size={size} />
      {showTitle && <span className={`profile-title ${s.title === 'Herr der Zeit' ? 'title-legend' : ''}`}>{s.title}</span>}
    </button>
  );
}

export function TopBar({ title, onBack, right }: { title: ReactNode; onBack?: () => void; right?: ReactNode }) {
  return (
    <header className="topbar">
      {onBack ? <button className="icon-btn" onClick={() => { sfx('tap'); onBack(); }} aria-label="Zurück">‹</button> : <span className="icon-btn ghost" />}
      <h2>{title}</h2>
      <div className="topbar-right">{right ?? <><PointsBadge /><ProfileBadge size={42} /></>}</div>
    </header>
  );
}

export function Modal({ children, onClose, className = '' }: { children: ReactNode; onClose?: () => void; className?: string }) {
  useEffect(() => {
    if (!onClose) return;
    const h = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [onClose]);
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className={`modal ${className}`} onClick={(e) => e.stopPropagation()}>{children}</div>
    </div>
  );
}

export function Speech({ children, mood = 'talk', size = 84 }: { children: ReactNode; mood?: Mood; size?: number }) {
  return (
    <div className="speech">
      <Pipp mood={mood} size={size} className="speech-pipp" />
      <div className="bubble">{children}</div>
    </div>
  );
}

/** Hintergrund mit animierten Partikeln je nach Theme */
export function Background({ id, contained }: { id: string; contained?: boolean }) {
  const t = bgTheme(id);
  const motes = useMemo(() => Array.from({ length: contained ? 10 : 26 }, (_, k) => ({
    left: (k * 37) % 100,
    delay: -((k * 1.7) % 14),
    dur: 10 + ((k * 7) % 12),
    size: 2 + (k % 4),
  })), []);
  return (
    <div className={`bg bg-${t.layer} ${contained ? 'contained' : ''}`} style={{ background: t.css }} aria-hidden>
      {t.layer === 'aurora' && (<><div className="aurora a1" /><div className="aurora a2" /><div className="aurora a3" /></>)}
      {t.layer === 'mist' && (<><div className="mist m1" /><div className="mist m2" /></>)}
      {t.layer === 'vortex' && (
        <svg className="vortex" viewBox="0 0 400 400">
          {[60, 100, 140, 180].map((r, i) => (
            <g key={r} className={i % 2 ? 'spin-rev' : 'spin-slow'} style={{ animationDuration: `${40 + i * 15}s` }}>
              <circle cx="200" cy="200" r={r} fill="none" stroke="#ffd98a" strokeOpacity={0.18 - i * 0.03} strokeWidth="6" strokeDasharray={`${8 + i * 3} ${10 + i * 4}`} />
            </g>
          ))}
        </svg>
      )}
      {t.layer === 'crystals' && (
        <svg className="crystals" viewBox="0 0 400 200" preserveAspectRatio="xMidYMax slice">
          {[[20, 200, 30, 120], [60, 200, 18, 80], [330, 200, 34, 140], [370, 200, 20, 90], [290, 200, 14, 60], [110, 200, 12, 50]].map(([x, y, w, h], k) => (
            <path key={k} className="crystal-glow" style={{ animationDelay: `${k * 0.7}s` }} d={`M${x - w / 2} ${y} L${x - w / 3} ${y - h * 0.75} L${x} ${y - h} L${x + w / 3} ${y - h * 0.75} L${x + w / 2} ${y} Z`} fill="#5fd6ff" fillOpacity="0.25" stroke="#9ff0ff" strokeOpacity="0.6" />
          ))}
        </svg>
      )}
      {t.layer === 'clouds' && (
        <div className="clouds">
          {[0, 1, 2, 3, 4, 5].map((k) => <div key={k} className={`cloud c${k}`} />)}
        </div>
      )}
      {t.layer === 'desert' && (
        <>
          <div className="stars">{Array.from({ length: 40 }, (_, k) => <i key={k} style={{ left: `${(k * 61.8 + k * k * 3.7) % 100}%`, top: `${(k * 23.3 + k * k * 1.9) % 62}%`, animationDelay: `${(k % 7) * 0.5}s` }} />)}</div>
          <div className="shooting" />
          <svg className="dunes" viewBox="0 0 400 160" preserveAspectRatio="none">
            <path d="M0 90 C 80 50, 160 110, 240 80 S 360 60, 400 85 L400 160 L0 160 Z" fill="#8a4f4a" opacity="0.8" />
            <path d="M0 120 C 100 90, 180 140, 280 110 S 380 105, 400 115 L400 160 L0 160 Z" fill="#5a2f3e" />
          </svg>
        </>
      )}
      {t.layer === 'skycity' && (
        <svg className="skycity" viewBox="0 0 400 600" preserveAspectRatio="xMidYMid slice">
          {[[70, 380, 0.9], [300, 300, 1.2], [210, 470, 0.7]].map(([x, y, sc], k) => (
            <g key={k} className="island" style={{ animationDelay: `${k * 1.3}s` }} transform={`translate(${x} ${y}) scale(${sc})`}>
              <path d="M-60 0 L60 0 L35 30 L10 70 L-15 40 L-40 25 Z" fill="#6a4a5a" />
              <path d="M-60 0 L60 0 L58 -6 L-58 -6 Z" fill="#7fb87a" />
              <rect x="-30" y="-50" width="16" height="44" fill="#f3e6d0" />
              <path d="M-34 -50 L-22 -70 L-10 -50 Z" fill="#c05a5a" />
              <rect x="0" y="-80" width="20" height="74" fill="#efe0c8" />
              <path d="M-4 -80 L10 -108 L24 -80 Z" fill="#4a6fb8" />
              <rect x="30" y="-36" width="14" height="30" fill="#f3e6d0" />
            </g>
          ))}
          <g className="airship">
            <ellipse cx="0" cy="0" rx="34" ry="12" fill="#c9a14a" />
            <path d="M-10 10 L14 10 L10 20 L-6 20 Z" fill="#6a3f2a" />
            <path d="M-36 0 L-48 -10 L-48 10 Z" fill="#b5523e" />
          </g>
        </svg>
      )}
      {t.layer === 'core' && (
        <div className="core">
          <div className="core-rays" />
          <svg className="core-crystal" viewBox="0 0 100 160">
            <defs>
              <linearGradient id="core-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#ffffff" /><stop offset="40%" stopColor="#8ff0ff" /><stop offset="100%" stopColor="#3a6fe0" /></linearGradient>
            </defs>
            <path d="M50 0 L90 50 L70 150 L30 150 L10 50 Z" fill="url(#core-g)" opacity="0.85" />
            <path d="M50 0 L90 50 L50 70 Z" fill="#fff" opacity="0.4" />
            <path d="M50 70 L70 150 L30 150 Z" fill="#1d3f9e" opacity="0.4" />
          </svg>
        </div>
      )}
      {t.layer === 'gemmine' && (
        <svg className="scene-svg" viewBox="0 0 400 600" preserveAspectRatio="xMidYMax slice">
          <defs>
            {[['gm-s', '#cfe0ff', '#2f56c8'], ['gm-e', '#c9ffe5', '#1f9e6a'], ['gm-r', '#ffd0d8', '#c8243e']].map(([id, a, b]) => (
              <linearGradient key={id} id={id} x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor={a} /><stop offset="100%" stopColor={b} /></linearGradient>
            ))}
          </defs>
          {/* Stollen mit Holzbalken */}
          <path d="M40 600 L40 160 L360 160 L360 600" fill="none" stroke="#5a3a20" strokeWidth="18" />
          <path d="M30 170 L370 170" stroke="#7a5230" strokeWidth="14" />
          {[110, 290].map((x, k) => (
            <g key={x} className="lantern" style={{ animationDelay: `${k * 0.8}s`, transformOrigin: `${x}px 177px` }}>
              <line x1={x} y1="177" x2={x} y2="215" stroke="#3a2a1a" strokeWidth="2" />
              <rect x={x - 8} y="215" width="16" height="22" rx="3" fill="#ffcf6a" stroke="#5a3a20" strokeWidth="2" />
              <circle cx={x} cy="226" r="26" fill="#ffcf6a" opacity="0.18" />
            </g>
          ))}
          {/* Edelsteinadern in drei Farben */}
          {[[30, 600, 40, 170, 'gm-s'], [80, 600, 26, 110, 'gm-s'], [130, 600, 18, 70, 'gm-e'], [175, 600, 30, 120, 'gm-e'], [225, 600, 22, 85, 'gm-e'],
            [270, 600, 34, 150, 'gm-r'], [320, 600, 24, 100, 'gm-r'], [370, 600, 40, 180, 'gm-s'], [12, 420, 14, 50, 'gm-r'], [390, 380, 16, 60, 'gm-e']].map(([x, y, w, h, g], k) => (
            <g key={k} className="crystal-glow" style={{ animationDelay: `${k * 0.45}s` }}>
              <path d={`M${x as number - (w as number) / 2} ${y} L${x as number - (w as number) / 3} ${y as number - (h as number) * 0.75} L${x} ${y as number - (h as number)} L${x as number + (w as number) / 3} ${y as number - (h as number) * 0.75} L${x as number + (w as number) / 2} ${y} Z`} fill={`url(#${g})`} fillOpacity="0.75" stroke="#fff" strokeOpacity="0.4" />
              <path d={`M${x} ${y as number - (h as number)} L${x as number + (w as number) / 3} ${y as number - (h as number) * 0.75} L${x} ${y} Z`} fill="#fff" opacity="0.15" />
            </g>
          ))}
          <path d="M0 600 L0 560 C 80 540, 160 575, 240 555 S 360 545, 400 560 L400 600 Z" fill="#1a1016" />
        </svg>
      )}
      {t.layer === 'skyport' && (
        <svg className="scene-svg" viewBox="0 0 400 600" preserveAspectRatio="xMidYMax slice">
          {/* ferne Wolkenbank */}
          {[0, 1].map((k) => <ellipse key={k} className="drift" style={{ animationDelay: `${-k * 20}s` }} cx={120 + k * 200} cy={330 + k * 20} rx={160} ry={26} fill="#fff4e0" opacity="0.35" />)}
          {/* entfernte Luftschiffe */}
          <g className="airship-far" style={{ animationDuration: '70s' }}><Airship x={0} y={150} s={0.45} /></g>
          <g className="airship-far" style={{ animationDuration: '50s', animationDelay: '-25s' }}><Airship x={0} y={230} s={0.7} /></g>
          {/* Steg mit Laternen */}
          <path d="M0 470 L400 470 L400 486 L0 486 Z" fill="#6a4228" />
          {[20, 110, 200, 290, 380].map((x) => <rect key={x} x={x - 5} y="486" width="10" height="114" fill="#4a2c18" />)}
          {[70, 250].map((x, k) => (
            <g key={x}>
              <rect x={x - 3} y="380" width="6" height="90" fill="#3a2414" />
              <g className="lantern" style={{ animationDelay: `${k * 1.1}s`, transformOrigin: `${x}px 380px` }}>
                <line x1={x} y1="380" x2={x + 16} y2="380" stroke="#3a2414" strokeWidth="3" />
                <rect x={x + 10} y="384" width="12" height="16" rx="2" fill="#ffd27a" stroke="#3a2414" strokeWidth="1.5" />
                <circle cx={x + 16} cy="392" r="20" fill="#ffd27a" opacity="0.2" />
              </g>
            </g>
          ))}
          {/* angelegtes Luftschiff */}
          <g className="island"><Airship x={300} y={400} s={1.25} /></g>
          <path d="M0 600 L0 520 C 120 500, 260 540, 400 515 L400 600 Z" fill="#f6d0a0" opacity="0.5" />
        </svg>
      )}
      {t.layer === 'starclock' && (
        <svg className="scene-svg" viewBox="0 0 400 600" preserveAspectRatio="xMidYMid slice">
          <defs>
            <radialGradient id="sc-neb1"><stop offset="0%" stopColor="#8a5cff" stopOpacity="0.45" /><stop offset="100%" stopColor="#8a5cff" stopOpacity="0" /></radialGradient>
            <radialGradient id="sc-neb2"><stop offset="0%" stopColor="#3ad0ff" stopOpacity="0.35" /><stop offset="100%" stopColor="#3ad0ff" stopOpacity="0" /></radialGradient>
            <linearGradient id="sc-brass" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#fff0c0" /><stop offset="50%" stopColor="#c8923a" /><stop offset="100%" stopColor="#6b4316" /></linearGradient>
          </defs>
          <circle cx="90" cy="140" r="160" fill="url(#sc-neb1)" />
          <circle cx="330" cy="470" r="180" fill="url(#sc-neb2)" />
          {Array.from({ length: 70 }, (_, k) => <circle key={k} className="twinkle-bg" style={{ animationDelay: `${(k % 9) * 0.4}s` }} cx={(k * 61.8 + k * k * 3.1) % 400} cy={(k * 37.7 + k * k * 1.3) % 600} r={k % 9 === 0 ? 1.6 : 0.8} fill="#fff" />)}
          {/* Ebene 3 (weit weg): große, blasse Räder */}
          {[[60, 470, 130, 30, 1], [350, 120, 110, 26, -1]].map(([cx, cy, r, t, d], k) => (
            <g key={k} className="bg-gear" style={{ animationDuration: '160s', animationDirection: d > 0 ? 'normal' : 'reverse', transformOrigin: `${cx}px ${cy}px` }}>
              <path d={bgGear(cx, cy, r, t)} fill="none" stroke="#c8a8ff" strokeOpacity="0.14" strokeWidth="4" fillRule="evenodd" />
            </g>
          ))}
          {/* Ebene 2: Zifferring des Sternenuhrwerks */}
          <g className="bg-gear" style={{ animationDuration: '240s', transformOrigin: '200px 300px' }}>
            <circle cx="200" cy="300" r="170" fill="none" stroke="#ffe08a" strokeOpacity="0.22" strokeWidth="2" />
            <circle cx="200" cy="300" r="150" fill="none" stroke="#ffe08a" strokeOpacity="0.12" strokeWidth="14" />
            {['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].map((r, k) => {
              const a = (k / 12) * Math.PI * 2 - Math.PI / 2;
              const x = 200 + Math.cos(a) * 150; const y = 300 + Math.sin(a) * 150;
              return <text key={r} x={x} y={y + 4} textAnchor="middle" fontSize="12" fontFamily="Georgia, serif" fill="#ffe08a" opacity="0.4" transform={`rotate(${k * 30} ${x} ${y})`}>{r}</text>;
            })}
          </g>
          {/* Ebene 1 (nah): Messingräder, die ineinandergreifen */}
          {[[200, 300, 70, 20, 1, '50s'], [300, 380, 42, 12, -1, '30s'], [110, 220, 36, 10, -1, '26s'], [140, 420, 26, 8, 1, '18s'], [290, 200, 22, 7, 1, '15s']].map(([cx, cy, r, t, d, dur], k) => (
            <g key={k} className="bg-gear" style={{ animationDuration: dur as string, animationDirection: (d as number) > 0 ? 'normal' : 'reverse', transformOrigin: `${cx}px ${cy}px` }}>
              <path d={bgGear(cx as number, cy as number, r as number, t as number)} fill="url(#sc-brass)" fillOpacity={0.22 + k * 0.03} fillRule="evenodd" stroke="#ffe08a" strokeOpacity="0.4" />
            </g>
          ))}
          {/* Sternbilder */}
          {[[[40, 60], [70, 40], [100, 70], [130, 55]], [[260, 520], [290, 545], [330, 530], [360, 560]], [[320, 300], [345, 280], [370, 310]]].map((pts, k) => (
            <g key={k}>
              <polyline points={pts.map((p) => p.join(',')).join(' ')} fill="none" stroke="#fff3c0" strokeOpacity="0.3" />
              {pts.map(([x, y], j) => <circle key={j} className="twinkle-bg" style={{ animationDelay: `${j * 0.5}s` }} cx={x} cy={y} r="2" fill="#fff8d0" />)}
            </g>
          ))}
        </svg>
      )}
      <div className="motes">
        {motes.map((m, k) => (
          <span key={k} className={`mote ${t.layer === 'embers' ? 'ember' : ''}`} style={{ left: `${m.left}%`, animationDelay: `${m.delay}s`, animationDuration: `${m.dur}s`, width: m.size, height: m.size, background: t.moteColor }} />
        ))}
      </div>
    </div>
  );
}

export function RarityBadge({ rarity, label }: { rarity: string; label: string }) {
  return <span className={`rarity rarity-${rarity}`}>{label}</span>;
}

/** Lautstärkeregler mit Stummschalter (0 % = wirklich still) */
const lastVolume: Record<'music' | 'sfx', number> = { music: 0.5, sfx: 0.7 };
export function VolumeSlider({ kind, label }: { kind: 'music' | 'sfx'; label: string }) {
  const value = useSave().settings[kind];
  const muted = value <= 0;
  const set = (v: number) => { if (v > 0) lastVolume[kind] = v; setSettings({ [kind]: v }); };
  return (
    <div className="slider-row volume-row">
      <span>{label}</span>
      <span className="vol-val">{muted ? 'Aus' : `${Math.round(value * 100)} %`}</span>
      <div className="vol-line">
        <button type="button" className={`mute-btn ${muted ? 'on' : ''}`} aria-label={muted ? `${label} einschalten` : `${label} stumm schalten`}
          onClick={() => set(muted ? lastVolume[kind] || 0.5 : 0)}>{muted ? '🔇' : kind === 'music' ? '🎵' : '🔊'}</button>
        <input type="range" min={0} max={100} value={Math.round(value * 100)} aria-label={label} onChange={(e) => set(+e.target.value / 100)} />
      </div>
    </div>
  );
}

/** Ziffernregler für die Endlosmodi */
export function DigitSlider({ min, max, value, onChange, info }: { min: number; max: number; value: number; onChange: (n: number) => void; info?: (n: number) => string }) {
  return (
    <div className="digit-picker">
      <label>Ziffern: <b>{value}</b></label>
      <div className="digit-line">
        <button type="button" className="digit-step" aria-label="Weniger Ziffern" disabled={value <= min} onClick={() => onChange(value - 1)}>−</button>
        <input type="range" min={min} max={max} value={value} aria-label="Anzahl der Ziffern" onChange={(e) => onChange(+e.target.value)} />
        <button type="button" className="digit-step" aria-label="Mehr Ziffern" disabled={value >= max} onClick={() => onChange(value + 1)}>+</button>
      </div>
      <div className="digit-scale"><span>{min}</span><span>{max}</span></div>
      {info && <p className="muted small">{info(value)}</p>}
    </div>
  );
}

function Airship({ x, y, s }: { x: number; y: number; s: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="0" cy="0" rx="46" ry="15" fill="#c9a14a" stroke="#6a4a1a" strokeWidth="1.5" />
      {[-24, -8, 8, 24].map((dx) => <path key={dx} d={`M${dx} -14 Q ${dx + 3} 0 ${dx} 14`} stroke="#6a4a1a" strokeOpacity="0.5" fill="none" />)}
      <path d="M-48 0 L-62 -13 L-62 13 Z" fill="#b5523e" stroke="#6a2a1a" />
      <path d="M-16 13 L-14 22 L16 22 L18 13" stroke="#3a2414" strokeWidth="1.2" fill="none" />
      <path d="M-18 22 L22 22 L16 32 L-12 32 Z" fill="#6a3f2a" stroke="#3a2414" />
      <circle cx="-4" cy="27" r="2" fill="#ffd27a" /><circle cx="6" cy="27" r="2" fill="#ffd27a" />
      <g className="propeller-spin" ><rect x="23" y="18" width="2" height="18" fill="#3a2414" /></g>
    </g>
  );
}

function bgGear(cx: number, cy: number, r: number, teeth: number): string {
  const pts: string[] = [];
  for (let i = 0; i < teeth * 4; i++) {
    const a = (i / (teeth * 4)) * Math.PI * 2;
    const rr = i % 4 === 1 || i % 4 === 2 ? r : r * 0.85;
    pts.push(`${(cx + rr * Math.cos(a)).toFixed(1)},${(cy + rr * Math.sin(a)).toFixed(1)}`);
  }
  const h = r * 0.3;
  return `M${pts.join(' L')} Z M${cx + h} ${cy} A ${h} ${h} 0 1 0 ${cx - h} ${cy} A ${h} ${h} 0 1 0 ${cx + h} ${cy}`;
}
