import { ENDLESS_FACTOR, endlessBasePoints } from '../game/economy';
import { TR_ENDLESS_MAX, TR_ENDLESS_MIN, TR_INFO, TR_LEVELS, TR_MODES, secondsForDigits, type TrMode } from '../game/timerush';
import { isTrComplete, isTrEndlessUnlocked, isTrUnlocked, setTrEndlessChoice, useSave } from '../state/store';
import { Button, DigitSlider, Speech, TopBar, fmt, sfx } from '../ui/common';
import { FrameArt } from '../art/Frames';
import { trFrameId } from '../game/frames';
import type { Route } from '../App';

export function Timerush({ go }: { go: (r: Route) => void }) {
  const s = useSave();
  return (
    <div className="screen">
      <TopBar title="Timerush" onBack={() => go({ name: 'home' })} />
      <p className="screen-intro">Löse das Ziffernblatt, bevor die Zeit abläuft. Scheiterst du, gibt es ein neues. Übrige Sekunden bringen Bonuspunkte.</p>
      <div className="tr-modes">
        {TR_MODES.map((m, i) => {
          const info = TR_INFO[m];
          const open = isTrUnlocked(s, m);
          const solved = Math.min(s.timerush.solved[m], TR_LEVELS);
          return (
            <button key={m} className={`tr-card tr-${m} ${open ? '' : 'locked'} ${isTrComplete(s, m) ? 'done' : ''}`} disabled={!open}
              onClick={() => { sfx('tap'); go({ name: 'trLevels', mode: m }); }}>
              <svg viewBox="0 0 120 120" width="56" height="56" aria-hidden><FrameArt id={trFrameId(m)} /></svg>
              <div className="tier-text">
                <b>{info.name}</b>
                <span>{open ? `${info.digits} Ziffern · ${info.seconds} Sekunden` : `Schließe „${TR_INFO[TR_MODES[i - 1]].name}“ komplett ab`}</span>
              </div>
              <div className="tier-progress">
                {open ? <><div className="bar"><i style={{ width: `${(solved / TR_LEVELS) * 100}%` }} /></div><span>{solved}/{TR_LEVELS}</span></> : <span className="lock">🔒</span>}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function TrLevels({ mode, go }: { mode: TrMode; go: (r: Route) => void }) {
  const s = useSave();
  const solved = s.timerush.solved[mode];
  return (
    <div className="screen">
      <TopBar title={TR_INFO[mode].name} onBack={() => go({ name: 'timerush' })} />
      <p className="screen-intro">{TR_INFO[mode].digits} Ziffern · {TR_INFO[mode].seconds} Sekunden pro Level</p>
      <div className="level-grid">
        {Array.from({ length: TR_LEVELS }, (_, l) => {
          const done = l < solved;
          const open = l <= solved;
          const perfect = s.perfect.includes(`tr-${mode}-${l}`);
          return (
            <button key={l} disabled={!open} className={`level-cell ${done ? 'solved' : open ? 'open' : 'locked'}`}
              onClick={() => { sfx('tap'); go({ name: 'trPlay', mode, level: l }); }}>
              <span>{l + 1}</span>
              {done && <i className={perfect ? 'star' : 'check'}>{perfect ? '★' : '✓'}</i>}
              {!open && <i className="lock">🔒</i>}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** Endlos-Timerush: eigener Punkt im Hauptmenü, Ziffern per Regler 7–13 */
export function TrEndless({ go }: { go: (r: Route) => void }) {
  const s = useSave();
  const open = isTrEndlessUnlocked(s);
  const { choice, solved } = s.timerush.endless;
  return (
    <div className="screen">
      <TopBar title="Endlos-Timerush" onBack={() => go({ name: 'home' })} />
      <div className="center-box">
        {!open ? (
          <>
            <div className="big-lock">🔒</div>
            <Speech mood="talk">Der Endlos-Timerush öffnet sich, sobald du alle 25 Level von Timerush <b>„{TR_INFO.schwer.name}“</b> geschafft hast.</Speech>
          </>
        ) : (
          <>
            <p className="screen-intro">Gelöste Rätsel: <b>{fmt(solved)}</b></p>
            <Speech mood="wow">Stell die Ziffern ein, die Zeit passt sich an. Mehr Ziffern bringen viel mehr Punkte!</Speech>
            <DigitSlider min={TR_ENDLESS_MIN} max={TR_ENDLESS_MAX} value={choice} onChange={setTrEndlessChoice}
              info={(n) => `${secondsForDigits(n)} Sekunden · ${fmt(endlessBasePoints(n))} Punkte (×${String(ENDLESS_FACTOR[n]).replace('.', ',')}) + Boni`} />
            <Button variant="gold" onClick={() => go({ name: 'trEndlessPlay' })}>Starten</Button>
          </>
        )}
      </div>
    </div>
  );
}
