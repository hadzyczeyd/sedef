// Zamjena primjera bez isticanja (29.11.2026): primjeri s praznim isticanjem (target-fixes.json: target "")
// nemaju vidljivu njemačku riječ u prijevodu ajeta. Za svaki takav primjer: drugi ajeti s istim oblikom riječi
// (Tanzil, tačno isti zapis), kraći ajeti prvo; ajeti koje oblik već koristi se preskaču.
// Izlaz: content/swap/candidates.json. Pokretanje (iz korijena projekta, poslije build.mjs): node content/swap/select.mjs
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, SRC, tanzil, wordsInAyah, gloss, cleanGloss, surahRank } from '../quran.mjs';

const OUT = path.join(ROOT, 'app', 'src', 'content');
const lessons = JSON.parse(fs.readFileSync(path.join(OUT, 'lessons.json'), 'utf8'));
const t = JSON.parse(fs.readFileSync(path.join(OUT, 'text', 'de.json'), 'utf8'));
const R = JSON.parse(fs.readFileSync(path.join(SRC, 'de', 'rowwad-1.0.16.json'), 'utf8')).verses;
const PKG = {}; const VARIANTS = {};
for (const f of fs.readdirSync(path.join(SRC, 'de')).filter((x) => /^QAC_Formen_G\d\d_.*\.json$/.test(x))) {
  const d = JSON.parse(fs.readFileSync(path.join(SRC, 'de', f), 'utf8'));
  for (const e of d.EXAMPLES) PKG[`${e.surah}:${e.ayah}`] = e.ayah_de_rwwad;
  for (const x of d.FORMS) VARIANTS[x.form_id.replace('QAC-', '')] = [x.form_ar, ...(x.spelling_variants || '').split('|')].map((y) => y.trim()).filter(Boolean);
}
const verseDe = (k) => PKG[k] ?? R[k]?.replace(/ {2,}/g, ' ');

const out = [];
for (const l of lessons) {
  const bad = l.examples.filter((e) => !t.ex[e.id][1]);
  if (!bad.length) continue;
  const forms = new Set(VARIANTS[l.key] ?? [l.title]);
  const usedRefs = new Set(l.examples.map((e) => e.ref));
  const cands = [];
  for (const [k, ws] of tanzil) {
    if (usedRefs.has(k) || !verseDe(k) || ws.length !== wordsInAyah.get(k)) continue;
    ws.forEach((w, i) => { if (forms.has(w)) cands.push({ k, w: i + 1, n: ws.length }); });
  }
  const seen = new Set();
  const list = cands.sort((x, y) => x.n - y.n || surahRank(+x.k.split(':')[0]) - surahRank(+y.k.split(':')[0]))
    .filter((x) => !seen.has(x.k) && seen.add(x.k)).slice(0, 14)
    .map((x) => ({ ref: x.k, target: x.w, ar: tanzil.get(x.k).map((w, i) => `${i + 1}:${w}`).join(' '), de: verseDe(x.k), en: cleanGloss(gloss.get(`${x.k}:${x.w}`) ?? '') }));
  out.push({
    form: l.key, ar: l.title, meaning: t.forms[l.key].meaning,
    keep: l.examples.filter((e) => t.ex[e.id][1]).map((e) => ({ id: e.id, ref: e.ref, ctx: t.ex[e.id][0], target_de: t.ex[e.id][1] })),
    replace: bad.map((e) => ({ id: e.id, ref: e.ref, ctx: t.ex[e.id][0], gloss: t.ex[e.id][3] || '' })),
    cands: list,
  });
}
fs.writeFileSync(path.join(ROOT, 'content', 'swap', 'candidates.json'), JSON.stringify(out, null, 1));
console.log('oblika', out.length, 'primjera za zamjenu', out.reduce((n, x) => n + x.replace.length, 0), '| kandidata po obliku:', out.map((x) => `${x.form}:${x.cands.length}`).join(' '));
