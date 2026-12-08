// Preuzima cijeli Rowwad prijevod (QuranEnc API, german_rwwad) u data/sources/de/rowwad-1.0.16.json — bez izmjena teksta.
// Potreban za nove riječi (etape 19–21), čiji primjeri nisu u paketu G01–G20.
// Pokretanje (iz korijena projekta):  node content/rowwad.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'data', 'sources', 'de', 'rowwad-1.0.16.json');
const list = await (await fetch('https://quranenc.com/api/v1/translations/list/de')).json();
const meta = list.translations.find((t) => t.key === 'german_rwwad');
if (meta.version !== '1.0.16') throw new Error(`QuranEnc verzija je ${meta.version}, aplikacija koristi 1.0.16`);
const verses = {};
for (let s = 1; s <= 114; s++) {
  const r = await (await fetch(`https://quranenc.com/api/v1/translation/sura/german_rwwad/${s}`)).json();
  for (const v of r.result) verses[`${v.sura}:${v.aya}`] = v.translation;
  process.stdout.write(`${s} `);
}
fs.writeFileSync(OUT, JSON.stringify({ key: meta.key, version: meta.version, verses }));
console.log('\najeta', Object.keys(verses).length, '→', OUT);
