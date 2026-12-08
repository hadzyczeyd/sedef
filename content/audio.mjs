// Zvuk — JEDAN izvor za cijelu aplikaciju.
//
// Izvor: Hugging Face dataset zaibihassan/Quranic-Word-By-Word-Audio-Data, stil "muallim"
// (sporo, nastavno učenje; Apache 2.0, smije se čuvati offline).
//
// Svaki dio ajeta koji se koristi u primjerima postaje JEDAN audio fajl: snimci riječi jedan za drugim,
// s kratkom tišinom između. Primjeri iz istog ajeta koji se preklapaju dijele isti fajl (bez duplih snimaka).
// Uz fajl se pamti gdje počinje svaka riječ, pa aplikacija:
//   - za primjer pušta njegov dio fajla (bez pauza) i ističe riječ koja se čuje,
//   - za jednu riječ pušta samo njen dio fajla.
//
// Format: Opus u WebM (govorni kodek, ~3x manji od AAC-a za istu kvalitetu; Android i web ga puštaju).
//
// 1. preuzmi .opus za svaku riječ (keš: content/cache/opus; HF dozvoljava 3000 zahtjeva / 5 min)
// 2. dekodiraj u PCM 16 kHz mono (keš: content/cache/pcm)
// 3. spoji riječi svakog dijela ajeta i kodiraj u .webm (Opus)
//
// Ulaz:  app/src/content/lessons.json (pravi ga build.mjs)
// Izlaz: app/assets/audio/v/<hash>.webm  +  app/src/content/wordAudio.ts
//
// Njemačka verzija koristi iste primjere kao engleska, pa su fajlovi kopirani iz "C:\arabic app" (ne treba ih praviti ponovo).
// Pokretanje (iz korijena projekta):  node content/audio.mjs

import { execFile, spawn } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

import ffmpeg from 'ffmpeg-static';

const run = promisify(execFile);
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CACHE = path.join(ROOT, 'content', 'cache', 'opus');
const PCM = path.join(ROOT, 'content', 'cache', 'pcm');
const OUT = path.join(ROOT, 'app', 'assets', 'audio', 'v');
const BASE = 'https://huggingface.co/datasets/zaibihassan/Quranic-Word-By-Word-Audio-Data/resolve/main/muallim';
const RATE = 16000;          // Hz, kao izvor
const LEAD = 0.1;            // s tišine prije svake riječi
const TAIL = 0.14;           // s tišine poslije svake riječi
const BITRATE = '16k';       // Opus VBR; za govor/učenje na 16 kHz dovoljno
const CONCURRENCY = 4;

for (const d of [CACHE, PCM, OUT]) fs.mkdirSync(d, { recursive: true });

const lessons = JSON.parse(fs.readFileSync(path.join(ROOT, 'app', 'src', 'content', 'lessons.json'), 'utf8'));
const name = (loc) => loc.split(':').map((n) => n.padStart(3, '0')).join('_');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const pool = async (items, n, fn) => {
  const q = [...items];
  await Promise.all(Array.from({ length: n }, async () => { while (q.length) await fn(q.shift()); }));
};
const wordNo = (loc) => Number(loc.split(':')[2]);
const verseOf = (loc) => loc.split(':').slice(0, 2).join(':');

// primjeri (fragmenti) — ključ = prva i zadnja riječ (riječi fragmenta su uzastopne)
const fragments = new Map();
for (const l of lessons) for (const e of l.examples) {
  const locs = e.words.map((w) => w.loc);
  fragments.set(`${locs[0]}-${locs.at(-1)}`, locs);
}
const locs = [...new Set([...fragments.values()].flat())];
console.log(`Primjera: ${fragments.size}; riječi: ${locs.length}`);

// 1. preuzimanje
let pauseUntil = 0;
async function download(loc) {
  const f = path.join(CACHE, `${name(loc)}.opus`);
  if (fs.existsSync(f) && fs.statSync(f).size > 0) return f;
  const url = `${BASE}/${name(loc).slice(0, 3)}/${name(loc)}.opus`;
  for (let attempt = 0; attempt < 10; attempt++) {
    if (Date.now() < pauseUntil) await sleep(pauseUntil - Date.now());
    const res = await fetch(url).catch(() => null);
    if (res?.status === 404) return null;
    if (res?.status === 429) {
      const t = Number(/t=(\d+)/.exec(res.headers.get('ratelimit') ?? '')?.[1] ?? 60);
      if (Date.now() >= pauseUntil) console.log(`  HF ograničenje: pauza ${t + 2} s`);
      pauseUntil = Math.max(pauseUntil, Date.now() + (t + 2) * 1000);
      attempt--; // čekanje na ograničenje se ne broji kao neuspjeh
      continue;
    }
    if (!res || res.status >= 500) { await sleep(5000 * (attempt + 1)); continue; }
    if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
    fs.writeFileSync(f, Buffer.from(await res.arrayBuffer()));
    return f;
  }
  return null;
}
const missing = new Set();
await pool(locs, CONCURRENCY, async (loc) => { if (!(await download(loc))) missing.add(loc); });
if (missing.size) console.warn(`  ! bez snimka (${missing.size}): ${[...missing].slice(0, 20).join(', ')}`);

// 2. PCM (s16le, 16 kHz, mono)
let dec = 0;
await pool(locs.filter((l) => !missing.has(l)), 6, async (loc) => {
  const dst = path.join(PCM, `${name(loc)}.raw`);
  if (!fs.existsSync(dst)) {
    await run(ffmpeg, ['-y', '-loglevel', 'error', '-i', path.join(CACHE, `${name(loc)}.opus`), '-ac', '1', '-ar', String(RATE), '-f', 's16le', dst]);
  }
  if (++dec % 2000 === 0) console.log(`  dekodirano ${dec}/${locs.length}`);
});

