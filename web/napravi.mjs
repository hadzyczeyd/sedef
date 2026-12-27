// Pravi web stranicu (sedef.z-one.dev): web/src/index.html + podaci iz aplikacije → izlaz/web/
// Upotreba (iz korijena projekta):  node web/napravi.mjs
// Slike uzima iz izlaz/SEDEF-reklama (telefoni, mapa) i app/assets. Bez dodatnih paketa: Edge (headless) pravi webp, Node pakuje woff2.
import { spawn } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { brotliCompressSync, constants } from 'node:zlib';

const G = resolve(import.meta.dirname, '..'), OUT = join(G, 'izlaz/web'), RK = join(G, 'izlaz/SEDEF-reklama');
for (const d of ['img', 'font']) mkdirSync(join(OUT, d), { recursive: true });
const C = (f) => JSON.parse(readFileSync(join(G, 'app/src/content', f), 'utf8'));

// ---------- stranica ----------
const lessons = C('lessons.json').sort((a, b) => a.rank - b.rank), text = C('text/bs.json'), stats = C('stats.json'), ruta = C('ruta.json');
let n = stats.allahFreq; const udio = [+(100 * n / stats.quranWords).toFixed(1)];
lessons.forEach((l, i) => { n += l.freq; if ((i + 1) % 50 === 0) udio.push(+(100 * n / stats.quranWords).toFixed(1)); });
const pins = JSON.parse(readFileSync(join(G, 'app/src/components/BihMap.tsx'), 'utf8').match(/STAGE_PINS[^=]*= (\[[\s\S]*?\n\]);/)[1].replace(/,\s*\]$/, ']'));
const etape = ruta.filter((r) => r.type !== 'rest').map((r, i) => ({ ime: text.levels[i].name, mjesto: r.place, dar: r.prize, x: +((pins[i][0] + 20) / 9.4).toFixed(2), y: +((pins[i][1] + 20) / 9.4).toFixed(2) }));
if (etape.length !== 21 || pins.length !== 21 || udio.length !== 22) throw new Error('STOP: podaci o etapama');
const ex = lessons.flatMap((l) => l.examples).find((x) => x.id === 'F0006-E02');
const ZN = ['Njemu pripada', 'ono što', 'na', 'nebesa', 'i ono što', 'na', 'Zemlja'];
if (ex.words.length !== ZN.length) throw new Error('STOP: ajet');
const words = ex.words.map((w, i) => `<li><button class="word" type="button" aria-expanded="false" style="--s:${20 + i * 4}px"><span class="ar" lang="ar">${w.ar}</span><i></i><span class="bs">${ZN[i]}</span></button></li>`).join('');
const html = readFileSync(join(G, 'web/src/index.html'), 'utf8').replace('/*WORDS*/', words).replace('/*UDIO*/', JSON.stringify(udio)).replace('/*ETAPE*/', JSON.stringify(etape));
writeFileSync(join(OUT, 'index.html'), html);

