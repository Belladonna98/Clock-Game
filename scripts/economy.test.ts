/**
 * Rechnet die Punkte-Ökonomie durch: npm run economy
 * Ergebnis steht auch in docs/OEKONOMIE.md.
 */
import { expect, test } from 'vitest';
import { levelReward, hintPrice } from '../src/game/economy';
import { LEVELS_PER_TIER, TIER_COUNT, digitsForTier } from '../src/game/progression';
import { SHOP_ITEMS, totalShopPrice } from '../src/game/shopCatalog';

interface Profile { name: string; pNoFail: (n: number) => number; pNoHelp: number; }
const profiles: Profile[] = [
  { name: 'Perfekt (nie Fehler, nie Hilfe)', pNoFail: () => 1, pNoHelp: 1 },
  { name: 'Gut', pNoFail: (n) => Math.max(0.5, 1 - (n - 5) * 0.02), pNoHelp: 0.9 },
  { name: 'Durchschnitt', pNoFail: (n) => Math.max(0.3, 1 - (n - 5) * 0.035), pNoHelp: 0.75 },
];

const expectedReward = (n: number, p: Profile, endless: boolean) => {
  const pf = p.pNoFail(n);
  const r = (failed: boolean, usedHelp: boolean) => levelReward({ n, failed, usedHelp, endless }).total;
  const gross = pf * p.pNoHelp * r(false, false) + pf * (1 - p.pNoHelp) * r(false, true)
    + (1 - pf) * p.pNoHelp * r(true, false) + (1 - pf) * (1 - p.pNoHelp) * r(true, true);
  return gross - (1 - p.pNoHelp) * hintPrice(n) * 1.5; // im Schnitt 1,5 Hilfen gekauft
};

test('Shop ist erst nach einigen Endlos-Leveln leergekauft', () => {
  const total = totalShopPrice();
  const lines: string[] = [`Shop gesamt: ${total.toLocaleString('de-DE')} Punkte (${SHOP_ITEMS.filter(i => i.price > 0).length} Artikel)`];
  for (const p of profiles) {
    let stage = 0;
    for (let t = 0; t < TIER_COUNT; t++) stage += LEVELS_PER_TIER * expectedReward(digitsForTier(t), p, false);
    const perEndless = expectedReward(25, p, true);
    const endlessNeeded = Math.max(0, Math.ceil((total - stage) / perEndless));
    lines.push(`${p.name}: Stufen ${Math.round(stage).toLocaleString('de-DE')} P, Endlos (25 Ziffern) ~${Math.round(perEndless)} P/Level -> noch ${endlessNeeded} Endlos-Level`);
    expect(endlessNeeded).toBeGreaterThan(10);
  }
  console.log(lines.join('\n'));
});
