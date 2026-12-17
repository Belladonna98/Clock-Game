import { describe, expect, test } from 'vitest';
import { GROSSMEISTER, MEISTER, TIER_COUNT, TIER_NAMES, helpAllowed, levelsForTier, requirementText, totalStageLevels } from './progression';
import { TR_INFO, TR_MODES, puzzleForEndlessTimerush, puzzleForTimerush, secondsForDigits, timePackPrice } from './timerush';
import { ENDLESS_FACTOR, endlessBasePoints, levelReward, tierBasePoints } from './economy';
import { ACHIEVEMENTS } from './achievements';
import { EARNED_FRAMES, isFrameOwned, tierFrameId } from './frames';
import { SHOP_ITEMS } from './shopCatalog';
import { Solver } from './solver';
import { defaultSave, isOwned, isTierUnlocked, migrate } from '../state/store';

const done = (s: ReturnType<typeof defaultSave>, ...tiers: number[]) => { for (const t of tiers) s.tierSolved[t] = levelsForTier(t); return s; };

describe('Ränge', () => {
  test('Rekrut 5 Level, alle anderen 25', () => {
    expect(levelsForTier(0)).toBe(5);
    for (let t = 1; t < TIER_COUNT; t++) expect(levelsForTier(t)).toBe(25);
    expect(totalStageLevels()).toBe(255);
    expect(TIER_NAMES).toContain('Saphir');
    expect(TIER_NAMES).not.toContain('Anfänger');
  });
  test('Freischaltung wie gewünscht', () => {
    const s = defaultSave();
    expect(isTierUnlocked(s, 0)).toBe(true);
    expect(isTierUnlocked(s, 1)).toBe(false);
    done(s, 0);
    expect([1, 2, 3].map((t) => isTierUnlocked(s, t))).toEqual([true, true, true]);
    expect(isTierUnlocked(s, 4)).toBe(false);
    done(s, 2); // Silber reicht für Platin
    expect(isTierUnlocked(s, 4)).toBe(true);
    expect(isTierUnlocked(s, 5)).toBe(false);
    done(s, 1, 3, 4);
    expect([5, 6, 7].map((t) => isTierUnlocked(s, t))).toEqual([true, true, true]);
    done(s, 6);
    expect(isTierUnlocked(s, 8)).toBe(true);
    expect(isTierUnlocked(s, MEISTER)).toBe(false);
    done(s, 5, 7, 8);
    expect(isTierUnlocked(s, MEISTER)).toBe(true);
    expect(isTierUnlocked(s, GROSSMEISTER)).toBe(false);
    done(s, MEISTER);
    expect(isTierUnlocked(s, GROSSMEISTER)).toBe(true);
  });
  test('Freischalttexte', () => {
    expect(requirementText(4)).toBe('Schließe Bronze, Silber oder Gold komplett ab');
    expect(requirementText(5)).toBe('Schließe Bronze, Silber, Gold und Platin komplett ab');
    expect(requirementText(GROSSMEISTER)).toBe('Schließe alle anderen Ränge komplett ab');
  });
  test('Punkte: Meister doppelt Diamant, Großmeister doppelt Meister; dort keine Hilfen', () => {
    expect(tierBasePoints(8)).toBe(130);
    expect(tierBasePoints(MEISTER)).toBe(260);
    expect(tierBasePoints(GROSSMEISTER)).toBe(520);
    expect(helpAllowed(8)).toBe(true);
    expect(helpAllowed(MEISTER)).toBe(false);
    expect(helpAllowed(GROSSMEISTER)).toBe(false);
  });
  test('alter Spielstand wird komplett zurückgesetzt, Einstellungen bleiben', () => {
    const old = { version: 2, points: 5000, tierSolved: [5, 5, 3], owned: ['avatar-pipp'], achievements: ['erster-tick'], settings: { music: 0 } } as never;
    const s = migrate(old);
    expect(s.version).toBe(3);
    expect(s.points).toBe(0);
    expect(s.tierSolved.every((x) => x === 0)).toBe(true);
    expect(s.achievements).toEqual([]);
    expect(s.settings.music).toBe(0);
  });
});

