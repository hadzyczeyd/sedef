// docs/store/politika-privatnosti.md → docs/store/politika-privatnosti.html (samostalna stranica za objavu, npr. GitHub Pages / Google Sites).
// Jednostavan pretvarač za ono što ta datoteka koristi: naslovi, odlomci, liste, tabele, **podebljano**, _kurziv_, `kod`, linkovi.
// Pokretanje (iz korijena projekta):  node content/privatnost-html.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const md = fs.readFileSync(path.join(ROOT, 'docs', 'store', 'politika-privatnosti.md'), 'utf8').replace(/\r/g, '');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const inline = (s) => esc(s)
  .replace(/`([^`]+)`/g, '<code>$1</code>')
  .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
  .replace(/(^|[\s(])_([^_]+)_(?=[\s.,)]|$)/g, '$1<em>$2</em>')
  .replace(/(https?:\/\/[^\s)]+|www\.[^\s)]+)/g, (u) => `<a href="${u.startsWith('http') ? u : 'https://' + u}">${u}</a>`);

const out = []; const lines = md.split('\n');
for (let i = 0; i < lines.length; i++) {
  const l = lines[i];
  if (!l.trim()) continue;
  const h = l.match(/^(#{1,3}) (.*)/);
  if (h) { out.push(`<h${h[1].length}>${inline(h[2])}</h${h[1].length}>`); continue; }
  if (l.startsWith('|')) {
    const rows = []; while (i < lines.length && lines[i].startsWith('|')) rows.push(lines[i++]); i--;
    const cells = (r) => r.split('|').slice(1, -1).map((c) => inline(c.trim()));
    out.push('<table><thead><tr>' + cells(rows[0]).map((c) => `<th>${c}</th>`).join('') + '</tr></thead><tbody>' +
      rows.slice(2).map((r) => '<tr>' + cells(r).map((c) => `<td>${c}</td>`).join('') + '</tr>').join('') + '</tbody></table>');
    continue;
  }
  if (/^- /.test(l)) {
    const items = []; while (i < lines.length && /^- /.test(lines[i])) items.push(lines[i++].slice(2)); i--;
    out.push('<ul>' + items.map((x) => `<li>${inline(x)}</li>`).join('') + '</ul>'); continue;
  }
  const para = []; while (i < lines.length && lines[i].trim() && !/^(#|\||- )/.test(lines[i])) para.push(lines[i++]); i--;
  out.push(`<p>${para.map(inline).join('<br>')}</p>`);
}

const html = `<!doctype html>
<html lang="bs"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Politika privatnosti – MERDŽAN</title>
<style>
:root{--ink:#14281d;--soft:#4b5d52;--line:#d8e3dc;--pri:#14502E;--bg:#f6f9f7}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.6 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
main{max-width:760px;margin:0 auto;padding:24px 16px 48px;background:#fff;min-height:100vh}
h1{color:var(--pri);font-size:28px;line-height:1.25;margin:8px 0 4px}h2{color:var(--pri);font-size:20px;margin:28px 0 8px}
p,li{color:var(--ink)}em{color:var(--soft)}code{background:#eef3f0;padding:1px 5px;border-radius:4px}
table{border-collapse:collapse;width:100%;margin:8px 0}th,td{border:1px solid var(--line);padding:8px;text-align:left;vertical-align:top}th{background:#eef3f0}
a{color:var(--pri)}
</style></head><body><main>
${out.join('\n')}
</main></body></html>
`;
fs.writeFileSync(path.join(ROOT, 'docs', 'store', 'politika-privatnosti.html'), html);
console.log('docs/store/politika-privatnosti.html', Math.round(html.length / 1024), 'KB');
