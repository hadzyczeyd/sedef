import { LEVELS } from '@/content';

/**
 * "Ledena" tema: hladni plavo-bijeli tonovi, visok kontrast.
 * `pri*` = primarna (ledeno plava) boja; `ok*` = zelena samo za tačne odgovore.
 */
export const C = {
  bg: '#EEF4FA',
  card: '#FFFFFF',
  ink: '#0F2236',
  inkSoft: '#4A6075',
  line: '#D5E2EE',
  lineDark: '#B7CADC',
  pri: '#1F6FB2',
  priDark: '#134E82',
  priSoft: '#E2EEF9',
  priHi: '#C8DFF4',
  ok: '#1C9466',
  okDark: '#136C4A',
  okSoft: '#DCF3E8',
  okHi: '#C2E9D6',
  gold: '#C98A1B',
  goldDark: '#9A6912',
  goldSoft: '#FBEFD6',
  red: '#C0442F',
  redDark: '#8F3222',
  redSoft: '#FBE3DE',
  locked: '#E3EAF1',
  lockedDark: '#C3D0DC',
} as const;

export interface LevelColor { main: string; dark: string; soft: string; sky: string }

/** HSL -> hex */
function hsl(h: number, s: number, l: number) {
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    const c = l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    return Math.round(255 * c).toString(16).padStart(2, '0');
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}

/** Predio etape — određuje pejzaž scene i ukrase uz stazu. */
export type Land = 'tal' | 'wiese' | 'wald' | 'lichtung' | 'alm' | 'hang' | 'fels' | 'hoch' | 'gipfel';
export type EtappeSymbol = 'pin' | 'grass' | 'trees2' | 'trees3' | 'hut' | 'sun' | 'flower' | 'slope' | 'binoculars' | 'rocks' | 'peaks' | 'path' | 'hiker' | 'flag' | 'bench' | 'edelweiss';
export type RestKind = keyof typeof REST;

/**
 * Odmorišta (međukoraci za ponavljanje) prema pejzažu u pozadini: Tal i Wiese → Rastplatz (klupa),
 * šuma → Waldhütte (Lichtung → Schutzhütte, Forstweg → Forsthütte), Alm → Almhütte, od Berghang dalje → Berghütte;
 * zadnje na Gipfel → Ziel erreicht.
 * `symbol` je znak odmorišta, `next` tekst dugmeta koje vodi do njega („Wanderung fortsetzen“),
 * `done` naslov kad je završeno („Waldhütte erreicht!“ …).
 */
// Bosanska verzija (ruta.csv): odmorište (riječi 10–40 etape), cilj etape (50), kraj regije, veliko finale.
// Stari ključevi ostaju (tabela ETAPPEN ih koristi), a vrsta stanice dolazi iz ruta.csv (vidi restOfCamp).
const ODMOR = { label: 'Rest stop', symbol: 'bench', next: 'Continue the journey', done: 'Rest stop reached!' } as const;
export const REST: Record<'rastplatz' | 'waldhuette' | 'schutzhuette' | 'forsthuette' | 'almhuette' | 'berghuette' | 'ziel' | 'cilj' | 'regija', { label: string; symbol: EtappeSymbol; next: string; done: string }> = {
  rastplatz: ODMOR, waldhuette: ODMOR, schutzhuette: ODMOR, forsthuette: ODMOR, almhuette: ODMOR, berghuette: ODMOR,
  cilj: { label: 'Stage goal', symbol: 'flag', next: 'Continue the journey', done: 'Stage goal reached!' },
  regija: { label: 'End of region', symbol: 'flag', next: 'Continue the journey', done: 'Region completed!' },
  ziel: { label: 'Grand finale', symbol: 'flag', next: 'Continue the journey', done: 'Grand finale!' },
};

/**
 * 21 etapa „Quran-Wortwanderung“ (do 27.11.2026: 20; vrh je sada etapa 21 „Gipfelstürmer“) (lista NAZIVI): predio, simbol, odmorište i boja.
 * Boja prati pejzaž: zelena dolina i livade → tamna šuma → žućkasta alm → zeleni obronak →
 * sivo-plavo stijenje → ledeno plavi vrh.
 */
const ETAPPEN: { land: Land; symbol: EtappeSymbol; rest: RestKind; h: number; s: number }[] = [
  { land: 'tal', symbol: 'pin', rest: 'rastplatz', h: 125, s: 0.42 },
  { land: 'wiese', symbol: 'grass', rest: 'rastplatz', h: 100, s: 0.48 },
  { land: 'wald', symbol: 'trees2', rest: 'waldhuette', h: 138, s: 0.42 },
  { land: 'wald', symbol: 'trees3', rest: 'waldhuette', h: 150, s: 0.44 },
  { land: 'wald', symbol: 'path', rest: 'waldhuette', h: 142, s: 0.38 }, // Waldweg
  { land: 'lichtung', symbol: 'sun', rest: 'schutzhuette', h: 82, s: 0.52 },
  { land: 'wald', symbol: 'trees3', rest: 'waldhuette', h: 152, s: 0.44 }, // Waldsteig
  { land: 'wald', symbol: 'trees2', rest: 'forsthuette', h: 144, s: 0.38 }, // Forstweg
  { land: 'alm', symbol: 'flower', rest: 'almhuette', h: 90, s: 0.48 },
  // od Berghang dalje: Berghütte (osim na drugoj Alm)
  { land: 'hang', symbol: 'slope', rest: 'berghuette', h: 160, s: 0.4 },
  { land: 'hang', symbol: 'binoculars', rest: 'berghuette', h: 172, s: 0.42 },
  { land: 'alm', symbol: 'flower', rest: 'almhuette', h: 92, s: 0.48 },
  { land: 'hang', symbol: 'slope', rest: 'berghuette', h: 165, s: 0.4 },
  { land: 'fels', symbol: 'rocks', rest: 'berghuette', h: 195, s: 0.22 },
  { land: 'hoch', symbol: 'slope', rest: 'berghuette', h: 200, s: 0.28 }, // Bergsteig
  { land: 'hoch', symbol: 'peaks', rest: 'berghuette', h: 208, s: 0.36 },
  { land: 'hoch', symbol: 'path', rest: 'berghuette', h: 204, s: 0.3 }, // Höhensteig
  { land: 'gipfel', symbol: 'path', rest: 'berghuette', h: 212, s: 0.4 },
  { land: 'gipfel', symbol: 'hiker', rest: 'berghuette', h: 220, s: 0.42 },
  { land: 'gipfel', symbol: 'peaks', rest: 'berghuette', h: 224, s: 0.43 }, // Zum Gipfel
  { land: 'gipfel', symbol: 'flag', rest: 'berghuette', h: 230, s: 0.46 }, // 21 Gipfelstürmer (vrh, 27.11.2026)
];

