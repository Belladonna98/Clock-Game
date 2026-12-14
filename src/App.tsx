import { useEffect, useMemo, useState } from 'react';
import { audio } from './audio/engine';
import { loadAudioManifest } from './audio/manifest';
import { LEVELS_PER_TIER, TIER_COUNT, TIER_NAMES, digitsForTier, puzzleForEndless, puzzleForLevel } from './game/progression';
import { completeEndless, completeLevel, endlessKey, getSave, isLevelSolved, levelKey, useSave } from './state/store';
import { Background, sfx } from './ui/common';
import { GameScreen } from './screens/GameScreen';
import { Home } from './screens/Home';
import { Levels, Tiers } from './screens/Tiers';
import { Endless, startNewEndless } from './screens/Endless';
import { Shop } from './screens/Shop';
import { Settings } from './screens/Settings';
import { Tutorial } from './screens/Tutorial';

export type Route =
  | { name: 'home' }
  | { name: 'tiers' }
  | { name: 'levels'; tier: number }
  | { name: 'play'; tier: number; level: number }
  | { name: 'endless' }
  | { name: 'endlessPlay' }
  | { name: 'tutorial' }
  | { name: 'shop' }
  | { name: 'settings' };

const ANIM: Record<string, number> = { langsam: 1.7, normal: 1, schnell: 0.5 };

export default function App() {
  const save = useSave();
  const [route, setRoute] = useState<Route>({ name: 'home' });
  const go = (r: Route) => { setRoute(r); window.scrollTo(0, 0); };

  // Audio: nach erster Berührung freischalten, Lautstärke und Musik synchron halten
  useEffect(() => {
    void loadAudioManifest();
    const unlock = () => audio.unlock();
    window.addEventListener('pointerdown', unlock);
    window.addEventListener('keydown', unlock);
    return () => { window.removeEventListener('pointerdown', unlock); window.removeEventListener('keydown', unlock); };
  }, []);
  useEffect(() => { audio.setVolumes(save.settings.music, save.settings.sfx); }, [save.settings.music, save.settings.sfx]);
  useEffect(() => { audio.playMusic(save.equipped.music); }, [save.equipped.music]);

  return (
    <div className="app" style={{ filter: `brightness(${save.settings.brightness})`, ['--anim' as string]: ANIM[save.settings.animSpeed] }}>
      <Background id={save.equipped.background} />
      <main className="content" key={route.name + ('tier' in route ? route.tier : '') + ('level' in route ? route.level : '')}>
        <Screen route={route} go={go} />
      </main>
    </div>
  );
}

function Screen({ route, go }: { route: Route; go: (r: Route) => void }) {
  switch (route.name) {
    case 'home': return <Home go={go} />;
    case 'tiers': return <Tiers go={go} />;
    case 'levels': return <Levels tier={route.tier} go={go} />;
    case 'play': return <LevelPlay tier={route.tier} level={route.level} go={go} />;
    case 'endless': return <Endless go={go} />;
    case 'endlessPlay': return <EndlessPlay go={go} />;
    case 'tutorial': return <Tutorial go={go} />;
    case 'shop': return <Shop go={go} />;
    case 'settings': return <Settings go={go} />;
  }
}

function LevelPlay({ tier, level, go }: { tier: number; level: number; go: (r: Route) => void }) {
  const puzzle = useMemo(() => puzzleForLevel(tier, level), [tier, level]);
  const [practice] = useState(() => isLevelSolved(getSave(), tier, level));
  const lastLevel = level === LEVELS_PER_TIER - 1;
  const lastTier = tier === TIER_COUNT - 1;
  return (
    <GameScreen
      puzzle={puzzle}
      attemptKey={levelKey(tier, level)}
      title={`${TIER_NAMES[tier]} · Level ${level + 1}`}
      subtitle={`${digitsForTier(tier)} Ziffern`}
      practice={practice}
      onWin={(r, perfect) => {
        if (practice) return;
        const wasDone = getSave().tierSolved[tier] >= LEVELS_PER_TIER;
        completeLevel(tier, level, r.total, perfect);
        if (lastLevel && !wasDone) {
          setTimeout(() => sfx('unlock'), 1600);
          return lastTier ? 'Großmeister bezwungen! Der Endlosmodus ist jetzt freigeschaltet.' : `Stufe geschafft! „${TIER_NAMES[tier + 1]}“ ist freigeschaltet.`;
        }
      }}
      nextLabel={lastLevel ? (lastTier ? 'Zum Endlosmodus' : 'Nächste Stufe') : 'Nächstes Level'}
      onNext={() => {
        if (!lastLevel) go({ name: 'play', tier, level: level + 1 });
        else if (lastTier) go({ name: 'endless' });
        else go({ name: 'levels', tier: tier + 1 });
      }}
      onExit={() => go({ name: 'levels', tier })}
    />
  );
}

function EndlessPlay({ go }: { go: (r: Route) => void }) {
  const save = useSave();
  const [cur, setCur] = useState(() => save.endless.current);
  const puzzle = useMemo(() => (cur ? puzzleForEndless(cur.n, cur.seed) : null), [cur]);
  useEffect(() => { if (!cur) go({ name: 'endless' }); }, [cur, go]);
  if (!cur || !puzzle) return null;
  return (
    <GameScreen
      puzzle={puzzle}
      attemptKey={endlessKey(cur.seed)}
      title={`Endlos #${save.endless.solved + 1}`}
      subtitle={`${cur.n} Ziffern`}
      endless
      onWin={(r) => { completeEndless(cur.seed, r.total); }}
      nextLabel="Nächstes Rätsel"
      onNext={() => { startNewEndless(getSave().endless.choice); setCur(getSave().endless.current); }}
      onExit={() => go({ name: 'endless' })}
    />
  );
}
