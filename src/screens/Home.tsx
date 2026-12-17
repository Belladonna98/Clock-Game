import { Brisko, Lyra, Pipp } from '../art/Mascots';
import { TIER_COUNT, TIER_NAMES, levelsForTier } from '../game/progression';
import { TR_INFO, TR_LEVELS, TR_MODES } from '../game/timerush';
import { isEndlessUnlocked, isTierComplete, isTierUnlocked, isTrEndlessUnlocked, isTrUnlocked, useSave } from '../state/store';
import { Button, PointsBadge, ProfileBadge } from '../ui/common';
import type { Route } from '../App';

export function Home({ go }: { go: (r: Route) => void }) {
  const s = useSave();
  // aktueller Rang: der höchste freigeschaltete, der noch nicht fertig ist
  let curTier = 0;
  for (let t = 0; t < TIER_COUNT; t++) if (isTierUnlocked(s, t) && (!isTierComplete(s, t) || t === TIER_COUNT - 1)) curTier = t;
  const endless = isEndlessUnlocked(s);
  const trEndless = isTrEndlessUnlocked(s);
  let trMode = TR_MODES[0];
  for (const m of TR_MODES) if (isTrUnlocked(s, m)) trMode = m;
  return (
    <div className="screen home">
      <div className="home-top"><PointsBadge /><ProfileBadge size={60} /></div>
      <div className="logo">
        <svg viewBox="0 0 120 120" className="logo-crest" aria-hidden>
          <circle cx="60" cy="60" r="54" fill="none" stroke="#f3d488" strokeWidth="3" />
          <circle cx="60" cy="60" r="46" fill="#14204a" stroke="#b8862f" strokeWidth="2" />
          {Array.from({ length: 12 }, (_, k) => {
            const a = (k / 12) * Math.PI * 2 - Math.PI / 2;
            return <path key={k} d={`M${60 + Math.cos(a) * 38} ${60 + Math.sin(a) * 38 - 5} l4 5 l-4 5 l-4 -5 Z`} fill={k % 3 === 0 ? '#9fe9ff' : '#5f8fe0'} />;
          })}
          <g className="logo-hand"><path d="M60 60 L60 24" stroke="#f3d488" strokeWidth="3" strokeLinecap="round" /></g>
          <g className="logo-hand2"><path d="M60 60 L84 72" stroke="#9fd3ff" strokeWidth="3" strokeLinecap="round" /></g>
          <circle cx="60" cy="60" r="5" fill="#f3d488" />
        </svg>
        <h1>Chronara</h1>
        <p className="tagline">Das Rätsel der Kristalluhr</p>
      </div>

      <div className="home-scene" aria-hidden>
        <Lyra size={150} className="scene-lyra" />
        <Brisko size={170} className="scene-brisko" />
        <Pipp size={70} mood="happy" className="scene-pipp float" />
      </div>

      {!s.tutorialDone && (
        <button className="tutorial-nudge" onClick={() => go({ name: 'tutorial' })}>
          <Pipp size={44} mood="talk" /> <span>Neu hier? Ich zeig dir, wie es geht!</span>
        </button>
      )}

      <nav className="menu">
        <Button variant="gold" onClick={() => go({ name: 'tiers' })}>
          Spielen <small>{TIER_NAMES[curTier]} · {Math.min(s.tierSolved[curTier], levelsForTier(curTier))}/{levelsForTier(curTier)}</small>
        </Button>
        <Button onClick={() => go({ name: 'timerush' })} className="btn-timerush">
          ⏳ Timerush <small>{TR_INFO[trMode].name} · {Math.min(s.timerush.solved[trMode], TR_LEVELS)}/{TR_LEVELS}</small>
        </Button>
        <Button onClick={() => go({ name: 'endless' })} className={endless ? '' : 'locked'}>
          {endless ? 'Endlosmodus' : '🔒 Endlosmodus'}
          {!endless && <small>nach allen Großmeister-Leveln</small>}
        </Button>
        <Button onClick={() => go({ name: 'trEndless' })} className={`btn-timerush ${trEndless ? '' : 'locked'}`}>
          {trEndless ? '⏳ Endlos-Timerush' : '🔒 Endlos-Timerush'}
          <small>{trEndless ? `gelöst: ${s.timerush.endless.solved}` : `nach allen Level von „${TR_INFO.schwer.name}“`}</small>
        </Button>
        <div className="menu-row">
          <Button variant="ghost" onClick={() => go({ name: 'tutorial' })}>Tutorial</Button>
          <Button variant="ghost" onClick={() => go({ name: 'shop' })}>Shop</Button>
          <Button variant="ghost" onClick={() => go({ name: 'settings' })}>Einstellungen</Button>
        </div>
      </nav>
    </div>
  );
}
