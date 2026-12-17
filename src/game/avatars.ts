/** Profilbilder: Brustbild-Porträts im erwachsenen Fantasy-Stil (eigene Figuren). */
import type { ShopItem } from './shopCatalog';

/** Standard: einheitlicher Preis · Selten: epische Figuren und Wesen · Legendär: alles rund um Zeit */
export const AVATAR_PRICE = { gewoehnlich: 950, selten: 3150, legendaer: 6350 } as const;

type Tier = 'frei' | keyof typeof AVATAR_PRICE;
const av = (id: string, name: string, tier: Tier, description: string): ShopItem => ({
  id: `avatar-${id}`,
  category: 'avatar',
  name,
  description,
  rarity: tier === 'frei' ? 'standard' : tier,
  price: tier === 'frei' ? 0 : AVATAR_PRICE[tier],
});

export const AVATAR_ITEMS: ShopItem[] = [
  // Standard: Wesen und Helden
  av('wolkenwicht', 'Wolkenwicht', 'frei', 'Ein kleines geflügeltes Fellwesen mit wachen Augen und silbrigem Fell.'),
  av('waldlaeuferin', 'Waldläuferin', 'frei', 'Kapuzenmantel, Lederharnisch und ein Blick, dem keine Spur entgeht.'),
  av('federlaeufer', 'Federläufer', 'gewoehnlich', 'Ein stolzer großer Laufvogel mit goldenem Gefieder und Zaumzeug.'),
  av('juwelfuchs', 'Juwelfuchs', 'gewoehnlich', 'Ein eleganter Fuchs mit leuchtendem Edelstein auf der Stirn.'),
  av('himmelspiratin', 'Himmelspiratin', 'gewoehnlich', 'Kapitänin eines Luftschiffs, mit Fliegerbrille und Dreispitz.'),
  av('schwarzmagier', 'Schwarzmagier', 'gewoehnlich', 'Hoher Kragen, dunkle Robe mit Goldstickerei und Feuer in der Hand.'),
  av('weissmagierin', 'Weißmagierin', 'gewoehnlich', 'Weiße Robe mit roten Ornamenten und ein heilendes Licht.'),
  av('soeldner', 'Söldner', 'gewoehnlich', 'Narbe, Lederjacke und eine Klinge mit eingebautem Revolver.'),
  // Selten: epische Figuren und Wesen
  av('klingensammler', 'Legendärer Klingensammler', 'selten', 'Ein Krieger mit unzähligen Schwertern auf dem Rücken, immer auf der Suche nach der nächsten Klinge.'),
  av('urdrache', 'Urdrache', 'selten', 'Der König der Drachen, mit dunklen Schuppen und glühendem Maul.'),
  av('schattengott', 'Schattengott', 'selten', 'Ein uralter Gott aus Finsternis und violettem Licht.'),
  av('drachenreiterin', 'Drachenreiterin', 'selten', 'Lanze, Schuppenrüstung und ein Helm mit Drachenkamm.'),
  av('kristallritter', 'Kristallritter', 'selten', 'Ein Ritter in Rüstung aus geschliffenem Himmelskristall.'),
  av('sturmgreif', 'Sturmgreif', 'selten', 'Halb Adler, halb Löwe, mit Blitzen in den Schwingen.'),
  // Legendär: Zeit und Chronos
  av('uhrmacher', 'Uhrmacher', 'legendaer', 'Ein alter Meister mit Lupenbrille, der jedes Zahnrad beim Namen kennt.'),
  av('zeitwaechter', 'Zeitwächterin', 'legendaer', 'Die Hüterin der Kristalluhr, mit Stundenglas-Stab und silberner Rüstung.'),
  av('chronomantin', 'Chronomantin', 'legendaer', 'Eine Zeitmagierin, um die sich leuchtende Ziffernringe drehen.'),
  av('schicksalsweberin', 'Schicksalsweberin', 'legendaer', 'Sie webt Vergangenheit, Gegenwart und Zukunft aus drei goldenen Fäden.'),
  av('ewigkeitsdrache', 'Ewigkeitsdrache', 'legendaer', 'Ein Drache, der sich in den eigenen Schwanz beißt: Anfang und Ende zugleich.'),
  av('phoenix', 'Phönix der Wiederkehr', 'legendaer', 'Der Feuervogel, der in jedem Zeitalter neu aus seiner Asche steigt.'),
  // Belohnung „Legende von Chronara“
  {
    id: 'avatar-chronos', category: 'avatar', name: 'Chronos', rarity: 'mythisch', price: 0, reward: 'legende',
    description: 'Der Zeitgott selbst, mit leuchtenden Augen und rotierender Ring-Aureole.',
  },
];
