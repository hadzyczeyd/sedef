import { LEVELS } from '@/content';
import { readNightSync } from '@/lib/nightPref';

/** Noćni režim (Postavke): bira se jednom pri pokretanju, jer se stilovi prave pri učitavanju modula. */
export const NIGHT = readNightSync();

/**
 * Bosanska paleta (web boje, zadao autor):
 *   pergament za čitanje #FAF6EE · noćno #0E241C · smaragd (brend) #165B43 · staro zlato #C89D46 ·
 *   pješčana (kartice odmorišta) #EFE6D5 · tamni orah (tekst) #231F1D.
 * `pri*` = smaragd; `ok*` = svjetlija zelena samo za tačne odgovore.
 */
const DAY = {
  bg: '#FAF6EE',
  card: '#FFFDF8',
  ink: '#231F1D',
  inkSoft: '#62584F',
  line: '#E8DECB',
  lineDark: '#D2C4AA',
  pri: '#165B43',
  priDark: '#0E4231',
  priSoft: '#E4EEE6',
  priHi: '#CBE0D2',
  ok: '#2A9A5C',
  okDark: '#1D7444',
  okSoft: '#E0F2E3',
  okHi: '#C6E7CF',
  gold: '#C89D46',
  goldDark: '#97732C',
  goldSoft: '#F6ECD6',
  red: '#B9442F',
  redDark: '#8A3121',
  redSoft: '#F8E2DA',
  locked: '#EDE6D9',
  lockedDark: '#D0C4AF',
};

/** Noć: duboka zelena (#0E241C) i krem-zlatna slova; akcenti svjetliji da se vide na tamnom. */
const NIGHT_C: typeof DAY = {
  bg: '#0E241C',
  card: '#163429',
  // čisto bijela slova (zahtjev autora 8.12.2026.: krem se na tamnozelenoj slabo vidi)
  ink: '#FFFFFF',
  inkSoft: '#E6E1D6',
  line: '#2A4A3D',
  lineDark: '#3B5E50',
  pri: '#2F8F68',
  priDark: '#1E6A4B',
  priSoft: '#1A3D31',
  priHi: '#24503F',
  ok: '#3DB874',
  okDark: '#2A9A5C',
  okSoft: '#173D2B',
  okHi: '#1F5238',
  gold: '#E6C65A',
  goldDark: '#D4AF37',
  goldSoft: '#2C2A18',
  red: '#E0715A',
  redDark: '#C9573F',
  redSoft: '#3D211B',
  locked: '#1F3A30',
  lockedDark: '#3A5A4C',
};

export const C: typeof DAY = NIGHT ? NIGHT_C : DAY;

/** Posebne površine (zadao autor). */
export const PAL = {
  /** ekran učenja: pergament i tamnozelena slova (dan); noću duboka zelena i krem slova */
  read: NIGHT ? '#0E241C' : '#FAF6EE', readInk: NIGHT ? '#FFFFFF' : '#1B3B2B',
  /** noćni režim za čitanje: duboka zelena i krem-zlatna slova */
  night: '#0E241C', nightInk: '#F3EBD8', nightSoft: '#B9AF98', nightCard: '#163429', nightLine: '#2A4A3D',
  /** početna i „Moja sehara“: tamni smaragd sa zlatom */
  emerald: '#134E3A', emeraldDeep: '#0D3A2B', emeraldHi: '#1C634A', goldBright: '#D4AF37',
  /** kartice odmorišta */
  sand: NIGHT ? '#1D3A2F' : '#EFE6D5',
  /** konjički drvorez (sehara) */
  wood: '#3B2618', woodDark: '#24160D', woodHi: '#6B4A2E',
};

export interface LevelColor { main: string; dark: string; soft: string; sky: string }

/** Predio etape — određuje pejzaž scene i ukrase uz stazu. */
export type Land = 'tal' | 'wiese' | 'wald' | 'lichtung' | 'alm' | 'hang' | 'fels' | 'hoch' | 'gipfel';
export type EtappeSymbol = 'pin' | 'grass' | 'trees2' | 'trees3' | 'hut' | 'sun' | 'flower' | 'slope' | 'binoculars' | 'rocks' | 'peaks' | 'path' | 'hiker' | 'flag' | 'bench' | 'edelweiss' | 'mushaf'
  | 'kula' | 'tvrdjava' | 'sahat' | 'dzamija' | 'dvorac' | 'vodopad' | 'izvor' | 'vodenica' | 'most' | 'cuprija' | 'fenjer' | 'tabija' | 'sebilj';

/**
 * Znak cilja svake etape (bosanska verzija, odluka autora 8.12.2026.: umjesto planinarskih simbola):
 * značka u profilu, krug etape na početnoj i tabla etape pokazuju znamenitost cilja iz ruta.csv.
 */
