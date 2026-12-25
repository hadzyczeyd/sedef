// Logo „MERDŽAN“ (naziv aplikacije od 25.12.2026): autorova karta s biserima (logo-mark.png, bez teksta) i naziv
// upisan na karti. Crtež se ne mijenja. Ikonica na telefonu je samo karta, jer naziv stoji ispod nje.
// Pokretanje (iz korijena projekta):  node content/bs/logo-merdzan.mjs
// Ulaz: app/assets/images/logo-mark.png (icon-bs.mjs → logo-green.mjs 2 --apply). Crta Edge (headless), bez dodatnih paketa.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const OUT = path.join(ROOT, 'app/assets/images');
const { PNG } = createRequire(path.join(ROOT, 'app/package.json'))('pngjs');
const EDGE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const b64 = (f) => readFileSync(path.join(ROOT, f)).toString('base64');
const MARK = `data:image/png;base64,${b64('app/assets/images/logo-mark.png')}`;
const FONT = `data:font/ttf;base64,${b64('app/node_modules/@expo-google-fonts/montserrat/700Bold/Montserrat_700Bold.ttf')}`;

const tmp = mkdtempSync(path.join(tmpdir(), 'merdzan-'));
/** kvadrat n×n; karta zauzima udio k; `text` = naziv na karti; `bg` = pozadina (inače providno) */
function draw(files, n, k, { text = false, bg, pearl = false } = {}) {
  const w = n * k; const o = (n - w) / 2;
  // naziv: sredina slobodnog polja desno od bisera (koordinate u kartici 900×900)
  // biser: najveći biser s karte (sredina 562,552; r 52), izrezan u krug; tanka sjena uz rub da se vidi i na bijelom
  const pearlSvg = `<defs><clipPath id="c"><circle cx="80" cy="80" r="77"/></clipPath>
    <radialGradient id="g" cx="46%" cy="42%" r="60%"><stop offset=".62" stop-color="#4A4136" stop-opacity="0"/><stop offset="1" stop-color="#4A4136" stop-opacity=".5"/></radialGradient></defs>
    <g clip-path="url(#c)"><image href="${MARK}" width="900" height="900" transform="translate(80 80) scale(1.51) translate(-562 -552)"/></g>
    <circle cx="80" cy="80" r="77" fill="url(#g)"/><circle cx="80" cy="80" r="76.5" fill="none" stroke="#7D7364" stroke-width="3"/>`;
  const html = `<!doctype html><meta charset="utf-8"><style>
    @font-face{font-family:M;src:url(${FONT})} html,body{margin:0;background:${bg ?? 'transparent'}}
    svg{display:block}</style>
    <svg width="${n}" height="${n}" viewBox="0 0 ${n} ${n}">${pearl ? pearlSvg + '</svg>' : `<g transform="translate(${o} ${o}) scale(${w / 900})">
    <image href="${MARK}" width="900" height="900"/>
    ${text ? '<text x="556" y="238" font-family="M" font-weight="700" font-size="82" letter-spacing="2" text-anchor="middle" fill="#fff">MERDŽAN</text>' : ''}
    </g></svg>`}`;
  const page = path.join(tmp, 'p.html'); const shot = path.join(tmp, 'p.png');
  writeFileSync(page, html);
  execFileSync(EDGE, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1', `--user-data-dir=${path.join(tmp, 'prof')}`,
    '--default-background-color=00000000', '--virtual-time-budget=3000', `--window-size=${n},${n}`, `--screenshot=${shot}`, `file:///${page.replace(/\\/g, '/')}`], { stdio: 'ignore', timeout: 40000 });
  const buf = readFileSync(shot); const png = PNG.sync.read(buf);
  if (png.width !== n || png.height !== n) throw new Error(`STOP: ${files[0]} je ${png.width}×${png.height}, treba ${n}×${n}`);
  if (!bg && png.data[3] !== 0) throw new Error(`STOP: ${files[0]} nema providnu pozadinu`);
  for (const f of files) { writeFileSync(path.join(OUT, f), buf); console.log('✓', f, `${(buf.length / 1024).toFixed(0)} KB`); }
}
try {
  draw(['logo-lockup.png'], 900, 1, { text: true });
  draw(['splash-icon.png'], 1024, 0.9, { text: true });
  draw(['logo-app.png', 'icon.png'], 1024, 0.9, { bg: '#FFFFFF' });
  draw(['android-icon-foreground.png'], 512, 0.62);
  draw(['pearl.png'], 160, 1, { pearl: true });
} finally { try { rmSync(tmp, { recursive: true, force: true }); } catch { /* Edge još drži folder */ } }
