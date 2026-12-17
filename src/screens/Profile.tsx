import { useState } from 'react';
import { ACHIEVEMENTS, LEGEND_TITLE } from '../game/achievements';
import { EARNED_FRAMES, isFrameOwned } from '../game/frames';
import { RARITY_LABELS, SHOP_ITEMS } from '../game/shopCatalog';
import { DEFAULT_TITLE, equip, isOwned, setTitle, useSave } from '../state/store';
import { AvatarArt } from '../art/Avatars';
import { FrameArt, ProfilePicture } from '../art/Frames';
import { RarityBadge, TopBar, fmt, sfx } from '../ui/common';
import type { Route } from '../App';

type Tab = 'avatar' | 'frame' | 'title' | 'achievements';
const TABS: [Tab, string][] = [['avatar', 'Profilbild'], ['frame', 'Rahmen'], ['title', 'Titel'], ['achievements', 'Errungenschaften']];

export function Profile({ go }: { go: (r: Route) => void }) {
  const s = useSave();
  const [tab, setTab] = useState<Tab>('avatar');
  const done = ACHIEVEMENTS.filter((a) => s.achievements.includes(a.id)).length;
  const avatars = SHOP_ITEMS.filter((i) => i.category === 'avatar');
  const shopFrames = SHOP_ITEMS.filter((i) => i.category === 'frame');

  return (
    <div className="screen profile">
      <TopBar title="Profil" onBack={() => go({ name: 'home' })} right={<span />} />
      <div className="profile-head">
        <ProfilePicture avatarId={s.equipped.avatar} frameId={s.equipped.frame} size={132} />
        <div className="profile-head-text">
          <b className={`profile-title-big ${s.title === LEGEND_TITLE ? 'title-legend' : ''}`}>{s.title}</b>
          <span>Errungenschaften: {done} / {ACHIEVEMENTS.length}</span>
          <span>Gelöste Rätsel: {fmt(s.stats.levelsSolved)} · davon perfekt: {fmt(s.stats.perfectSolved)}</span>
          <span>Verdiente Punkte: {fmt(s.totalEarned)}</span>
        </div>
      </div>

      <div className="tabs" role="tablist">
        {TABS.map(([t, label]) => (
          <button key={t} role="tab" aria-selected={tab === t} className={tab === t ? 'active' : ''} onClick={() => { sfx('tap'); setTab(t); }}>{label}</button>
        ))}
      </div>

      {tab === 'avatar' && (
        <div className="pick-grid">
          {avatars.map((a) => {
            const owned = isOwned(s, a.id);
            const active = s.equipped.avatar === a.id;
            return (
              <button key={a.id} className={`pick ${active ? 'active' : ''} ${owned ? '' : 'locked'} rarity-card-${a.rarity}`} disabled={!owned}
                onClick={() => { sfx('tap'); equip('avatar', a.id); }}>
                <AvatarArt id={a.id} size={72} />
                <b>{a.name}</b>
                <small>{owned ? (active ? 'Ausgewählt ✓' : RARITY_LABELS[a.rarity]) : a.reward ? '🏆 Legenden-Belohnung' : `Shop · ◆ ${fmt(a.price)}`}</small>
              </button>
            );
          })}
        </div>
      )}

      {tab === 'frame' && (
        <>
          <h4 className="section-h">Aus dem Shop</h4>
          <div className="pick-grid">
            {shopFrames.map((f) => {
              const owned = isOwned(s, f.id);
              const active = s.equipped.frame === f.id;
              return (
                <button key={f.id} className={`pick ${active ? 'active' : ''} ${owned ? '' : 'locked'} rarity-card-${f.rarity}`} disabled={!owned}
                  onClick={() => { sfx('tap'); equip('frame', f.id); }}>
                  <ProfilePicture avatarId={s.equipped.avatar} frameId={f.id} size={76} />
                  <b>{f.name}</b>
                  <small>{owned ? (active ? 'Ausgewählt ✓' : RARITY_LABELS[f.rarity]) : f.reward ? '🏆 Legenden-Belohnung' : `Shop · ◆ ${fmt(f.price)}`}</small>
                </button>
              );
            })}
          </div>
          <h4 className="section-h">Erspielt</h4>
          <div className="pick-grid">
            {EARNED_FRAMES.map((f) => {
              const owned = isFrameOwned(s, f.id);
              const active = s.equipped.frame === f.id;
              return (
                <button key={f.id} className={`pick ${active ? 'active' : ''} ${owned ? '' : 'locked'}`} disabled={!owned}
                  onClick={() => { sfx('tap'); equip('frame', f.id); }}>
                  {owned ? <ProfilePicture avatarId={s.equipped.avatar} frameId={f.id} size={76} />
                    : <svg viewBox="0 0 120 120" width="76" height="76" className="locked-frame"><FrameArt id={f.id} /></svg>}
                  <b>{f.name}</b>
                  <small>{owned ? (active ? 'Ausgewählt ✓' : 'Erspielt') : f.condition}</small>
                </button>
              );
            })}
          </div>
        </>
      )}

      {tab === 'title' && (
        <div className="title-list">
          {[{ title: DEFAULT_TITLE, id: '', name: 'Von Anfang an' }, ...ACHIEVEMENTS].map((a) => {
            const unlocked = !a.id || s.achievements.includes(a.id);
            const active = s.title === a.title;
            return (
              <button key={a.title} className={`title-row ${active ? 'active' : ''} ${unlocked ? '' : 'locked'}`} disabled={!unlocked}
                onClick={() => { sfx('tap'); setTitle(a.title); }}>
                <b className={a.title === LEGEND_TITLE && unlocked ? 'title-legend' : ''}>{unlocked ? a.title : '???'}</b>
                <small>{unlocked ? (active ? 'Ausgewählt ✓' : a.name) : `Errungenschaft „${a.name}“`}</small>
              </button>
            );
          })}
        </div>
      )}

      {tab === 'achievements' && (
        <div className="ach-list">
          {ACHIEVEMENTS.map((a) => {
            const p = a.check(s);
            const unlocked = s.achievements.includes(a.id);
            return (
              <div key={a.id} className={`ach ${unlocked ? 'done' : ''}`}>
                <div className="ach-icon">{unlocked ? '🏆' : '◇'}</div>
                <div className="ach-body">
                  <b>{a.name}</b>
                  <span>{a.description}</span>
                  {p.goal > 1 && !unlocked && <div className="ach-bar"><i style={{ width: `${(p.cur / p.goal) * 100}%` }} /><em>{fmt(p.cur)} / {fmt(p.goal)}</em></div>}
                  <small>Titel: <RarityBadge rarity={unlocked ? 'legendaer' : 'standard'} label={a.title} /></small>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
