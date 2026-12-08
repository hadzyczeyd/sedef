// Pregled zamjena za autoricu: docs/ersetzte-beispiele.md. Pokretanje: node content/swap/report.mjs
import fs from 'node:fs';
import path from 'node:path';
import { ROOT } from '../quran.mjs';

const c = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'swap', 'candidates.json'), 'utf8'));
const sw = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'example-swaps.json'), 'utf8'));
let md = '# Ersetzte Beispiele (ohne sichtbare Übersetzung)\n\n_29.11.2026: In diesen Beispielen war im deutschen Vers nichts markiert. Sie wurden ersetzt (markiertes Wort **fett**) oder entfernt._\n\n';
for (const f of c) {
  md += `## ${f.ar} – ${f.meaning}\n\n`;
  for (const r of f.replace) {
    const n = sw[r.id];
    md += `- ~~${r.ref}: „${r.ctx}“~~\n`;
    if (!n) { md += '  → **entfernt**\n'; continue; }
    let ctx = n.context_de; let pos = 0;
    for (const part of n.target_de.split(' … ')) { const i = ctx.indexOf(part, pos); ctx = `${ctx.slice(0, i)}**${part}**${ctx.slice(i + part.length)}`; pos = i + part.length + 4; }
    md += `  → ${n.surah}:${n.ayah}: „${ctx}“ · unter dem Wort: „${n.gloss_de}“\n`;
  }
  md += '\n';
}
fs.writeFileSync(path.join(ROOT, 'docs', 'ersetzte-beispiele.md'), md);
console.log('ok');
