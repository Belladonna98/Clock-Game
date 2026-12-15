import { useEffect, useMemo, useRef, useState } from 'react';
import { type GeneratedPuzzle } from '../game/generator';
import { applyMove, status as puzzleStatus } from '../game/rules';
import { Solver } from '../game/solver';
import { hintPrice, levelReward, stepPrice, type Reward } from '../game/economy';
import { TIME_PACK_SECONDS, timePackPrice, type TrMode } from '../game/timerush';
import { getAttempt, getSave, payForHelp, recordFail, setSettings, useSave } from '../state/store';
import { ClockFace } from '../ui/ClockFace';
import { Button, Modal, Speech, TopBar, fmt, sfx, vibrate } from '../ui/common';
import { Pipp } from '../art/Mascots';

export interface TimerInfo { used: number; left: number }

export interface GameProps {
  puzzle: GeneratedPuzzle;
  attemptKey: string;
  title: string;
  subtitle: string;
  endless?: boolean;
  /** Wiederholung eines gelösten Levels: keine Punkte */
  practice?: boolean;
  /** Timerush: Zeitlimit in Sekunden; bei Scheitern gibt es ein neues Ziffernblatt */
  timer?: { seconds: number; mode?: TrMode };
  /** wird beim Sieg aufgerufen und gibt einen Zusatztext zurück (z. B. „Stufe freigeschaltet“) */
  onWin: (reward: Reward, perfect: boolean, time?: TimerInfo) => string | void;
  /** Timerush: neues Ziffernblatt nach Scheitern */
  onNewBoard?: () => void;
  onNext: () => void;
  nextLabel: string;
  onExit: () => void;
}

type Overlay = null | 'ready' | 'pause' | 'won' | 'lost' | 'timeup' | 'unsolvable';