// ---------- fontovi: ttf → woff2 (nepotrebni znakovi se isprazne) ----------
const TAGS = 'cmap head hhea hmtx maxp name OS/2 post cvt  fpgm glyf loca prep CFF  VORG EBDT EBLC gasp hdmx kern LTSH PCLT VDMX vhea vmtx BASE GDEF GPOS GSUB'.match(/.{4} ?/g).map((x) => x.slice(0, 4));
function woff2(src, dst, keep) {
  const b = readFileSync(src), T = {};
  for (let i = 0; i < b.readUInt16BE(4); i++) { const o = 12 + i * 16; T[b.toString('latin1', o, o + 4)] = b.subarray(b.readUInt32BE(o + 8), b.readUInt32BE(o + 8) + b.readUInt32BE(o + 12)); }
  delete T.DSIG;
  if (keep) {
    const long = T.head.readInt16BE(50), N = T.maxp.readUInt16BE(4), off = (g) => (long ? T.loca.readUInt32BE(g * 4) : T.loca.readUInt16BE(g * 2) * 2);
    const cm = T.cmap; let sub; for (let i = 0; i < cm.readUInt16BE(2); i++) { const s = cm.subarray(cm.readUInt32BE(8 + i * 8)); if (s.readUInt16BE(0) === 4) sub = s; }
    const seg = sub.readUInt16BE(6) / 2, gid = (c) => { for (let i = 0; i < seg; i++) if (c <= sub.readUInt16BE(14 + i * 2)) { const st = sub.readUInt16BE(16 + seg * 2 + i * 2); if (c < st) return 0; const d = sub.readUInt16BE(16 + seg * 4 + i * 2), rp = 16 + seg * 6 + i * 2, r = sub.readUInt16BE(rp); if (!r) return (c + d) & 65535; const g = sub.readUInt16BE(rp + r + (c - st) * 2); return g ? (g + d) & 65535 : 0; } return 0; };
    const use = new Set([0]), add = (g) => { if (use.has(g)) return; use.add(g); const a = off(g); if (off(g + 1) === a || T.glyf.readInt16BE(a) >= 0) return; let p = a + 10, f; do { f = T.glyf.readUInt16BE(p); add(T.glyf.readUInt16BE(p + 2)); p += 4 + (f & 1 ? 4 : 2) + (f & 8 ? 2 : f & 64 ? 4 : f & 128 ? 8 : 0); } while (f & 32); };
    for (const ch of keep) { const g = gid(ch.codePointAt(0)); if (!g) throw new Error(`STOP: font nema znak „${ch}“`); add(g); }
    const parts = []; let at = 0; const loca = Buffer.alloc((N + 1) * 4);
    for (let g = 0; g < N; g++) { loca.writeUInt32BE(at, g * 4); if (use.has(g)) { const d = T.glyf.subarray(off(g), off(g + 1)); parts.push(d, Buffer.alloc((4 - (d.length % 4)) % 4)); at += d.length + ((4 - (d.length % 4)) % 4); } }
    loca.writeUInt32BE(at, N * 4); T.glyf = Buffer.concat(parts); T.loca = loca; T.head = Buffer.from(T.head); T.head.writeInt16BE(1, 50);
  }
  const names = Object.keys(T).filter((t) => t !== 'loca').sort(); names.splice(names.indexOf('glyf') + 1, 0, 'loca');
  const b128 = (v) => { const r = [v & 127]; while ((v >>>= 7)) r.unshift((v & 127) | 128); return r; };
  const dir = Buffer.from(names.flatMap((t) => { const k = TAGS.indexOf(t); return [(k < 0 ? 63 : k) | (t === 'glyf' || t === 'loca' ? 192 : 0), ...(k < 0 ? Buffer.from(t, 'latin1') : []), ...b128(T[t].length)]; }));
  const data = brotliCompressSync(Buffer.concat(names.map((t) => T[t])), { params: { [constants.BROTLI_PARAM_MODE]: constants.BROTLI_MODE_FONT, [constants.BROTLI_PARAM_QUALITY]: 11 } });
  const h = Buffer.alloc(48), total = 48 + dir.length + data.length, pad = Buffer.alloc((4 - (total % 4)) % 4);
  h.write('wOF2', 0, 'latin1'); b.copy(h, 4, 0, 4); h.writeUInt32BE(total + pad.length, 8); h.writeUInt16BE(names.length, 12);
  h.writeUInt32BE(12 + 16 * names.length + names.reduce((s, t) => s + Math.ceil(T[t].length / 4) * 4, 0), 16); h.writeUInt32BE(data.length, 20); h.writeUInt16BE(1, 24);
  const out = Buffer.concat([h, dir, data, pad]); writeFileSync(join(OUT, 'font', dst), out); console.log('✓', dst, `${(out.length / 1024).toFixed(0)} KB`);
}
const F = join(G, 'app/node_modules/@expo-google-fonts');
const LAT = new Set([...Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i)), ...'čćžšđČĆŽŠĐäöüÄÖÜß„“”‚‘’–—…·•×©€']);
woff2(join(F, 'montserrat/500Medium/Montserrat_500Medium.ttf'), 'montserrat-500.woff2', LAT);
woff2(join(F, 'montserrat/700Bold/Montserrat_700Bold.ttf'), 'montserrat-700.woff2', LAT);
woff2(join(F, 'amiri-quran/400Regular/AmiriQuran_400Regular.ttf'), 'amiri-quran.woff2');

