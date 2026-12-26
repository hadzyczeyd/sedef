// Slike za Google Play, bez dodatnih paketa: Edge (headless) + Chrome DevTools Protocol preko ugrađenog WebSocketa (Node ≥ 22).
// Upotreba:  node shoot.mjs graphics            → ikonica-512.png, feature-1024x500.png
//            node shoot.mjs screens <state.json> → screen-*.png (1080×1920) iz web verzije na http://localhost:8083
import { spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(HERE, '..');
mkdirSync(OUT, { recursive: true });
const EDGE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const PORT = 9333;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function launch() {
  const prof = mkdtempSync(join(tmpdir(), 'sedef-edge-'));
  const proc = spawn(EDGE, ['--headless=new', `--remote-debugging-port=${PORT}`, `--user-data-dir=${prof}`, '--no-first-run',
    '--allow-file-access-from-files', '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' });
  let target;
  for (let i = 0; i < 50 && !target; i++) {
    await sleep(200);
    try { target = (await (await fetch(`http://127.0.0.1:${PORT}/json`)).json()).find((t) => t.type === 'page'); } catch { /* još se pali */ }
  }
  if (!target) throw new Error('Edge se nije pokrenuo');
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
  let id = 0; const wait = new Map();
  ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id && wait.has(m.id)) { wait.get(m.id)(m); wait.delete(m.id); } };
  const send = (method, params = {}) => new Promise((r, j) => {
    const n = ++id; wait.set(n, (m) => (m.error ? j(new Error(`${method}: ${m.error.message}`)) : r(m.result)));
    ws.send(JSON.stringify({ id: n, method, params }));
  });
  const close = () => { try { ws.close(); } catch { /* */ } proc.kill(); setTimeout(() => { try { rmSync(prof, { recursive: true, force: true }); } catch { /* */ } }, 1500); };
  return { send, close };
}

async function shot(send, file, w, h, dpr) {
  const { data } = await send('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: 0, width: w, height: h, scale: 1 }, captureBeyondViewport: false });
  writeFileSync(join(OUT, file), Buffer.from(data, 'base64'));
  console.log('✓', file, `${w * dpr}×${h * dpr}`);
}

const evaluate = async (send, expression) => (await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })).result?.value;

async function graphics() {
  const { send, close } = await launch();
  try {
    await send('Page.enable');
    const promo = JSON.parse(readFileSync(join(HERE, 'promo.json'), 'utf8')).map((x, i) => [`promo.html?i=${i}`, `play-${i + 1}.png`, 1080, 1920]);
    for (const [html, file, w, h] of [['icon.html', 'ikonica-512.png', 512, 512], ['feature.html', 'feature-1024x500.png', 1024, 500], ...promo]) {
      await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false });
      const [name, query] = html.split('?');
      await send('Page.navigate', { url: pathToFileURL(join(HERE, name)).href + (query ? `?${query}` : '') });
      await sleep(1500);
      await shot(send, file, w, h, 1);
    }
  } finally { close(); }
}

// klik na zadnje dugme (role=button) čiji tekst sadrži `text`
const clickJs = (text) => `(() => { const b = [...document.querySelectorAll('[role=button]')].filter(e => e.innerText && e.innerText.includes(${JSON.stringify(text)})); const e = b[b.length - 1]; if (!e) return false; e.click(); return true; })()`;

async function screens(stateFile, only) {
  const state = JSON.parse(readFileSync(stateFile, 'utf8'));
  // drugi argument: samo slike čije ime sadrži taj tekst
  const plan = JSON.parse(readFileSync(join(HERE, 'screens.json'), 'utf8')).filter((x) => !only || x.file.includes(only));
  const { send, close } = await launch();
  const W = 360, H = 640, DPR = 3;
  try {
    await send('Page.enable');
    await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: DPR, mobile: true });
    await send('Page.navigate', { url: 'http://localhost:8083/' });
    await sleep(4000);
    await evaluate(send, `(() => { localStorage.clear(); for (const [k, v] of Object.entries(${JSON.stringify(state)})) localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v)); return true; })()`);
    for (const s of plan) {
      await send('Page.navigate', { url: `http://localhost:8083${s.path}` });
      // čeka dok ekran za učitavanje (slika „SEDEF“) ne nestane
      for (let i = 0; i < 60; i++) {
        await sleep(500);
        const ready = await evaluate(send, `!document.querySelector('[aria-label="SEDEF"]') && document.body.innerText.length > 40`);
        if (ready) break;
      }
      await sleep(s.wait ?? 1500);
      for (const step of s.steps ?? []) {
        if (step.click) { const ok = await evaluate(send, clickJs(step.click)); if (!ok) console.log('  ! nema dugmeta:', step.click); }
        if (step.js) await evaluate(send, step.js);
        // pravi dodir (miš) u sredinu elementa koji vrati izraz `tap`
        if (step.tap || step.at) {
          const r = step.at ? { x: step.at[0], y: step.at[1] } : await evaluate(send, `(() => { const e = ${step.tap}; if (!e) return null; const b = e.getBoundingClientRect(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; })()`);
          if (!r) console.log('  ! nema elementa za dodir');
          else for (const type of ['mousePressed', 'mouseReleased']) await send('Input.dispatchMouseEvent', { type, x: r.x, y: r.y, button: 'left', clickCount: 1 });
        }
        await sleep(step.wait ?? 900);
      }
      await shot(send, s.file, W, H, DPR);
    }
  } finally { close(); }
}

const [mode, arg, only] = process.argv.slice(2);
if (mode === 'graphics') await graphics();
else if (mode === 'screens') await screens(resolve(arg), only);
else console.log('node shoot.mjs graphics | screens <state.json>');
