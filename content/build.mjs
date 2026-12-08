// Pipeline sadržaja za njemačku verziju „QuranALP“ — model OBLIKA RIJEČI (QAC-Wortformen, 975 oblika, 20 grupa).
//
// Ulazi (data/sources/, ne idu u git):
//   de/QAC_Formen_G01..G20.json        njemački paket korisnika (meaning_de, context_de, target_de, ayah_de_rwwad)
//   quranic-corpus-morphology-0.4.txt, qac2-word-by-word.txt, quran-uthmani.txt (vidi quran.mjs)
//   qac2-chapters.json                 nazivi sura
// Izlaz: app/src/content/{lessons,levels,surahs}.json + app/src/content/text/de.json
//
// Lekcija = jedan oblik; nivo = jedna grupa (G01–G20); nivo je podijeljen na dionice od 10 oblika s kampom iza svake.
// Primjeri idu redom: El-Fatiha, zatim sure od 114 unazad (odluka korisnika).
// Prijevod cijelog ajeta: Rowwad Translation Center (QuranEnc.com, german_rwwad v1.0.16-csv.1) — tačno kako je u paketu.
// Njemački paket ima značenje samo za ciljnu riječ; ostale riječi ajeta nemaju glosu
// (engleske QAC glose se u njemačkoj verziji NE koriste, kao ni Saheeh International).
//
// Pokretanje (iz korijena projekta):  node content/build.mjs

import fs from 'node:fs';
import path from 'node:path';

import { LEVEL_CHEER, LEVEL_DONE, LEVEL_NAMES, ROOT, SRC, ayahWords, fail, read, sectionsOf, surahRank } from './quran.mjs';

const OUT = path.join(ROOT, 'app', 'src', 'content');

function loadPackage(dir) {
  const groups = [];
  for (const f of fs.readdirSync(path.join(SRC, dir)).filter((x) => /_G\d\d_/.test(x) && x.endsWith('.json')).sort()) {
    const j = JSON.parse(fs.readFileSync(path.join(SRC, dir, f), 'utf8'));
    groups.push({ group: j.report.group, forms: j.FORMS, examples: j.EXAMPLES });
  }
  return groups;
}
const DE = loadPackage('de');
if (DE.length !== 20) fail(`očekivano 20 grupa, ima ${DE.length}`);
// Nove riječi za etape 19–21 (27.11.2026, iz „85% of Qur'anic Words“): isti format kao paket, pravi ga content/extra/package.mjs
const EXTRA_FILE = path.join(ROOT, 'content', 'extra', 'QAC_Formen_EXTRA.json');
if (fs.existsSync(EXTRA_FILE)) {
  const j = JSON.parse(fs.readFileSync(EXTRA_FILE, 'utf8'));
  DE.push({ group: j.report.group, forms: j.FORMS, examples: j.EXAMPLES });
}

const ARBEITS = 'nach Rowwad formuliert (Arbeitsübersetzung)';
const BASES = new Set(['Rowwad – ganzer Vers (wörtlich)', 'Rowwad – wörtlicher Auszug', ARBEITS]);

// Riječ „Allah“ (lema ٱللَّه, svi njeni oblici: ٱللَّهُ, ٱللَّهِ, ٱللَّهَ, لِلَّهِ, بِٱللَّهِ) se ne uči posebno —
// to svi znaju (odluka korisnika). U ajetima ostaje; ostale riječi koje Allaha samo spominju u značenju ostaju.
const SKIP_LEMMA = '{ll~ah'; // lemma_bw (Buckwalter), jer arapski zapis lema ima drugačiji redoslijed harakata
let skippedForms = 0;
// Vlastita imena (osobe, narodi) i poznati pojmovi (Qur'an, Schaitan, Dschahannam, Paradies, Muslime) se ne uče
// kao nove riječi (odluka autorice 22.11.2026); u ajetima ostaju.
const NAME_SKIP = new Set(['F0075', 'F0363', 'F0168', 'F0479', 'F0202', 'F0206', 'F0293', 'F0391', 'F0930', 'F0453', 'F0519',
  'F0579', 'F0580', 'F0607', 'F0676', 'F0726', 'F0953', 'F0788', 'F0823', 'F0829', 'F0872', 'F0967',
  'F0390', 'F0532', 'F0253', 'F0465', 'F0936', 'F0161', 'F0495', 'F0339', 'F0485', 'F0871']);