// 3. dijelovi ajeta: primjeri istog ajeta koji se preklapaju ili dodiruju spajaju se u jedan dio
const byVerse = new Map(); // "s:a" -> [[od, do], ...] (redni brojevi riječi)
for (const fl of fragments.values()) {
  const v = verseOf(fl[0]);
  if (!byVerse.has(v)) byVerse.set(v, []);
  byVerse.get(v).push([wordNo(fl[0]), wordNo(fl.at(-1))]);
}
const segments = []; // { verse, lo, hi }
for (const [verse, ranges] of byVerse) {
  ranges.sort((a, b) => a[0] - b[0]);
  let [lo, hi] = ranges[0];
  for (const [a, b] of ranges.slice(1)) {
    if (a <= hi + 1) hi = Math.max(hi, b);
    else { segments.push({ verse, lo, hi }); [lo, hi] = [a, b]; }
  }
  segments.push({ verse, lo, hi });
}

const silence = (s) => Buffer.alloc(Math.round(s * RATE) * 2);
const ms = (bytes) => Math.round((bytes / 2 / RATE) * 1000);
const encode = (pcm, dst) => new Promise((resolve, reject) => {
  const p = spawn(ffmpeg, ['-y', '-loglevel', 'error', '-f', 's16le', '-ar', String(RATE), '-ac', '1', '-i', 'pipe:0',
    '-c:a', 'libopus', '-b:a', BITRATE, '-vbr', 'on', '-application', 'audio', '-frame_duration', '20', '-f', 'webm', dst]);
  p.on('error', reject);
  p.on('close', (c) => (c === 0 ? resolve() : reject(new Error(`ffmpeg ${c}: ${dst}`))));
  p.stdin.end(pcm);
});

const timing = new Map(); // loc -> { file(hash), start, end }
const hashes = new Set();
let enc = 0;
await pool(segments, 6, async (sg) => {
  const parts = [];
  let len = 0;
  const words = [];
  for (let w = sg.lo; w <= sg.hi; w++) {
    const loc = `${sg.verse}:${w}`;
    if (missing.has(loc) || !fs.existsSync(path.join(PCM, `${name(loc)}.raw`))) continue;
    const lead = silence(LEAD), body = fs.readFileSync(path.join(PCM, `${name(loc)}.raw`)), tail = silence(TAIL);
    const start = ms(len);                 // dio riječi počinje na početku njene tišine
    len += lead.length + body.length + tail.length;
    words.push({ loc, start, end: ms(len) });
    parts.push(lead, body, tail);
  }
  if (!words.length) return;
  const pcm = Buffer.concat(parts);
  const hash = crypto.createHash('sha1').update(pcm).digest('hex').slice(0, 16);
  const dst = path.join(OUT, `${hash}.webm`);
  if (!fs.existsSync(dst)) await encode(pcm, dst);
  hashes.add(hash);
  for (const w of words) timing.set(w.loc, { hash, start: w.start, end: w.end });
  if (++enc % 500 === 0) console.log(`  kodirano ${enc}/${segments.length}`);
});

// stari fajlovi (i stari .m4a) se brišu
for (const f of fs.readdirSync(OUT)) if (!hashes.has(f.replace(/\.webm$/, '')) || !f.endsWith('.webm')) fs.unlinkSync(path.join(OUT, f));

// 4. mapa za aplikaciju
const list = [...hashes].sort();
const idx = new Map(list.map((h, i) => [h, i]));
const V = [];
for (const [key, fl] of [...fragments.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
  const t = fl.map((l) => timing.get(l));
  const ok = t.every(Boolean) && t.every((x) => x.hash === t[0].hash);
  if (!t[0]) continue;
  const have = t.filter(Boolean);
  V.push(`'${key}':[${idx.get(have[0].hash)},${ok ? 1 : 0},${have.map((x) => x.start).join(',')},${have.at(-1).end}]`);
}
const W = [...timing.entries()].sort().map(([l, t]) => `'${l}':[${idx.get(t.hash)},${t.start},${t.end}]`);
fs.writeFileSync(path.join(ROOT, 'app', 'src', 'content', 'wordAudio.ts'),
  `// Generisano: content/audio.mjs — ne uređivati ručno.\n` +
  `// Sav zvuk: muallim (HF zaibihassan/Quranic-Word-By-Word-Audio-Data, Apache 2.0). Opus/WebM, jedan fajl po dijelu ajeta.\n` +
  `export const FILES: number[] = [\n${list.map((h) => `  require('../../assets/audio/v/${h}.webm'),`).join('\n')}\n];\n` +
  `/** "prva-zadnja riječ" primjera -> [fajl, sve riječi imaju snimak (1/0), početak svake riječi u ms..., kraj zadnje u ms] */\n` +
  `export const VERSES: Record<string, number[]> = {\n${V.join(',\n')}\n};\n` +
  `/** riječ "s:a:w" -> [fajl, početak ms, kraj ms] */\n` +
  `export const WORDS: Record<string, [number, number, number]> = {\n${W.join(',\n')}\n};\n`);
const bytes = list.reduce((n, h) => n + fs.statSync(path.join(OUT, `${h}.webm`)).size, 0);
console.log(`Fajlova: ${list.length}; riječi sa snimkom: ${timing.size}/${locs.length}; ukupno ${(bytes / 1048576).toFixed(1)} MB`);
