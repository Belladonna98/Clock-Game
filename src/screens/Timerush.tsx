import { TR_INFO, TR_LEVELS, TR_MODES, secondsForDigits, type TrMode } from '../game/timerush';
import { isTrComplete, isTrEndlessUnlocked, isTrUnlocked, useSave } from '../state/store';
import { Button, Speech, TopBar, fmt, sfx } from '../ui/common';
import { FrameArt } from '../art/Frames';
import { trFrameId } from '../game/frames';
import type { Route } from '../App';

export function Timerush({ go }: { go: (r: Route) => void }) {
  const s = useSave();
  const endlessOpen = isTrEndlessUnlocked(s);
  return (
    <div className="screen">
      <TopBar title="Timerush" onBack={() => go({ name: 'home' })} />
      <p className="screen-intro">Löse das Ziffernblatt, bevor die Zeit abläuft. Scheiterst du, gibt es ein neues. Übrige Sekunden bringen Bonuspunkte.</p>
      <div className="tr-modes">
        {TR_MODES.map((m) => {
          const info = TR_INFO[m];
          const open = isTrUnlocked(s, m);
          const solved = Math.min(s.timerush.solved[m], TR_LEVELS);
          return (
            <button key={m} className={`tr-card tr-${m} ${open ? '' : 'locked'} ${isTrComplete(s, m) ? 'done' : ''}`} disabled={!open}
              onClick={() => { sfx('tap'); go({ name: 'trLevels', mode: m }); }}>
              <svg viewBox="0 0 120 120" width="56" height="56" aria-hidden><FrameArt id={trFrameId(m)} /></svg>
              <div className="tier-text">
                <b>{info.name}</b>
                <span>{info.digits} Ziffern · {info.seconds} Sekunden</span>
              </div>
              <div className="tier-progress">
                {open ? <><div className="bar"><i style={{ width: `${(solved / TR_LEVELS) * 100}%` }} /></div><span>{solved}/{TR_LEVELS}</span></> : <span className="lock">🔒</span>}
              </div>
            </button>
          );
        })}
        <button className={`tr-card tr-endlos ${endlessOpen ? '' : 'locked'}`} disabled={!endlessOpen} onClick={() => { sfx('tap'); go({ name: 'trEndless' }); }}>
          <span className="tr-infinity">∞</span>
          <div className="tier-text">
            <b>Endlos-Timerush</b>
            <span>{endlessOpen ? `Zufällige Ziffern (5–25), passende Zeit · gelöst: ${fmt(s.timerush.endless.solved)}` : 'Nach allen Level von „Schwer“'}</span>
          </div>
          {!endlessOpen && <span className="lock">🔒</span>}
        </button>
      </div>
    </div>
  );
}

export function TrLevels({ mode, go }: { mode: TrMode; go: (r: Route) => void }) {
  const s = useSave();
  const solved = s.timerush.solved[mode];
  return (
    <div className="screen">
      <TopBar title={`Timerush ${TR_INFO[mode].name}`} onBack={() => go({ name: 'timerush' })} />
      <p className="screen-intro">{TR_INFO[mode].digits} Ziffern · {TR_INFO[mode].seconds} Sekunden pro Level</p>
      <div className="level-grid">
        {Array.from({ length: TR_LEVELS }, (_, l) => {
          const done = l < solved;
          const open = l <= solved;
          return (
            <button key={l} disabled={!open} className={`level-cell ${done ? 'solved' : open ? 'open' : 'locked'}`}
              onClick={() => { sfx('tap'); go({ name: 'trPlay', mode, level: l }); }}>
              <span>{l + 1}</span>
              {done && <i className="check">✓</i>}
              {!open && <i className="lock">🔒</i>}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function TrEndlessIntro({ go }: { go: (r: Route) => void }) {
  return (
    <div className="screen">
      <TopBar title="Endlos-Timerush" onBack={() => go({ name: 'timerush' })} />
      <div className="center-box">
        <Speech mood="wow">Jedes Rätsel hat eine <b>zufällige Anzahl Ziffern</b> von 5 bis 25. Die Zeit passt sich an: von {secondsForDigits(5)} Sekunden bis {Math.round(secondsForDigits(25) / 60 * 10) / 10} Minuten. Punkte gibt es doppelt!</Speech>
        <Button variant="gold" onClick={() => go({ name: 'trEndlessPlay' })}>Starten</Button>
      </div>
    </div>
  );
}
