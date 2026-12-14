import { type ReactNode, useMemo, useState } from 'react';
import { generatePuzzle } from '../game/generator';
import { type Puzzle, applyMove, status as puzzleStatus } from '../game/rules';
import { Solver } from '../game/solver';
import { update, useSave } from '../state/store';
import { ClockFace } from '../ui/ClockFace';
import { Button, Speech, TopBar, sfx, vibrate } from '../ui/common';
import type { Mood } from '../art/Mascots';
import type { Route } from '../App';

/** Kleines Lehr-Ziffernblatt: Start 0 -> 3 -> 1 -> 4 ist eine Sackgasse, 0 -> 2 -> 4 -> 3 -> 1 der Sieg. */
const DEMO: Puzzle = { n: 5, values: [2, 2, 2, 2, 1], seed: 'tutorial' };
const START = 0;

interface Step {
  text: ReactNode;
  mood?: Mood;
  /** Spieler muss dieses Feld antippen (sonst „Weiter“-Knopf) */
  expect?: number;
  button?: string;
  /** Pfad, der beim Betreten gesetzt wird */
  resetPath?: boolean;
}

const STEPS: Step[] = [
  { text: <>Hallo, ich bin <b>Pipp</b>! Ich zeige dir, wie die Kristalluhr funktioniert.</>, mood: 'happy', button: 'Hallo Pipp!' },
  { text: <>Auf jedem Kristall steht eine Zahl. Zuerst wählst du ein <b>beliebiges Startfeld</b>. Tippe auf den leuchtenden Kristall oben!</>, expect: START },
  { text: <>Super! Der Kristall ist jetzt <b>verbraucht</b>. Seine Zahl ist <b>2</b>, deshalb springen die beiden <b>Zeiger</b> genau 2 Schritte im und gegen den Uhrzeigersinn.</>, button: 'Verstanden' },
  { text: <>Du darfst nur Kristalle wählen, auf die ein Zeiger zeigt. Probier mal den hier unten links!</>, expect: 3 },
  { text: <>Von der 2 aus zeigt ein Zeiger auf einen verbrauchten Kristall. Es bleibt nur <b>ein</b> Weg. Tippe ihn an!</>, expect: 1 },
  { text: <>Und weiter geht's …</>, expect: 4 },
  { text: <><b>Oh nein!</b> Beide Zeiger zeigen auf verbrauchte Kristalle, aber ein Kristall ist noch übrig. Das ist eine <b>Sackgasse</b>, also verloren. Keine Sorge: Du bekommst dann dasselbe Ziffernblatt noch einmal.</>, mood: 'sad', button: 'Nochmal!' },
  { text: <>Diesmal führe ich dich zum Sieg. Tippe wieder auf den Start-Kristall.</>, expect: START, resetPath: true },
  { text: <>Jetzt nimm den <b>anderen</b> Zeiger!</>, expect: 2 },
  { text: <>Sehr gut. Folge weiter dem Leuchten.</>, expect: 4 },
  { text: <>Fast geschafft …</>, expect: 3 },
  { text: <>Der letzte Kristall!</>, expect: 1 },
  { text: <><b>Geschafft!</b> Alle Kristalle wurden genau einmal verbraucht. Das ist der Sieg! Je mehr Ziffern, desto mehr Punkte gibt es.</>, mood: 'wow', button: 'Weiter' },
  { text: <>Kleiner Tipp: Mit <b>Hinweis</b> und <b>Lösungsschritt</b> kannst du dir Hilfe kaufen. Ohne Fehlversuch und ohne Hilfe gibt es Bonuspunkte. Jetzt ein Übungsrätsel ganz allein!</>, button: 'Los geht\'s' },
];

export function Tutorial({ go }: { go: (r: Route) => void }) {
  const save = useSave();
  const [step, setStep] = useState(0);
  const [path, setPath] = useState<number[]>([]);
  const practice = step >= STEPS.length;
  const practicePuzzle = useMemo(() => generatePuzzle(6, 'tutorial-uebung', { difficulty: 0.4 }), []);
  const solver = useMemo(() => new Solver(practicePuzzle), [practicePuzzle]);
  const [hints, setHints] = useState<number[]>([]);
  const [practiceMsg, setPracticeMsg] = useState<{ text: ReactNode; mood: Mood } | null>(null);
  const [done, setDone] = useState(false);

  const cur = STEPS[step];
  const puzzle = practice ? practicePuzzle : DEMO;

  function next() {
    const ns = step + 1;
    if (ns >= STEPS.length || STEPS[ns].resetPath) setPath([]);
    setStep(ns);
  }

  function select(pos: number) {
    const p = applyMove(puzzle, { path }, pos).path;
    setPath(p);
    setHints([]);
    sfx('move', p.length / puzzle.n);
    vibrate(12);
    const st = puzzleStatus(puzzle, { path: p });
    if (!practice) {
      if (st === 'lost') sfx('lose');
      if (st === 'won') setTimeout(() => sfx('win'), 200);
      next();
      return;
    }
    if (st === 'won') {
      setTimeout(() => sfx('win'), 200);
      setDone(true);
      update((s) => ({ ...s, tutorialDone: true }));
      setPracticeMsg({ text: <><b>Klasse!</b> Du hast es raus. Jetzt warten die Stufen auf dich, viel Spaß!</>, mood: 'wow' });
    } else if (st === 'lost') {
      sfx('lose');
      setPracticeMsg({ text: <>Sackgasse! Macht nichts, versuch es gleich nochmal.</>, mood: 'sad' });
      setTimeout(() => { setPath([]); setPracticeMsg(null); }, 1800);
    }
  }

  const allowed = practice ? undefined : cur.expect !== undefined ? [cur.expect] : [];
  const spotlight = !practice && cur.expect !== undefined ? [cur.expect] : [];

  return (
    <div className="screen tutorial">
      <TopBar title="Tutorial" onBack={() => go({ name: 'home' })} />
      <div className="tutorial-speech">
        {practice ? (
          <Speech mood={practiceMsg?.mood ?? 'talk'}>
            {practiceMsg?.text ?? <>Übungsrätsel mit 6 Ziffern. Besuche jeden Kristall genau einmal. Hinweise sind hier <b>kostenlos</b>.</>}
          </Speech>
        ) : (
          <Speech mood={cur.mood ?? 'talk'}>{cur.text}</Speech>
        )}
      </div>
      <div className="clock-wrap">
        <ClockFace puzzle={puzzle} path={path} dialId={save.equipped.dial} handsId={save.equipped.hands}
          onSelect={select} onInvalid={() => sfx('invalid')} allowed={allowed} spotlight={spotlight} hints={hints} disabled={done} />
      </div>
      <div className="game-actions">
        {!practice && cur.button && <Button variant="gold" onClick={next}>{cur.button}</Button>}
        {practice && !done && (
          <>
            <Button variant="ghost" small onClick={() => { setPath([]); setHints([]); }} disabled={!path.length}>↺ Neustart</Button>
            <Button variant="ghost" small onClick={() => {
              if (!solver.isSolvable(path)) { setPracticeMsg({ text: <>Von hier aus geht es nicht mehr. Tippe auf Neustart!</>, mood: 'sad' }); return; }
              const m = solver.bestMove(path);
              if (m !== null) { setHints([m]); sfx('hint'); }
            }}>✦ Hinweis (gratis)</Button>
          </>
        )}
        {done && <Button variant="gold" onClick={() => go({ name: 'tiers' })}>Zu den Stufen</Button>}
      </div>
      {!practice && <button className="skip" onClick={() => { update((s) => ({ ...s, tutorialDone: true })); go({ name: 'home' }); }}>Tutorial überspringen</button>}
    </div>
  );
}
