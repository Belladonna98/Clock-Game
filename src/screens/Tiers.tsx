import { TIER_NAMES, digitsForTier, hasPropeller, helpAllowed, levelsForTier, requirementText, tierFamily } from '../game/progression';
import { RANK_COLORS } from '../art/Frames';
import { isLevelSolved, isLevelUnlocked, isTierUnlocked, levelKey, useSave } from '../state/store';
import { TopBar, sfx } from '../ui/common';
import type { Route } from '../App';

export function TierBadge({ tier, size = 44 }: { tier: number; size?: number }) {
  const fam = tierFamily(tier);
  const [a, b, dark] = RANK_COLORS[fam];
  const gm = fam === 'grossmeister';
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} className="tier-badge" aria-hidden>
      <defs><linearGradient id={`tb-${tier}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor={b} /><stop offset="100%" stopColor={a} /></linearGradient></defs>
      <path d="M24 2 L42 12 L42 34 L24 46 L6 34 L6 12 Z" fill={`url(#tb-${tier})`} stroke={gm ? '#ffd76a' : '#fff'} strokeOpacity="0.7" />
      <path d="M24 9 L36 16 L36 31 L24 39 L12 31 L12 16 Z" fill={gm ? '#1c1426' : 'none'} stroke="#fff" strokeOpacity="0.45" />
      <text x="24" y="29" textAnchor="middle" fontSize="13" fontWeight="700" fill={gm ? '#ffd76a' : dark}>{digitsForTier(tier)}</text>
      {gm && <path d="M14 6 L18 12 L24 4 L30 12 L34 6 L33 14 L15 14 Z" fill="#ffd76a" stroke="#a0521c" strokeWidth="0.8" />}
    </svg>
  );
}

export function Tiers({ go }: { go: (r: Route) => void }) {
  const s = useSave();
  return (
    <div className="screen">
      <TopBar title="Ränge" onBack={() => go({ name: 'home' })} />
      <p className="screen-intro">Ränge, die gleichzeitig frei werden, kannst du in beliebiger Reihenfolge spielen.</p>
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
                <span>{unlocked ? `${digitsForTier(t)} Ziffern${helpAllowed(t) ? '' : ' · ohne Hilfen'}${hasPropeller(t) ? ' · Propeller' : ''}` : requirementText(t)}</span>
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
      {!helpAllowed(tier) && <p className="muted small center">{hasPropeller(tier) ? 'Keine Hilfen. Nach 10 Sekunden fährt ein Propeller aus und verdeckt alle 10 Sekunden drei andere Zahlen.' : 'In diesem Rang gibt es keine Hilfen.'}</p>}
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
