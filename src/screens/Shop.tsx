import { useMemo, useState } from 'react';
import { audio } from '../audio/engine';
import { useCustomItems } from '../audio/manifest';
import { RARITY_LABELS, RARITY_ORDER, SHOP_ITEMS, type Category, type ShopItem } from '../game/shopCatalog';
import { buyItem, equip, isOwned, useSave } from '../state/store';
import { ClockFace } from '../ui/ClockFace';
import { Background, Button, Modal, RarityBadge, TopBar, fmt, sfx, vibrate } from '../ui/common';
import type { Route } from '../App';
import { AvatarArt } from '../art/Avatars';
import { ProfilePicture } from '../art/Frames';

const SAMPLE = { n: 8, values: [3, 1, 2, 4, 1, 3, 2, 2], seed: 'vorschau' };
const SAMPLE_PATH = [0, 3, 7, 5];
type Tab = 'dial' | 'hands' | 'background' | 'music' | 'sfx' | 'profile';
const TABS: [Tab, string][] = [['dial', 'Ziffernblatt'], ['hands', 'Zeiger'], ['background', 'Hintergrund'], ['profile', 'Profil'], ['music', 'Musik'], ['sfx', 'Soundeffekte']];
const tabCats = (t: Tab): Category[] => (t === 'profile' ? ['avatar', 'frame'] : [t]);

function Preview({ item, big }: { item: ShopItem; big?: boolean }) {
  const s = useSave();
  switch (item.category) {
    case 'dial':
      return <div className="pv pv-clock"><ClockFace preview puzzle={SAMPLE} path={SAMPLE_PATH} dialId={item.id} handsId={s.equipped.hands} /></div>;
    case 'hands':
      return <div className="pv pv-clock"><ClockFace preview puzzle={SAMPLE} path={SAMPLE_PATH} dialId={s.equipped.dial} handsId={item.id} /></div>;
    case 'background': {
      return <div className={`pv pv-bg ${big ? 'big' : ''}`}><Background id={item.id} contained /></div>;
    }
    case 'music':
      return (
        <button className="pv pv-audio" onClick={(e) => { e.stopPropagation(); audio.preview(item.id); }} aria-label="Hörprobe">
          <span>♫</span><small>Hörprobe</small>
        </button>
      );
    case 'avatar':
      return <div className="pv pv-avatar"><AvatarArt id={item.id} size={big ? 150 : 96} /></div>;
    case 'frame':
      return <div className="pv pv-avatar"><ProfilePicture avatarId={s.equipped.avatar} frameId={item.id} size={big ? 170 : 110} /></div>;
    case 'sfx':
      return (
        <button className="pv pv-audio" onClick={(e) => {
          e.stopPropagation(); audio.unlock();
          audio.sfx('move', item.id, 0.3);
          setTimeout(() => audio.sfx('move', item.id, 0.6), 250);
          setTimeout(() => audio.sfx('win', item.id), 600);
        }} aria-label="Klangprobe">
          <span>♪</span><small>Probe</small>
        </button>
      );
  }
}

