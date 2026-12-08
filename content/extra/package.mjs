// Pravi content/extra/QAC_Formen_EXTRA.json (isti format kao paket G01–G20) iz:
//   candidates.json (select.mjs: oblik, QAC osobine, ajeti)  +  authored-*.json (značenje, izvod, isticanje).
// Red „Grammatik“ se pravi iz QAC osobina, istim školskim izrazima kao ostatak aplikacije.
// Pokretanje (iz korijena projekta): node content/extra/package.mjs
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, SRC, tanzil, qac, fail } from '../quran.mjs';

const DIR = path.join(ROOT, 'content', 'extra');
const cands = JSON.parse(fs.readFileSync(path.join(DIR, 'candidates.json'), 'utf8'));
const authored = fs.readdirSync(DIR).filter((f) => /^authored-\d+\.json$/.test(f)).sort()
  .flatMap((f) => JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8').replace(/^﻿/, '')));
// po lemi (jedinstvena u listi): Write alat zna promijeniti redoslijed šadde i harakata u arapskom obliku
const byForm = new Map(authored.map((a) => [a.lem, a]));
const lemmaMeaning = new Map(fs.readFileSync(path.join(SRC, 'qac2-lemmas.txt'), 'utf8').split(/\r?\n/).map((l) => l.split('\t')).filter((x) => x.length > 1));

// Buckwalter → arapski s harakatima (za „Verb قَتَلَ“)
const BW = { "'": 'ء', '>': 'أ', '&': 'ؤ', '<': 'إ', '}': 'ئ', A: 'ا', b: 'ب', p: 'ة', t: 'ت', v: 'ث', j: 'ج', H: 'ح', x: 'خ', d: 'د', '*': 'ذ', r: 'ر', z: 'ز', s: 'س', $: 'ش', S: 'ص', D: 'ض', T: 'ط', Z: 'ظ', E: 'ع', g: 'غ', f: 'ف', q: 'ق', k: 'ك', l: 'ل', m: 'م', n: 'ن', h: 'ه', w: 'و', Y: 'ى', y: 'ي',
  a: 'َ', u: 'ُ', i: 'ِ', o: 'ْ', '~': 'ّ', F: 'ً', N: 'ٌ', K: 'ٍ', '`': 'ٰ', '{': 'ٱ', '^': 'ٓ', '#': 'ٔ', '|': 'آ', _: 'ـ' };
// QAC piše neke leme s asimilacijskom šaddom (m~aAta) ili u obliku iz teksta (>udoxila) — osnovni oblik za red „Grammatik“
const LEMMA_AR = { '>udoxila': 'أَدْخَلَ', '>arayo': 'أَرَى', 'ja`dalu': 'جَادَلَ', 'm~at~aEo': 'مَتَّعَ', '>ugoriqu': 'أَغْرَقَ', '>uxofiYa': 'أَخْفَى',
  '>aqosamu': 'أَقْسَمَ', 'tawak~alo': 'تَوَكَّلَ', '{sotagofara': 'اِسْتَغْفَرَ', '{sotajaAba': 'اِسْتَجَابَ', '{sotaEojala': 'اِسْتَعْجَلَ', '{noqalaba': 'اِنْقَلَبَ',
  'qa`tala': 'قَاتَلَ', '{som': 'اِسْم', '>an*ara': 'أَنْذَرَ', '>an$a>a': 'أَنْشَأَ' };
const bw2ar = (s) => LEMMA_AR[s] ?? [...s.replace(/\d+$/, '').replace(/^(.)~/, '$1')].map((c) => BW[c] ?? '').join('');
const ROOTAR = (r) => [...r].map((c) => BW[c] ?? '').join(' ');

const PERSON = (pgn) => {
  const m = /^([123])?([MF])?([SDP])$/.exec(pgn ?? ''); if (!m) return '';
  const num = { S: 'Einzahl', D: 'Zweizahl', P: 'Mehrzahl' }[m[3]];
  const gen = m[2] === 'M' ? 'männlich ' : m[2] === 'F' ? 'weiblich ' : '';
  return m[1] ? `${m[1]}. Person ${gen}${num}` : `${gen}${num}`;
};
const POS_DE = { V: 'Verb', N: 'Nomen', ADJ: 'Adjektiv', LOC: 'Ortsangabe', T: 'Zeitangabe', PRON: 'Fürwort', DEM: 'Hinweiswort', REL: 'Bezugswort', P: 'Verhältniswort', ACC: 'Partikel', NEG: 'Verneinung', CONJ: 'Bindewort' };
const PREP = { 'bi+': 'bi-', 'l:P+': 'li-', 'ka+': 'ka-', 'ta+': 'ta-' };

function grammarOf(qacStr, lem) {
  const segs = qacStr.split(' + ').map((s) => s.slice(s.indexOf(':') + 1));
  const stem = segs.find((s) => s.startsWith('STEM')) ?? '';
  const f = stem.split('|');
  const pos = (f.find((x) => x.startsWith('POS:')) ?? 'POS:N').slice(4);
  const parts = [`${POS_DE[pos] ?? 'Nomen'} ${bw2ar(lem)}`];
  const pgn = f.find((x) => /^[123]?[MF]?[SDP]$/.test(x));
  if (pos === 'V') {
    parts.push(f.includes('IMPV') ? 'Befehlsform' : f.includes('IMPF') ? 'Gegenwart/Zukunft' : 'Vergangenheit');
    if (pgn) parts.push(PERSON(pgn));
    if (f.includes('PASS')) parts.push('Passiv');
  } else {
    const g = /([MF])/.exec(pgn ?? '')?.[1]; const n = /([SDP])$/.exec(pgn ?? '')?.[1];
    const gn = `${g === 'M' ? 'männlich' : g === 'F' ? 'weiblich' : ''}${n && n !== 'S' ? `${g ? ' ' : ''}${n === 'D' ? 'Zweizahl' : 'Mehrzahl'}` : ''}`;
    if (gn) parts.push(gn);
    const cas = f.find((x) => ['NOM', 'ACC', 'GEN'].includes(x));
    if (cas) parts.push({ NOM: 'Nominativ', ACC: 'Akkusativ', GEN: 'Genitiv' }[cas]);
    const pre = segs.filter((s) => s.startsWith('PREFIX')).map((s) => s.split('|')[1]);
    if (pre.includes('Al+')) parts.push('mit Artikel al-'); else if (f.includes('INDEF')) parts.push('ohne Artikel');
  }
  let out = parts.join(', ');
  const prep = segs.filter((s) => s.startsWith('PREFIX')).map((s) => PREP[s.split('|')[1]]).find(Boolean);
  if (prep) out = `Verhältniswort ${prep} + ${out}`;
  // kod glagola je sufiks iste osobe kao glagol samo nastavak subjekta (يَقْتُلُونَ, رَفَعْنَا) — ne navodi se
  const suf = segs.filter((s) => s.startsWith('SUFFIX') && /PRON:/.test(s)).map((s) => /PRON:([123][MF]?[SDP])/.exec(s)?.[1])
    .filter(Boolean).filter((p, i) => !(pos === 'V' && i === 0 && p === pgn));
  for (const p of suf) out += ` + angehängtes Fürwort (${PERSON(p)})`;
  return out;
}

const FORMS = []; const EXAMPLES = []; const problems = [];
cands.forEach((c, i) => {
  const a = byForm.get(c.lem);
  if (!a) { problems.push(`${c.form}: nema teksta (authored)`); return; }
  const id = `F${2001 + i}`; // novi brojevi (ne miješaju se s QAC rangovima 1–975)
  const rank = 2001 + i;
  const pos = (/POS:(\w+)/.exec(c.qac) ?? [])[1] ?? 'N';
  FORMS.push({ form_id: `QAC-${id}`, rank, form_ar: c.form, form_key: c.form, frequency: c.freq, frequency_with_wa_fa: c.freqWF,
    category: POS_DE[pos] ?? 'Nomen', pos_qac: pos, pos_de: POS_DE[pos] ?? 'Nomen', grammar_de: grammarOf(c.qac, c.lem),
    meaning_de: a.meaning_de, lemma_ar: bw2ar(c.lem), lemma_bw: c.lem, lemma_meaning_de: a.meaning_de,
    root_ar: ROOTAR((/ROOT:([^|]+)/.exec(c.qac) ?? [])[1] ?? ''), spelling_variants: '', qa_status: 'EXTRA', qa_comment: c.book });
  (a.examples ?? []).forEach((e, k) => {
    const cand = c.cands.find((x) => x.ref === e.ref);
    if (!cand) { problems.push(`${c.form} ${e.ref}: nije kandidat`); return; }
    const [s, ay] = e.ref.split(':').map(Number);
    const ws = tanzil.get(e.ref);
    const err = [];
    if (!(e.start_word <= e.target && e.target <= e.end_word && e.start_word >= 1 && e.end_word <= ws.length)) err.push('granice');
    if (e.target !== cand.target) err.push('target');
    if (!cand.de.includes(e.context_de)) err.push('context_de nije dio Rowwad ajeta');
    let pos2 = 0;
    for (const part of e.target_de.split(' … ')) { const j = e.context_de.indexOf(part, pos2); if (j < 0) { err.push(`„${part}“ nije u context_de`); break; } pos2 = j + part.length; }
    if (e.gloss_de && e.gloss_de.length > 26) err.push('gloss_de > 26');
    if (/\b(maskulin|feminin|Singular|Plural|Dual|Imperativ)\b/.test(`${a.meaning_de} ${e.gloss_de ?? ''}`)) err.push('strani izraz');
    if (!qac.get(`${s}:${ay}:${e.target}`)?.some((x) => x.startsWith(`${c.lem}|`))) err.push('ciljna riječ nije ta lema');
    if (err.length) { problems.push(`${c.form} ${e.ref}: ${err.join(', ')}`); return; }
    const whole = e.start_word === 1 && e.end_word === ws.length;
    EXAMPLES.push({ example_id: `QAC-${id}-E0${k + 1}`, form_id: `QAC-${id}`, surah: s, ayah: ay, start_word: e.start_word, end_word: e.end_word,
      target_word_position: e.target, target_word_ar: ws[e.target - 1], arabic_text: ws.slice(e.start_word - 1, e.end_word).join(' '),
      context_de: e.context_de, target_de: e.target_de, ...(e.gloss_de ? { gloss_de: e.gloss_de } : {}),
      ayah_de_rwwad: cand.de, de_basis: whole && e.context_de === cand.de ? 'Rowwad – ganzer Vers (wörtlich)' : 'Rowwad – wörtlicher Auszug', whole_ayah: whole });
  });
  if (!EXAMPLES.some((x) => x.form_id === `QAC-${id}`)) problems.push(`${c.form}: nijedan ispravan primjer`);
});
fs.writeFileSync(path.join(DIR, 'QAC_Formen_EXTRA.json'), JSON.stringify({ meta: { source: 'content/extra (27.11.2026)', note: 'Rowwad-Text unverändert' }, report: { group: 'EXTRA' }, FORMS, EXAMPLES }, null, 1));
console.log('oblika', FORMS.length, '| primjera', EXAMPLES.length, '| problema', problems.length);
for (const p of problems) console.log('  ', p);
if (process.argv.includes('--strict') && problems.length) fail('ima problema');
void lemmaMeaning;
