// Provjera bosanskih autorskih fajlova (content/bs/authored/etapa-NN.json) prema candidates.json.
// node content/bs/check.mjs          → sve postojeće etape
// node content/bs/check.mjs 3        → samo etapa 3
// Ispisuje greške (STOP) i upozorenja; izlazni kod 1 ako ima ijedne greške.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const D = path.dirname(fileURLToPath(import.meta.url));
const cand = JSON.parse(fs.readFileSync(path.join(D, 'candidates.json'), 'utf8'));
const only = process.argv[2] ? Number(process.argv[2]) : null;
const POS = new Set(['imenica', 'glagol', 'pridjev', 'zamjenica', 'prijedlog', 'veznik', 'čestica', 'prilog', 'broj', 'uzvik', 'vlastito ime']);
const LATIN = /\b(maskulin\w*|feminin\w*|singular\w*|plural\w*|dual\w*|imperativ\w*|pasiv\w*|perfekt\w*|imperfekt\w*|jusiv\w*|genitiv\w*|akuzativ\w*|nominativ\w*|partici\w*|infinitiv\w*)\b/i;
const FOREIGN = /\b(und|der|die|das|nicht|ist|sind|wahrlich|Allahs|the|and|of|which|who)\b/;
const isWord = (ctx, t, occ = 1) => {
  let from = 0;
  for (const [i, part] of t.split(' … ').entries()) {
    if (!part) return false;
    const re = new RegExp(`(^|[^\\p{L}\\p{M}])${part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?=$|[^\\p{L}\\p{M}])`, 'u');
    for (let k = 0; k < (i === 0 ? occ : 1); k++) { const m = re.exec(ctx.slice(from)); if (!m) return false; from += m.index + m[0].length; }
  }
  return true;
};

let errors = 0, warns = 0, forms = 0, exs = 0, empty = 0, whole = 0;
const err = (m) => { errors++; console.log('STOP:', m); };
const warn = (m) => { warns++; console.log('  pazi:', m); };
for (let lv = 1; lv <= 21; lv++) {
  if (only && lv !== only) continue;
  const f = path.join(D, 'authored', `etapa-${String(lv).padStart(2, '0')}.json`);
  if (!fs.existsSync(f)) { if (only) err(`nema ${f}`); continue; }
  let a; try { a = JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { err(`etapa ${lv}: neispravan JSON (${e.message})`); continue; }
  const want = cand.filter((c) => c.level === lv);
  const byKey = new Map(a.map((o) => [o.key, o]));
  if (a.length !== want.length) err(`etapa ${lv}: ${a.length} oblika, očekivano ${want.length}`);
  for (const c of want) {
    const o = byKey.get(c.key); if (!o) { err(`${c.key}: nedostaje`); continue; }
    forms++;
    for (const k of ['meaning_bs', 'pos_bs', 'grammar_bs']) if (!o[k] || typeof o[k] !== 'string') err(`${c.key}: nema ${k}`);
    if (o.meaning_bs?.length > 48) warn(`${c.key}: meaning_bs dug (${o.meaning_bs.length}): ${o.meaning_bs}`);
    for (const p of (o.pos_bs ?? '').split(' + ')) if (!POS.has(p.trim())) err(`${c.key}: nepoznata vrsta riječi „${o.pos_bs}“`);
    for (const k of ['meaning_bs', 'grammar_bs']) { if (LATIN.test(o[k] ?? '')) err(`${c.key}: latinski izraz u ${k}: ${o[k]}`); if (FOREIGN.test(o[k] ?? '')) warn(`${c.key}: strana riječ u ${k}: ${o[k]}`); }
    const exById = new Map((o.examples ?? []).map((e) => [e.id, e]));
    if ((o.examples ?? []).length !== c.examples.length) err(`${c.key}: ${(o.examples ?? []).length} primjera, očekivano ${c.examples.length}`);
    for (const ce of c.examples) {
      const e = exById.get(ce.id); if (!e) { err(`${ce.id}: nedostaje primjer`); continue; }
      exs++;
      if (typeof e.context_bs !== 'string' || !e.context_bs) { err(`${ce.id}: prazan context_bs`); continue; }
      if (!ce.bs_verse.includes(e.context_bs)) err(`${ce.id}: context_bs nije doslovan dio bosanskog ajeta: „${e.context_bs.slice(0, 70)}“`);
      if (e.context_bs === ce.bs_verse) whole++;
      if (typeof e.target_bs !== 'string') err(`${ce.id}: target_bs nije string`);
      else if (e.target_bs === '') empty++;
      else if (!isWord(e.context_bs, e.target_bs, e.occ ?? 1)) err(`${ce.id}: target_bs „${e.target_bs}“${e.occ ? ` (occ ${e.occ})` : ''} nije cijela riječ (redom) u context_bs`);
      if (e.occ !== undefined && !(Number.isInteger(e.occ) && e.occ >= 2)) err(`${ce.id}: occ mora biti cijeli broj ≥ 2`);
      if (!e.gloss_bs || typeof e.gloss_bs !== 'string') err(`${ce.id}: nema gloss_bs`);
      else if (e.gloss_bs.length > 40) warn(`${ce.id}: gloss_bs dug: ${e.gloss_bs}`);
    }
  }
}
console.log(`\noblika ${forms}, primjera ${exs}, prazan target_bs ${empty}, cijeli ajet ${whole}, grešaka ${errors}, upozorenja ${warns}`);
process.exit(errors ? 1 : 0);