export function Shop({ go }: { go: (r: Route) => void }) {
  const s = useSave();
  const custom = useCustomItems();
  const [tab, setTab] = useState<Tab>('dial');
  const [selected, setSelected] = useState<ShopItem | null>(null);
  const [celebrate, setCelebrate] = useState<ShopItem | null>(null);
  const all = useMemo(() => [...SHOP_ITEMS, ...custom], [custom]);
  const sortItems = (list: ShopItem[]) => list.sort((a, b) => RARITY_ORDER.indexOf(a.rarity) - RARITY_ORDER.indexOf(b.rarity) || a.price - b.price);
  const ownedCount = all.filter((i) => isOwned(s, i.id)).length;

  function buy(item: ShopItem) {
    if (buyItem(item.id, item.price)) {
      sfx('buy');
      vibrate([20, 30, 60]);
      equip(item.category, item.id);
      setSelected(null);
      setCelebrate(item);
    }
  }

  return (
    <div className="screen shop">
      <TopBar title="Shop" onBack={() => go({ name: 'home' })} />
      <p className="screen-intro">Sammlung: <b>{ownedCount}</b> / {all.length}</p>
      <div className="tabs" role="tablist">
        {TABS.map(([t, label]) => (
          <button key={t} role="tab" aria-selected={tab === t} className={tab === t ? 'active' : ''} onClick={() => { sfx('tap'); setTab(t); }}>{label}</button>
        ))}
      </div>
      {tabCats(tab).map((cat) => (
      <section key={cat}>
      {tab === 'profile' && <h4 className="section-h">{cat === 'avatar' ? 'Profilbilder' : 'Rahmen'}</h4>}
      {cat === 'frame' && <p className="muted small">Weitere Rahmen erspielst du, indem du Ränge und Timerush-Schwierigkeiten abschließt.</p>}
      <div className="shop-grid">
        {sortItems(all.filter((i) => i.category === cat)).map((item) => {
          const owned = isOwned(s, item.id);
          const equipped = s.equipped[item.category] === item.id;
          return (
            <div key={item.id} className={`shop-card rarity-card-${item.rarity} ${equipped ? 'equipped' : ''} ${item.reward ? 'legend-card' : ''}`} onClick={() => { sfx('tap'); setSelected(item); }}>
              <Preview item={item} />
              <div className="shop-card-body">
                <RarityBadge rarity={item.rarity} label={RARITY_LABELS[item.rarity]} />
                <b>{item.name}</b>
                <span className="price">{equipped ? 'Ausgerüstet ✓' : owned ? 'Im Besitz' : item.reward ? '🏆 Legenden-Belohnung' : `◆ ${fmt(item.price)}`}</span>
              </div>
            </div>
          );
        })}
      </div>
      </section>
      ))}

      {selected && (() => {
        const owned = isOwned(s, selected.id);
        const equipped = s.equipped[selected.category] === selected.id;
        const missing = selected.price - s.points;
        return (
          <Modal onClose={() => setSelected(null)} className={`item-modal rarity-card-${selected.rarity}`}>
            <Preview item={selected} big />
            <RarityBadge rarity={selected.rarity} label={RARITY_LABELS[selected.rarity]} />
            <h3>{selected.name}</h3>
            <p>{selected.description}</p>
            {selected.reward && !owned && <p className="unlock-msg">Nicht käuflich: Belohnung für die Errungenschaft „Legende von Chronara“.</p>}
            <div className="modal-actions">
              <Button variant="ghost" onClick={() => setSelected(null)}>Schließen</Button>
              {equipped ? <Button disabled>Ausgerüstet</Button>
                : owned ? <Button onClick={() => { equip(selected.category, selected.id); setSelected(null); }}>Ausrüsten</Button>
                : selected.reward ? <Button disabled>🔒 Legenden-Belohnung</Button>
                : <Button variant="gold" disabled={missing > 0} onClick={() => buy(selected)}>
                    Kaufen ◆ {fmt(selected.price)}
                    {missing > 0 && <small>Noch {fmt(missing)} Punkte</small>}
                  </Button>}
            </div>
          </Modal>
        );
      })()}

      {celebrate && (
        <Modal onClose={() => setCelebrate(null)} className={`item-modal celebrate rarity-card-${celebrate.rarity}`}>
          <div className="sparkles" aria-hidden>{Array.from({ length: 16 }, (_, k) => <i key={k} style={{ ['--a' as string]: `${k * 22.5}deg`, animationDelay: `${(k % 4) * 60}ms` }} />)}</div>
          <Preview item={celebrate} big />
          <RarityBadge rarity={celebrate.rarity} label={RARITY_LABELS[celebrate.rarity]} />
          <h3>{celebrate.name} gehört dir!</h3>
          <p>Bereits ausgerüstet.</p>
          <div className="modal-actions"><Button variant="gold" onClick={() => setCelebrate(null)}>Toll!</Button></div>
        </Modal>
      )}
    </div>
  );
}
