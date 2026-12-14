/** Alle Shop-Artikel mit Seltenheit und Preis. Optik/Klang steckt in den Theme-/Audio-Dateien. */

export type Category = 'dial' | 'hands' | 'background' | 'music' | 'sfx';
export type Rarity = 'standard' | 'gewoehnlich' | 'selten' | 'episch' | 'legendaer';

export interface ShopItem {
  id: string;
  category: Category;
  name: string;
  description: string;
  rarity: Rarity;
  price: number;
  /** Nur für Musik aus audio-manifest.json */
  file?: string;
}

export const CATEGORY_LABELS: Record<Category, string> = {
  dial: 'Ziffernblatt',
  hands: 'Zeiger',
  background: 'Hintergrund',
  music: 'Musik',
  sfx: 'Soundeffekte',
};

export const RARITY_LABELS: Record<Rarity, string> = {
  standard: 'Standard',
  gewoehnlich: 'Gewöhnlich',
  selten: 'Selten',
  episch: 'Episch',
  legendaer: 'Legendär',
};

export const RARITY_ORDER: Rarity[] = ['standard', 'gewoehnlich', 'selten', 'episch', 'legendaer'];

const item = (category: Category, id: string, name: string, rarity: Rarity, price: number, description: string): ShopItem =>
  ({ id, category, name, rarity, price, description });

export const SHOP_ITEMS: ShopItem[] = [
  // Ziffernblatt
  item('dial', 'dial-messing', 'Messinguhrwerk', 'standard', 0, 'Das treue Art-déco-Uhrwerk aus warmem Messing.'),
  item('dial', 'dial-mondsilber', 'Mondsilber', 'gewoehnlich', 600, 'Kühles Silber mit feinen Gravuren.'),
  item('dial', 'dial-rosenquarz', 'Rosenquarz', 'gewoehnlich', 1200, 'Zartrosa Kristallsteine auf hellem Grund.'),
  item('dial', 'dial-smaragd', 'Smaragdrunen', 'selten', 3500, 'Grün leuchtende Runen umkreisen das Blatt.'),
  item('dial', 'dial-sternenuhr', 'Sternenuhr', 'episch', 7500, 'Ein Nachthimmel mit funkelnden Sternbildern im Inneren.'),
  item('dial', 'dial-aether', 'Ätherkristall', 'legendaer', 16000, 'Schwebende Kristallsplitter und rotierende Runenringe.'),
  // Zeiger
  item('hands', 'hands-klassisch', 'Klassische Zeiger', 'standard', 0, 'Schlanke goldene Uhrzeiger.'),
  item('hands', 'hands-federkiel', 'Federkiel', 'gewoehnlich', 500, 'Zeiger wie Schreibfedern eines Hofgelehrten.'),
  item('hands', 'hands-pfeil', 'Pfeilspitzen', 'gewoehnlich', 1000, 'Silberne Jagdpfeile.'),
  item('hands', 'hands-kristall', 'Kristallklingen', 'selten', 3000, 'Durchscheinende Klingen aus Himmelskristall.'),
  item('hands', 'hands-mondsichel', 'Mondsichel', 'episch', 7000, 'Sichelzeiger mit violettem Nachglühen.'),
  item('hands', 'hands-phoenix', 'Phönixflamme', 'legendaer', 14000, 'Lodernde Feuerzeiger mit Funkenschweif.'),
  // Hintergrund
  item('background', 'bg-daemmerung', 'Himmelsdämmerung', 'standard', 0, 'Himmelsblau, das in Violett übergeht.'),
  item('background', 'bg-abendrot', 'Abendrot', 'gewoehnlich', 700, 'Warmes Licht über fernen Türmen.'),
  item('background', 'bg-nebelwald', 'Nebelwald', 'gewoehnlich', 1400, 'Moosgrün und stiller Nebel.'),
  item('background', 'bg-kristallhoehle', 'Kristallhöhle', 'selten', 4000, 'Leuchtende Kristalle in tiefer Dunkelheit.'),
  item('background', 'bg-polarlicht', 'Polarlicht', 'episch', 8500, 'Wogende Lichtbänder am Nachthimmel.'),
  item('background', 'bg-zeitstrom', 'Zeitstrom', 'legendaer', 18000, 'Ein endloser Strudel aus Zahnrädern und Sternenstaub.'),
  // Musik (prozedural)
  item('music', 'music-wiegenlied', 'Kristall-Wiegenlied', 'standard', 0, 'Ruhige Kristallmelodie mit Streicherteppich.'),
  item('music', 'music-harfenregen', 'Harfenregen', 'gewoehnlich', 800, 'Perlende Harfenläufe wie leiser Regen.'),
  item('music', 'music-glockenturm', 'Glockenturm', 'selten', 3500, 'Getragene Glocken hoch über der Stadt.'),
  item('music', 'music-sternenwalzer', 'Sternenwalzer', 'episch', 8000, 'Ein schwebender Walzer im Dreivierteltakt.'),
  item('music', 'music-ewigeuhr', 'Die ewige Uhr', 'legendaer', 15000, 'Episches Thema mit Pauken und Chor-Flächen.'),
  // Soundeffekte
  item('sfx', 'sfx-kristall', 'Kristallklang', 'standard', 0, 'Helle, gläserne Klänge.'),
  item('sfx', 'sfx-holzuhr', 'Holzuhr', 'gewoehnlich', 400, 'Gemütliches Ticken und Klacken.'),
  item('sfx', 'sfx-glasperlen', 'Glasperlen', 'gewoehnlich', 900, 'Klirrende kleine Perlen.'),
  item('sfx', 'sfx-gloeckchen', 'Feenglöckchen', 'selten', 2500, 'Zarte Glöckchen mit Hall.'),
  item('sfx', 'sfx-arkan', 'Arkane Funken', 'episch', 5500, 'Magisches Zischen und Schimmern.'),
  item('sfx', 'sfx-zeitbeben', 'Zeitbeben', 'legendaer', 11000, 'Tiefe Gongs, die die Zeit erschüttern.'),
];

export const DEFAULT_EQUIPPED: Record<Category, string> = {
  dial: 'dial-messing',
  hands: 'hands-klassisch',
  background: 'bg-daemmerung',
  music: 'music-wiegenlied',
  sfx: 'sfx-kristall',
};

export const totalShopPrice = (items: ShopItem[] = SHOP_ITEMS) => items.reduce((s, i) => s + i.price, 0);
