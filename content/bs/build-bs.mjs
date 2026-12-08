// Bosanski tekst aplikacije → app/src/content/text/bs.json (+ surahs.json s bosanskim imenima sura).
// Struktura (lessons.json, levels.json, zvuk) ostaje ista kao u QuranALP; mijenja se samo tekst.
// Ulaz: content/bs/authored/etapa-NN.json (značenja i primjeri), data/sources/bs/rowwad-bs-2.0.4.json,
//       docs/bs/rijec_po_rijec_ruta_bosna.csv (regije, stanice), content/bs/surah-names-bs.json.
// node content/bs/build-bs.mjs            → STOP ako ijedna etapa fali
// node content/bs/build-bs.mjs --partial  → za preview: etape bez bosanskog teksta ostaju prazne
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const D = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(D, '../..');
const C = path.join(ROOT, 'app', 'src', 'content');
const partial = process.argv.includes('--partial');
const stop = (m) => { console.error('STOP:', m); process.exit(1); };

const lessons = JSON.parse(fs.readFileSync(path.join(C, 'lessons.json'), 'utf8'));
const levels = JSON.parse(fs.readFileSync(path.join(C, 'levels.json'), 'utf8'));
const bs = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'sources', 'bs', 'rowwad-bs-2.0.4.json'), 'utf8')).verses;

// Ispravke iz docs/greske-u-prijevodu-bs.md (odobrio autor 8.12.2026.). Izvorni JSON/CSV ostaje netaknut;
// riječi prijevoda se ne mijenjaju — briše se samo ono što nije dio prijevoda.
// 1) bilješke lektora i ponovljeni kraj ajeta: sve od prvog preloma reda pa do kraja
const CUT_AFTER_BREAK = ['6:148', '6:152', '68:34', '48:4'];
for (const r of CUT_AFTER_BREAK) {
  const i = bs[r]?.indexOf('\n') ?? -1;
  if (i < 0) stop(`ispravka ${r}: nema preloma reda s bilješkom (izvor promijenjen?)`);
  bs[r] = bs[r].slice(0, i).trimEnd();
}
// 2) prelom reda usred rečenice (3:36, 7:152, 7:169, 14:10, 33:50, 34:33, 60:4, 60:13, 71:28 i svi ostali) → jedan razmak
for (const r of Object.keys(bs)) bs[r] = bs[r].replace(/[ \t]*\r?\n[ \t]*/g, ' ');
const names = JSON.parse(fs.readFileSync(path.join(D, 'surah-names-bs.json'), 'utf8')).names;
if (names.length !== 114) stop(`surah-names-bs.json: ${names.length} imena`);

// ---- ruta (CSV korisnika) ----
function parseCsv(text) {
  const rows = []; let row = []; let f = ''; let q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
    else if (c === '"') q = true; else if (c === ',') { row.push(f); f = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(f); rows.push(row); row = []; f = ''; }
    else f += c;
  }
  if (f || row.length) { row.push(f); rows.push(row); }
  return rows;
}
const [head, ...rrows] = parseCsv(fs.readFileSync(path.join(ROOT, 'docs', 'bs', 'rijec_po_rijec_ruta_bosna.csv'), 'utf8').replace(/^﻿/, ''));
const route = rrows.filter((r) => r.length >= 8 && r[0]).map((r) => Object.fromEntries(head.map((h, i) => [h, (r[i] ?? '').trim()])));
if (route.length !== 105) stop(`ruta: ${route.length} stanica, očekivano 105`);
// ime etape = mjesto cilja etape (prijedlog; korisnik potvrđuje u docs/bs/imena-etapa.md)
const STAGE_NAMES = ['Gradačac', 'Srebrenik', 'Tešanj', 'Banja Luka', 'Velika Kladuša', 'Ostrožac na Uni', 'Bihać', 'Jajce', 'Travnik', 'Livno',
  'Stolac', 'Počitelj', 'Mostar', 'Konjic', 'Sutjeska i Zelengora', 'Foča', 'Višegrad', 'Knežina', 'Vrelo Bosne', 'Bijela tabija', 'Baščaršija'];
const ORD = ['prva', 'druga', 'treća', 'četvrta', 'peta', 'šesta', 'sedma', 'osma', 'deveta', 'deseta', 'jedanaesta', 'dvanaesta', 'trinaesta',
  'četrnaesta', 'petnaesta', 'šesnaesta', 'sedamnaesta', 'osamnaesta', 'devetnaesta', 'dvadeseta', 'dvadeset prva'];

// ---- autorski fajlovi ----
const authored = new Map();
for (let lv = 1; lv <= 21; lv++) {
  const f = path.join(D, 'authored', `etapa-${String(lv).padStart(2, '0')}.json`);
  if (!fs.existsSync(f)) { if (!partial) stop(`nema ${path.relative(ROOT, f)}`); continue; }
  for (const o of JSON.parse(fs.readFileSync(f, 'utf8'))) authored.set(o.key, o);
}

const NOTE_REFS = new Set(['6:148', '6:152', '68:34', '48:4']);
const forms = {}; const ex = {}; const verses = {}; let missing = 0;
for (const l of lessons) {
  const o = authored.get(l.key);
  for (const e of l.examples) {
    const v = bs[e.ref] ?? stop(`nema bosanskog Rowwada ${e.ref}`);
    // ajeti koji su imali bilješku lektora ostaju zamijenjeni drugim primjerima (content/bs/swap-bs.mjs)
    if (NOTE_REFS.has(e.ref)) stop(`${e.id}: ajet ${e.ref} je imao bilješku lektora u Rowwadu`);
    verses[e.ref] = v;
  }
  if (!o) { missing++; continue; }
  const short = o.meaning_bs.split(';')[0].trim();
  forms[l.key] = { meaning: o.meaning_bs, short, pos: o.pos_bs, grammar: o.grammar_bs };
  const byId = new Map(o.examples.map((e) => [e.id, e]));
  for (const e of l.examples) {
    const a = byId.get(e.id); if (!a) stop(`${e.id}: nema bosanskog primjera`);
    if (!verses[e.ref].includes(a.context_bs)) stop(`${e.id}: context_bs nije doslovan dio Rowwada`);
    const row = [a.context_bs, a.target_bs, 0];
    if (a.gloss_bs && a.gloss_bs !== a.target_bs) row.push(a.gloss_bs);
    if (a.occ && a.occ > 1) { while (row.length < 4) row.push(''); row.push(a.occ); }
    ex[e.id] = row;
  }
}
if (missing && !partial) stop(`${missing} oblika bez bosanskog teksta`);

let from = 1;
const textLevels = levels.map((lv, i) => {
  const n = lv.lessons.length; const to = from + n - 1;
  const reg = route.find((r) => Number(r.Etapa_Broj) === lv.n)?.Regija ?? '';
  const out = { name: STAGE_NAMES[i], subtitle: `${reg} · riječi ${from}–${to}`, done: `${ORD[i][0].toUpperCase()}${ORD[i].slice(1)} etapa je završena`, cheer: '' };
  from = to + 1; return out;
});

fs.writeFileSync(path.join(C, 'text', 'bs.json'), JSON.stringify({ levels: textLevels, forms, ex, verses }));
fs.writeFileSync(path.join(C, 'surahs.json'), JSON.stringify(Object.fromEntries(names.map((n, i) => [String(i + 1), { name: n }]))));
console.log(`oblika s bosanskim tekstom ${Object.keys(forms).length}/1050, primjera ${Object.keys(ex).length}, ajeta ${Object.keys(verses).length}${missing ? `, bez teksta ${missing} (--partial)` : ''} → app/src/content/text/bs.json`);
