import { ENDLESS_FACTOR, endlessBasePoints } from '../game/economy';
import { ENDLESS_MAX, ENDLESS_MIN } from '../game/progression';
import { randomSeed } from '../game/rng';
import { isEndlessUnlocked, setEndlessChoice, update, useSave } from '../state/store';
import { Button, DigitSlider, Speech, TopBar, fmt } from '../ui/common';
import type { Route } from '../App';

export function startNewEndless(n: number) {
  update((s) => ({ ...s, endless: { ...s.endless, choice: n, current: { n, seed: randomSeed() } } }));
}

export function Endless({ go }: { go: (r: Route) => void }) {
  const s = useSave();
  const unlocked = isEndlessUnlocked(s);
  const { current, choice, solved } = s.endless;

  if (!unlocked) {
    return (
      <div className="screen">
        <TopBar title="Endlosmodus" onBack={() => go({ name: 'home' })} />
        <div className="center-box">
          <div className="big-lock">🔒</div>
          <Speech mood="talk">Der Endlosmodus öffnet sich, sobald du alle 25 Level des Rangs <b>Großmeister</b> gelöst hast. Halte durch!</Speech>
        </div>
      </div>
    );
  }

  return (
    <div className="screen">
      <TopBar title="Endlosmodus" onBack={() => go({ name: 'home' })} />
      <div className="center-box">
        <p className="screen-intro">Gelöste Endlos-Rätsel: <b>{fmt(solved)}</b></p>
        <Speech mood="talk">Je mehr Ziffern, desto mehr Punkte: Ein Rätsel mit 15 Ziffern bringt <b>30-mal</b> so viel wie eins mit 5.</Speech>
        <DigitSlider min={ENDLESS_MIN} max={ENDLESS_MAX} value={choice} onChange={setEndlessChoice}
          info={(n) => `Belohnung: ${fmt(endlessBasePoints(n))} Punkte (×${String(ENDLESS_FACTOR[n]).replace('.', ',')}) + Boni`} />
        {current && current.n === choice ? (
          <>
            <p className="muted small">Dein angefangenes Rätsel mit {current.n} Ziffern wartet noch.</p>
            <Button variant="gold" onClick={() => go({ name: 'endlessPlay' })}>Fortsetzen</Button>
          </>
        ) : (
          <Button variant="gold" onClick={() => { startNewEndless(choice); go({ name: 'endlessPlay' }); }}>
            {current ? `Neues Rätsel mit ${choice} Ziffern` : 'Rätsel starten'}
          </Button>
        )}
      </div>
    </div>
  );
}
