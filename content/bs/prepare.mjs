// Priprema za bosanska značenja: za svaki oblik i primjer iz gotovog sadržaja QuranALP
// (app/src/content/lessons.json + text/de.json, sa svim ispravkama) dodaje bosanski Rowwad ajet i englesku QAC glosu.
// Izlaz: content/bs/candidates.json (niz po etapama) — ulaz za subagente (pravila: content/bs/AUTHOR_RULES.md).
// Pokretanje (iz korijena projekta):  node content/bs/prepare.mjs
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, gloss, cleanGloss, tanzil, fail } from '../quran.mjs';

const C = path.join(ROOT, 'app', 'src', 'content');
const lessons = JSON.parse(fs.readFileSync(path.join(C, 'lessons.json'), 'utf8'));
const de = JSON.parse(fs.readFileSync(path.join(C, 'text', 'de.json'), 'utf8'));
const bs = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'sources', 'bs', 'rowwad-bs-2.0.4.json'), 'utf8')).verses;

const out = lessons.map((l) => {
  const f = de.forms[l.key]; if (!f) fail(`nema njemačkog oblika ${l.key}`);
  return {
    key: l.key, level: l.level, rank: l.rank, form: l.title, freq: l.freq,
    meaning_de: f.meaning, pos_de: f.pos, grammar_de: f.grammar,
    examples: l.examples.map((e) => {
      const ar = tanzil.get(e.ref); if (!ar) fail(`nema Tanzila ${e.ref}`);
      const bsv = bs[e.ref]; if (!bsv) fail(`nema bosanskog Rowwada ${e.ref}`);
      const x = de.ex[e.id]; if (!x) fail(`nema njemačkog primjera ${e.id}`);
      const nums = e.words.map((w) => Number(w.loc.split(':')[2]));
      const t = Number(e.focus.split(':')[2]);
      return {
        id: e.id, ref: e.ref, start_word: Math.min(...nums), end_word: Math.max(...nums), target: t,
        ar: ar.map((w, i) => `${i + 1}:${w}`).join(' '),
        de_context: x[0], de_target: x[1],
        en_target: cleanGloss(gloss.get(e.focus) ?? ''),
        bs_verse: bsv,
      };
    }),
  };
});
fs.writeFileSync(path.join(ROOT, 'content', 'bs', 'candidates.json'), JSON.stringify(out, null, 1));
const nEx = out.reduce((n, o) => n + o.examples.length, 0);
console.log(`oblika ${out.length}, primjera ${nEx}, etapa ${new Set(out.map((o) => o.level)).size} → content/bs/candidates.json`);
