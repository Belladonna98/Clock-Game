import { useEffect, useMemo, useRef, useState } from 'react';
import { type GeneratedPuzzle } from '../game/generator';
import { applyMove, status as puzzleStatus } from '../game/rules';
import { Solver } from '../game/solver';
import { hintPrice, levelReward, stepPrice, type Reward } from '../game/economy';
import { getAttempt, getSave, payForHelp, recordFail, setSettings, useSave } from '../state/store';
import { ClockFace } from '../ui/ClockFace';
import { Button, Modal, Speech, TopBar, fmt, sfx, vibrate } from '../ui/common';
import { Pipp } from '../art/Mascots';

export interface GameProps {
  puzzle: GeneratedPuzzle;
  attemptKey: string;
  title: string;
  subtitle: string;
  endless?: boolean;
  /** Wiederholung eines gelösten Levels: keine Punkte */
  practice?: boolean;
  /** wird beim Sieg aufgerufen und gibt einen Zusatztext zurück (z. B. „Stufe freigeschaltet“) */
  onWin: (reward: Reward, perfect: boolean) => string | void;
  onNext: () => void;
  nextLabel: string;
  onExit: () => void;
}

type Overlay = null | 'pause' | 'won' | 'lost' | 'unsolvable';

export function GameScreen({ puzzle, attemptKey, title, subtitle, endless, practice, onWin, onNext, nextLabel, onExit }: GameProps) {
  const save = useSave();
  const [path, setPath] = useState<number[]>([]);
  const [hints, setHints] = useState<number[]>([]);
  const [overlay, setOverlay] = useState<Overlay>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [reward, setReward] = useState<{ r: Reward; perfect: boolean; extra?: string } | null>(null);
  const [shake, setShake] = useState(false);
  const solver = useMemo(() => new Solver(puzzle), [puzzle]);
  const timers = useRef<number[]>([]);
  const n = puzzle.n;
  const st = puzzleStatus(puzzle, { path });
  const attempt = getAttempt(save, attemptKey);

  // neues Rätsel -> Zustand zurücksetzen
  useEffect(() => {
    setPath([]); setHints([]); setOverlay(null); setReward(null);
  }, [puzzle]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const later = (fn: () => void, ms: number) => { timers.current.push(window.setTimeout(fn, ms)); };
  const showToast = (msg: string) => { setToast(msg); later(() => setToast(null), 2600); };

  function select(pos: number) {
    if (st === 'won' || st === 'lost') return;
    const next = applyMove(puzzle, { path }, pos).path;
    setPath(next);
    setHints([]);
    sfx('move', next.length / n);
    vibrate(12);
    const ns = puzzleStatus(puzzle, { path: next });
    if (ns === 'won') {
      const a = getAttempt(getSave(), attemptKey);
      const r = practice ? { base: 0, noFailBonus: 0, noHintBonus: 0, total: 0 } : levelReward({ n, failed: a.fails > 0, usedHelp: a.usedHelp, endless });
      const perfect = a.fails === 0 && !a.usedHelp;
      const extra = onWin(r, perfect) || undefined;
      setReward({ r, perfect, extra });
      later(() => { sfx('win'); vibrate([30, 40, 30, 40, 80]); }, 250);
      later(() => setOverlay('won'), 1300);
    } else if (ns === 'lost') {
      recordFail(attemptKey);
      later(() => { sfx('lose'); vibrate([90, 60, 90]); }, 200);
      later(() => setOverlay('lost'), 900);
    }
  }

  function invalid() {
    if (st === 'won' || st === 'lost') return;
    sfx('invalid');
    setShake(true);
    later(() => setShake(false), 350);
  }

  function restart(countFail = true) {
    if (countFail && st === 'playing' && path.length >= 2) {
      recordFail(attemptKey);
      showToast('Neustart zählt als Fehlversuch');
    }
    setPath([]); setHints([]); setOverlay(null);
  }

  function help(kind: 'hint' | 'step') {
    if (st === 'won' || st === 'lost') return;
    if (!solver.isSolvable(path)) { sfx('invalid'); setOverlay('unsolvable'); return; }
    const price = kind === 'hint' ? hintPrice(n) : stepPrice(n);
    if (!payForHelp(attemptKey, price)) {
      sfx('invalid');
      showToast(`Nicht genug Punkte (${fmt(price)} benötigt)`);
      return;
    }
    const move = solver.bestMove(path)!;
    sfx('hint');
    if (kind === 'hint') {
      setHints([move]);
      showToast(path.length === 0 ? 'Guter Startpunkt markiert' : 'Von diesem Kristall aus ist noch eine Lösung möglich');
    } else {
      select(move);
    }
  }

  const moves = Math.max(0, path.length - 1);
  const canHelp = st === 'start' || st === 'playing';
  const wouldCountFail = st === 'playing' && path.length >= 2;

  return (
    <div className="screen game">
      <TopBar title={title} onBack={() => setOverlay('pause')} />
      <div className="game-sub">
        <span>{subtitle}</span>
        {practice && <span className="tag">Wiederholung · keine Punkte</span>}
        {!practice && attempt.fails > 0 && <span className="tag tag-warn">Fehlversuche: {attempt.fails}</span>}
        {!practice && attempt.usedHelp && <span className="tag">Hilfe genutzt</span>}
      </div>

      <div className={`clock-wrap ${shake ? 'shake' : ''}`}>
        <ClockFace
          puzzle={puzzle}
          path={path}
          dialId={save.equipped.dial}
          handsId={save.equipped.hands}
          onSelect={select}
          onInvalid={invalid}
          hints={hints}
          disabled={overlay !== null}
        />
      </div>

      <div className="game-info">
        {st === 'start' ? <span className="pulse-text">Tippe auf einen Kristall, um zu starten</span> : <span>Zug <b>{moves}</b> / {n - 1}</span>}
      </div>

      <div className="game-actions">
        <Button variant="ghost" small onClick={() => restart()} disabled={path.length === 0}>
          ↺ Neustart{wouldCountFail && <small>zählt als Fehlversuch</small>}
        </Button>
        <Button variant="ghost" small onClick={() => help('hint')} disabled={!canHelp}>
          ✦ Hinweis<small>{fmt(hintPrice(n))} P</small>
        </Button>
        <Button variant="ghost" small onClick={() => help('step')} disabled={!canHelp}>
          ➤ Lösungsschritt<small>{fmt(stepPrice(n))} P</small>
        </Button>
      </div>

      {toast && <div className="toast">{toast}</div>}

      {overlay === 'pause' && (
        <Modal onClose={() => setOverlay(null)}>
          <h3>Pause</h3>
          <label className="slider-row">Musik
            <input type="range" min={0} max={100} value={Math.round(save.settings.music * 100)} onChange={(e) => setSettings({ music: +e.target.value / 100 })} />
          </label>
          <label className="slider-row">Sounds
            <input type="range" min={0} max={100} value={Math.round(save.settings.sfx * 100)} onChange={(e) => setSettings({ sfx: +e.target.value / 100 })} />
          </label>
          <div className="modal-actions col">
            <Button onClick={() => setOverlay(null)}>Weiter</Button>
            <Button variant="ghost" onClick={() => restart()}>Neustart{wouldCountFail ? ' (Fehlversuch)' : ''}</Button>
            <Button variant="ghost" onClick={onExit}>Zum Menü</Button>
          </div>
        </Modal>
      )}

      {overlay === 'won' && reward && (
        <Modal className="win-modal">
          <Pipp mood="wow" size={96} className="bounce" />
          <h3>Gelöst!</h3>
          {practice ? <p>Wiederholung geschafft – sehr gut!</p> : (
            <div className="reward-table">
              <div><span>Grundpunkte ({n} Ziffern{endless ? ' · Endlos ×2' : ''})</span><b>+{fmt(reward.r.base)}</b></div>
              <div className={reward.r.noFailBonus ? '' : 'muted'}><span>Ohne Fehlversuch</span><b>+{fmt(reward.r.noFailBonus)}</b></div>
              <div className={reward.r.noHintBonus ? '' : 'muted'}><span>Ohne Hilfe</span><b>+{fmt(reward.r.noHintBonus)}</b></div>
              <div className="sum"><span>Gesamt</span><b>+{fmt(reward.r.total)}</b></div>
            </div>
          )}
          {reward.perfect && !practice && <p className="perfect">★ Perfekt gelöst ★</p>}
          {reward.extra && <p className="unlock-msg">{reward.extra}</p>}
          <div className="modal-actions">
            <Button variant="ghost" onClick={onExit}>Menü</Button>
            <Button variant="gold" onClick={onNext}>{nextLabel}</Button>
          </div>
        </Modal>
      )}

      {overlay === 'lost' && (
        <Modal>
          <Speech mood="sad">
            <b>Sackgasse!</b> Beide Zeiger zeigen auf verbrauchte Kristalle. Du bekommst dasselbe Ziffernblatt noch einmal.
          </Speech>
          <div className="modal-actions">
            <Button variant="ghost" onClick={onExit}>Menü</Button>
            <Button onClick={() => restart(false)}>Nochmal versuchen</Button>
          </div>
        </Modal>
      )}

      {overlay === 'unsolvable' && (
        <Modal onClose={() => setOverlay(null)}>
          <Speech mood="sad">
            Von hier aus ist das Rätsel leider <b>nicht mehr lösbar</b>. Es wurden keine Punkte abgezogen.
          </Speech>
          <div className="modal-actions">
            <Button variant="ghost" onClick={() => setOverlay(null)}>Weiterspielen</Button>
            <Button onClick={() => restart()}>Neustart</Button>
          </div>
        </Modal>
      )}
    </div>
  );
}
