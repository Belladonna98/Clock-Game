import { type ReactNode, useEffect, useMemo } from 'react';
import { audio, type SfxKind } from '../audio/engine';
import { getSave, useSave } from '../state/store';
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
      {showTitle && <span className="profile-title">{s.title}</span>}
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
