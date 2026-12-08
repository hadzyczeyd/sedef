// Obris BiH za „Mapu putovanja“: iz alfa-kanala loga (app/assets/images/logo-mark.png, 900×900) →
// vanjska kontura (Moore tracing) → pojednostavljena (Douglas-Peucker) → SVG path u koordinatama 0–900.
// Pokretanje (iz korijena projekta):  node content/bs/bih-outline.mjs
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const require = createRequire(path.join(ROOT, 'app/package.json'));
const { PNG } = require('pngjs');

const png = PNG.sync.read(fs.readFileSync(path.join(ROOT, 'app/assets/images/logo-mark.png')));
const { width: W, height: H, data } = png;
const STEP = 2; // mreža 2 px
const gw = Math.floor(W / STEP), gh = Math.floor(H / STEP);
const on = (x, y) => x >= 0 && y >= 0 && x < gw && y < gh && data[((y * STEP) * W + x * STEP) * 4 + 3] > 128;

// prvi piksel odozgo-lijevo = na vanjskoj ivici najvećeg oblika
let sx = -1, sy = -1;
outer: for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) if (on(x, y)) { sx = x; sy = y; break outer; }
if (sx < 0) throw new Error('prazna slika');

// Moore-neighbor tracing (smjer kazaljke)
const DIRS = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
const pts = [[sx, sy]];
let cx = sx, cy = sy, back = 4; // došli smo „s lijeva“
for (let guard = 0; guard < gw * gh; guard++) {
  let found = false;
  for (let i = 0; i < 8; i++) {
    const d = (back + 1 + i) % 8;
    const nx = cx + DIRS[d][0], ny = cy + DIRS[d][1];
    if (on(nx, ny)) { back = (d + 4) % 8; cx = nx; cy = ny; found = true; break; }
  }
  if (!found) break;
  if (cx === sx && cy === sy) break;
  pts.push([cx, cy]);
}

// Douglas-Peucker
function dp(p, eps) {
  if (p.length < 3) return p;
  const [a, b] = [p[0], p[p.length - 1]];
  const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1;
  let mi = 0, md = 0;
  for (let i = 1; i < p.length - 1; i++) {
    const d = Math.abs(dy * p[i][0] - dx * p[i][1] + b[0] * a[1] - b[1] * a[0]) / len;
    if (d > md) { md = d; mi = i; }
  }
  if (md <= eps) return [a, b];
  return [...dp(p.slice(0, mi + 1), eps).slice(0, -1), ...dp(p.slice(mi), eps)];
}
// zatvorena kontura: podijeli na dva dijela kod najudaljenije tačke
let far = 0, fd = 0;
pts.forEach(([x, y], i) => { const d = Math.hypot(x - sx, y - sy); if (d > fd) { fd = d; far = i; } });
const simple = [...dp(pts.slice(0, far + 1), 0.9).slice(0, -1), ...dp([...pts.slice(far), pts[0]], 0.9).slice(0, -1)];

const d = 'M' + simple.map(([x, y]) => `${x * STEP},${y * STEP}`).join(' L') + ' Z';
fs.writeFileSync(path.join(ROOT, 'app/src/content/bih-outline.json'), JSON.stringify({ viewBox: [0, 0, W, H], d }));
console.log(`kontura ${pts.length} → ${simple.length} tačaka, ${d.length} znakova → app/src/content/bih-outline.json`);
