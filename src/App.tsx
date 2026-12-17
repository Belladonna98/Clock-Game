import { useEffect, useMemo, useState } from 'react';
import { audio } from './audio/engine';
import { loadAudioManifest } from './audio/manifest';
import {
  ENDLESS_MAX, ENDLESS_MIN, GROSSMEISTER, TIER_NAMES, digitsForTier, hasPropeller, helpAllowed, levelsForTier, puzzleForEndless, puzzleForLevel,
} from './game/progression';
import {
  TR_ENDLESS_MAX, TR_ENDLESS_MIN, TR_INFO, TR_LEVELS, TR_MODES, puzzleForEndlessTimerush, puzzleForTimerush, secondsForDigits, trBasePoints, type TrMode,
} from './game/timerush';
import { ENDLESS_FACTOR, endlessBasePoints, tierBasePoints } from './game/economy';
import { achievementById } from './game/achievements';
import { randomSeed } from './game/rng';
import {
  completeEndless, completeLevel, completeTimerush, completeTimerushEndless, endlessKey, getSave, isLevelSolved,
  isTierComplete, isTierUnlocked, levelKey, onAchievement, setEndlessChoice, setTrEndless, setTrEndlessChoice, setTrSeed, trEndlessKey, trKey, useSave,
} from './state/store';
import { Background, fmt, sfx } from './ui/common';
import { NavContext } from './ui/nav';
import { GameScreen } from './screens/GameScreen';
import { Home } from './screens/Home';
import { Levels, Tiers } from './screens/Tiers';
import { Endless, startNewEndless } from './screens/Endless';
import { Shop } from './screens/Shop';
import { Settings } from './screens/Settings';
import { Tutorial } from './screens/Tutorial';
import { Profile } from './screens/Profile';
import { Timerush, TrEndless, TrLevels } from './screens/Timerush';

export type Route =
  | { name: 'home' }
  | { name: 'tiers' }
  | { name: 'levels'; tier: number }
  | { name: 'play'; tier: number; level: number }
  | { name: 'endless' }
  | { name: 'endlessPlay' }
  | { name: 'timerush' }
  | { name: 'trLevels'; mode: TrMode }
  | { name: 'trPlay'; mode: TrMode; level: number }
  | { name: 'trEndless' }
  | { name: 'trEndlessPlay' }
  | { name: 'tutorial' }
  | { name: 'shop' }
  | { name: 'profile' }
  | { name: 'settings' };

const ANIM: Record<string, number> = { langsam: 1.7, normal: 1, schnell: 0.5 };

export default function App() {
  const save = useSave();
  const [route, setRoute] = useState<Route>({ name: 'home' });
  const [toasts, setToasts] = useState<string[]>([]);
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

  // Errungenschaften als Banner anzeigen
  useEffect(() => onAchievement((id) => {
    setToasts((t) => [...t, id]);
    setTimeout(() => sfx('unlock'), 300);
    setTimeout(() => setToasts((t) => t.slice(1)), 4200);
  }), []);
  const multi = toasts[0]?.startsWith('mehrere:') ? Number(toasts[0].split(':')[1]) : 0;
  const ach = multi
    ? { id: toasts[0], name: `${multi} neue Errungenschaften`, title: 'mehrere neue Titel im Profil' }
    : toasts.length ? achievementById(toasts[0]) : undefined;

  const routeKey = JSON.stringify(route);
  return (
    <NavContext.Provider value={go}>
      <div className="app" style={{ filter: `brightness(${save.settings.brightness})`, ['--anim' as string]: ANIM[save.settings.animSpeed] }}>
        <Background id={save.equipped.background} />
        <main className="content" key={routeKey}>
          <Screen route={route} go={go} />
        </main>
        {ach && (
          <button className="ach-toast" key={ach.id + toasts.length} onClick={() => go({ name: 'profile' })}>
            <span className="ach-toast-icon">🏆</span>
            <span><b>Errungenschaft: {ach.name}</b><small>{multi ? `Du hast ${ach.title}` : `Neuer Titel: „${ach.title}“`}</small></span>
          </button>
        )}
      </div>
    </NavContext.Provider>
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
    case 'timerush': return <Timerush go={go} />;
    case 'trLevels': return <TrLevels mode={route.mode} go={go} />;
    case 'trPlay': return <TrPlay mode={route.mode} level={route.level} go={go} />;
    case 'trEndless': return <TrEndless go={go} />;
    case 'trEndlessPlay': return <TrEndlessPlay go={go} />;
    case 'tutorial': return <Tutorial go={go} />;
    case 'shop': return <Shop go={go} />;
    case 'profile': return <Profile go={go} />;
    case 'settings': return <Settings go={go} />;
  }
}