const fmtTime = (ms: number) => {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

export function GameScreen({ puzzle, attemptKey, title, subtitle, endless, practice, timer, onWin, onNewBoard, onNext, nextLabel, onExit }: GameProps) {
  const save = useSave();
  const [path, setPath] = useState<number[]>([]);
  const [hints, setHints] = useState<number[]>([]);
  const [overlay, setOverlay] = useState<Overlay>(timer ? 'ready' : null);
  const [toast, setToast] = useState<string | null>(null);
  const [reward, setReward] = useState<{ r: Reward; perfect: boolean; extra?: string; time?: TimerInfo } | null>(null);
  const [shake, setShake] = useState(false);
  const solver = useMemo(() => new Solver(puzzle), [puzzle]);
  const timers = useRef<number[]>([]);
  const n = puzzle.n;
  const st = puzzleStatus(puzzle, { path });
  const attempt = getAttempt(save, attemptKey);

  // ----- Timerush-Uhr -----
  const limitMs = (timer?.seconds ?? 0) * 1000;
  const [remaining, setRemaining] = useState(limitMs);
  const [running, setRunning] = useState(false);
  const [bought, setBought] = useState(0);
  const endAt = useRef(0);
  const remainingRef = useRef(limitMs);

  // neues Rätsel -> Zustand zurücksetzen
  useEffect(() => {
    setPath([]); setHints([]); setReward(null); setBought(0);
    setRemaining(limitMs); remainingRef.current = limitMs; setRunning(false);
    setOverlay(timer ? 'ready' : null);
  }, [puzzle]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  useEffect(() => {
    if (!running) return;
    endAt.current = performance.now() + remainingRef.current;
    const id = window.setInterval(() => {
      const left = endAt.current - performance.now();
      remainingRef.current = left;
      setRemaining(left);
      if (left <= 0) {
        clearInterval(id);
        setRunning(false);
        remainingRef.current = 0;
        recordFail(attemptKey);
        sfx('lose');
        vibrate([90, 60, 90]);
        setOverlay('timeup');
      }
    }, 100);
    return () => clearInterval(id);
  }, [running, attemptKey]);

  const later = (fn: () => void, ms: number) => { timers.current.push(window.setTimeout(fn, ms)); };
  const showToast = (msg: string) => { setToast(msg); later(() => setToast(null), 2600); };

  function startTimer() {
    setOverlay(null);
    setRunning(true);
    sfx('unlock');
  }

  function select(pos: number) {
    if (st === 'won' || st === 'lost' || (timer && !running)) return;
    const next = applyMove(puzzle, { path }, pos).path;
    setPath(next);
    setHints([]);
    sfx('move', next.length / n);
    vibrate(12);
    const ns = puzzleStatus(puzzle, { path: next });
    if (ns === 'won') {
      let time: TimerInfo | undefined;
      if (timer) {
        setRunning(false);
        const left = Math.max(0, endAt.current - performance.now());
        time = { used: Math.max(0, (limitMs + bought * TIME_PACK_SECONDS * 1000 - left) / 1000), left: left / 1000 };
      }
      const a = getAttempt(getSave(), attemptKey);
      const r = practice
        ? { base: 0, noFailBonus: 0, noHintBonus: 0, timeBonus: 0, total: 0 }
        : levelReward({ n, failed: a.fails > 0, usedHelp: a.usedHelp, endless, timeLeftRatio: time ? time.left / (timer!.seconds + bought * TIME_PACK_SECONDS) : undefined });
      const perfect = a.fails === 0 && !a.usedHelp;
      const extra = onWin(r, perfect, time) || undefined;
      setReward({ r, perfect, extra, time });
      later(() => { sfx('win'); vibrate([30, 40, 30, 40, 80]); }, 250);
      later(() => setOverlay('won'), 1300);
    } else if (ns === 'lost') {
      setRunning(false);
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

  /** Neustart. Im Timerush gibt es dabei immer ein neues Ziffernblatt. */
  function restart(countFail = true) {
    const midGame = st === 'playing' && path.length >= 2;
    if (countFail && (midGame || (timer && running))) {
      recordFail(attemptKey);
      showToast(timer ? 'Aufgegeben: neues Ziffernblatt' : 'Neustart zählt als Fehlversuch');
    }
    setHints([]);
    if (timer && onNewBoard) { setRunning(false); onNewBoard(); return; }
    setPath([]); setOverlay(null);
  }

  function help(kind: 'hint' | 'step') {
    if (st === 'won' || st === 'lost' || (timer && !running)) return;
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

  const timePrice = timePackPrice(n, bought, endless);
  function buyTime() {
    if (!timer || !running) return;
    if (!payForHelp(attemptKey, timePrice, timer.mode)) {
      sfx('invalid');
      showToast(`Nicht genug Punkte (${fmt(timePrice)} benötigt)`);
      return;
    }
    endAt.current += TIME_PACK_SECONDS * 1000;
    remainingRef.current += TIME_PACK_SECONDS * 1000;
    setRemaining(remainingRef.current);
    setBought((b) => b + 1);
    sfx('buy');
    showToast(`+${TIME_PACK_SECONDS} Sekunden`);
  }

  function pause() {
    if (timer && running) { setRunning(false); }
    setOverlay('pause');
  }
  function resume() {
    setOverlay(null);
    if (timer && remainingRef.current > 0 && st !== 'won' && st !== 'lost') setRunning(true);
  }

  const moves = Math.max(0, path.length - 1);
  const canHelp = (st === 'start' || st === 'playing') && (!timer || running);
  const wouldCountFail = st === 'playing' && path.length >= 2;
  const totalMs = limitMs + bought * TIME_PACK_SECONDS * 1000;
  const urgent = timer && remaining < 6000;

  return (
    <div className={`screen game ${timer ? 'timerush' : ''}`}>
      <TopBar title={title} onBack={pause} />
      <div className="game-sub">
        <span>{subtitle}</span>
        {practice && <span className="tag">Wiederholung · keine Punkte</span>}
        {!practice && attempt.fails > 0 && <span className="tag tag-warn">Fehlversuche: {attempt.fails}</span>}
        {!practice && attempt.usedHelp && <span className="tag">Hilfe genutzt</span>}
      </div>

      {timer && (
        <div className={`timer ${urgent ? 'urgent' : ''}`} role="timer" aria-live="off">
          <span className="timer-text">⏳ {fmtTime(remaining)}</span>
          <div className="timer-bar"><i style={{ width: `${Math.max(0, Math.min(100, (remaining / totalMs) * 100))}%` }} /></div>
        </div>
      )}

      <div className={`clock-wrap ${shake ? 'shake' : ''} ${timer && !running && st !== 'won' ? 'veiled' : ''}`}>
        <ClockFace
          puzzle={puzzle}
          path={path}
          dialId={save.equipped.dial}
          handsId={save.equipped.hands}
          onSelect={select}
          onInvalid={invalid}
          hints={hints}
          disabled={overlay !== null || (!!timer && !running)}
        />
      </div>

      <div className="game-info">
        {st === 'start' ? <span className="pulse-text">Tippe auf einen Kristall, um zu starten</span> : <span>Zug <b>{moves}</b> / {n - 1}</span>}
      </div>

      <div className="game-actions">
        <Button variant="ghost" small onClick={() => restart()} disabled={!timer && path.length === 0}>
          ↺ {timer ? 'Neues Blatt' : 'Neustart'}{(wouldCountFail || (timer && running)) && <small>zählt als Fehlversuch</small>}
        </Button>
        {timer && (
          <Button variant="gold" small onClick={buyTime} disabled={!running}>
            ⏳ +{TIME_PACK_SECONDS} s<small>{fmt(timePrice)} P</small>
          </Button>
        )}
        <Button variant="ghost" small onClick={() => help('hint')} disabled={!canHelp}>
          ✦ Hinweis<small>{fmt(hintPrice(n))} P</small>
        </Button>
        <Button variant="ghost" small onClick={() => help('step')} disabled={!canHelp}>
          ➤ {timer ? 'Schritt' : 'Lösungsschritt'}<small>{fmt(stepPrice(n))} P</small>
        </Button>
      </div>

      {toast && <div className="toast">{toast}</div>}

      {overlay === 'ready' && timer && (
        <Modal>
          <Speech mood="wow">
            <b>{n} Ziffern</b> in <b>{fmtTime(limitMs)}</b> Minuten! Die Uhr startet, sobald du auf „Los!“ tippst. Scheiterst du, gibt es ein neues Ziffernblatt.
          </Speech>
          <div className="modal-actions">
            <Button variant="ghost" onClick={onExit}>Zurück</Button>
            <Button variant="gold" onClick={startTimer}>Los!</Button>
          </div>
        </Modal>
      )}

      {overlay === 'pause' && (
        <Modal onClose={resume}>
          <h3>Pause</h3>
          {timer && <p className="muted small">Die Uhr ist angehalten, das Ziffernblatt ist verdeckt.</p>}
          <label className="slider-row">Musik
            <input type="range" min={0} max={100} value={Math.round(save.settings.music * 100)} onChange={(e) => setSettings({ music: +e.target.value / 100 })} />
          </label>
          <label className="slider-row">Sounds
            <input type="range" min={0} max={100} value={Math.round(save.settings.sfx * 100)} onChange={(e) => setSettings({ sfx: +e.target.value / 100 })} />
          </label>
          <div className="modal-actions col">
            <Button onClick={resume}>Weiter</Button>
            <Button variant="ghost" onClick={() => restart()}>{timer ? 'Neues Ziffernblatt' : 'Neustart'}{wouldCountFail || timer ? ' (Fehlversuch)' : ''}</Button>
            <Button variant="ghost" onClick={onExit}>Zum Menü</Button>
          </div>
        </Modal>
      )}

      {overlay === 'won' && reward && (
        <Modal className="win-modal">
          <Pipp mood="wow" size={96} className="bounce" />
          <h3>Gelöst!</h3>
          {reward.time && <p className="muted">Zeit: {reward.time.used.toFixed(1).replace('.', ',')} s · Rest: {reward.time.left.toFixed(1).replace('.', ',')} s</p>}
          {practice ? <p>Wiederholung geschafft – sehr gut!</p> : (
            <div className="reward-table">
              <div><span>Grundpunkte ({n} Ziffern{endless ? ' · Endlos ×2' : ''})</span><b>+{fmt(reward.r.base)}</b></div>
              <div className={reward.r.noFailBonus ? '' : 'muted'}><span>Ohne Fehlversuch</span><b>+{fmt(reward.r.noFailBonus)}</b></div>
              <div className={reward.r.noHintBonus ? '' : 'muted'}><span>Ohne Hilfe</span><b>+{fmt(reward.r.noHintBonus)}</b></div>
              {timer && <div className={reward.r.timeBonus ? '' : 'muted'}><span>Zeitbonus</span><b>+{fmt(reward.r.timeBonus)}</b></div>}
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

      {(overlay === 'lost' || overlay === 'timeup') && (
        <Modal>
          <h3 className="gameover">Game Over</h3>
          <Speech mood="sad">
            {overlay === 'timeup'
              ? <><b>Die Zeit ist abgelaufen!</b> Versuch es mit einem neuen Ziffernblatt.</>
              : timer
                ? <><b>Sackgasse!</b> Beide Zeiger zeigen auf verbrauchte Kristalle. Du bekommst ein neues Ziffernblatt.</>
                : <><b>Sackgasse!</b> Beide Zeiger zeigen auf verbrauchte Kristalle. Du bekommst dasselbe Ziffernblatt noch einmal.</>}
          </Speech>
          <div className="modal-actions">
            <Button variant="ghost" onClick={onExit}>Menü</Button>
            <Button onClick={() => restart(false)}>{timer ? 'Neues Ziffernblatt' : 'Nochmal versuchen'}</Button>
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
            <Button onClick={() => restart()}>{timer ? 'Neues Blatt' : 'Neustart'}</Button>
          </div>
        </Modal>
      )}
    </div>
  );
}