let skippedNames = 0;
let allahFreq = 0; // pojavljivanja riječi Allah (svi je znaju) — ulaze u udio poznatih riječi Kur'ana

const skel = (s) => s.replace(/[ً-ٰۖ-ۭ࣓-ࣿـ]/g, '').replace(/[ٱأإآ]/g, 'ا');
// kratko značenje (za "spoji parove" i "Meine Wörter"): dio prije prvog „;“ koji nije unutar zagrade
const short = (m) => {
  let depth = 0;
  for (let i = 0; i < m.length; i++) {
    if (m[i] === '(') depth++; else if (m[i] === ')') depth = Math.max(0, depth - 1);
    else if (m[i] === ';' && !depth) return m.slice(0, i).trim();
  }
  return m.trim();
};
// jednostavnija značenja bez stručnih pojmova arapske gramatike (ALP_korr.docx; red „Grammatik“ ostaje)
const MEANING_FIXES = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'meaning-fixes.json'), 'utf8'));
// ispravke reda „Grammatik“ i vrste riječi (pregled 2026-11-21): { "F0123": { "grammar": "…", "pos": "…" } }
const GRAMMAR_FIXES = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'grammar-fixes.json'), 'utf8'));
const noGloss = () => '';

// Vrsta riječi i red „Grammatik“ jednostavnim školskim njemačkim (bez fakultetskih pojmova; odluka autorice 22.11.2026).
const POS_SIMPLE = [
  ['Konditionalpartikel', 'Bedingungswort'], ['Negationspartikel', 'Verneinung'], ['Fragepartikel', 'Fragewort'],
  ['Akkusativpartikel', 'Partikel'], ['Partikel der Gewissheit', 'Bekräftigung'], ['Bekräftigungspartikel', 'Bekräftigung'],
  ['Anfangspartikel', 'Einleitungswort'], ['Erläuterungspartikel', 'Erklärungswort'], ['Erklärungspartikel', 'Erklärungswort'],
  ['Antwortpartikel', 'Antwortwort'], ['Überraschungspartikel', 'Ausruf (Überraschung)'], ['Einschränkungspartikel', 'Einschränkung'],
  ['Verbotspartikel', 'Verbot'], ['Verhinderungspartikel', 'Verneinung'], ['Widerrufspartikel', 'Widerspruch (sondern)'],
  ['Ausnahmepartikel', 'Ausnahme (außer)'], ['Berichtigungspartikel', 'Berichtigung'], ['Aufforderungspartikel', 'Aufforderung'],
  ['Futurpartikel', 'Zukunft (wird)'], ['Abwehrpartikel', 'Abwehr (keineswegs)'], ['Ergänzungspartikel', 'Verstärkung'],
  ['Vokativpartikel', 'Anrede'], ['unterordnende Konjunktion', 'Bindewort'], ['beiordnende Konjunktion', 'Bindewort'],
  ['Personalpronomen', 'Fürwort'], ['Demonstrativpronomen', 'Hinweiswort'], ['Relativpronomen', 'Bezugswort'],
  ['Fragepronomen', 'Fragewort'], ['Ortsadverb', 'Ortsangabe'], ['Zeitadverb', 'Zeitangabe'], ['Eigenname', 'Name'],
  ['Präposition', 'Verhältniswort'], ['Konjunktion', 'Bindewort'],
];
const simplePos = (s) => { for (const [a, b] of POS_SIMPLE) s = s.split(a).join(b); return s; };
// isti školski izrazi i u značenjima/glosama (npr. „(maskulin Plural)“ → „(männlich Mehrzahl)“; odluka autorice 25.11.2026)
const schoolTerms = (s) => s && s
  .replace(/\bmaskulin\b/g, 'männlich').replace(/\bfeminin\b/g, 'weiblich')
  .replace(/\bSingular\b/g, 'Einzahl').replace(/\bPlural\b/g, 'Mehrzahl').replace(/\bDual\b/g, 'Zweizahl')
  .replace(/\bGenus\b/g, 'Geschlecht');
