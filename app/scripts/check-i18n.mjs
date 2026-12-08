// Provjera bosanskog sučelja: svaki tekst koji ide na ekran mora imati prijevod u src/lib/i18n.bs.ts.
//
// Skuplja ključeve iz:
//   - tr('…') i tn(n, '…', '…') (doslovni argumenti)
//   - tekstova koji se prevode posredno (tr(badge.title), tr(PRAISE[i]) …): svojstva title/desc/name/label/text
//     i nizovi PRAISE / STEPS / EARN / LEVEL_LABEL u datotekama koje ih imaju
// Javlja i: nepoznate {varijable} u prijevodu, JSX tekst koji ne ide kroz tr(), neiskorištene ključeve.
//
// Pokretanje (iz app/):  node scripts/check-i18n.mjs     — izlazni kod 1 ako nešto nedostaje.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const APP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(APP, 'src');

// ---------- rječnik ----------
const deSrc = fs.readFileSync(path.join(SRC, 'lib', 'i18n.bs.ts'), 'utf8');
const objText = deSrc.slice(deSrc.indexOf('= {') + 2, deSrc.lastIndexOf('}') + 1);
const DE = new Function(`return ${objText}`)();

// ---------- izvorni kod ----------
const files = [];
(function walk(d) {
  for (const f of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, f.name);
    if (f.isDirectory()) walk(p);
    else if (/\.(ts|tsx)$/.test(f.name) && !/i18n\.de\.ts$|wordAudio\.ts$/.test(f.name)) files.push(p);
  }
})(SRC);

const STR = String.raw`'((?:[^'\\]|\\.)*)'|"((?:[^"\\]|\\.)*)"`;
const lit = (m, i) => (m[i] ?? m[i + 1] ?? '').replace(/\\(.)/g, '$1');
const keys = new Map(); // ključ -> mjesta
const add = (k, where) => { if (!keys.has(k)) keys.set(k, new Set()); keys.get(k).add(where); };
const jsxWarnings = [];
const dynamic = [];

for (const f of files) {
  const rel = path.relative(APP, f).replace(/\\/g, '/');
  // komentari se ne broje (zamijene se razmacima da brojevi redova ostanu isti)
  const src = fs.readFileSync(f, 'utf8')
    .replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, ' '))
    .replace(/(^|[^:'"\w])\/\/[^\n]*/g, (c, pre) => pre + ' '.repeat(c.length - pre.length));
  const lineOf = (i) => src.slice(0, i).split('\n').length;

  for (const m of src.matchAll(new RegExp(String.raw`\btr\(\s*(?:${STR})`, 'g'))) add(lit(m, 1), `${rel}:${lineOf(m.index)}`);
  for (const m of src.matchAll(new RegExp(String.raw`\btn\([^,]+,\s*(?:${STR})\s*,\s*(?:${STR})`, 'g'))) {
    add(lit(m, 1), `${rel}:${lineOf(m.index)}`); add(lit(m, 3), `${rel}:${lineOf(m.index)}`);
  }
  // tr(nešto što nije doslovni tekst) — ti ključevi dolaze iz tabela ispod
  for (const m of src.matchAll(/\btr\(\s*([A-Za-z_][\w.[\]]*)/g)) dynamic.push(`${rel}:${lineOf(m.index)} tr(${m[1]})`);

  // posredni tekstovi
  if (/\btr\(\s*[A-Za-z_]/.test(src) || /perks\.ts$|srs\.ts$|theme\.ts$/.test(f)) {
    for (const m of src.matchAll(new RegExp(String.raw`\b(?:title|desc|name|label|text|repeat|learning|known|next|done):\s*(?:${STR})`, 'g'))) {
      const k = lit(m, 1);
      if (/[A-Za-z]/.test(k) && !k.includes('_')) add(k, `${rel}:${lineOf(m.index)}`); // imena fontova i sl. nisu tekst
    }
    for (const m of src.matchAll(/const (PRAISE|STEPS|EARN)\b[^=]*=\s*\[([\s\S]*?)\];/g)) {
      for (const s of m[2].matchAll(new RegExp(STR, 'g'))) {
        const k = lit(s, 1);
        if (/[A-Za-z]/.test(k) && !k.startsWith('+') && !/^[a-z-]+$/.test(k)) add(k, `${rel}:${lineOf(m.index)}`);
      }
    }
  }

  // JSX tekst koji ne prolazi kroz tr() (ime aplikacije je izuzetak)
  if (f.endsWith('.tsx')) {
    for (const m of src.matchAll(/>([^<>{}\n]*[A-Za-z]{2,}[^<>{}\n]*)<\//g)) {
      const t = m[1].trim();
      // namjerno bez prijevoda: ime aplikacije, arapske pohvale i selam (ostaju takvi u bosanskom)
      if (!t || /^(Quran|ALP|riječ po riječ|Elhamdulillah|Es-Selamu alejkum!)$/.test(t) || /=>|&&|\|\||\(\)/.test(t)) continue;
      jsxWarnings.push(`${rel}:${lineOf(m.index)} "${t}"`);
    }
  }
}

// ---------- rezultat ----------
const missing = [...keys].filter(([k]) => DE[k] === undefined);
const vars = (s) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(',');
const badVars = [...keys.keys()].filter((k) => DE[k] !== undefined && vars(k) !== vars(DE[k]));
const unused = Object.keys(DE).filter((k) => !keys.has(k));

console.log(`Ključeva u kodu: ${keys.size}; u rječniku: ${Object.keys(DE).length}`);
if (dynamic.length) console.log(`\nPosredni pozivi tr() (ključevi iz tabela):\n  ${dynamic.join('\n  ')}`);
if (unused.length) console.log(`\nNeiskorišteni ključevi u rječniku (${unused.length}):\n  ${unused.join('\n  ')}`);
if (jsxWarnings.length) console.log(`\nJSX tekst bez tr() — provjeri ručno:\n  ${jsxWarnings.join('\n  ')}`);
if (badVars.length) console.log(`\nRazličite {varijable} u prijevodu:\n  ${badVars.join('\n  ')}`);
if (missing.length) {
  console.log(`\nNEDOSTAJE prijevod (${missing.length}):`);
  for (const [k, w] of missing) console.log(`  "${k}"  ← ${[...w].join(', ')}`);
}
const ok = !missing.length && !badVars.length && !jsxWarnings.length;
console.log(ok ? '\nOK: nijedan engleski tekst ne nedostaje.' : '\nSTOP: ima teksta bez bosanskog prijevoda.');
process.exit(ok ? 0 : 1);
