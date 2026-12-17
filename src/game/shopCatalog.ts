/** Alle Shop-Artikel mit Seltenheit und Preis. Optik/Klang steckt in den Theme-/Audio-Dateien. */
import { AVATAR_ITEMS } from './avatars';

export type Category = 'dial' | 'hands' | 'background' | 'music' | 'sfx' | 'avatar' | 'frame';
export type Rarity = 'standard' | 'gewoehnlich' | 'selten' | 'episch' | 'legendaer' | 'mythisch';

export interface ShopItem {
  id: string;
  category: Category;
  name: string;
  description: string;
  rarity: Rarity;
  price: number;
  /** Nur für Musik aus audio-manifest.json */
  file?: string;
  /** nicht käuflich: Belohnung für diese Errungenschaft */
  reward?: string;
}

export const CATEGORY_LABELS: Record<Category, string> = {
  dial: 'Ziffernblatt',
  hands: 'Zeiger',
  background: 'Hintergrund',
  music: 'Musik',
  sfx: 'Soundeffekte',
  avatar: 'Profilbild',
  frame: 'Rahmen',
};

export const RARITY_LABELS: Record<Rarity, string> = {
  standard: 'Standard',
  gewoehnlich: 'Gewöhnlich',
  selten: 'Selten',
  episch: 'Episch',
  legendaer: 'Legendär',
  mythisch: 'Mythisch',
};

export const RARITY_ORDER: Rarity[] = ['standard', 'gewoehnlich', 'selten', 'episch', 'legendaer', 'mythisch'];

export const item = (category: Category, id: string, name: string, rarity: Rarity, price: number, description: string): ShopItem =>
  ({ id, category, name, rarity, price, description });

const legend = (category: Category, id: string, name: string, description: string): ShopItem =>
  ({ id, category, name, rarity: 'mythisch', price: 0, description, reward: 'legende' });