const simpleGrammar = (s) => simplePos(s
  .replace(/ \+ Subjektpronomen \([^)]*\)/g, '')
  .replace(/,? ?\((inna|kāna) und seine Schwestern\)/g, '').replace(/,? ?(inna|kāna) und seine Schwestern/g, '')
  .replace(/, Stamm [IVX]+\b/g, '').replace(/\bStamm [IVX]+,? ?/g, '')
  .replace(/\bImperfekt\b/g, 'Gegenwart/Zukunft').replace(/\bPerfekt\b/g, 'Vergangenheit').replace(/\bImperativ\b/g, 'Befehlsform')
  .replace(/\bJussiv\b/g, 'Kurzform').replace(/\bSubjunktiv\b/g, 'Form nach „dass“')
  .replace(/\bVerbalnomen\b/g, 'Nomen vom Verb').replace(/,? ?\(?maṣdar\)?/g, '').replace(/,? ?\(?tafsīr\)?/g, '')
  .replace(/\bPartizip Aktiv\b/g, 'Partizip').replace(/\bPartizip Passiv\b/g, 'Partizip (Passiv)')
  .replace(/\bunbestimmt\b/g, 'ohne Artikel').replace(/\bbestimmt \(al-\)/g, 'mit Artikel al-').replace(/\bbestimmt\b/g, 'mit Artikel')
  .replace(/\bmaskulin\b/g, 'männlich').replace(/\bfeminin\b/g, 'weiblich')
  .replace(/\bSingular\b/g, 'Einzahl').replace(/\bPlural\b/g, 'Mehrzahl').replace(/\bDual\b/g, 'Zweizahl')
  .replace(/\bSubjektpronomen\b/g, 'Fürwort').replace(/\bObjektpronomen\b/g, 'Fürwort (Objekt)').replace(/angehängtes Pronomen/g, 'angehängtes Fürwort')
  .replace(/Bekräftigungs-nūn/g, 'Verstärkung (-nna)')
  .replace(/\s+,/g, ',').replace(/,\s*,/g, ',').replace(/,\s*$/, '').replace(/\s{2,}/g, ' ').trim());

// LingQ: svaka riječ u ajetima se poveže s oblikom iz liste (preko svih zapisa oblika, `spelling_variants`),
// da se pri tapu odmah vidi značenje, korijen i drugi primjeri. Prefiks wa-/fa- se skida ako puni zapis nije na listi.
const FORM_OF = new Map();
for (const g of DE) for (const f of g.forms) {
  if (f.lemma_bw === '{ll~ah') continue; // riječ Allah se ne uči posebno (vidi dolje)
  const key = f.form_id.replace('QAC-', '');
  for (const v of [f.form_ar, ...(f.spelling_variants || '').split('|')].map((x) => x.trim()).filter(Boolean)) if (!FORM_OF.has(v)) FORM_OF.set(v, key);
}
const formOf = (ar) => FORM_OF.get(ar) ?? (/^[وف]َ/.test(ar) ? FORM_OF.get(ar.slice(2)) : undefined);
let linked = 0, wordsTotal = 0;

