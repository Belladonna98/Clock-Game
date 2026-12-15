/**
 * Rechnet die Punkte-Ökonomie durch: npm run economy
 * Ergebnis steht auch in docs/OEKONOMIE.md.
 */
import { expect, test } from 'vitest';
import { levelReward, hintPrice } from '../src/game/economy';
import { TIER_COUNT, digitsForTier, levelsForTier, totalStageLevels } from '../src/game/progression';
import { SHOP_ITEMS, totalShopPrice } from '../src/game/shopCatalog';
import { TR_INFO, TR_LEVELS, TR_MODES } from '../src/game/timerush';

interface Profile { name: string; pNoFail: (n: number) => number; pNoHelp: number; timeLeft: number; }
const profiles: Profile[] = [
  { name: 'Perfekt (nie Fehler, nie Hilfe, sehr schnell)', pNoFail: () => 1, pNoHelp: 1, timeLeft: 0.7 },
  { name: 'Gut', pNoFail: (n) => Math.max(0.5, 1 - (n - 5) * 0.02), pNoHelp: 0.9, timeLeft: 0.4 },
  { name: 'Durchschnitt', pNoFail: (n) => Math.max(0.3, 1 - (n - 5) * 0.035), pNoHelp: 0.75, timeLeft: 0.25 },
];

const expectedReward = (n: number, p: Profile, endless: boolean, timeLeft?: number) => {
  const pf = p.pNoFail(n);
  const r = (failed: boolean, usedHelp: boolean) => levelReward({ n, failed, usedHelp, endless, timeLeftRatio: timeLeft }).total;
  const gross = pf * p.pNoHelp * r(false, false) + pf * (1 - p.pNoHelp) * r(false, true)
    + (1 - pf) * p.pNoHelp * r(true, false) + (1 - pf) * (1 - p.pNoHelp) * r(true, true);
  return gross - (1 - p.pNoHelp) * hintPrice(n) * 1.5; // im Schnitt 1,5 Hilfen gekauft
};

test('Shop ist frühestens nach 100 Endlos-Leveln leergekauft', () => {
  const total = totalShopPrice();
  const fmt = (x: number) => Math.round(x).toLocaleString('de-DE');
  const lines: string[] = [
    `Shop gesamt: ${fmt(total)} Punkte (${SHOP_ITEMS.filter((i) => i.price > 0).length} Artikel), Stufenlevel: ${totalStageLevels()}`,
  ];
  for (const p of profiles) {
    let stage = 0;
    for (let t = 0; t < TIER_COUNT; t++) stage += levelsForTier(t) * expectedReward(digitsForTier(t), p, false);
    let tr = 0;
    for (const m of TR_MODES) tr += TR_LEVELS * expectedReward(TR_INFO[m].digits, p, false, p.timeLeft);
    const perEndless = expectedReward(25, p, true);
    const endlessNeeded = Math.max(0, Math.ceil((total - stage - tr) / perEndless));
    lines.push(`${p.name}: Stufen ${fmt(stage)} P + Timerush ${fmt(tr)} P, Endlos (25 Ziffern) ~${fmt(perEndless)} P/Level -> noch ${endlessNeeded} Endlos-Level`);
    expect(endlessNeeded).toBeGreaterThanOrEqual(100);
  }
  console.log(lines.join('\n'));
});
