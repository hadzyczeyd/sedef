// Zamjena primjera čiji ajet u bosanskom Rowwadu ima bilješku lektora (vidi docs/greske-u-prijevodu-bs.md).
// Novi primjer uzima raspon postojećeg primjera (donora) iz iste aplikacije, pa zvuk već postoji (wordAudio.ts).
// Id primjera ostaje isti. Skripta je idempotentna; pokrenuti je i nakon svakog content/build.mjs.
// node content/bs/swap-bs.mjs   (zatim: node content/bs/check.mjs && node content/bs/build-bs.mjs)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const P = {
  lessons: path.join(ROOT, 'app/src/content/lessons.json'),
  cand: path.join(ROOT, 'content/bs/candidates.json'),
  authored: path.join(ROOT, 'content/bs/authored'),
};

const SWAPS = [
  // 6:152 (bilješka lektora o zarezu) → 73:13 „i jela koje u grlu zastaje“: ذَا = posjednik (čega)
  { id: 'F0656-S01', key: 'F0656', donor: 'F0650-E01', context_bs: 'i jela koje u grlu zastaje, i patnje nesnosne,', target_bs: '', gloss_bs: 'posjednik (gušenja)' },
  // 68:34 (bilješka „malim slovom je pisano…“) → 38:50 „edenski vrtovi“
  { id: 'F0864-E03', key: 'F0864', donor: 'F0877-E02', context_bs: 'edenski vrtovi, čije će kapije biti za njih otvorene,', target_bs: 'vrtovi', gloss_bs: 'bašče' },
];

const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const write = (f, o) => fs.writeFileSync(f, `${JSON.stringify(o, null, 2)}\n`);
const lessons = read(P.lessons);
const cand = read(P.cand);
const findEx = (arr, id) => { for (const l of arr) for (const e of l.examples) if (e.id === id) return e; throw new Error(`nema primjera ${id}`); };

for (const sw of SWAPS) {
  // 1) lessons.json
  const ex = findEx(lessons, sw.id);
  const don = findEx(lessons, sw.donor);
  const target = don.words.find((w) => w.form === sw.key);
  if (!target) throw new Error(`${sw.donor} nema oblik ${sw.key}`);
  Object.assign(ex, {
    ref: don.ref, surah: don.surah, ayah: don.ayah, partial: don.partial,
    words: don.words.map((w) => ({ ...w, lemmas: w.loc === target.loc ? [sw.key] : [] })),
    focus: target.loc,
  });
  // 2) candidates.json
  const c = findEx(cand, sw.id);
  const cd = findEx(cand, sw.donor);
  Object.assign(c, {
    ref: cd.ref, start_word: cd.start_word, end_word: cd.end_word,
    target: Number(target.loc.split(':')[2]), ar: cd.ar,
    de_context: cd.de_context, de_target: '', en_target: '', bs_verse: cd.bs_verse,
  });
  // 3) authored
  let done = false;
  for (const f of fs.readdirSync(P.authored).filter((x) => x.endsWith('.json'))) {
    // samo vrijednosti tri polja u objektu tog primjera — format fajla ostaje kakav jeste
    const fp = path.join(P.authored, f);
    const src = fs.readFileSync(fp, 'utf8');
    const re = new RegExp(`\\{[^{}]*"id":\\s*"${sw.id}"[^{}]*\\}`);
    const m = src.match(re);
    if (!m) continue;
    let obj = m[0];
    for (const k of ['context_bs', 'target_bs', 'gloss_bs']) {
      obj = obj.replace(new RegExp(`("${k}":\\s*)"(?:[^"\\\\]|\\\\.)*"`), (_, pre) => `${pre}${JSON.stringify(sw[k])}`);
    }
    fs.writeFileSync(fp, src.replace(m[0], () => obj));
    JSON.parse(fs.readFileSync(fp, 'utf8'));
    done = true;
  }
  if (!done) throw new Error(`${sw.id} nije u authored`);
  console.log(`${sw.id}: → ${don.ref} (${sw.context_bs})`);
}
// isti format kao izvorni fajlovi (lessons minificiran, candidates uvučen 1)
fs.writeFileSync(P.lessons, JSON.stringify(lessons));
fs.writeFileSync(P.cand, JSON.stringify(cand, null, 1));