// Ispravke značenja ciljne riječi (pregled svih primjera prema QAC word-by-word, nakon greške أَنْ → „vielleicht ist euch
// etwas zuwider“): { id: { target, gloss, occ? } }. `target` = istaknuti dio rečenice (cijele riječi; "" = ništa),
// `gloss` = značenje ispod arapske riječi. Rečenica (context_de) i Rowwad tekst se ne mijenjaju.
const FIXES = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'target-fixes.json'), 'utf8'));
// { "F0034-E03": { id: "F0034-S03", …novi primjer } | null } — napravi ga content/swap/package.mjs
const SWAPS = fs.existsSync(path.join(ROOT, 'content', 'example-swaps.json')) ? JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'example-swaps.json'), 'utf8')) : {};
const isL = (ch) => !!ch && /\p{L}|\p{N}/u.test(ch);
function findWhole(ctx, target, occ = 1) {
  let from = 0, n = 0;
  for (;;) {
    const i = ctx.indexOf(target, from);
    if (i < 0) return -1;
    if (!isL(ctx[i - 1]) && !isL(ctx[i + target.length]) && ++n === occ) return i;
    from = i + 1;
  }
}
let fixed = 0;

// Ispravke njemačkog teksta i granica arapskog izvoda — SAMO ono što je autorica izričito odobrila
// (lista docs/tippfehler-uebersetzung.md, 2026-11-21). QuranEnc ne dozvoljava izmjene prijevoda, pa se ispravke
// Rowwad teksta čuvaju u `rowwad_pending` i NE primjenjuju dok QuranEnc ne odobri.
// `text`: { ref (ili "*"), field? ("ctx" = samo rečenica primjera), from, to };
// `excerpts`: { "F0155-E02": { start?: ±n, end?: ±n } } pomjera granice arapskog izvoda;
// `examples`: { id: { ctx } } druga njemačka rečenica primjera — mora biti doslovni dio ajeta (Rowwad).
const TEXT_FIXES = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'text-fixes.json'), 'utf8'));
const textFixUsed = new Map(TEXT_FIXES.text.map((x) => [x, 0]));
function fixText(ref, s, field) {
  for (const x of TEXT_FIXES.text) {
    if (x.ref !== '*' && x.ref !== ref) continue;
    if (x.field && x.field !== field) continue;
    if (s.includes(x.from)) { s = s.split(x.from).join(x.to); textFixUsed.set(x, textFixUsed.get(x) + 1); }
  }
  return s;
}

const lessons = [];
const levels = [];
const text = { levels: [], forms: {}, ex: {}, verses: {} };
let skipped = 0, targetMismatch = 0, arbeits = 0;

