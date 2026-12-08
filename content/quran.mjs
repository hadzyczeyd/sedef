// Zajednički izvori za oba kursa (engleski i njemački): QAC 0.4 (leme, raspored riječi),
// QAC 2.0 word-by-word (engleske glose), Tanzil Uthmani (arapski tekst). Vidi build.mjs i build_de.mjs.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const SRC = path.join(ROOT, 'data', 'sources');
export const read = (f) => fs.readFileSync(path.join(SRC, f), 'utf8');
export function fail(msg) { console.error(`STOP: ${msg}`); process.exit(1); }

// ---------- QAC 0.4: leme po riječi + redoslijed riječi ----------
export const qac = new Map(); // "s:a:w" -> [LEM|POS]
export const wordOrder = [];  // sve riječi u kanonskom redoslijedu (za poravnanje s word-by-word.txt)
export const wordsInAyah = new Map();
for (const line of read('quranic-corpus-morphology-0.4.txt').split(/\r?\n/)) {
  if (!line.startsWith('(')) continue;
  const [loc, , , feat] = line.split('\t');
  const [s, a, w] = loc.slice(1, -1).split(':');
  const wk = `${s}:${a}:${w}`;
  if (!qac.has(wk)) { qac.set(wk, []); wordOrder.push(wk); wordsInAyah.set(`${s}:${a}`, Number(w)); }
  const m = /LEM:([^|]+)/.exec(feat);
  if (!m) continue;
  const key = `${m[1]}|${/POS:([^|]+)/.exec(feat)[1]}`;
  if (!qac.get(wk).includes(key)) qac.get(wk).push(key);
}

// ---------- QAC 2.0: engleska glosa po riječi (isti redoslijed kao 0.4) ----------
const wbw = read('qac2-word-by-word.txt').split(/\r?\n/);
if (wbw[wbw.length - 1] === '') wbw.pop();
if (wbw.length !== wordOrder.length) fail(`word-by-word.txt ima ${wbw.length} redova, QAC 0.4 ${wordOrder.length} riječi`);
export const gloss = new Map(wordOrder.map((wk, i) => [wk, wbw[i].trim()]));
export const cleanGloss = (g) => g.replace(/[.,;:!?]+$/u, '').trim();

// ---------- Tanzil Uthmani: arapske riječi po ajetu ----------
const BISM = 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ ';
export const tanzil = new Map();
for (const line of read('quran-uthmani.txt').split(/\r?\n/)) {
  const p = line.split('|');
  if (p.length < 3 || !/^\d+$/.test(p[0])) continue;
  const s = Number(p[0]), a = Number(p[1]);
  let t = p[2];
  if (a === 1 && s !== 1 && s !== 9 && t.startsWith(BISM)) t = t.slice(BISM.length);
  // samostalni znakovi pauze (ۖ ۗ ۚ …) nisu riječi
  let ws = t.split(' ').filter((x) => x && x.replace(/[ۖ-ۭ]/g, ''));
  // bismilla ponekad ima drugačije znakove pa je startsWith ne uhvati: prepoznaj je po broju riječi (QAC je nema)
  if (a === 1 && s !== 1 && s !== 9 && ws.length === (wordsInAyah.get(`${s}:${a}`) ?? 0) + 4) ws = ws.slice(4);
  tanzil.set(`${s}:${a}`, ws);
}

/** Redoslijed primjera: El-Fatiha, zatim sure od 114 unazad prema 2 (odluka korisnika). */
export const surahRank = (s) => (s === 1 ? 0 : 115 - s);

/** Riječi ajeta od-do (QAC numeracija, 1-based, uključivo); null ako Tanzil i QAC različito dijele riječi. */
export function ayahWords(s, a, from, to, glossOf = (loc) => cleanGloss(gloss.get(loc) ?? '')) {
  const ar = tanzil.get(`${s}:${a}`);
  const n = wordsInAyah.get(`${s}:${a}`);
  if (!ar || ar.length !== n) return null;
  const out = [];
  for (let i = from; i <= to; i++) {
    const loc = `${s}:${a}:${i}`;
    out.push({ loc, ar: ar[i - 1], lemmas: qac.get(loc) ?? [], gloss: glossOf(loc) });
  }
  return { words: out, total: n };
}

