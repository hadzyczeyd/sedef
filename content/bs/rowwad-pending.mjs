// Prijedlozi ispravki bosanskog Rowwad teksta (bosnian_rwwad v2.0.4-csv.1) — ČEKAJU ODOBRENJE autora, ne primjenjuju se.
// U CSV-u su na nekoliko mjesta ostale bilješke lektora (nisu dio prijevoda), dupli tekst i prelomi reda usred rečenice.
// Skripta pronađe sva takva mjesta i upiše content/bs/rowwad-pending.json + docs/greske-u-prijevodu-bs.md.
// node content/bs/rowwad-pending.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const V = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/sources/bs/rowwad-bs-2.0.4.json'), 'utf8')).verses;
// ajeti koji se pojavljuju u aplikaciji (primjeri)
const lessons = JSON.parse(fs.readFileSync(path.join(ROOT, 'app/src/content/lessons.json'), 'utf8'));
const used = new Set(lessons.flatMap((l) => l.examples.map((e) => e.ref)));

const out = [];
// 1) bilješke lektora i dupli tekst: ručno pregledano, tačan „from“ (kraj ajeta) i prijedlog „to“
const NOTES = { '6:148': 'bilješka lektora o zarezima', '6:152': 'bilješka lektora o zarezu', '68:34': 'bilješka lektora („malim slovom…“)', '48:4': 'kraj ajeta ponovljen dva puta' };
for (const [ref, why] of Object.entries(NOTES)) {
  const v = V[ref]; const i = v.indexOf('\n');
  let to;
  if (ref === '48:4') to = v.slice(0, i).replace(/\s+$/, '');
  else to = v.slice(0, i).replace(/\s+$/, '');
  out.push({ ref, why, from: v.slice(i), to: '', result: to, inApp: used.has(ref) });
}
// 2) prelom reda usred rečenice (ostali ajeti s „\n“): zamijeniti razmakom
for (const [ref, v] of Object.entries(V)) {
  if (NOTES[ref] || !v.includes('\n')) continue;
  const m = v.match(/(\S{0,20})\s*\n\s*(\S{0,20})/);
  out.push({ ref, why: 'prelom reda usred rečenice', from: m[0], to: `${m[1]} ${m[2]}`, inApp: used.has(ref) });
}
fs.writeFileSync(path.join(ROOT, 'content/bs/rowwad-pending.json'), `${JSON.stringify(out, null, 2)}\n`);

const md = [
  '# Bosanski Rowwad: mjesta za provjeru (čekaju tvoje odobrenje)',
  '',
  'Izvor: `bosnian_rwwad v2.0.4-csv.1` (QuranEnc.com). Tekst prijevoda u aplikaciji se **ne mijenja** bez tvog odobrenja.',
  'U CSV-u su na nekoliko mjesta ostale bilješke lektora (nisu dio prijevoda), dupli tekst ili prelom reda usred rečenice.',
  'Kolona „u aplikaciji“ kaže da li se taj ajet vidi u nekom primjeru.',
  'Primjeri iz 6:152 i 68:34 (bilješke lektora) zamijenjeni su ajetima 73:13 i 38:50 (`content/bs/swap-bs.mjs`).',
  'Prelom reda (npr. 33:50) aplikacija prikazuje kao običan razmak; riječi se ne mijenjaju.',
  '',
  '| Ajet | Šta | u aplikaciji | Sada (dio) | Prijedlog |',
  '|---|---|---|---|---|',
  ...out.map((o) => `| ${o.ref} | ${o.why} | ${o.inApp ? 'da' : 'ne'} | ${JSON.stringify(o.from).slice(1, -1).slice(0, 120).replace(/\|/g, '\\|')} | ${o.to === '' ? '(obrisati bilješku)' : JSON.stringify(o.to).slice(1, -1)} |`),
  '',
  'Kad odobriš, ispravke se primijene pri izgradnji sadržaja (`content/bs/build-bs.mjs`), a izvorni CSV ostaje netaknut.',
  '',
].join('\n');
fs.writeFileSync(path.join(ROOT, 'docs/greske-u-prijevodu-bs.md'), md);
console.log(`mjesta: ${out.length} (u aplikaciji: ${out.filter((o) => o.inApp).length}) → content/bs/rowwad-pending.json, docs/greske-u-prijevodu-bs.md`);