let learnedSoFar = 0;
// Riječi redom (kao u paketu G01–G20), bez oblika riječi Allah i vlastitih imena.
const KEPT = [];
for (const g of DE) for (const f of g.forms) {
  if (f.lemma_bw === SKIP_LEMMA) { skippedForms++; allahFreq += f.frequency; continue; }
  if (NAME_SKIP.has(f.form_id.replace('QAC-', ''))) { skippedNames++; continue; }
  KEPT.push({ g, f });
}
// Svaka etapa ima 50 riječi (odluka autorice 27.11.2026); ostatak se ravnomjerno dijeli na zadnje etape
// (one se kasnije dopunjuju). Etapa dobija 50 samo ako iza nje za svaku preostalu etapu ostane bar 10 riječi.
const PER_LEVEL = 50;
const SIZES = [];
for (let i = 0, rem = KEPT.length; i < LEVEL_NAMES.de.length; i++) {
  const left = LEVEL_NAMES.de.length - i;
  const size = rem - PER_LEVEL >= (left - 1) * 10 ? PER_LEVEL : Math.ceil(rem / left);
  SIZES.push(size); rem -= size;
}
if (SIZES.reduce((a, b) => a + b, 0) !== KEPT.length || SIZES.some((x) => x < 1)) fail(`raspodjela po etapama: ${SIZES}`);
let keptPos = 0;
SIZES.forEach((size, gi) => {
  const n = gi + 1;
  const ids = [];
  const slice = KEPT.slice(keptPos, keptPos + size);
  keptPos += size;
  for (const { g, f } of slice) {
    const key = f.form_id.replace('QAC-', ''); // "F0001"
    // zamjene primjera bez vidljive njemačke riječi (content/swap, 29.11.2026): novi ajet s novim id-om (…-S0n), null = uklonjen
    const exs = g.examples.filter((e) => e.form_id === f.form_id)
      .map((e) => { const sw = SWAPS[e.example_id.replace('QAC-', '')]; return sw === undefined ? e : sw && { ...e, ...sw, example_id: `QAC-${sw.id}` }; })
      .filter(Boolean)
      .sort((x, y) => surahRank(x.surah) - surahRank(y.surah) || x.ayah - y.ayah || x.target_word_position - y.target_word_position);
    const examples = [];
    for (const e0 of exs) {
      const ref = `${e0.surah}:${e0.ayah}`;
      const ox = TEXT_FIXES.excerpts[e0.example_id.replace('QAC-', '')];
      const cx = TEXT_FIXES.examples?.[e0.example_id.replace('QAC-', '')];
      if (cx && !e0.ayah_de_rwwad.includes(cx.ctx)) fail(`${e0.example_id}: nova rečenica nije doslovni dio ajeta`);
      const e = { ...e0, context_de: cx?.ctx ?? fixText(ref, e0.context_de, 'ctx'), ayah_de_rwwad: fixText(ref, e0.ayah_de_rwwad, 'verse'),
        target_de: e0.target_de && fixText(ref, e0.target_de, 'ctx'),
        start_word: e0.start_word + (ox?.start ?? 0), end_word: e0.end_word + (ox?.end ?? 0) };
      if (!BASES.has(e.de_basis)) fail(`${e.example_id}: nepoznat de_basis "${e.de_basis}"`);
      // (ako primjer ima ispravku u target-fixes.json, provjerava se ispravljeni target niže)
      if (!FIXES[e.example_id.replace('QAC-', '')] && (!e.target_de || e.target_de.split(' … ').some((x) => !e.context_de.includes(x)))) fail(`${e.example_id}: target_de nije dio context_de`);
      if (!e.ayah_de_rwwad) fail(`${e.example_id}: nema ayah_de_rwwad`);
      if (text.verses[ref] !== undefined && text.verses[ref] !== e.ayah_de_rwwad) fail(`${ref}: različit Rowwad tekst u dva primjera`);
      let aw = ayahWords(e.surah, e.ayah, e.start_word, e.end_word, noGloss);
      if (!aw) {
        // Tanzil i QAC različito dijele riječi u ovom ajetu: uzmi arapski tekst iz paketa ako se broj riječi slaže
        const ws = e.arabic_text.split(' ').filter((x) => x && x.replace(/[ۖ-ۭ]/g, ''));
        if (ws.length !== e.end_word - e.start_word + 1) { skipped++; continue; }
        aw = { words: ws.map((ar, i) => ({ loc: `${ref}:${e.start_word + i}`, ar, lemmas: [], gloss: '' })), total: e.end_word };
      }
      const focus = `${ref}:${e.target_word_position}`;
      const words = aw.words.map((w) => {
        const form = w.loc === focus ? key : formOf(w.ar);
        wordsTotal++; if (form) linked++;
        return { loc: w.loc, ar: w.ar, lemmas: w.loc === focus ? [key] : [], gloss: '', ...(form ? { form } : {}) };
      });
      const tw = words.find((w) => w.loc === focus);
      if (!tw) fail(`${e.example_id}: ciljna riječ nije u izvodu`);
      if (skel(tw.ar) !== skel(e.target_word_ar)) targetMismatch++;
      const id = e.example_id.replace('QAC-', '');
      const isArbeits = e.de_basis === ARBEITS;
      if (isArbeits) arbeits++;
      examples.push({ id, ref, surah: e.surah, ayah: e.ayah, partial: !e.whole_ayah, words, focus });
      const fx = FIXES[id];
      const target = fx ? fx.target : e.target_de;
      // nove riječi (content/extra) mogu imati vlastito značenje ispod riječi (gloss_de)
      const gloss = fx ? schoolTerms(fx.gloss) : schoolTerms(e0.gloss_de ?? e.target_de);
      const occ = fx?.occ ?? 1;
      if (fx) fixed++;
      if (!gloss) fail(`${id}: nema značenja`);
      // značenje u više dijelova („erklärten … für Lüge“): svaki dio cijele riječi, redom iza prethodnog (isto kao u aplikaciji)
      if (target) {
        let pos = 0;
        target.split(' … ').forEach((part, k) => {
          const i = findWhole(e.context_de.slice(pos), part, k === 0 ? occ : 1);
          if (i < 0) fail(`${id}: „${part}“ (${k === 0 ? occ : 1}.) nije cijela riječ u rečenici`);
          pos += i + part.length;
        });
      }
      const row = [e.context_de, target, isArbeits ? 1 : 0];
      if (gloss !== target || occ > 1) row.push(gloss === target ? '' : gloss);
      if (occ > 1) row.push(occ);
      text.ex[id] = row;
      text.verses[ref] = e.ayah_de_rwwad; // Rowwad, bez izmjena osim odobrenih tipfelera (text-fixes.json)
    }
    if (!examples.length) fail(`${f.form_id} nema nijedan primjer`);
    const id = `f-${f.rank}`;
    lessons.push({ id, level: n, rank: f.rank, title: f.form_ar, key, freq: f.frequency, examples });
    const meaning = schoolTerms(MEANING_FIXES[key] ?? f.meaning_de);
    const gx = GRAMMAR_FIXES[key] ?? {};
    text.forms[key] = { meaning, short: short(meaning), pos: simplePos(gx.pos ?? (f.pos_de || f.category)), grammar: simpleGrammar(gx.grammar ?? f.grammar_de), root: f.root_ar || '' };
    ids.push(id);
  }
  // redni brojevi naučenih riječi u aplikaciji (1–938), isti kao „Bisher gelernte Wörter“ — ne rang u QAC listi
  const first = learnedSoFar + 1, last = learnedSoFar + ids.length;
  learnedSoFar = last;
  levels.push({ n, group: slice[0].g.group, lessons: ids, sections: sectionsOf(ids) });
  text.levels.push({ name: LEVEL_NAMES.de[gi], subtitle: `${ids.length} neue Wörter (${first}–${last})`, done: LEVEL_DONE.de[gi], cheer: LEVEL_CHEER.de[gi] }); // (oblici riječi Allah ne broje se)
});

