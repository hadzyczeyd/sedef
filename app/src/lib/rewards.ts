import RUTA from '@/content/ruta.json';

/**
 * Nagrade (put kroz Bosnu, content/bs/ruta.csv):
 *   lekcija → 1–3 bisera (ocjena = valuta); ponavljanje +2, kraj etape +5
 *   biseri → okrijepa na odmorištu (tri jela/pića TE stanice), ide u bisage
 *   cilj etape → etapna nagrada u „Moju seharu“ + poruka; kraj regije → trofej obuće
 * Tekstovi stanica (mjesto, jela, nagrade, poruke) su autorovi i prikazuju se doslovno.
 */

/** biseri: 1 ocjena = 1 biser; ponavljanje +2; dio ajeta novo naučen napamet +1 */
export const GEMS = { review: 2, memo: 1, camp: 2, stageReview: 5 } as const;

export type StationType = 'rest' | 'goal' | 'region' | 'final';
export interface Station {
  camp: string; word: number; level: number; region: string; type: StationType; place: string;
  /** [slano, piće, slatko] */
  food: string[];
  /** samo predah: vrsta mjesta (Konak, Han, Musafirhana) i poruka (content/bs/predah.txt) */
  kind?: string; msg?: string;
  prize?: string; trophy?: string; popup?: string;
}
export const STATIONS = RUTA as Station[];
const BY_CAMP = new Map(STATIONS.map((st) => [st.camp, st]));
export const stationOf = (campId: string) => BY_CAMP.get(campId);
/** cilj etape n (nagrada, poruka, trofej) */
export const goalOf = (level: number) => STATIONS.find((st) => st.level === level && st.type !== 'rest');
/** regija etape n */
export const regionOf = (level: number) => goalOf(level)?.region ?? '';

export type KioskKind = 'salty' | 'drink' | 'sweet';
/** `emoji` za piće i slatko; slano jelo ima crtež sahana (components/KioskIcon) */
export interface KioskItem { id: string; emoji?: string; name: string; price: number; kind: KioskKind }
/**
 * Cijene u KM (konvertibilna marka; 1 biser = 1 KM), kao u pravom halal kiosku (odluka autora 8.12.2026.):
 * slano jelo 10–12 KM, piće 3–5 KM, desert 5–7 KM. Cijena je stalna za svaku stanicu (izvedena iz broja riječi).
 */
const SLOTS: { kind: KioskKind; emoji?: string; min: number; max: number }[] = [
  { kind: 'salty', min: 10, max: 12 },
  { kind: 'drink', emoji: '☕', min: 3, max: 5 },
  { kind: 'sweet', emoji: '🍯', min: 5, max: 7 },
];
const item = (word: number, i: number, name: string): KioskItem => {
  const { kind, emoji, min, max } = SLOTS[i];
  return { id: `${word}-${i}`, name, kind, emoji, price: min + (Math.floor(word / 10) * 7 + i * 3) % (max - min + 1) };
};
/** halal kiosk jedne stanice: slano, piće i slatko (id = „riječ-mjesto“, npr. „10-0“) */
export function kioskOffer(campId: string): KioskItem[] {
  const st = stationOf(campId);
  return (st?.food ?? []).map((name, i) => item(st!.word, i, name));
}
/** stvar iz bisaga po id-u (za „Moje bisage“) */
export function kioskItem(id: string): KioskItem | undefined {
  const [w, i] = id.split('-').map(Number);
  const st = STATIONS.find((x) => x.word === w);
  const name = st?.food[i];
  return st && name && SLOTS[i] ? item(w, i, name) : undefined;
}

export interface BootColor {
  id: string; name: string;
  /** trofej na kraju etape `prize`; bez `prize` = jednostavna obuća s početka */
  prize?: number;
  upper: string; shade: string; heel: string;
}
/**
 * Obuća na stazi: na početku jednostavna obuća, zatim trofeji regija (etape 3, 7, 10, 14, 18) i glavni trofej
 * na finalu (21). Nazivi trofeja su iz ruta.csv. Nova obuća vrijedi od sljedeće etape; u sehari se bira i ranija.
 */
const SHOE_COLORS: Record<number, Omit<BootColor, 'id' | 'name' | 'prize'>> = {
  3: { upper: '#8B5A2B', shade: '#7A4E25', heel: '#5E3B1B' },   // mestve: mehka smeđa koža
  7: { upper: '#C9A46A', shade: '#B8935B', heel: '#8C6A3A' },   // nanule: drvo sa sedefom
  10: { upper: '#4E3426', shade: '#452E21', heel: '#2E1E15' },  // planinske kundure: tamna koža
  14: { upper: '#B5743A', shade: '#A46733', heel: '#7E4E25' },  // opanci oputari
  18: { upper: '#9E2B2B', shade: '#8C2525', heel: '#C69A2A' },  // carske kundure: crvena i zlato
  21: { upper: '#C0392B', shade: '#E8B526', heel: '#9A6912' },  // jemenije: crvene sa srmom
};
export const BOOTS: BootColor[] = [
  // početna obuća: niska platnena patika (plava kao zastava BiH, žuta zvijezda — crtež LowSneaker u EtapaIcon)
  { id: 'obicna', name: 'Simple shoes', upper: '#002395', shade: '#001A70', heel: '#FECB00' },
  ...STATIONS.filter((st) => st.trophy).map((st) => ({ id: `trofej-${st.level}`, name: st.trophy!, prize: st.level, ...SHOE_COLORS[st.level] })),
];
export const STARTER_BOOTS = ['obicna'];
export const bootColor = (id: string | undefined) => BOOTS.find((b) => b.id === id) ?? BOOTS[0];
/** obuća (trofej) koja se dobije na kraju etape n (ili undefined) */
export const prizeBoots = (level: number) => BOOTS.find((b) => b.prize === level);
/** naziv obuće: trofeji su doslovno iz CSV-a, jednostavna obuća ide kroz tr */
export const bootName = (b: BootColor, tr: (s: string) => string) => (b.prize ? b.name : tr(b.name));