export const SHOP_ITEMS: ShopItem[] = [
  // Ziffernblatt
  item('dial', 'dial-messing', 'Messinguhrwerk', 'standard', 0, 'Das treue Art-déco-Uhrwerk aus warmem Messing.'),
  item('dial', 'dial-mondsilber', 'Mondsilber', 'gewoehnlich', 600, 'Kühles Silber mit feinen Gravuren.'),
  item('dial', 'dial-bronzezahnrad', 'Bronzezahnrad', 'gewoehnlich', 800, 'Ineinandergreifende Kupferzahnräder, die sich langsam drehen.'),
  item('dial', 'dial-rosenquarz', 'Rosenquarz', 'gewoehnlich', 950, 'Zartrosa Kristallsteine auf hellem Grund.'),
  item('dial', 'dial-smaragd', 'Smaragdrunen', 'selten', 1950, 'Grün leuchtende Runen umkreisen das Blatt.'),
  item('dial', 'dial-saphir', 'Saphirglanz', 'selten', 2300, 'Facettierte Saphire in tiefblauem Samt, eingefasst in Weißgold.'),
  item('dial', 'dial-eisbluete', 'Eisblüte', 'selten', 2550, 'Frostkristalle wachsen über das Glas.'),
  item('dial', 'dial-sternenuhr', 'Sternenuhr', 'episch', 3850, 'Ein Nachthimmel mit funkelnden Sternbildern im Inneren.'),
  item('dial', 'dial-rubin', 'Rubinglut', 'episch', 4400, 'Ein Herz aus glühenden Rubinen, das im Takt pulsiert.'),
  item('dial', 'dial-sonnenfeuer', 'Sonnenfeuer', 'episch', 4750, 'Eine glühende Sonnenkorona mit kreisenden Flammenstrahlen.'),
  item('dial', 'dial-himmelsuhrwerk', 'Himmelsuhrwerk', 'mythisch', 12300, 'Ein offenes Luftschiff-Uhrwerk: Messingzahnräder in drei Ebenen, Kristallpendel und Dampfschwaden.'),
  legend('dial', 'dial-chronosphaere', 'Die Chronosphäre', 'Ineinanderliegende Ringe, die sich gegeneinander drehen, mit Zahnrädern, Sternbildern und leuchtenden Runen.'),
  // Zeiger
  item('hands', 'hands-klassisch', 'Klassische Zeiger', 'standard', 0, 'Schlanke goldene Uhrzeiger.'),
  item('hands', 'hands-federkiel', 'Federkiel', 'gewoehnlich', 550, 'Zeiger wie Schreibfedern eines Hofgelehrten.'),
  item('hands', 'hands-pfeil', 'Pfeilspitzen', 'gewoehnlich', 850, 'Silberne Jagdpfeile.'),
  item('hands', 'hands-kristall', 'Kristallklingen', 'selten', 1850, 'Durchscheinende Klingen aus Himmelskristall.'),
  item('hands', 'hands-smaragd', 'Smaragdnadeln', 'selten', 2200, 'Schlanke Nadeln mit geschliffenen Smaragden an der Spitze.'),
  item('hands', 'hands-runenschwert', 'Runenschwerter', 'selten', 2450, 'Zwei Schwerter mit glimmenden Runen auf der Klinge.'),
  item('hands', 'hands-mondsichel', 'Mondsichel', 'episch', 3700, 'Sichelzeiger mit violettem Nachglühen.'),
  item('hands', 'hands-kompass', 'Kompassnadeln', 'episch', 4150, 'Die Nadeln eines Luftschiffkompasses mit Windrose am Ende.'),
  item('hands', 'hands-blitzspeer', 'Blitzspeere', 'episch', 4500, 'Knisternde Blitze, die von Ziel zu Ziel zucken.'),
  item('hands', 'hands-phoenix', 'Phönixflamme', 'legendaer', 7050, 'Lodernde Feuerzeiger mit Funkenschweif.'),
  item('hands', 'hands-uhrwerk', 'Uhrwerkzeiger', 'legendaer', 7750, 'Durchbrochene Messingzeiger mit eigenem kleinen Getriebe.'),
  item('hands', 'hands-sternschnuppe', 'Sternschnuppen', 'mythisch', 11900, 'Kometen mit glitzerndem Schweif und Sternenstaub.'),
  legend('hands', 'hands-ewigkeit', 'Zeiger der Ewigkeit', 'Verschnörkelte, durchbrochene Zeiger mit eingebautem Mechanismus: Zahnräder drehen sich bei jeder Bewegung mit.'),
  // Hintergrund
  item('background', 'bg-daemmerung', 'Himmelsdämmerung', 'standard', 0, 'Himmelsblau, das in Violett übergeht.'),
  item('background', 'bg-abendrot', 'Abendrot', 'gewoehnlich', 700, 'Warmes Licht über fernen Türmen.'),
  item('background', 'bg-wolkenmeer', 'Wolkenmeer', 'gewoehnlich', 900, 'Weiche Wolken ziehen unter dir vorbei.'),
  item('background', 'bg-nebelwald', 'Nebelwald', 'gewoehnlich', 1050, 'Moosgrün und stiller Nebel.'),
  item('background', 'bg-kristallhoehle', 'Kristallhöhle', 'selten', 2100, 'Leuchtende Kristalle in tiefer Dunkelheit.'),
  item('background', 'bg-wuestensterne', 'Wüstennacht', 'selten', 2550, 'Sanddünen unter einem Meer aus Sternen.'),
  item('background', 'bg-polarlicht', 'Polarlicht', 'episch', 4050, 'Wogende Lichtbänder am Nachthimmel.'),
  item('background', 'bg-edelsteinmine', 'Edelsteinmine', 'episch', 4600, 'Saphir, Smaragd und Rubin wachsen aus den Wänden einer alten Mine.'),
  item('background', 'bg-himmelsstadt', 'Himmelsstadt', 'episch', 5000, 'Schwebende Inseln mit Türmen, zwischen denen Luftschiffe kreuzen.'),
  item('background', 'bg-luftschiffhafen', 'Luftschiffhafen', 'legendaer', 7500, 'Ein Hafen über den Wolken: Luftschiffe legen an, Laternen schaukeln im Wind.'),
  item('background', 'bg-zeitstrom', 'Zeitstrom', 'legendaer', 8350, 'Ein endloser Strudel aus Zahnrädern und Sternenstaub.'),
  item('background', 'bg-kristallkern', 'Kristallkern', 'mythisch', 13200, 'Ein gewaltiger pulsierender Urkristall, der Lichtstrahlen in alle Richtungen wirft.'),
  legend('background', 'bg-sternenuhrwerk', 'Das Sternenuhrwerk von Chronara', 'Ein riesiges Uhrwerk im Sternenhimmel: Zahnräder in mehreren Ebenen und schwebende Lichtpartikel.'),
  // Musik (prozedural)
  item('music', 'music-wiegenlied', 'Kristall-Wiegenlied', 'standard', 0, 'Ruhige Harfe und Flöte über warmen Streichern.'),
  item('music', 'music-harfenregen', 'Harfenregen', 'gewoehnlich', 800, 'Perlende Harfenläufe über Pizzicato-Bass und weichen Trommeln.'),
  item('music', 'music-glockenturm', 'Glockenturm', 'selten', 2200, 'Orgel und Chor, tiefe Trommeln und gedämpfte Glocken.'),
  item('music', 'music-sternenwalzer', 'Sternenwalzer', 'episch', 3950, 'Ein schwebender Walzer mit Streichermelodie.'),
  item('music', 'music-himmelshafen', 'Himmelshafen', 'episch', 4650, 'Abenteuer über den Wolken: Marschtrommel, Hörner und Harfe.'),
  item('music', 'music-ewigeuhr', 'Die ewige Uhr', 'legendaer', 7050, 'Episches Thema mit Taiko, Chor und Hornmelodie.'),
  item('music', 'music-kristallsturm', 'Kristallsturm', 'legendaer', 7900, 'Treibende Trommeln, Bass-Pulse und Streicher wie in einer großen Schlacht.'),
  legend('music', 'music-hymne', 'Hymne von Chronara', 'Chor, Streicher, tiefe Trommeln und eine tickende Uhr als Herzschlag.'),
  // Soundeffekte
  item('sfx', 'sfx-kristall', 'Kristallklang', 'standard', 0, 'Klare, gläserne Klänge.'),
  item('sfx', 'sfx-holzuhr', 'Holzuhr', 'gewoehnlich', 550, 'Gemütliches Ticken und Klacken.'),
  item('sfx', 'sfx-glasperlen', 'Glasperlen', 'gewoehnlich', 800, 'Klirrende kleine Perlen.'),
  item('sfx', 'sfx-gloeckchen', 'Feenglöckchen', 'selten', 1750, 'Zarte Glöckchen mit Hall.'),
  item('sfx', 'sfx-uhrwerk', 'Uhrwerk', 'selten', 2300, 'Ratschen, Federn und Zahnräder.'),
  item('sfx', 'sfx-arkan', 'Arkane Funken', 'episch', 3500, 'Magisches Zischen und Schimmern.'),
  item('sfx', 'sfx-edelstein', 'Edelsteinklang', 'episch', 4200, 'Warmes Klavier mit kristallenem Schimmer.'),
  item('sfx', 'sfx-zeitbeben', 'Zeitbeben', 'legendaer', 6600, 'Tiefe Gongs, die die Zeit erschüttern.'),
  legend('sfx', 'sfx-pulsschlag', 'Pulsschlag der Zeit', 'Tiefer Uhrwerk-Klick mit warmem, kristallinem Nachklang.'),
  // Profil: Profilbilder
  ...AVATAR_ITEMS,
  // Profil: Rahmen
  item('frame', 'frame-schlicht', 'Schlichter Ring', 'standard', 0, 'Ein einfacher goldener Ring.'),
  item('frame', 'frame-silberranke', 'Silberranke', 'gewoehnlich', 600, 'Feine silberne Blätter.'),
  item('frame', 'frame-blattgold', 'Blattgold', 'gewoehnlich', 900, 'Breiter Goldrand mit Art-déco-Kerben.'),
  item('frame', 'frame-runenring', 'Runenring', 'selten', 2000, 'Leuchtende Runen umkreisen dein Bild.'),
  item('frame', 'frame-kompass', 'Kompassrose', 'selten', 2300, 'Die Windrose eines Himmelspiraten-Kompasses.'),
  item('frame', 'frame-sternkranz', 'Sternenkranz', 'selten', 2550, 'Kleine Sterne funkeln rund um den Rahmen.'),
  item('frame', 'frame-kristallkranz', 'Kristallkranz', 'episch', 4150, 'Ein Kranz aus spitzen, glühenden Kristallen.'),
  item('frame', 'frame-edelstein', 'Edelsteinfassung', 'episch', 4750, 'Saphir, Smaragd und Rubin in einer gravierten Goldfassung.'),
  item('frame', 'frame-phoenix', 'Phönixschwingen', 'legendaer', 7900, 'Flammende Flügel breiten sich hinter dir aus.'),
  item('frame', 'frame-uhrwerk', 'Großes Uhrwerk', 'mythisch', 12750, 'Drei Zahnradkränze greifen ineinander, ein Pendel schwingt darunter.'),
  legend('frame', 'frame-zeitkreis', 'Der ewige Zeitkreis', 'Ein rotierender Ring aus Runen und Ziffern, umschlungen vom Ouroboros-Drachen.'),
];

export const DEFAULT_EQUIPPED: Record<Category, string> = {
  dial: 'dial-messing',
  hands: 'hands-klassisch',
  background: 'bg-daemmerung',
  music: 'music-wiegenlied',
  sfx: 'sfx-kristall',
  avatar: 'avatar-wolkenwicht',
  frame: 'frame-schlicht',
};

export const totalShopPrice = (items: ShopItem[] = SHOP_ITEMS) => items.reduce((s, i) => s + i.price, 0);
