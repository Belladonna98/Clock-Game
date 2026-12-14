import { useState } from 'react';
import { resetProgress, setSettings, update, useSave, type AnimSpeed } from '../state/store';
import { Button, Modal, TopBar } from '../ui/common';
import type { Route } from '../App';

export function Settings({ go }: { go: (r: Route) => void }) {
  const s = useSave();
  const st = s.settings;
  const [confirm, setConfirm] = useState(0);
  return (
    <div className="screen">
      <TopBar title="Einstellungen" onBack={() => go({ name: 'home' })} />
      <div className="settings">
        <label className="slider-row">Musik <span>{Math.round(st.music * 100)} %</span>
          <input type="range" min={0} max={100} value={Math.round(st.music * 100)} onChange={(e) => setSettings({ music: +e.target.value / 100 })} />
        </label>
        <label className="slider-row">Soundeffekte <span>{Math.round(st.sfx * 100)} %</span>
          <input type="range" min={0} max={100} value={Math.round(st.sfx * 100)} onChange={(e) => setSettings({ sfx: +e.target.value / 100 })} />
        </label>
        <label className="slider-row">Helligkeit <span>{Math.round(st.brightness * 100)} %</span>
          <input type="range" min={60} max={130} value={Math.round(st.brightness * 100)} onChange={(e) => setSettings({ brightness: +e.target.value / 100 })} />
        </label>
        <label className="toggle-row">Vibration
          <input type="checkbox" checked={st.vibration} onChange={(e) => setSettings({ vibration: e.target.checked })} />
        </label>
        <div className="seg-row">
          <span>Animationstempo</span>
          <div className="seg">
            {(['langsam', 'normal', 'schnell'] as AnimSpeed[]).map((a) => (
              <button key={a} className={st.animSpeed === a ? 'active' : ''} onClick={() => setSettings({ animSpeed: a })}>{a[0].toUpperCase() + a.slice(1)}</button>
            ))}
          </div>
        </div>
        <Button variant="ghost" onClick={() => { update((x) => ({ ...x, tutorialDone: false })); go({ name: 'tutorial' }); }}>Tutorial erneut ansehen</Button>
        <Button variant="danger" onClick={() => setConfirm(1)}>Fortschritt zurücksetzen</Button>
        <p className="muted small">Chronara · Version 1.0 · Spielstand wird nur auf diesem Gerät gespeichert.</p>
      </div>
      {confirm > 0 && (
        <Modal onClose={() => setConfirm(0)}>
          <h3>{confirm === 1 ? 'Fortschritt zurücksetzen?' : 'Wirklich sicher?'}</h3>
          <p>{confirm === 1 ? 'Alle Level, Punkte und gekauften Designs gehen verloren. Deine Einstellungen bleiben erhalten.' : 'Das kann nicht rückgängig gemacht werden.'}</p>
          <div className="modal-actions">
            <Button variant="ghost" onClick={() => setConfirm(0)}>Abbrechen</Button>
            <Button variant="danger" onClick={() => { if (confirm === 1) setConfirm(2); else { resetProgress(); setConfirm(0); go({ name: 'home' }); } }}>
              {confirm === 1 ? 'Weiter' : 'Endgültig löschen'}
            </Button>
          </div>
        </Modal>
      )}
    </div>
  );
}
