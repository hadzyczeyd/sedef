// Ikonice, splash i logo iz korisnikovog loga (karta BiH s biserima), bez mijenjanja crteža.
// Ulaz: docs/bs/logo/logo-bosna-original.webp (bez teksta), docs/bs/logo/logo-varijanta-A.png (s tekstom „KURAN riječ po riječ“).
// Bijela pozadina oko karte postaje providna (flood fill od ruba slike — biseri unutar karte ostaju bijeli).
// Crtanje radi Edge (headless) preko Chrome DevTools Protocola, bez dodatnih paketa.
// Pokretanje (iz korijena projekta):  node content/bs/icon-bs.mjs [folder za pregled]
import { spawn } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync, rmSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const OUT = path.join(ROOT, 'app', 'assets', 'images');
const PREVIEW = process.argv[2];
const EDGE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const PORT = 9334;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const dataUrl = (f, type) => `data:${type};base64,${readFileSync(path.join(ROOT, f)).toString('base64')}`;

async function launch() {
  const prof = mkdtempSync(path.join(tmpdir(), 'kuran-edge-'));
  const proc = spawn(EDGE, ['--headless=new', `--remote-debugging-port=${PORT}`, `--user-data-dir=${prof}`, '--no-first-run', 'about:blank'], { stdio: 'ignore' });
  let target;
  for (let i = 0; i < 50 && !target; i++) {
    await sleep(200);
    try { target = (await (await fetch(`http://127.0.0.1:${PORT}/json`)).json()).find((t) => t.type === 'page'); } catch { /* pali se */ }
  }
  if (!target) throw new Error('Edge se nije pokrenuo');
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
  let id = 0; const wait = new Map();
  ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id && wait.has(m.id)) { wait.get(m.id)(m); wait.delete(m.id); } };
  const send = (method, params = {}) => new Promise((r, j) => { const n = ++id; wait.set(n, (m) => (m.error ? j(new Error(m.error.message)) : r(m.result))); ws.send(JSON.stringify({ id: n, method, params })); });
  return { send, close: () => { try { ws.close(); } catch { /* */ } proc.kill(); setTimeout(() => { try { rmSync(prof, { recursive: true, force: true }); } catch { /* */ } }, 1500); } };
}