/** Dionice levela: po 10 riječi, a iza svake dolazi kamp (međukorak). Zadnja dionica može biti kraća. */
export const SECTION = 10;
export const sectionsOf = (ids) => Array.from({ length: Math.ceil(ids.length / SECTION) }, (_, i) => ids.slice(i * SECTION, (i + 1) * SECTION));

export const LEVEL_NAMES = {
  en: ['Foothills', 'Forest Trail', 'First Climb', 'Lookout', 'Stone Bridge', 'Mountain Hut', 'Ridge Path', 'Alpine Meadow',
    'Eagle’s Nest', 'Base Camp', 'Snow Line', 'Frozen Lake', 'Ice Wall', 'High Camp', 'Windy Pass', 'Cloud Line',
    'Glacier', 'Thin Air', 'Last Pitch', 'Summit Ridge', 'Great Summit'],
  // „20 Etappen – Quran-Wortwanderung“ (lista NAZIVI); simboli i boje su u app/src/theme.ts
  // bez ponavljanja; etapa se nikad ne zove kao odmorište (Rastplatz, Waldhütte, Almhütte, Berghütte) — nazivi puteva
  de: ['Tal', 'Wiese', 'Waldanfang', 'Tiefer Wald', 'Waldweg', 'Lichtung', 'Waldsteig', 'Forstweg',
    'Alm', 'Berghang', 'Aussichtspunkt', 'Pfad', 'Hangweg', 'Felsweg', 'Bergsteig', 'Hochgebirge',
    'Höhensteig', 'Gipfelpfad', 'Letzter Aufstieg', 'Zum Gipfel', 'Gipfelstürmer'], // 21. etapa = vrh (27.11.2026)
};

// Kraj etape (ALP_korr.docx): naslov „Die erste Etappe durch das Tal ist geschafft!“ i rečenica za motivaciju na
// prelazu u sljedeću etapu (rečenice korisnika; prazno = samo „Bravo! … % des Wortschatzes“).
export const LEVEL_DONE = {
  de: [
    // 29.11.2026: „Die erste Etappe geschafft – 52 Bergkristalle gewonnen“ (aplikacija dodaje „– N Bergkristalle gewonnen“);
    // cipele se nude na odmorištu kraja etape, poslije obaveznog ponavljanja
    'Die erste Etappe geschafft',
    'Die zweite Etappe geschafft',
    'Die dritte Etappe geschafft',
    'Die vierte Etappe geschafft',
    'Die fünfte Etappe geschafft',
    'Die sechste Etappe geschafft',
    'Die siebte Etappe geschafft',
    'Die achte Etappe geschafft',
    'Die neunte Etappe geschafft',
    'Die zehnte Etappe geschafft',
    'Die elfte Etappe geschafft',
    'Die zwölfte Etappe geschafft',
    'Die dreizehnte Etappe geschafft',
    'Die vierzehnte Etappe geschafft',
    'Die fünfzehnte Etappe geschafft',
    'Die sechzehnte Etappe geschafft',
    'Die siebzehnte Etappe geschafft',
    'Die achtzehnte Etappe geschafft',
    'Die neunzehnte Etappe geschafft',
    'Die zwanzigste Etappe geschafft',
    'Die letzte Etappe geschafft',
  ],
};
export const LEVEL_CHEER = {
  de: [
    '',
    'Tal und Wiese sind geschafft!',
    '', '', '', '',
    'Etappen-Meilenstein erreicht: ein Drittel des Weges gemeistert!',
    '', '',
    'Halbzeit im Grünen – und du bist voll im Rhythmus! Bravo … die Hälfte deines Wanderwegs liegt hinter dir.',
    '', '', '', '', '', '',
    'Der Gipfel rückt in Sichtweite!',
    '', '', '',
    'Du bist am Gipfel – der Berg gehört jetzt dir!',
  ],
};
