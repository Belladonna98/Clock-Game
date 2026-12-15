/** Alle Shop-Artikel mit Seltenheit und Preis. Optik/Klang steckt in den Theme-/Audio-Dateien. */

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
}

export const CATEGORY_LABELS: Record<Category, string> = {
  dial: 'Ziffernblatt',
  hands: 'Zeiger',
  background: 'Hintergrund',
  music: 'Musik',
  sfx: 'Soundeffekte',
  avatar: 'Avatar',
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

const item = (category: Category, id: string, name: string, rarity: Rarity, price: number, description: string): ShopItem =>
  ({ id, category, name, rarity, price, description });

export const SHOP_ITEMS: ShopItem[] = [
  // Ziffernblatt
  item('dial', 'dial-messing', 'Messinguhrwerk', 'standard', 0, 'Das treue Art-déco-Uhrwerk aus warmem Messing.'),
  item('dial', 'dial-mondsilber', 'Mondsilber', 'gewoehnlich', 350, 'Kühles Silber mit feinen Gravuren.'),
  item('dial', 'dial-bronzezahnrad', 'Bronzezahnrad', 'gewoehnlich', 450, 'Ineinandergreifende Kupferzahnräder, die sich langsam drehen.'),
  item('dial', 'dial-rosenquarz', 'Rosenquarz', 'gewoehnlich', 600, 'Zartrosa Kristallsteine auf hellem Grund.'),
  item('dial', 'dial-smaragd', 'Smaragdrunen', 'selten', 1300, 'Grün leuchtende Runen umkreisen das Blatt.'),
  item('dial', 'dial-eisbluete', 'Eisblüte', 'selten', 1650, 'Frostkristalle wachsen über das Glas.'),
  item('dial', 'dial-sternenuhr', 'Sternenuhr', 'episch', 2600, 'Ein Nachthimmel mit funkelnden Sternbildern im Inneren.'),
  item('dial', 'dial-sonnenfeuer', 'Sonnenfeuer', 'episch', 3100, 'Eine glühende Sonnenkorona mit kreisenden Flammenstrahlen.'),
  item('dial', 'dial-aether', 'Ätherkristall', 'legendaer', 5150, 'Schwebende Kristallsplitter und rotierende Runenringe.'),
  item('dial', 'dial-chronosphaere', 'Chronosphäre', 'mythisch', 8150, 'Eine ganze Galaxie: Spiralnebel, kreisende Planeten und pulsierende Zeitringe.'),
  // Zeiger
  item('hands', 'hands-klassisch', 'Klassische Zeiger', 'standard', 0, 'Schlanke goldene Uhrzeiger.'),
  item('hands', 'hands-federkiel', 'Federkiel', 'gewoehnlich', 300, 'Zeiger wie Schreibfedern eines Hofgelehrten.'),
  item('hands', 'hands-pfeil', 'Pfeilspitzen', 'gewoehnlich', 500, 'Silberne Jagdpfeile.'),
  item('hands', 'hands-kristall', 'Kristallklingen', 'selten', 1200, 'Durchscheinende Klingen aus Himmelskristall.'),
  item('hands', 'hands-runenschwert', 'Runenschwerter', 'selten', 1550, 'Zwei Schwerter mit glimmenden Runen auf der Klinge.'),
  item('hands', 'hands-mondsichel', 'Mondsichel', 'episch', 2400, 'Sichelzeiger mit violettem Nachglühen.'),
  item('hands', 'hands-blitzspeer', 'Blitzspeere', 'episch', 2900, 'Knisternde Blitze, die von Ziel zu Ziel zucken.'),
  item('hands', 'hands-phoenix', 'Phönixflamme', 'legendaer', 4750, 'Lodernde Feuerzeiger mit Funkenschweif.'),
  item('hands', 'hands-sternschnuppe', 'Sternschnuppen', 'mythisch', 7750, 'Kometen mit glitzerndem Schweif und Sternenstaub.'),
  // Hintergrund
  item('background', 'bg-daemmerung', 'Himmelsdämmerung', 'standard', 0, 'Himmelsblau, das in Violett übergeht.'),
  item('background', 'bg-abendrot', 'Abendrot', 'gewoehnlich', 400, 'Warmes Licht über fernen Türmen.'),
  item('background', 'bg-wolkenmeer', 'Wolkenmeer', 'gewoehnlich', 500, 'Weiche Wolken ziehen unter dir vorbei.'),
  item('background', 'bg-nebelwald', 'Nebelwald', 'gewoehnlich', 700, 'Moosgrün und stiller Nebel.'),
  item('background', 'bg-kristallhoehle', 'Kristallhöhle', 'selten', 1400, 'Leuchtende Kristalle in tiefer Dunkelheit.'),
  item('background', 'bg-wuestensterne', 'Wüstennacht', 'selten', 1700, 'Sanddünen unter einem Meer aus Sternen.'),
  item('background', 'bg-polarlicht', 'Polarlicht', 'episch', 2750, 'Wogende Lichtbänder am Nachthimmel.'),
  item('background', 'bg-himmelsstadt', 'Himmelsstadt', 'episch', 3350, 'Schwebende Inseln mit Türmen, zwischen denen Luftschiffe kreuzen.'),
  item('background', 'bg-zeitstrom', 'Zeitstrom', 'legendaer', 5600, 'Ein endloser Strudel aus Zahnrädern und Sternenstaub.'),
  item('background', 'bg-kristallkern', 'Kristallkern', 'mythisch', 8600, 'Ein gewaltiger pulsierender Urkristall, der Lichtstrahlen in alle Richtungen wirft.'),
  // Musik (prozedural)
  item('music', 'music-wiegenlied', 'Kristall-Wiegenlied', 'standard', 0, 'Ruhige Kristallmelodie mit Streicherteppich.'),
  item('music', 'music-harfenregen', 'Harfenregen', 'gewoehnlich', 450, 'Perlende Harfenläufe wie leiser Regen.'),
  item('music', 'music-glockenturm', 'Glockenturm', 'selten', 1450, 'Getragene Glocken hoch über der Stadt.'),
  item('music', 'music-sternenwalzer', 'Sternenwalzer', 'episch', 2750, 'Ein schwebender Walzer im Dreivierteltakt.'),
  item('music', 'music-ewigeuhr', 'Die ewige Uhr', 'legendaer', 4750, 'Episches Thema mit Pauken und Chor-Flächen.'),
  // Soundeffekte
  item('sfx', 'sfx-kristall', 'Kristallklang', 'standard', 0, 'Helle, gläserne Klänge.'),
  item('sfx', 'sfx-holzuhr', 'Holzuhr', 'gewoehnlich', 250, 'Gemütliches Ticken und Klacken.'),
  item('sfx', 'sfx-glasperlen', 'Glasperlen', 'gewoehnlich', 450, 'Klirrende kleine Perlen.'),
  item('sfx', 'sfx-gloeckchen', 'Feenglöckchen', 'selten', 1100, 'Zarte Glöckchen mit Hall.'),
  item('sfx', 'sfx-arkan', 'Arkane Funken', 'episch', 2250, 'Magisches Zischen und Schimmern.'),
  item('sfx', 'sfx-zeitbeben', 'Zeitbeben', 'legendaer', 4300, 'Tiefe Gongs, die die Zeit erschüttern.'),
  // Profil: Avatare
  item('avatar', 'avatar-pipp', 'Pipp', 'standard', 0, 'Dein flauschiger Begleiter aus dem Tutorial.'),
  item('avatar', 'avatar-wanderer', 'Wanderer', 'standard', 0, 'Ein Reisender mit Kapuze und Fernweh.'),
  item('avatar', 'avatar-kueken', 'Rennvogel-Küken', 'gewoehnlich', 350, 'Briskos kleiner Neffe, noch ganz flauschig.'),
  item('avatar', 'avatar-lehrling', 'Magierlehrling', 'gewoehnlich', 450, 'Spitzer Hut, großer Ehrgeiz.'),
  item('avatar', 'avatar-kristallfuchs', 'Kristallfuchs', 'gewoehnlich', 500, 'Ein Fuchs mit leuchtenden Kristallen im Fell.'),
  item('avatar', 'avatar-uhrmacher', 'Uhrmacherin', 'gewoehnlich', 600, 'Mit Lupenbrille und Zahnrad-Haarnadel.'),
  item('avatar', 'avatar-luftpiratin', 'Luftpiratin', 'selten', 1300, 'Kapitänin eines kleinen, schnellen Luftschiffs.'),
  item('avatar', 'avatar-kristallritter', 'Kristallritter', 'selten', 1450, 'Ein Ritter in Rüstung aus geschliffenem Himmelskristall.'),
  item('avatar', 'avatar-sternmagierin', 'Sternmagierin', 'selten', 1650, 'Sie liest die Zukunft aus den Sternbildern.'),
  item('avatar', 'avatar-jaegerin', 'Waldjägerin', 'selten', 1800, 'Lautlos, mit Langbogen und Federschmuck.'),
  item('avatar', 'avatar-richterin', 'Eiserne Richterin', 'episch', 2400, 'Hinter ihrem Helm urteilt sie über Zeit und Ordnung.'),
  item('avatar', 'avatar-brisko-ritter', 'Ritter Brisko', 'episch', 2650, 'Brisko in voller Turnierrüstung.'),
  item('avatar', 'avatar-lyra', 'Lyra, Zeitwächterin', 'episch', 2900, 'Die Hüterin der Kristalluhr selbst.'),
  item('avatar', 'avatar-himmelsdrache', 'Himmelsdrache', 'episch', 3250, 'Ein junger Drache mit Schuppen in Abendrotfarben.'),
  item('avatar', 'avatar-phoenix', 'Phönix', 'legendaer', 4300, 'Der Feuervogel, der aus seiner Asche aufersteht.'),
  item('avatar', 'avatar-eisgoettin', 'Frostkönigin', 'legendaer', 4750, 'Eine Beschwörung aus ewigem Eis.'),
  item('avatar', 'avatar-schwertsammler', 'Der Klingensammler', 'legendaer', 5150, 'Ein wandernder Krieger mit acht Schwertern auf dem Rücken.'),
  item('avatar', 'avatar-chronos', 'Chronos, Herr der Zeit', 'mythisch', 8150, 'Das uralte Wesen, das die Kristalluhr einst erschuf.'),
  // Profil: Rahmen
  item('frame', 'frame-schlicht', 'Schlichter Ring', 'standard', 0, 'Ein einfacher goldener Ring.'),
  item('frame', 'frame-silberranke', 'Silberranke', 'gewoehnlich', 350, 'Feine silberne Blätter.'),
  item('frame', 'frame-blattgold', 'Blattgold', 'gewoehnlich', 550, 'Breiter Goldrand mit Art-déco-Kerben.'),
  item('frame', 'frame-runenring', 'Runenring', 'selten', 1300, 'Leuchtende Runen umkreisen dein Bild.'),
  item('frame', 'frame-sternkranz', 'Sternenkranz', 'selten', 1650, 'Kleine Sterne funkeln rund um den Rahmen.'),
  item('frame', 'frame-kristallkranz', 'Kristallkranz', 'episch', 2750, 'Ein Kranz aus spitzen, glühenden Kristallen.'),
  item('frame', 'frame-phoenix', 'Phönixschwingen', 'legendaer', 5150, 'Flammende Flügel breiten sich hinter dir aus.'),
  item('frame', 'frame-zeitkreis', 'Ewiger Zeitkreis', 'mythisch', 8600, 'Drei Zeitringe, die sich unaufhörlich um dich drehen.'),
];

export const DEFAULT_EQUIPPED: Record<Category, string> = {
  dial: 'dial-messing',
  hands: 'hands-klassisch',
  background: 'bg-daemmerung',
  music: 'music-wiegenlied',
  sfx: 'sfx-kristall',
  avatar: 'avatar-pipp',
  frame: 'frame-schlicht',
};

export const totalShopPrice = (items: ShopItem[] = SHOP_ITEMS) => items.reduce((s, i) => s + i.price, 0);