// kod koji se izvršava u Edgeu: vrati PNG-ove kao data URL-ove
const PAGE = (plain, text) => `(async () => {
  const load = (src) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.src = src; });
  // bijela pozadina → providno: flood fill od ruba (prag), pa mekani rub
  function cutout(img) {
    const w = img.width, h = img.height, c = new OffscreenCanvas(w, h), x = c.getContext('2d');
    x.drawImage(img, 0, 0); const d = x.getImageData(0, 0, w, h), p = d.data;
    const light = (i) => Math.min(p[i], p[i + 1], p[i + 2]);
    const bg = new Uint8Array(w * h), st = [];
    for (let i = 0; i < w; i++) st.push(i, (h - 1) * w + i); for (let j = 0; j < h; j++) st.push(j * w, j * w + w - 1);
    while (st.length) { const k = st.pop(); if (bg[k] || light(k * 4) < 214) continue; bg[k] = 1; const xx = k % w, yy = (k - xx) / w;
      if (xx > 0) st.push(k - 1); if (xx < w - 1) st.push(k + 1); if (yy > 0) st.push(k - w); if (yy < h - 1) st.push(k + w); }
    let x0 = w, y0 = h, x1 = 0, y1 = 0;
    for (let k = 0; k < w * h; k++) {
      if (bg[k]) { p[k * 4 + 3] = 0; continue; }
      // piksel uz pozadinu: providnost prema svjetlini (glatki rub)
      const xx = k % w, yy = (k - xx) / w;
      if ((xx > 0 && bg[k - 1]) || (xx < w - 1 && bg[k + 1]) || (yy > 0 && bg[k - w]) || (yy < h - 1 && bg[k + w])) p[k * 4 + 3] = Math.min(255, Math.round((255 - light(k * 4)) * 3.2));
      if (xx < x0) x0 = xx; if (xx > x1) x1 = xx; if (yy < y0) y0 = yy; if (yy > y1) y1 = yy;
    }
    x.putImageData(d, 0, 0);
    const out = new OffscreenCanvas(x1 - x0 + 1, y1 - y0 + 1); out.getContext('2d').drawImage(c, x0, y0, out.width, out.height, 0, 0, out.width, out.height);
    return out;
  }
  const toUrl = async (cv) => { const b = await cv.convertToBlob({ type: 'image/png' }); return await new Promise((r) => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(b); }); };
  // kvadrat dimenzije n, slika zauzima udio k (po dužoj strani), opciono pozadina i jednobojna silueta
  const square = (src, n, k, bgColor, mono) => {
    const c = new OffscreenCanvas(n, n), x = c.getContext('2d');
    if (bgColor) { x.fillStyle = bgColor; x.fillRect(0, 0, n, n); }
    const s = (n * k) / Math.max(src.width, src.height), w = src.width * s, h = src.height * s;
    if (mono) { const t = new OffscreenCanvas(n, n), tx = t.getContext('2d'); tx.drawImage(src, (n - w) / 2, (n - h) / 2, w, h); tx.globalCompositeOperation = 'source-in'; tx.fillStyle = '#FFFFFF'; tx.fillRect(0, 0, n, n); x.drawImage(t, 0, 0); }
    else x.drawImage(src, (n - w) / 2, (n - h) / 2, w, h);
    return c;
  };
  const fit = (src, maxW) => { const s = Math.min(1, maxW / src.width), c = new OffscreenCanvas(Math.round(src.width * s), Math.round(src.height * s)); c.getContext('2d').drawImage(src, 0, 0, c.width, c.height); return c; };
  const mark = cutout(await load(${JSON.stringify(plain)}));
  const lock = cutout(await load(${JSON.stringify(text)}));
  return {
    size: { mark: [mark.width, mark.height], lock: [lock.width, lock.height] },
    'logo-mark.png': await toUrl(fit(mark, 900)),
    'logo-lockup.png': await toUrl(fit(lock, 900)),
    'logo-original.png': await toUrl(fit(lock, 1254)),
    'splash-icon.png': await toUrl(square(lock, 1024, 0.9)),
    'logo-app.png': await toUrl(square(lock, 1024, 0.9, '#FFFFFF')),
    'icon.png': await toUrl(square(lock, 1024, 0.9, '#FFFFFF')),
    'android-icon-foreground.png': await toUrl(square(lock, 512, 0.62)),
    'android-icon-background.png': await toUrl(square(lock, 512, 0, '#FFFFFF')),
    'android-icon-monochrome.png': await toUrl(square(mark, 432, 0.62, null, true)),
    'favicon.png': await toUrl(square(mark, 48, 0.96, '#FFFFFF')),
    'pregled-ikonica-bez-teksta.png': await toUrl(square(mark, 512, 0.62, '#FFFFFF')),
  };
})()`;

const { send, close } = await launch();
try {
  const plain = dataUrl('docs/bs/logo/logo-bosna-original.webp', 'image/webp');
  const text = dataUrl('docs/bs/logo/logo-varijanta-A.png', 'image/png');
  const r = await send('Runtime.evaluate', { expression: PAGE(plain, text), awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 400));
  const v = r.result.value;
  console.log('karta bez teksta', v.size.mark.join('×'), '· s tekstom', v.size.lock.join('×'));
  if (PREVIEW) mkdirSync(PREVIEW, { recursive: true });
  for (const [f, u] of Object.entries(v)) {
    if (f === 'size') continue;
    const buf = Buffer.from(u.split(',')[1], 'base64');
    const dir = f.startsWith('pregled-') ? (PREVIEW ?? path.join(ROOT, 'docs', 'bs', 'logo')) : OUT;
    writeFileSync(path.join(dir, f), buf);
    if (PREVIEW && !f.startsWith('pregled-')) writeFileSync(path.join(PREVIEW, f), buf);
    console.log('✓', f, `${(buf.length / 1024).toFixed(0)} KB`);
  }
} finally { close(); }
