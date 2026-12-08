// Spaja content/swap/authored-*.json u content/example-swaps.json (čita ga build.mjs).
// { "F0034-E03": { id: "F0034-S03", surah, ayah, start_word, end_word, target_word_position, target_word_ar, arabic_text,
//   context_de, target_de, gloss_de, ayah_de_rwwad, de_basis, whole_ayah } | null (= primjer uklonjen) }
// Pokretanje (iz korijena projekta): node content/swap/package.mjs
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, SRC, tanzil, fail } from '../quran.mjs';

const DIR = path.join(ROOT, 'content', 'swap');
const cands = JSON.parse(fs.readFileSync(path.join(DIR, 'candidates.json'), 'utf8'));
const deOf = new Map(); for (const c of cands) for (const x of c.cands) deOf.set(x.ref, x.de);
const want = new Set(cands.flatMap((c) => c.replace.map((r) => r.id)));
const out = {};
const isL = (ch) => !!ch && /\p{L}|\p{N}/u.test(ch);
for (const f of fs.readdirSync(DIR).filter((x) => /^authored-\d+\.json$/.test(x)).sort()) {
  for (const a of JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8'))) {
    if (!want.has(a.replace)) fail(`${f}: nepoznat primjer ${a.replace}`);
    if (a.replace in out) fail(`${a.replace}: dvaput`);
    if (a.remove) { out[a.replace] = null; continue; }
    const [s, ay] = a.ref.split(':').map(Number);
    const ws = tanzil.get(a.ref); const de = deOf.get(a.ref);
    if (!ws || !de) fail(`${a.replace}: nema ajeta ${a.ref}`);
    if (!(a.start_word >= 1 && a.start_word <= a.target && a.target <= a.end_word && a.end_word <= ws.length)) fail(`${a.replace}: granice`);
    if (!de.includes(a.context_de)) fail(`${a.replace}: context_de nije doslovni dio ajeta`);
    let pos = 0;
    for (const part of a.target_de.split(' … ')) {
      let i = a.context_de.indexOf(part, pos);
      while (i >= 0 && (isL(a.context_de[i - 1]) || isL(a.context_de[i + part.length]))) i = a.context_de.indexOf(part, i + 1);
      if (i < 0) fail(`${a.replace}: „${part}“ nije cijela riječ u context_de`);
      pos = i + part.length;
    }
    const whole = a.start_word === 1 && a.end_word === ws.length;
    out[a.replace] = {
      id: a.replace.replace(/-E(\d+)$/, '-S$1'), surah: s, ayah: ay, start_word: a.start_word, end_word: a.end_word,
      target_word_position: a.target, target_word_ar: ws[a.target - 1], arabic_text: ws.slice(a.start_word - 1, a.end_word).join(' '),
      context_de: a.context_de, target_de: a.target_de, gloss_de: a.gloss_de, ayah_de_rwwad: de,
      de_basis: whole ? 'Rowwad – ganzer Vers (wörtlich)' : 'Rowwad – wörtlicher Auszug', whole_ayah: whole,
    };
  }
}
const missing = [...want].filter((id) => !(id in out));
if (missing.length) fail(`nedostaju: ${missing.join(' ')}`);
fs.writeFileSync(path.join(ROOT, 'content', 'example-swaps.json'), JSON.stringify(out, null, 1));
console.log('zamijenjeno', Object.values(out).filter(Boolean).length, '| uklonjeno', Object.values(out).filter((x) => !x).length);
