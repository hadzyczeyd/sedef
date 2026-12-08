// Ujednačavanje gramatičkih izraza u svim etapama (samo grammar_bs), uz ispis broja izmjena po etapi.
// node content/bs/unify-terms.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const D = path.join(path.dirname(fileURLToPath(import.meta.url)), 'authored');
const RULES = [
  // „sadašnje vrijeme“ → „sadašnje/buduće vrijeme“ (arapski imperfekt), ali ne dirati već ispravno
  [/sadašnje vrijeme/g, 'sadašnje/buduće vrijeme'],
  [/oblik iza „da“/g, 'oblik nakon „da“'],
  [/oblik poslije „da“/g, 'oblik nakon „da“'],
  [/čestica odgovora/g, 'riječ odgovora'],
  [/kratki oblik/g, 'skraćeni oblik'],
];
let total = 0;
for (const f of fs.readdirSync(D).filter((x) => /^etapa-\d\d\.json$/.test(x)).sort()) {
  const p = path.join(D, f);
  const a = JSON.parse(fs.readFileSync(p, 'utf8'));
  let n = 0;
  for (const o of a) {
    let g = o.grammar_bs;
    for (const [re, to] of RULES) g = g.replace(re, (m, off, s) => (to === 'sadašnje/buduće vrijeme' && s.slice(Math.max(0, off - 8), off).endsWith('/') ? m : to));
    // „sadašnje/buduće vrijeme“ ne smije postati „sadašnje/buduće/buduće“
    g = g.replace(/sadašnje\/buduće\/buduće vrijeme/g, 'sadašnje/buduće vrijeme');
    if (g !== o.grammar_bs) { o.grammar_bs = g; n++; }
  }
  if (n) fs.writeFileSync(p, `${JSON.stringify(a, null, 2)}\n`);
  total += n;
  console.log(f, n);
}
console.log('izmijenjeno oblika:', total);