describe('Timerush und Endlos', () => {
  test('Zeitvorgaben', () => {
    expect(TR_INFO.leicht).toMatchObject({ name: 'Zeitreisender', digits: 7, seconds: 30 });
    expect(TR_INFO.mittel).toMatchObject({ name: 'Zeitwächter', digits: 10, seconds: 60 });
    expect(TR_INFO.schwer).toMatchObject({ name: 'Zeitrichter', digits: 13, seconds: 100 });
    expect([7, 8, 9, 10, 11, 12, 13].map(secondsForDigits)).toEqual([30, 40, 50, 60, 73, 87, 100]);
  });
  test('jedes Timerush-Rätsel ist lösbar, neuer Seed = neues Blatt', () => {
    for (const m of TR_MODES) for (const l of [0, 12, 24]) {
      expect(new Solver(puzzleForTimerush(m, l, 'abc')).analyze().solutions).toBeGreaterThan(0);
    }
    expect(puzzleForTimerush('mittel', 3, 'a').values).not.toEqual(puzzleForTimerush('mittel', 3, 'b').values);
    for (let n = 7; n <= 13; n++) expect(new Solver(puzzleForEndlessTimerush(n, 'x')).analyze().solutions).toBeGreaterThan(0);
  });
  test('Zeitkauf: erster Kauf = Grundpunkte, danach doppelt', () => {
    expect(timePackPrice(70, 0)).toBe(70);
    expect(timePackPrice(70, 1)).toBe(140);
    expect(timePackPrice(130, 2)).toBe(520);
  });
  test('Endlos-Punkte steigen stark mit der Ziffernzahl', () => {
    expect(ENDLESS_FACTOR[5]).toBe(1);
    expect(ENDLESS_FACTOR[15]).toBe(30);
    expect(endlessBasePoints(15)).toBe(30 * endlessBasePoints(5));
    expect(levelReward({ base: 100, failed: false, usedHelp: false, timeLeftRatio: 1 }).timeBonus).toBe(50);
  });
});

describe('Profil und Shop', () => {
  test('Errungenschaften: eindeutig, Legende am Ende', () => {
    expect(new Set(ACHIEVEMENTS.map((a) => a.id)).size).toBe(ACHIEVEMENTS.length);
    expect(new Set(ACHIEVEMENTS.map((a) => a.title)).size).toBe(ACHIEVEMENTS.length);
    expect(ACHIEVEMENTS[ACHIEVEMENTS.length - 1].id).toBe('legende');
    expect(ACHIEVEMENTS.find((a) => a.id === 'endlos-100')).toBeTruthy();
    expect(ACHIEVEMENTS.find((a) => a.id === 'tr-endlos-50')).toBeTruthy();
    expect(ACHIEVEMENTS.some((a) => /Anfänger|Stufe .* I/.test(a.description))).toBe(false);
  });
  test('Reine Stufe: 25 verschiedene perfekte Level', () => {
    const s = defaultSave();
    s.perfect = Array.from({ length: 24 }, (_, l) => `1-${l}`);
    const a = ACHIEVEMENTS.find((x) => x.id === 'reine-stufe')!;
    expect(a.check(s).done).toBe(false);
    s.perfect.push('tr-leicht-0');
    expect(a.check(s).done).toBe(true);
  });
  test('Rang-Rahmen werden durch Abschluss freigeschaltet', () => {
    const s = defaultSave();
    expect(EARNED_FRAMES).toHaveLength(TIER_COUNT + 3);
    expect(isFrameOwned(s, tierFrameId(0))).toBe(false);
    s.tierSolved[0] = 5;
    expect(isFrameOwned(s, tierFrameId(0))).toBe(true);
  });
  test('Legenden-Set: 7 Gegenstände, nicht käuflich, gehören nach „Legende“ dir', () => {
    const set = SHOP_ITEMS.filter((i) => i.reward === 'legende');
    expect(set.map((i) => i.category).sort()).toEqual(['avatar', 'background', 'dial', 'frame', 'hands', 'music', 'sfx']);
    expect(set.every((i) => i.price === 0)).toBe(true);
    const s = defaultSave();
    expect(set.some((i) => isOwned(s, i.id))).toBe(false);
    s.achievements = ['legende'];
    expect(set.every((i) => isOwned(s, i.id))).toBe(true);
  });
  test('20 Profilbilder plus Chronos, Preisstufen', () => {
    const av = SHOP_ITEMS.filter((i) => i.category === 'avatar' && !i.reward);
    expect(av).toHaveLength(20);
    const prices = (r: string) => new Set(av.filter((i) => i.rarity === r).map((i) => i.price));
    expect(prices('gewoehnlich').size).toBe(1);
    expect(prices('selten').size).toBe(1);
    expect(prices('legendaer').size).toBe(1);
    expect(new Set(SHOP_ITEMS.map((i) => i.id)).size).toBe(SHOP_ITEMS.length);
  });
});
