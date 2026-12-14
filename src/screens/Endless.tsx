import { ENDLESS_MULTIPLIER, POINTS_PER_DIGIT } from '../game/economy';
import { MAX_DIGITS, MIN_DIGITS } from '../game/progression';
import { randomSeed } from '../game/rng';
import { isEndlessUnlocked, update, useSave } from '../state/store';
import { Button, Speech, TopBar, fmt } from '../ui/common';
import type { Route } from '../App';

export function startNewEndless(choice: number | 'zufall') {
  const n = choice === 'zufall' ? MIN_DIGITS + Math.floor(Math.random() * (MAX_DIGITS - MIN_DIGITS + 1)) : choice;
  update((s) => ({ ...s, endless: { ...s.endless, choice, current: { n, seed: randomSeed() } } }));
}

export function Endless({ go }: { go: (r: Route) => void }) {
  const s = useSave();
  const unlocked = isEndlessUnlocked(s);
  const { current, choice, solved } = s.endless;
  const setChoice = (c: number | 'zufall') => update((x) => ({ ...x, endless: { ...x.endless, choice: c } }));

  if (!unlocked) {
    return (
      <div className="screen">
        <TopBar title="Endlosmodus" onBack={() => go({ name: 'home' })} />
        <div className="center-box">
          <div className="big-lock">🔒</div>
          <Speech mood="talk">Der Endlosmodus öffnet sich, sobald du alle 25 Level der Stufe <b>Großmeister</b> gelöst hast. Halte durch!</Speech>
        </div>
      </div>
    );
  }

  const n = choice === 'zufall' ? null : choice;
  return (
    <div className="screen">
      <TopBar title="Endlosmodus" onBack={() => go({ name: 'home' })} />
      <div className="center-box">
        <p className="screen-intro">Gelöste Endlos-Rätsel: <b>{fmt(solved)}</b> · Punkte ×{ENDLESS_MULTIPLIER}</p>
        {current ? (
          <>
            <Speech mood="talk">Dein aktuelles Rätsel mit <b>{current.n} Ziffern</b> wartet noch. Erst wenn es gelöst ist, gibt es ein neues.</Speech>
            <Button variant="gold" onClick={() => go({ name: 'endlessPlay' })}>Fortsetzen</Button>
          </>
        ) : (
          <>
            <div className="digit-picker">
              <label>Ziffern: <b>{n ?? 'Zufall'}</b></label>
              <input type="range" min={MIN_DIGITS} max={MAX_DIGITS} value={n ?? 15} disabled={n === null} onChange={(e) => setChoice(+e.target.value)} />
              <label className="toggle">
                <input type="checkbox" checked={choice === 'zufall'} onChange={(e) => setChoice(e.target.checked ? 'zufall' : 25)} /> Zufällige Anzahl (5–25)
              </label>
              <p className="muted">Belohnung: {n ? `${fmt(POINTS_PER_DIGIT * n * ENDLESS_MULTIPLIER)} Punkte + Boni` : 'je nach Ziffern'}</p>
            </div>
            <Button variant="gold" onClick={() => { startNewEndless(choice); go({ name: 'endlessPlay' }); }}>Neues Rätsel</Button>
          </>
        )}
      </div>
    </div>
  );
}
