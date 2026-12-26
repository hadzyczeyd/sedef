// Ikonica aplikacije na telefonu i u Google Playu (od 26.12.2026): pojednostavljen crtež istog motiva — karta BiH, tanka zlatna linija i niska
// bisera koja raste. Sve je vektorski (SVG u ovom fajlu); obris karte dolazi iz app/src/content/bih-outline.json.
// U samoj aplikaciji ostaje raniji logo (logo-sedef.mjs), po želji autora.
// Pokretanje (iz korijena projekta):  node content/bs/ikonica.mjs [folder samo za pregled]
import { execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const OUT = process.argv[2] ? path.resolve(process.argv[2]) : path.join(ROOT, 'app/assets/images');
mkdirSync(OUT, { recursive: true });
const { PNG } = createRequire(path.join(ROOT, 'app/package.json'))('pngjs');
const EDGE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const FONT = `data:font/ttf;base64,${readFileSync(path.join(ROOT, 'app/node_modules/@expo-google-fonts/montserrat/700Bold/Montserrat_700Bold.ttf')).toString('base64')}`;

// ---------- obris: manje tačaka, zaobljeno ----------
const raw = [...JSON.parse(readFileSync(path.join(ROOT, 'app/src/content/bih-outline.json'), 'utf8')).d.matchAll(/(\d+),(\d+)/g)].map((m) => [+m[1], +m[2]]);
const dist = ([x, y], [a, b], [c, d]) => { const l = Math.hypot(c - a, d - b) || 1; return Math.abs((d - b) * x - (c - a) * y + c * b - d * a) / l; };
const simplify = (p, eps) => {
  if (p.length < 3) return p;
  let k = 0, m = 0;
  for (let i = 1; i < p.length - 1; i++) { const v = dist(p[i], p[0], p[p.length - 1]); if (v > m) { m = v; k = i; } }
  return m <= eps ? [p[0], p[p.length - 1]] : [...simplify(p.slice(0, k + 1), eps).slice(0, -1), ...simplify(p.slice(k), eps)];
};
const half = Math.floor(raw.length / 2);
let pts = [...simplify(raw.slice(0, half + 1), 11).slice(0, -1), ...simplify([...raw.slice(half), raw[0]], 11).slice(0, -1)];
pts = pts.filter((p, i) => { const q = pts[(i + pts.length - 1) % pts.length]; return Math.hypot(p[0] - q[0], p[1] - q[1]) > 24; });
for (let r = 0; r < 4; r++) pts = pts.flatMap((p, i) => { const q = pts[(i + 1) % pts.length]; return [[p[0] * 0.78 + q[0] * 0.22, p[1] * 0.78 + q[1] * 0.22], [p[0] * 0.22 + q[0] * 0.78, p[1] * 0.22 + q[1] * 0.78]]; });
const MAP = `M${pts.map((p) => p.map((v) => v.toFixed(1)).join(',')).join('L')}Z`;

// ---------- crtež (koordinate karte 900×900) ----------
// biseri na blagom luku, svaki veći od prethodnog, s istim razmakom
const PEARLS = (() => {
  const [A, B, C] = [[124, 132], [205, 395], [680, 690]];
  const at = (u) => [0, 1].map((k) => (1 - u) ** 2 * A[k] + 2 * u * (1 - u) * B[k] + u * u * C[k]);
  const out = []; let u = 0;
  for (const rad of [19, 26, 34, 43, 54, 67, 82]) {
    const last = out.at(-1);
    if (last) while (u < 1 && Math.hypot(at(u)[0] - last[0], at(u)[1] - last[1]) < last[2] + rad + 10) u += 0.001;
    out.push([...at(u), rad]);
  }
  return out;
})();
const pearl = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#p)"/><ellipse cx="${x - r * 0.32}" cy="${y - r * 0.36}" rx="${r * 0.24}" ry="${r * 0.17}" fill="#fff" opacity=".95" transform="rotate(-35 ${x - r * 0.32} ${y - r * 0.36})"/>`;
const DEFS = `<radialGradient id="p" cx="38%" cy="34%" r="72%"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".52" stop-color="#F6F1E8"/><stop offset=".84" stop-color="#DCD2C2"/><stop offset="1" stop-color="#C2B5A0"/></radialGradient>
  <linearGradient id="m" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1C7455"/><stop offset="1" stop-color="#10503A"/></linearGradient>
  <linearGradient id="z" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F3D27A"/><stop offset="1" stop-color="#C8963A"/></linearGradient>
  <radialGradient id="bg" cx="50%" cy="38%" r="75%"><stop offset="0" stop-color="#0F4634"/><stop offset="1" stop-color="#07291E"/></radialGradient>`;
const mark = (text) => `<path d="${MAP}" fill="url(#m)" stroke="url(#z)" stroke-width="22" stroke-linejoin="round"/>
  ${PEARLS.map((p) => pearl(...p)).join('')}
  ${text ? '<text x="560" y="322" font-family="M" font-weight="700" font-size="112" letter-spacing="5" text-anchor="middle" fill="#fff">SEDEF</text>' : ''}`;
const mono = `<path d="${MAP}" fill="none" stroke="#fff" stroke-width="30" stroke-linejoin="round"/>${PEARLS.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/>`).join('')}`;

const tmp = mkdtempSync(path.join(tmpdir(), 'sedef-'));
/** kvadrat n×n; karta zauzima udio k; bg = pozadina (inače providno) */
function draw(file, n, k, { text, bg, body } = {}) {
  const w = n * k, o = (n - w) / 2;
  const inner = body ?? `<g transform="translate(${o} ${o}) scale(${w / 930}) translate(15 15)">${mark(text)}</g>`;
  const html = `<!doctype html><meta charset="utf-8"><style>@font-face{font-family:M;src:url(${FONT})}html,body{margin:0;background:transparent}svg{display:block}</style>
    <svg width="${n}" height="${n}" viewBox="0 0 ${n} ${n}"><defs>${DEFS}</defs>${bg ? `<rect width="${n}" height="${n}" fill="url(#bg)"/>` : ''}${inner}</svg>`;
  const page = path.join(tmp, 'p.html'), shot = path.join(tmp, 'p.png');
  // Edge ne pravi prozor manji od ~500 px, pa se male slike crtaju u većem prozoru i izrežu
  const win = Math.max(n, 600);
  writeFileSync(page, html);
  execFileSync(EDGE, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1', `--user-data-dir=${path.join(tmp, 'prof')}`,
    '--default-background-color=00000000', '--virtual-time-budget=2000', `--window-size=${win},${win}`, `--screenshot=${shot}`, `file:///${page.replace(/\\/g, '/')}`], { stdio: 'ignore', timeout: 40000 });
  const src = PNG.sync.read(readFileSync(shot)), png = new PNG({ width: n, height: n });
  PNG.bitblt(src, png, 0, 0, n, n, 0, 0);
  if (!bg && png.data[3] !== 0) throw new Error(`STOP: ${file} nema providnu pozadinu`);
  const buf = PNG.sync.write(png); writeFileSync(path.join(OUT, file), buf); console.log('✓', file, `${(buf.length / 1024).toFixed(0)} KB`);
}
try {
  draw('logo-app.png', 1024, 0.8, { bg: true });
  draw('android-icon-foreground.png', 512, 0.58);
  draw('android-icon-background.png', 512, 1, { bg: true, body: ' ' });
  draw('android-icon-monochrome.png', 432, 1, { body: `<g transform="translate(95 95) scale(${242 / 930}) translate(15 15)">${mono}</g>` });
  draw('favicon.png', 48, 1);
} finally { try { rmSync(tmp, { recursive: true, force: true }); } catch { /* Edge još drži folder */ } }
