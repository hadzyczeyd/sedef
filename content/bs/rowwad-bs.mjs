// Bosanski Rowwad (QuranEnc.com, bosnian_rwwad v2.0.4-csv.1) iz CSV-a korisnika → data/sources/bs/rowwad-bs-2.0.4.json.
// Tekst se ne mijenja ni za jedan znak. Provjera: 6.236 ajeta, broj ajeta po suri jednak Tanzilu.
// Pokretanje (iz korijena projekta):  node content/bs/rowwad-bs.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const SRC = path.join(ROOT, 'data', 'sources', 'bs', 'bosnian_rwwad_v2.0.4-csv.1.csv');
const OUT = path.join(ROOT, 'data', 'sources', 'bs', 'rowwad-bs-2.0.4.json');
const TANZIL = path.join(ROOT, 'data', 'sources', 'quran-uthmani.txt');
const stop = (m) => { console.error('STOP:', m); process.exit(1); };

// pravi CSV parser: navodnici, "" unutar polja, novi redovi unutar polja
function parseCsv(text) {
  const rows = []; let row = []; let f = ''; let q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; }
      else f += c;
    } else if (c === '"') q = true;
    else if (c === ',') { row.push(f); f = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(f); rows.push(row); row = []; f = '';
    } else f += c;
  }
  if (f !== '' || row.length) { row.push(f); rows.push(row); }
  return rows;
}

const rows = parseCsv(fs.readFileSync(SRC, 'utf8').replace(/^﻿/, ''));
const head = rows.findIndex((r) => r[0] === 'id' && r[1] === 'sura' && r[2] === 'aya' && r[3] === 'translation');
if (head < 0) stop('nema zaglavlja id,sura,aya,translation');
const verses = {}; let footnotes = 0;
for (const r of rows.slice(head + 1)) {
  if (r.length === 1 && r[0] === '') continue;
  if (r.length < 4) stop(`red s ${r.length} kolona: ${JSON.stringify(r).slice(0, 80)}`);
  const ref = `${Number(r[1])}:${Number(r[2])}`;
  if (verses[ref] !== undefined) stop(`dupli ajet ${ref}`);
  if (!r[3]) stop(`prazan prijevod ${ref}`);
  verses[ref] = r[3];
  if (r[4]) footnotes++;
}

// broj ajeta po suri prema Tanzilu
const tanzil = {};
for (const line of fs.readFileSync(TANZIL, 'utf8').split(/\r?\n/)) {
  const m = /^(\d+)\|(\d+)\|/.exec(line); if (m) tanzil[m[1]] = Math.max(tanzil[m[1]] ?? 0, Number(m[2]));
}
const n = Object.keys(verses).length;
if (n !== 6236) stop(`ajeta ${n}, očekivano 6236`);
for (let s = 1; s <= 114; s++) {
  const have = Object.keys(verses).filter((k) => k.startsWith(`${s}:`)).length;
  if (have !== tanzil[s]) stop(`sura ${s}: ${have} ajeta, Tanzil ${tanzil[s]}`);
}
fs.writeFileSync(OUT, JSON.stringify({ key: 'bosnian_rwwad', version: '2.0.4-csv.1', verses }));
console.log(`ajeta ${n}, sure 114 (sve kao Tanzil), ajeta s fusnotom ${footnotes}, oznaka [n] u tekstu ${Object.values(verses).join(' ').match(/\[\d+\]/g)?.length ?? 0} → ${OUT}`);