const GOAL_SYMBOLS: EtappeSymbol[] = [
  'kula', // 1 Gradačac – Kula Husein-kapetana
  'tvrdjava', // 2 Srebrenik – starogradska tvrđava
  'dzamija', // 3 Tešanj – Gazi Ferhad-begova džamija (sahat-kula s šiljatim krovom podsjećala je na zvonik)
  'dzamija', // 4 Banja Luka – Ferhadija
  'tvrdjava', // 5 Velika Kladuša – stari grad
  'dvorac', // 6 Ostrožac na Uni
  'dzamija', // 7 Bihać – Fethija
  'vodopad', // 8 Jajce – vodopad Plive
  'dzamija', // 9 Travnik – Šarena džamija
  'izvor', // 10 Livno – Duman
  'vodenica', // 11 Stolac – vodenice na Bregavi
  'kula', // 12 Počitelj – kula
  'most', // 13 Mostar – Stari most
  'cuprija', // 14 Konjic – Stara ćuprija
  'peaks', // 15 Sutjeska i Zelengora – vrhovi
  'dzamija', // 16 Foča – Aladža
  'cuprija', // 17 Višegrad – Ćuprija na Drini
  'dzamija', // 18 Knežina – Sultan Selimova (Careva) džamija (fenjer je samo nagrada)
  'izvor', // 19 Vrelo Bosne
  'tabija', // 20 Bijela tabija
  'sebilj', // 21 Baščaršija – Sebilj
];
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

export const etappeOf = (n: number) => {
  const i = Math.min(ETAPPEN.length, Math.max(1, n)) - 1;
  return { ...ETAPPEN[i], symbol: GOAL_SYMBOLS[i] ?? ETAPPEN[i].symbol };
};

/**
 * Regije puta (ruta.csv) kao na starinskoj karti: boja etape i boja „zemlje“ na mapi.
 * `ground` = dva tona papira-karte u toj regiji (etape se smjenjuju), `main` nosi bijeli tekst.
 */
const REGIONS: (LevelColor & { ground: [string, string] })[] = [
  // Sjeveroistočna i Sjeverna Bosna, Posavina: zlatno-žuta i svijetlozelena
  { main: '#4E7A26', dark: '#365718', soft: '#F3F0D0', sky: '#EDE6B2', ground: ['#F2E5AE', '#E1EBBF'] },
  // Bosanska Krajina: smaragdna
  { main: '#165B43', dark: '#0E4231', soft: '#E2EEE6', sky: '#CFE3D6', ground: ['#D8E8D8', '#CCE1D0'] },
  // Centralna i Jugozapadna Bosna: tamnozelena
  { main: '#24502F', dark: '#17381F', soft: '#E2EBDF', sky: '#C9DAC6', ground: ['#CFDCC8', '#C4D4BE'] },
  // Hercegovina: svijetlosiva i topla oker (uz tirkiznu Neretvu na mapi)
  { main: '#88591A', dark: '#623F10', soft: '#F4ECDD', sky: '#E6E3DC', ground: ['#E6E3DD', '#ECD9B0'] },
  // Istočna Bosna – Podrinje: zelena Drina
  { main: '#1D6A64', dark: '#124A46', soft: '#E0EFEC', sky: '#C8E2DE', ground: ['#D3E6E0', '#DCE8D7'] },
  // Sarajevska regija – Veliko finale: staro zlato
  { main: '#86601E', dark: '#5E4311', soft: '#F6ECD6', sky: '#EBDDBD', ground: ['#EEDFC0', '#F3E8CF'] },
];
/** redni broj regije (0–5) etape `n` */
export const regionIdx = (n: number) => [...REGION_END].filter((e) => e < n).length;
/** Hercegovina (na mapi teče Neretva) */
export const NERETVA_REGION = 3;
/** prva etapa regije etape `n` */
const regionStart = (n: number) => { const r = regionIdx(n); return r === 0 ? 1 : [...REGION_END].sort((a, b) => a - b)[r - 1] + 1; };

/** Boja nivoa (etape) = boja njegove regije. */
export function levelColor(n: number): LevelColor {
  const { main, dark, soft, sky } = REGIONS[Math.min(REGIONS.length - 1, regionIdx(n))];
  return { main, dark, soft, sky };
}

/** papir karte za još neotključanu etapu (regija se „otkriva“ kad se stigne) */
export const MAP_LOCKED = NIGHT ? '#22301F' : '#EAE2D0';
/** noću se boja zemlje utopi u tamnozelenu (55 % prema #0E241C), da staza ne bliješti */
const dusk = (hex: string) => {
  if (!NIGHT) return hex;
  const v = (i: number) => parseInt(hex.slice(i, i + 2), 16);
  const m = (c: number, t: number) => Math.round(c * 0.45 + t * 0.55).toString(16).padStart(2, '0');
  return `#${m(v(1), 0x0e)}${m(v(3), 0x24)}${m(v(5), 0x1c)}`;
};
/** Boja „zemlje“ na mapi za etapu `n` (dva tona regije naizmjenično); zaključana etapa je neobojen papir. */
export const groundOf = (n: number, unlocked = true) => {
  if (!unlocked) return MAP_LOCKED;
  const r = REGIONS[Math.min(REGIONS.length - 1, regionIdx(n))];
  return dusk(r.ground[(n - regionStart(n)) % 2]);
};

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
/** iza „od“ (genitiv): "2026-12-08" -> "decembra 2026." */
const MONTHS_GEN = ['januara', 'februara', 'marta', 'aprila', 'maja', 'juna', 'jula', 'augusta', 'septembra', 'oktobra', 'novembra', 'decembra'];
export const monthYearSince = (day: string) => { const [y, m] = day.split('-').map(Number); return `${MONTHS_GEN[m - 1] ?? ''} ${y}.`; };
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