// imena sura: vlastita lista s velikim slovima (content/surah-names.json), ne QAC zapis („Āl ʿim'rān“)
const SURAH_NAMES = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'surah-names.json'), 'utf8')).names;
if (SURAH_NAMES.length !== 114) fail(`surah-names.json: treba 114 imena, ima ${SURAH_NAMES.length}`);
const surahs = Object.fromEntries(JSON.parse(read('qac2-chapters.json')).map((c) => [c.chapterNumber, { name: SURAH_NAMES[c.chapterNumber - 1] }]));

fs.mkdirSync(path.join(OUT, 'text'), { recursive: true });
fs.writeFileSync(path.join(OUT, 'lessons.json'), JSON.stringify(lessons));
fs.writeFileSync(path.join(OUT, 'levels.json'), JSON.stringify(levels));
fs.writeFileSync(path.join(OUT, 'surahs.json'), JSON.stringify(surahs));
// broj riječi u cijelom Kur'anu (QAC mjesta sura:ajet:riječ) — za „x % aller Wörter im Qur'an“ na odmorištu
const quranLocs = new Set();
for (const line of read('quranic-corpus-morphology-0.4.txt').split(/\r?\n/)) {
  const m = line.match(/^\((\d+):(\d+):(\d+):\d+\)/);
  if (m) quranLocs.add(`${m[1]}:${m[2]}:${m[3]}`);
}
if (quranLocs.size < 77000) fail(`premalo riječi Kur'ana: ${quranLocs.size}`);
fs.writeFileSync(path.join(OUT, 'stats.json'), JSON.stringify({ quranWords: quranLocs.size, allahFreq }));
fs.writeFileSync(path.join(OUT, 'text', 'de.json'), JSON.stringify(text));
for (const old of ['lemmas.json', 'text/en.json']) fs.rmSync(path.join(OUT, old), { force: true });
const exCount = lessons.reduce((s, l) => s + l.examples.length, 0);
// ispravke za izostavljena vlastita imena se tiho preskaču (ostaju u fajlovima ako se imena opet uključe)
const isNameFix = (id) => NAME_SKIP.has(id.slice(0, 5));
for (const id of Object.keys(FIXES)) if (!(id in text.ex) && !isNameFix(id) && !(id in SWAPS)) fail(`target-fixes.json: nepoznat primjer ${id}`);
if (LEVEL_DONE.de.length !== levels.length || LEVEL_CHEER.de.length !== levels.length) fail(`LEVEL_DONE/LEVEL_CHEER: treba ${levels.length} redova`);
for (const k of Object.keys(MEANING_FIXES)) if (k !== '_' && !(k in text.forms) && !isNameFix(k)) fail(`meaning-fixes.json: nepoznat oblik ${k}`);
for (const [x, n] of textFixUsed) if (!n) fail(`text-fixes.json: „${x.from}“ (${x.ref}) nigdje nije nađeno`);
for (const id of [...Object.keys(TEXT_FIXES.excerpts), ...Object.keys(TEXT_FIXES.examples ?? {})]) if (!(id in text.ex) && !isNameFix(id) && !(id in SWAPS)) fail(`text-fixes.json: nepoznat primjer ${id}`);
for (const k of Object.keys(GRAMMAR_FIXES)) if (k !== '_' && !(k in text.forms) && !isNameFix(k)) fail(`grammar-fixes.json: nepoznat oblik ${k}`);
// u značenju nema padeža ni transliteracija (stoje samo u redu „Grammatik“)
for (const [k, f] of Object.entries(text.forms)) if (/\b(Nominativ|Akkusativ|Genitiv|unbestimmt)\b|[āīūʿʾḥṣḍṭẓ]/.test(f.meaning)) console.warn(`  napomena ${k}: „${f.meaning}“`);
for (const [k, f] of Object.entries(text.forms)) if (/Jussiv|Subjunktiv|Status constructus/.test(f.meaning)) fail(`${k}: stručni pojam u značenju „${f.meaning}“`);
console.log(`Ispravljeno značenje ciljne riječi: ${fixed} primjera`);
console.log(`LingQ:${linked} od ${wordsTotal} riječi u primjerima povezano s listom oblika`);
if (skippedForms !== 5) fail(`očekivano 5 oblika riječi Allah, izostavljeno ${skippedForms}`);
if (skippedNames !== NAME_SKIP.size) fail(`vlastita imena: očekivano ${NAME_SKIP.size}, izostavljeno ${skippedNames}`);
console.log(`Izostavljena vlastita imena: ${skippedNames}`);
console.log(`Oblika: ${lessons.length} (bez ${skippedForms} oblika riječi Allah); nivoa: ${levels.length}; dionica: ${levels.reduce((s, l) => s + l.sections.length, 0)}; primjera: ${exCount}; Arbeitsübersetzung: ${arbeits}; preskočeno: ${skipped}; ciljna riječ drugačije napisana: ${targetMismatch}`);
