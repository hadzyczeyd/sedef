// Primjer: logo u smaragdnoj boji umjesto plave (zlato i biseri ostaju). Samo plavi pikseli mijenjaju nijansu.
// Pokretanje:  node content/bs/logo-green.mjs  → docs/mockups/zeleni-*.png (originali se ne diraju)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const { PNG } = createRequire(path.join(ROOT, 'app/package.json'))('pngjs');

const HUE = 158; // smaragd (#165B43 ≈ 158°)
function rgb2hsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2;
  if (mx === mn) return [0, 0, l];
  const d = mx - mn, s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
  const h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, s, l];
}
function hsl2rgb(h, s, l) {
  const k = (n) => (n + h / 30) % 12, a = s * Math.min(l, 1 - l);
  const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return [f(0), f(8), f(4)].map((v) => Math.round(v * 255));
}

// 1 = svijetli smaragd, 2 = tamni smaragd kao gornja traka aplikacije (#134E3A)
const VARIANT = process.argv[2] === '2' ? { s: 0.8, l: 0.66, tag: 'tamni' } : { s: 0.85, l: 0.92, tag: 'zeleni' };
// `--apply`: tamni smaragd (izbor autora 8.12.2026.) upisuje se pravo u app/assets/images
// (plavi original ostaje u logo-original.png i u gitu)
const APPLY = process.argv.includes('--apply');
for (const name of ['splash-icon', 'logo-mark', 'logo-lockup', 'logo-app', 'icon', 'android-icon-foreground', 'favicon']) {
  const src = path.join(ROOT, `app/assets/images/${name}.png`);
  if (!fs.existsSync(src)) continue;
  const png = PNG.sync.read(fs.readFileSync(src));
  const d = png.data;
  let n = 0;
  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] === 0) continue;
    const [h, s, l] = rgb2hsl(d[i], d[i + 1], d[i + 2]);
    // plava (i plavkasti prelazi); zlato (~45°) i bijelo (s≈0) ostaju
    // biseri imaju svijetlu plavkastu sjenu (l > 0,62): ostaju netaknuti
    if (h >= 195 && h <= 265 && s > 0.12 && l < 0.62) {
      const [r, g, b] = hsl2rgb(HUE, Math.min(1, s * VARIANT.s), l * VARIANT.l);
      d[i] = r; d[i + 1] = g; d[i + 2] = b; n++;
    }
  }
  const out = APPLY ? src : path.join(ROOT, `docs/mockups/${VARIANT.tag}-${name}.png`);
  fs.writeFileSync(out, PNG.sync.write(png));
  console.log(`${name}: ${n} piksela → ${path.relative(ROOT, out)}`);
}
