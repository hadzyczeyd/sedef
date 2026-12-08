// Open-Source-Lizenzen: skupi licence svih npm paketa koje aplikacija koristi (produkcijske zavisnosti) i
// tekstove licenci izvora sadržaja, u app/src/content/licenses.json (ekran „Open-Source-Lizenzen“ u postavkama).
// MIT/BSD/Apache traže da se uz aplikaciju isporuči napomena o autorskim pravima i tekst licence.
//
// Pokretanje (iz korijena projekta):  node content/licenses.mjs

import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const APP = path.join(ROOT, 'app');
const tree = JSON.parse(execSync('npm ls --omit=dev --all --json', { cwd: APP, maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'ignore'] }).toString('utf8'));

const seen = new Map();
(function walk(deps) {
  for (const [name, d] of Object.entries(deps ?? {})) {
    if (!d || d.missing || !d.version) continue;
    const key = `${name}@${d.version}`;
    if (!seen.has(key)) seen.set(key, { name, version: d.version, path: d.path });
    walk(d.dependencies);
  }
})(tree.dependencies);

const findLicense = (dir) => {
  if (!dir || !fs.existsSync(dir)) return '';
  const f = fs.readdirSync(dir).find((x) => /^(licen[cs]e|copying|notice)(\.(md|txt|markdown))?$/i.test(x) || /^licen[cs]e[-_.]/i.test(x));
  return f ? fs.readFileSync(path.join(dir, f), 'utf8').trim() : '';
};

const pkgs = [];
for (const { name, version, path: p } of seen.values()) {
  const dir = p ?? path.join(APP, 'node_modules', name);
  let license = '';
  try {
    const pj = JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf8'));
    license = typeof pj.license === 'string' ? pj.license : pj.license?.type ?? (pj.licenses?.map?.((l) => l.type ?? l).join(' OR ') || '');
  } catch { /* */ }
  const text = findLicense(dir);
  pkgs.push({ n: name, v: version, l: license || 'vidi tekst', t: text || `${name} ${version} – licenca: ${license || 'nepoznata'}` });
}
pkgs.sort((a, b) => a.n.localeCompare(b.n));

const APACHE = fs.readFileSync(path.join(ROOT, 'content', 'licenses', 'apache-2.0.txt'), 'utf8').trim();
// izvori sadržaja (tekst napomene kako ga traže izvori)
const content = [
  { n: 'Tanzil Quran Text (Uthmani)', l: 'Creative Commons Attribution 3.0 + Tanzil uslovi korištenja', t: fs.readFileSync(path.join(ROOT, 'content', 'licenses', 'tanzil.txt'), 'utf8').trim() },
  { n: 'Quranic Arabic Corpus (oblici riječi, redoslijed riječi)', l: 'GNU GPL', t: fs.readFileSync(path.join(ROOT, 'content', 'licenses', 'qac.txt'), 'utf8').trim() },
  { n: 'Quranic-Word-By-Word-Audio-Data („muallim“), zaibihassan, Hugging Face', l: 'Apache-2.0', t: APACHE },
];

const out = { content, packages: pkgs };
fs.writeFileSync(path.join(APP, 'src', 'content', 'licenses.json'), JSON.stringify(out));
const kb = Math.round(fs.statSync(path.join(APP, 'src', 'content', 'licenses.json')).size / 1024);
const noText = pkgs.filter((x) => x.t.startsWith(`${x.n} ${x.v} – licenca:`));
console.log(`Paketa: ${pkgs.length}, bez fajla licence: ${noText.length} (${noText.slice(0, 8).map((x) => x.n).join(', ')}); licenses.json: ${kb} KB`);