export const etappeOf = (n: number) => ETAPPEN[Math.min(ETAPPEN.length, Math.max(1, n)) - 1];

/** Boja nivoa (etape) iz tabele iznad. */
export function levelColor(n: number): LevelColor {
  const { h, s } = etappeOf(n);
  return { main: hsl(h, s, 0.36), dark: hsl(h, s + 0.04, 0.25), soft: hsl(h, s, 0.93), sky: hsl(h, s + 0.1, 0.86) };
}

/** Boja tla uz stazu po predjelu (nježni tonovi): dolina i livada zelenkasto, šuma tamnije, stijene sivo, vrh ledeno. */
const GROUND: Record<Land, string> = {
  tal: '#E6F2D9', wiese: '#EDF5D5', wald: '#DCEDDB', lichtung: '#F0F5D6', alm: '#EBF4D3',
  hang: '#E1EEDC', fels: '#E8ECEE', hoch: '#ECF2F7', gipfel: '#F1F5FA',
};
export const groundOf = (n: number) => GROUND[etappeOf(n).land];

/** Stanica na kraju dionice etape `n`: odmorište, a zadnja u etapi je cilj etape / kraj regije / veliko finale. */
export function restOf(n: number, last = false) {
  if (!last) return REST.rastplatz;
  if (n >= LEVELS.length) return REST.ziel;
  return REST[REGION_END.has(n) ? 'regija' : 'cilj'];
}
/** etape na čijem kraju se završava regija (ruta.csv: Tip_Stanice „Cilj etape / Kraj regije“) */
const REGION_END = new Set([3, 7, 10, 14, 18]);
/** Odmorište kampa (međukoraka) `c`. */
export const restOfCamp = (c: { level: number; k: number }) => restOf(c.level, c.k === LEVELS[c.level - 1]?.sections.length);

// Bosanski format brojeva ručno („1.050“): 'bs' locale ne postoji u svakom pregledniku/Hermesu (tada izlazi „1,050“).
export const fmtNum = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');

/**
 * Pređeni put (umjesto visine u metrima): naučene riječi od svih, i postotak puta kroz Bosnu.
 * „650 od 1.050 riječi · 62 % puta“
 */
export const TOTAL_WORDS = LEVELS.reduce((n, lv) => n + lv.lessons.length, 0);
export const journeyPct = (words: number) => Math.round((100 * Math.min(words, TOTAL_WORDS)) / Math.max(1, TOTAL_WORDS));
export const journeyLabel = (words: number) => `${fmtNum(words)} od ${fmtNum(TOTAL_WORDS)} riječi · ${journeyPct(words)} % puta`;
/** postotak puta na kraju etape `n` (tabla etape), npr. „62 % puta“ */
export const stageJourneyLabel = (n: number) => `${journeyPct(LEVELS.slice(0, n).reduce((k, lv) => k + lv.lessons.length, 0))} % puta`;
const MONTHS = ['januar', 'februar', 'mart', 'april', 'maj', 'juni', 'juli', 'august', 'septembar', 'oktobar', 'novembar', 'decembar'];
/** "2026-11-09" -> "novembar 2026" */
export const monthYear = (day: string) => { const [y, m] = day.split('-').map(Number); return `${MONTHS[m - 1]} ${y}`; };
/** "8. 12. 2026." — bosanski datum, bez Intl */
export const fmtDate = (d: Date) => `${d.getDate()}. ${d.getMonth() + 1}. ${d.getFullYear()}.`;

export const F = {
  arabic: 'AmiriQuran_400Regular',
  text: 'Montserrat_400Regular',
  medium: 'Montserrat_600SemiBold',
  bold: 'Montserrat_700Bold',
} as const;

/** Veličine teksta prema postavci korisnika. */
export const FONT_SCALES = [
  { key: 'm', label: 'Medium', scale: 1 },
  { key: 'l', label: 'Large', scale: 1.2 },
  { key: 'xl', label: 'Largest', scale: 1.45 },
] as const;
export type FontScaleKey = (typeof FONT_SCALES)[number]['key'];

export const scaleOf = (k: FontScaleKey) => FONT_SCALES.find((s) => s.key === k)?.scale ?? 1;
