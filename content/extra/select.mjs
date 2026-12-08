// Nove riječi za etape 19–21 (27.11.2026): riječi iz „85% of Qur'anic Words“ koje nemamo, po učestalosti
// (lista docs/dopuna-etapa-19-20.md: 81 + prvih 31 iz rezerve = 112, pa svaka etapa ima 50 riječi).
// Za svaku riječ: najčešći oblik u Qur'anu (Tanzil), QAC osobine, do 6 ajeta-kandidata s Rowwad prijevodom.
// Ulaz: content/extra/lemmas.json (lista lema redom), izlaz: content/extra/candidates.json
// Pokretanje (iz korijena projekta): node content/extra/select.mjs
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, SRC, qac, tanzil, wordsInAyah, gloss, cleanGloss, surahRank } from '../quran.mjs';

const DIR = path.join(ROOT, 'content', 'extra');
const LEMMAS = JSON.parse(fs.readFileSync(path.join(DIR, 'lemmas.json'), 'utf8')); // [{ lem, book }]
const R = JSON.parse(fs.readFileSync(path.join(SRC, 'de', 'rowwad-1.0.16.json'), 'utf8')).verses;
// Rowwad tekst iz paketa ima prednost (isti tekst kao do sada u aplikaciji)
const PKG = {}; const used = new Set();
for (const f of fs.readdirSync(path.join(SRC, 'de')).filter((x) => /^QAC_Formen_G\d\d_.*\.json$/.test(x))) {
  const d = JSON.parse(fs.readFileSync(path.join(SRC, 'de', f), 'utf8'));
  for (const e of d.EXAMPLES) PKG[`${e.surah}:${e.ayah}`] = e.ayah_de_rwwad;
  for (const x of d.FORMS) for (const v of [x.form_ar, ...(x.spelling_variants || '').split('|')].map((y) => y.trim()).filter(Boolean)) used.add(v);
}
const verseDe = (k) => PKG[k] ?? R[k]?.replace(/ {2,}/g, ' ');
// QAC osobine riječi (cijeli red segmenta sa stemom)
const feats = new Map();
for (const line of fs.readFileSync(path.join(SRC, 'quranic-corpus-morphology-0.4.txt'), 'utf8').split(/\r?\n/)) {
  const m = line.match(/^\((\d+):(\d+):(\d+):(\d+)\)\t([^\t]*)\t(\w+)\t(.*)$/);
  if (!m) continue;
  const k = `${m[1]}:${m[2]}:${m[3]}`;
  if (!feats.has(k)) feats.set(k, []);
  feats.get(k).push({ form: m[5], tag: m[6], f: m[7] });
}
// و/ف na početku se skida samo kad ga QAC označi kao prefiks (u فَوْقَ, وَرَآءَ, وَدَّ je dio riječi)
const hasWF = (k) => /PREFIX\|[wf]:/.test(feats.get(k)?.[0]?.f ?? '');
const stripWF = (w, k) => (hasWF(k) ? w.replace(/^[وف]َ?/, '') : w);
const out = [];
for (const { lem, book } of LEMMAS) {
  const locs = [];
  for (const [k, list] of qac) if (list.some((x) => x.startsWith(`${lem}|`))) locs.push(k);
  const words = locs.map((k) => { const [s, a, w] = k.split(':').map(Number); const ws = tanzil.get(`${s}:${a}`); return { k, s, a, w, ar: ws && ws.length === wordsInAyah.get(`${s}:${a}`) ? ws[w - 1] : null }; }).filter((x) => x.ar);
  const by = new Map();
  for (const x of words) { const b = stripWF(x.ar, x.k); if (!by.has(b)) by.set(b, []); by.get(b).push(x); }
  // „لْيَتَوَكَّلِ“ (iz فَلْيَتَوَكَّلِ) nije samostalna riječ — takvi oblici se preskaču
  const forms = [...by.entries()].filter(([b]) => !used.has(b) && !/^لْ/.test(b)).sort((a, b) => b[1].length - a[1].length);
  if (!forms.length) { out.push({ lem, book, error: 'svi oblici već postoje' }); continue; }
  const [form, occ] = forms[0];
  const plain = occ.filter((x) => x.ar === form);
  // kandidati: različiti ajeti, kraći prvo, redoslijed kao u aplikaciji (Fatiha, pa 114 → 2)
  const seen = new Set();
  const cands = [...(plain.length >= 3 ? plain : occ)]
    .sort((x, y) => (tanzil.get(`${x.s}:${x.a}`).length - tanzil.get(`${y.s}:${y.a}`).length) || surahRank(x.s) - surahRank(y.s))
    .filter((x) => { const v = `${x.s}:${x.a}`; if (seen.has(v) || !verseDe(v)) return false; seen.add(v); return true; }).slice(0, 6)
    .map((x) => ({ ref: `${x.s}:${x.a}`, target: x.w, ar: tanzil.get(`${x.s}:${x.a}`).map((w, i) => `${i + 1}:${w}`).join(' '), de: verseDe(`${x.s}:${x.a}`), en: cleanGloss(gloss.get(x.k) ?? '') }));
  const f0 = feats.get(occ[0].k) ?? [];
  out.push({ lem, book, form, freq: plain.length, freqWF: occ.length - plain.length, others: forms.slice(1, 4).map(([b, o]) => `${b}×${o.length}`),
    qac: f0.map((x) => `${x.tag}:${x.f}`).join(' + '), en: cleanGloss(gloss.get(occ[0].k) ?? ''), cands });
}
fs.writeFileSync(path.join(DIR, 'candidates.json'), JSON.stringify(out, null, 1));
console.log('riječi', out.length, '| greške', out.filter((x) => x.error).length, '| <3 kandidata', out.filter((x) => x.cands && x.cands.length < 3).map((x) => x.form).join(' '));
