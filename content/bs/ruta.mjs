// Put kroz Bosnu: content/bs/ruta.csv (koncept autora, 105 stanica) → app/src/content/ruta.json
// Svaki red je jedna stanica (odmorište) iza svakih 10 riječi; tekstovi se prenose DOSLOVNO, bez ispravki.
// Pokretanje (iz korijena projekta):  node content/bs/ruta.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const csv = fs.readFileSync(path.join(ROOT, 'content/bs/ruta.csv'), 'utf8').replace(/^﻿/, '');

// jednostavan CSV parser (navodnici, zarezi u navodnicima, "" = ")
function parse(text) {
  const rows = []; let row = [], cell = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) { if (ch === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += ch; continue; }
    if (ch === '"') q = true;
    else if (ch === ',') { row.push(cell); cell = ''; }
    else if (ch === '\n' || ch === '\r') { if (ch === '\r' && text[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; }
    else cell += ch;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows.filter((r) => r.some((c) => c.trim()));
}

const [head, ...rows] = parse(csv);
const col = (name) => { const i = head.indexOf(name); if (i < 0) throw new Error(`nema kolone ${name}`); return i; };
const C = Object.fromEntries(['Rijec_Broj', 'Etapa_Broj', 'Regija', 'Tip_Stanice', 'Lokacija', 'Slano_Jelo', 'Pice', 'Slatko_Jelo', 'Etapna_Nagrada', 'Regionalni_Trofej_Obuca', 'Popup_Poruka'].map((n) => [n, col(n)]));
const levels = JSON.parse(fs.readFileSync(path.join(ROOT, 'app/src/content/levels.json'), 'utf8'));

const typeOf = (t) => {
  if (/FINALE/i.test(t)) return 'final';
  if (/Kraj regije/i.test(t)) return 'region';
  if (/Cilj etape/i.test(t)) return 'goal';
  if (/Odmori/i.test(t)) return 'rest';
  throw new Error(`nepoznat tip stanice: ${t}`);
};

const errors = [];
// predah: vrsta mjesta (Konak, Han, Musafirhana) i poruka, redom kojim odmorišta idu u ruta.csv
const PREDAH = fs.readFileSync(path.join(ROOT, 'content/bs/predah.txt'), 'utf8').split(/\r?\n/)
  .filter((l) => l.trim() && !l.startsWith('#')).map((l) => l.split(' | ').map((x) => x.trim()));
let nr = 0;
const stations = rows.map((r, i) => {
  const word = Number(r[C.Rijec_Broj]), level = Number(r[C.Etapa_Broj]);
  const k = ((word / 10 - 1) % 5) + 1;
  if (word !== (i + 1) * 10) errors.push(`red ${i + 2}: Rijec_Broj ${word}, očekivano ${(i + 1) * 10}`);
  if (level !== Math.ceil(word / 50)) errors.push(`red ${i + 2}: etapa ${level} ne odgovara riječi ${word}`);
  const type = typeOf(r[C.Tip_Stanice]);
  const t = (c) => r[C[c]].trim();
  const st = {
    camp: `camp-${level}-${k}`, word, level, region: t('Regija'), type, place: t('Lokacija'),
    food: [t('Slano_Jelo'), t('Pice'), t('Slatko_Jelo')].filter(Boolean),
    ...(t('Etapna_Nagrada') ? { prize: t('Etapna_Nagrada') } : {}),
    ...(t('Regionalni_Trofej_Obuca') ? { trophy: t('Regionalni_Trofej_Obuca') } : {}),
    ...(t('Popup_Poruka') ? { popup: t('Popup_Poruka') } : {}),
  };
  if (type === 'rest') {
    const [no, kind, place, msg] = PREDAH[nr++] ?? [];
    if (Number(no) !== nr || place !== st.place || !msg) errors.push(`predah ${nr}: „${place}“ ne odgovara mjestu „${st.place}“`);
    if (!['Konak', 'Han', 'Musafirhana'].includes(kind)) errors.push(`predah ${nr}: nepoznata vrsta ${kind}`);
    if (/džamij/i.test(st.place) && kind !== 'Musafirhana') errors.push(`predah ${nr}: džamija mora biti Musafirhana`);
    st.kind = kind; st.msg = msg;
  }
  if (!levels[level - 1]?.sections[k - 1]) errors.push(`${st.camp}: nema takvog odmorišta u levels.json`);
  if (type === 'rest' && st.food.length !== 3) errors.push(`${st.camp}: odmorište bez tri okrijepe`);
  if (type !== 'rest' && (!st.prize || !st.popup)) errors.push(`${st.camp}: cilj etape bez nagrade ili poruke`);
  if ((type === 'region' || type === 'final') && !st.trophy) errors.push(`${st.camp}: kraj regije bez trofeja`);
  if (k === 5 && type === 'rest') errors.push(`${st.camp}: zadnje odmorište etape nije cilj`);
  return st;
});
if (nr !== PREDAH.length) errors.push(`${PREDAH.length} poruka, a odmorišta ${nr}`);
if (stations.length !== levels.length * 5) errors.push(`${stations.length} stanica, očekivano ${levels.length * 5}`);
if (errors.length) { console.log(errors.map((e) => `STOP: ${e}`).join('\n')); process.exit(1); }

fs.writeFileSync(path.join(ROOT, 'app/src/content/ruta.json'), JSON.stringify(stations));
const trophies = stations.filter((s) => s.trophy).map((s) => `${s.level}: ${s.trophy}`);
console.log(`stanica ${stations.length}, nagrada ${stations.filter((s) => s.prize).length}, trofeja ${trophies.length} → app/src/content/ruta.json`);
console.log(trophies.join('\n'));
