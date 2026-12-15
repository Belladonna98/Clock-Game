import { TIER_NAMES, digitsForTier, levelsForTier, tierFamily } from '../game/progression';
import { isLevelSolved, isLevelUnlocked, isTierUnlocked, levelKey, useSave } from '../state/store';
import { TopBar, sfx } from '../ui/common';
import type { Route } from '../App';

export function TierBadge({ tier, size = 44 }: { tier: number; size?: number }) {
  const fam = tierFamily(tier);
  const colors: Record<string, [string, string]> = {
    rekrut: ['#8fa3c0', '#dfe8f5'], bronze: ['#a8652f', '#f2b37a'], silber: ['#8d99aa', '#f1f5fb'],
    gold: ['#c69222', '#ffe58a'], platin: ['#3fa7a0', '#c8fff5'], diamant: ['#4c7be6', '#d6e6ff'],
    meister: ['#8a3fd1', '#f0d6ff'], grossmeister: ['#d6364f', '#ffd76a'],
  };
  const [a, b] = colors[fam];
  const roman = TIER_NAMES[tier].split(' ')[1] ?? '';
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} className="tier-badge" aria-hidden>
      <defs><linearGradient id={`tb-${tier}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor={b} /><stop offset="100%" stopColor={a} /></linearGradient></defs>
      <path d="M24 2 L42 12 L42 34 L24 46 L6 34 L6 12 Z" fill={`url(#tb-${tier})`} stroke="#fff" strokeOpacity="0.6" />
      <path d="M24 9 L36 16 L36 31 L24 39 L12 31 L12 16 Z" fill="none" stroke="#fff" strokeOpacity="0.45" />
      <text x="24" y="29" textAnchor="middle" fontSize={roman ? 12 : 13} fontWeight="700" fill="#1a1030">{roman || digitsForTier(tier)}</text>
      {fam === 'grossmeister' && <path d="M14 6 L18 12 L24 4 L30 12 L34 6 L33 14 L15 14 Z" fill="#ffd76a" stroke="#a0521c" strokeWidth="0.8" />}
    </svg>
  );
}

export function Tiers({ go }: { go: (r: Route) => void }) {
  const s = useSave();
  return (
    <div className="screen">
      <TopBar title="Stufen" onBack={() => go({ name: 'home' })} />
      <div className="tier-list">
        {TIER_NAMES.map((name, t) => {
          const unlocked = isTierUnlocked(s, t);
          const total = levelsForTier(t);
          const solved = Math.min(s.tierSolved[t], total);
          return (
            <button key={t} className={`tier-card fam-${tierFamily(t)} ${unlocked ? '' : 'locked'} ${solved === total ? 'done' : ''}`}
              disabled={!unlocked}
              onClick={() => { sfx('tap'); go({ name: 'levels', tier: t }); }}>
              <TierBadge tier={t} />
              <div className="tier-text">
                <b>{name}</b>
                <span>{digitsForTier(t)} Ziffern</span>
              </div>
              <div className="tier-progress">
                {unlocked ? <><div className="bar"><i style={{ width: `${(solved / total) * 100}%` }} /></div><span>{solved}/{total}</span></> : <span className="lock">🔒</span>}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function Levels({ tier, go }: { tier: number; go: (r: Route) => void }) {
  const s = useSave();
  return (
    <div className="screen">
      <TopBar title={TIER_NAMES[tier]} onBack={() => go({ name: 'tiers' })} />
      <p className="screen-intro"><TierBadge tier={tier} size={36} /> {digitsForTier(tier)} Ziffern · {levelsForTier(tier)} Level · gelöste Level kannst du ohne Punkte wiederholen</p>
      <div className="level-grid">
        {Array.from({ length: levelsForTier(tier) }, (_, l) => {
          const solved = isLevelSolved(s, tier, l);
          const open = isLevelUnlocked(s, tier, l);
          const perfect = s.perfect.includes(levelKey(tier, l));
          return (
            <button key={l} disabled={!open}
              className={`level-cell ${solved ? 'solved' : open ? 'open' : 'locked'}`}
              onClick={() => { sfx('tap'); go({ name: 'play', tier, level: l }); }}>
              <span>{l + 1}</span>
              {solved && <i className={perfect ? 'star' : 'check'}>{perfect ? '★' : '✓'}</i>}
              {!open && <i className="lock">🔒</i>}
            </button>
          );
        })}
      </div>
    </div>
  );
}
