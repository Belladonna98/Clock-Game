import { useMemo, useState } from 'react';
import { audio } from '../audio/engine';
import { useCustomItems } from '../audio/manifest';
import { CATEGORY_LABELS, RARITY_LABELS, RARITY_ORDER, SHOP_ITEMS, type Category, type ShopItem } from '../game/shopCatalog';
import { buyItem, equip, useSave } from '../state/store';
import { ClockFace } from '../ui/ClockFace';
import { Background, Button, Modal, RarityBadge, TopBar, fmt, sfx, vibrate } from '../ui/common';
import type { Route } from '../App';

const SAMPLE = { n: 8, values: [3, 1, 2, 4, 1, 3, 2, 2], seed: 'vorschau' };
const SAMPLE_PATH = [0, 3, 7, 5];
const CATS: Category[] = ['dial', 'hands', 'background', 'music', 'sfx'];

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
  const [cat, setCat] = useState<Category>('dial');
  const [selected, setSelected] = useState<ShopItem | null>(null);
  const [celebrate, setCelebrate] = useState<ShopItem | null>(null);
  const all = useMemo(() => [...SHOP_ITEMS, ...custom], [custom]);
  const items = all.filter((i) => i.category === cat).sort((a, b) => RARITY_ORDER.indexOf(a.rarity) - RARITY_ORDER.indexOf(b.rarity) || a.price - b.price);
  const ownedCount = all.filter((i) => s.owned.includes(i.id)).length;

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
        {CATS.map((c) => (
          <button key={c} role="tab" aria-selected={cat === c} className={cat === c ? 'active' : ''} onClick={() => { sfx('tap'); setCat(c); }}>{CATEGORY_LABELS[c]}</button>
        ))}
      </div>
      <div className="shop-grid">
        {items.map((item) => {
          const owned = s.owned.includes(item.id);
          const equipped = s.equipped[item.category] === item.id;
          return (
            <div key={item.id} className={`shop-card rarity-card-${item.rarity} ${equipped ? 'equipped' : ''}`} onClick={() => { sfx('tap'); setSelected(item); }}>
              <Preview item={item} />
              <div className="shop-card-body">
                <RarityBadge rarity={item.rarity} label={RARITY_LABELS[item.rarity]} />
                <b>{item.name}</b>
                <span className="price">{equipped ? 'Ausgerüstet ✓' : owned ? 'Im Besitz' : `◆ ${fmt(item.price)}`}</span>
              </div>
            </div>
          );
        })}
      </div>

      {selected && (() => {
        const owned = s.owned.includes(selected.id);
        const equipped = s.equipped[selected.category] === selected.id;
        const missing = selected.price - s.points;
        return (
          <Modal onClose={() => setSelected(null)} className={`item-modal rarity-card-${selected.rarity}`}>
            <Preview item={selected} big />
            <RarityBadge rarity={selected.rarity} label={RARITY_LABELS[selected.rarity]} />
            <h3>{selected.name}</h3>
            <p>{selected.description}</p>
            <div className="modal-actions">
              <Button variant="ghost" onClick={() => setSelected(null)}>Schließen</Button>
              {equipped ? <Button disabled>Ausgerüstet</Button>
                : owned ? <Button onClick={() => { equip(selected.category, selected.id); setSelected(null); }}>Ausrüsten</Button>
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
