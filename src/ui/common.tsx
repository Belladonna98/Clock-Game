import { type ReactNode, useEffect, useMemo } from 'react';
import { audio, type SfxKind } from '../audio/engine';
import { getSave, useSave } from '../state/store';
import { bgTheme } from './themes';
import { Pipp, type Mood } from '../art/Mascots';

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

export function TopBar({ title, onBack, right }: { title: ReactNode; onBack?: () => void; right?: ReactNode }) {
  return (
    <header className="topbar">
      {onBack ? <button className="icon-btn" onClick={() => { sfx('tap'); onBack(); }} aria-label="Zurück">‹</button> : <span className="icon-btn ghost" />}
      <h2>{title}</h2>
      <div className="topbar-right">{right ?? <PointsBadge />}</div>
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