function LevelPlay({ tier, level, go }: { tier: number; level: number; go: (r: Route) => void }) {
  const puzzle = useMemo(() => puzzleForLevel(tier, level), [tier, level]);
  const [practice] = useState(() => isLevelSolved(getSave(), tier, level));
  const lastLevel = level === levelsForTier(tier) - 1;
  return (
    <GameScreen
      puzzle={puzzle}
      attemptKey={levelKey(tier, level)}
      title={`${TIER_NAMES[tier]} · Level ${level + 1}`}
      subtitle={`${digitsForTier(tier)} Ziffern${helpAllowed(tier) ? '' : ' · ohne Hilfen'}`}
      basePoints={tierBasePoints(tier)}
      noHelp={!helpAllowed(tier)}
      propeller={hasPropeller(tier)}
      practice={practice}
      onWin={(r, perfect, _time, turns) => {
        const before = getSave();
        const wasDone = isTierComplete(before, tier);
        const wasOpen = TIER_NAMES.map((_, t) => isTierUnlocked(before, t));
        completeLevel(tier, level, { points: r.total, perfect, n: puzzle.n, practice, propellerTurns: turns });
        if (lastLevel && !wasDone) {
          setTimeout(() => sfx('unlock'), 1600);
          const after = getSave();
          const fresh = TIER_NAMES.filter((_, t) => !wasOpen[t] && isTierUnlocked(after, t));
          const frame = `Neuer Rahmen „${TIER_NAMES[tier]}“ im Profil!`;
          if (tier === GROSSMEISTER) return `Großmeister bezwungen! Der Endlosmodus ist frei. ${frame}`;
          if (fresh.length) return `Rang geschafft! Neu freigeschaltet: ${fresh.join(', ')}. ${frame}`;
          return `Rang geschafft! ${frame}`;
        }
      }}
      nextLabel={lastLevel ? (tier === GROSSMEISTER ? 'Zum Endlosmodus' : 'Zur Rangübersicht') : 'Nächstes Level'}
      onNext={() => {
        if (!lastLevel) go({ name: 'play', tier, level: level + 1 });
        else if (tier === GROSSMEISTER) go({ name: 'endless' });
        else go({ name: 'tiers' });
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
  const startNew = () => { startNewEndless(getSave().endless.choice); setCur(getSave().endless.current); };
  return (
    <GameScreen
      puzzle={puzzle}
      attemptKey={endlessKey(cur.seed)}
      title={`Endlos #${save.endless.solved + 1}`}
      subtitle={`${cur.n} Ziffern`}
      basePoints={endlessBasePoints(cur.n)}
      baseLabel={`Endlos ×${fmtFactor(cur.n)}`}
      digitPicker={{
        min: ENDLESS_MIN, max: ENDLESS_MAX, value: save.endless.choice, onChange: setEndlessChoice,
        info: (n) => `${fmt(endlessBasePoints(n))} Punkte + Boni`,
      }}
      onWin={(r, perfect) => { completeEndless(cur.seed, { points: r.total, perfect, n: puzzle.n }); }}
      onRetry={() => (getSave().endless.choice !== cur.n ? (startNew(), true) : false)}
      nextLabel="Nächstes Rätsel"
      onNext={startNew}
      onExit={() => go({ name: 'endless' })}
    />
  );
}

function TrPlay({ mode, level, go }: { mode: TrMode; level: number; go: (r: Route) => void }) {
  // Seed lokal halten, damit der Sieg-Dialog nicht durch ein neues Blatt ersetzt wird
  const [seed, setSeed] = useState(() => {
    const existing = getSave().timerush.seeds[mode];
    if (existing) return existing;
    const s = randomSeed();
    setTrSeed(mode, s);
    return s;
  });
  const newBoard = () => { const s = randomSeed(); setTrSeed(mode, s); setSeed(s); };
  const puzzle = useMemo(() => puzzleForTimerush(mode, level, seed), [mode, level, seed]);
  const [practice] = useState(() => level < getSave().timerush.solved[mode]);
  const info = TR_INFO[mode];
  const last = level === TR_LEVELS - 1;
  const nextMode = TR_MODES[TR_MODES.indexOf(mode) + 1];
  return (
    <GameScreen
      puzzle={puzzle}
      attemptKey={trKey(mode, level)}
      title={`${info.name} · ${level + 1}`}
      subtitle={`${info.digits} Ziffern`}
      basePoints={trBasePoints(mode)}
      practice={practice}
      timer={{ seconds: info.seconds, mode }}
      onNewBoard={newBoard}
      onWin={(r, perfect, time) => {
        const wasDone = getSave().timerush.solved[mode] >= TR_LEVELS;
        completeTimerush(mode, level, { points: r.total, perfect, n: puzzle.n, practice }, time ?? { used: 0, left: 0 });
        if (last && !wasDone) {
          setTimeout(() => sfx('unlock'), 1600);
          return `Timerush „${info.name}“ geschafft! Neuer Rahmen im Profil.${nextMode ? ` „${TR_INFO[nextMode].name}“ ist frei.` : ' Der Endlos-Timerush im Hauptmenü ist frei.'}`;
        }
      }}
      nextLabel={last ? 'Zur Übersicht' : 'Nächstes Level'}
      onNext={() => (last ? go({ name: 'timerush' }) : go({ name: 'trPlay', mode, level: level + 1 }))}
      onExit={() => go({ name: 'trLevels', mode })}
    />
  );
}

function newTrEndless() {
  const cur = { n: getSave().timerush.endless.choice, seed: randomSeed() };
  setTrEndless(cur);
  return cur;
}

function TrEndlessPlay({ go }: { go: (r: Route) => void }) {
  const save = useSave();
  const [cur, setCur] = useState(() => {
    const c = getSave().timerush.endless.current;
    return c && c.n === getSave().timerush.endless.choice ? c : newTrEndless();
  });
  const next = () => setCur(newTrEndless());
  const puzzle = useMemo(() => puzzleForEndlessTimerush(cur.n, cur.seed), [cur]);
  return (
    <GameScreen
      puzzle={puzzle}
      attemptKey={trEndlessKey(cur.seed)}
      title={`Endlos-Timerush #${save.timerush.endless.solved + 1}`}
      subtitle={`${cur.n} Ziffern`}
      basePoints={endlessBasePoints(cur.n)}
      baseLabel={`Endlos ×${fmtFactor(cur.n)}`}
      timer={{ seconds: secondsForDigits(cur.n), mode: 'endlos' }}
      digitPicker={{
        min: TR_ENDLESS_MIN, max: TR_ENDLESS_MAX, value: save.timerush.endless.choice, onChange: setTrEndlessChoice,
        info: (n) => `${secondsForDigits(n)} Sekunden · ${fmt(endlessBasePoints(n))} Punkte + Boni`,
      }}
      onNewBoard={next}
      onWin={(r, perfect, time) => { completeTimerushEndless(cur.seed, { points: r.total, perfect, n: puzzle.n }, time ?? { used: 0, left: 0 }); }}
      nextLabel="Nächstes Rätsel"
      onNext={next}
      onExit={() => go({ name: 'trEndless' })}
    />
  );
}

const fmtFactor = (n: number) => String(ENDLESS_FACTOR[n] ?? 1).replace('.', ',');