// ---------- slike ----------
copyFileSync(join(RK, '1-logo/ikonica-aplikacije.svg'), join(OUT, 'img/ikonica.svg'));
for (const x of ['mestve', 'nanule', 'kundure', 'opanci', 'cizme', 'jemenije']) copyFileSync(join(RK, `4-ukrasi/obuca/${x}.svg`), join(OUT, `img/${x}.svg`));
// jedan motiv ćilima za ponavljanje
const kil = readFileSync(join(RK, '4-ukrasi/cilim-traka-zlatna.svg'), 'utf8'); const g1 = kil.match(/<g [\s\S]*?<\/g>/)[0];
writeFileSync(join(OUT, 'img/cilim.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-230 -140 1978 1667" width="198" height="167"><rect x="-230" y="-140" width="1978" height="1667" fill="#134E3A"/>${g1}</svg>`);

const prof = mkdtempSync(join(tmpdir(), 'sedef-w-'));
const proc = spawn('C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe', ['--headless=new', '--remote-debugging-port=9361', `--user-data-dir=${prof}`, '--no-first-run', 'about:blank'], { stdio: 'ignore' });
try {
  let t; for (let i = 0; i < 60 && !t; i++) { await new Promise((r) => setTimeout(r, 200)); try { t = (await (await fetch('http://127.0.0.1:9361/json')).json()).find((x) => x.type === 'page'); } catch { /* */ } }
  const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => { ws.onopen = r; });
  let id = 0; const wait = new Map(); ws.onmessage = (e) => { const m = JSON.parse(e.data); wait.get(m.id)?.(m); };
  const js = (expression) => new Promise((r, j) => { wait.set(++id, (m) => (m.result?.exceptionDetails || m.error ? j(new Error(JSON.stringify(m).slice(0, 400))) : r(m.result.result.value))); ws.send(JSON.stringify({ id, method: 'Runtime.evaluate', params: { expression, awaitPromise: true, returnByValue: true } })); });
  const url = (f) => `data:image/png;base64,${readFileSync(f).toString('base64')}`;
  const img = async (src, dst, w, type = 'image/webp', q = 0.86) => {
    const r = await js(`(async()=>{const i=new Image();i.src=${JSON.stringify(url(src))};await i.decode();const c=document.createElement('canvas');c.width=${w};c.height=Math.round(i.height*${w}/i.width);const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(i,0,0,c.width,c.height);return c.toDataURL('${type}',${q})+'|'+c.height})()`);
    const [d, h] = r.split('|'); const buf = Buffer.from(d.split(',')[1], 'base64'); writeFileSync(join(OUT, 'img', dst), buf); console.log('✓', dst, `${w}×${h}`, `${(buf.length / 1024).toFixed(0)} KB`);
  };
  await img(join(RK, '3-telefoni/telefon-2-rijec-u-ajetu.png'), 'telefon-ajet.webp', 640);
  await img(join(RK, '3-telefoni/telefon-3-vjezba.png'), 'telefon-vjezba.webp', 640);
  await img(join(RK, '3-telefoni/telefon-6-moje-rijeci.png'), 'telefon-rijeci.webp', 640);
  await img(join(RK, '4-ukrasi/mapa-puta.png'), 'mapa.webp', 1000);
  await img(join(G, 'app/assets/images/logo-mark.png'), 'znak.webp', 140);
  await img(join(G, 'app/assets/images/logo-lockup.png'), 'logo.webp', 480);
  await img(join(RK, '1-logo/ikonica-aplikacije.png'), 'ikonica-180.png', 180, 'image/png');
  // slika za dijeljenje linka
  const r = await js(`(async()=>{const L=async s=>{const i=new Image();i.src=s;await i.decode();return i};const f=new FontFace('M','url(data:font/ttf;base64,${readFileSync(join(F, 'montserrat/700Bold/Montserrat_700Bold.ttf')).toString('base64')})');document.fonts.add(await f.load());
    const c=document.createElement('canvas');c.width=1200;c.height=630;const x=c.getContext('2d');const g=x.createRadialGradient(330,120,40,420,200,1000);g.addColorStop(0,'#1C7455');g.addColorStop(.5,'#134E3A');g.addColorStop(1,'#0B3024');x.fillStyle=g;x.fillRect(0,0,1200,630);x.imageSmoothingQuality='high';
    x.drawImage(await L(${JSON.stringify(url(join(G, 'app/assets/images/logo-lockup.png')))}),64,48,220,220);const p=await L(${JSON.stringify(url(join(RK, '3-telefoni/telefon-2-rijec-u-ajetu.png')))});x.drawImage(p,820,64,330,330*p.height/p.width);
    x.fillStyle='#FFFDF7';x.font='700 76px M';x.fillText('Nauči najčešće',64,390);x.fillText('riječi Kurana',64,474);x.fillStyle='#E2BF6E';x.font='700 29px M';x.fillText('1.050 arapskih riječi, na bosanskom',64,540);return c.toDataURL('image/jpeg',.88)})()`);
  writeFileSync(join(OUT, 'img/dijeljenje.jpg'), Buffer.from(r.split(',')[1], 'base64')); console.log('✓ dijeljenje.jpg');
  ws.close();
} finally { proc.kill(); await new Promise((r) => setTimeout(r, 800)); try { rmSync(prof, { recursive: true, force: true }); } catch { /* */ } }
