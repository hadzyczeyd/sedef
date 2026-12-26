import { Directory, File, Paths } from 'expo-file-system';
import { readDirectoryAsync } from 'expo-file-system/legacy';
import { useSyncExternalStore } from 'react';

import { QF_ALLOWED, QF_KEY, isMode, qfUrl, type QfMode, type QfState } from './qfAudio.shared';
import { loadItem, removeItem, saveItem } from './storage';

/**
 * JEDINI zvuk u aplikaciji: snimci pojedinačnih riječi, Quran Foundation (dozvola e-mailom, decembar 2026).
 * Pravila iz dozvole: snimci se NE ugrađuju u aplikaciju; preuzimaju se tek kad korisnik izabere kako,
 * stoje samo u privatnoj memoriji aplikacije i brišu se na zahtjev korisnika ili Quran Foundation (QF_ALLOWED).
 */
export const QF_STORES = true;

const PARALLEL = 3;
/** razmak između početaka preuzimanja: ispod 300 zahtjeva u minuti */
const GAP_MS = 220;
const TIMEOUT_MS = 20000;
/** poslije toliko neuspjeha zaredom stani (nema interneta); nastavlja se samo, ili odmah na dodir */
const MAX_FAILS = 3;
const RETRY_MS = 30000;
const MIN_FREE = 150 * 1024 * 1024;

const folder = () => new Directory(Paths.document, 'qf-wbw');
const nameOf = (loc: string) => `${loc.replace(/:/g, '_')}.mp3`;

let state: QfState = { ready: false, mode: null, files: 0, pending: 0, failed: false };
const subs = new Set<() => void>();
const set = (x: Partial<QfState>) => { state = { ...state, ...x }; for (const f of [...subs]) f(); };

/** adresa foldera na telefonu; snimljene riječi po imenu fajla */
let base = '';
const have = new Set<string>();
/** riječi kojih nema na serveru: ne traže se ponovo do sljedećeg pokretanja */
const missing = new Set<string>();
let queue: string[] = [];
const active = new Map<string, AbortController>();
let fails = 0;
let lastStart = 0;
let timer: ReturnType<typeof setTimeout> | null = null;
let retryTimer: ReturnType<typeof setTimeout> | null = null;

const progress = (x: Partial<QfState> = {}) => set({ files: have.size, pending: queue.length + active.size, ...x });
const wanted = (l: string) => !have.has(nameOf(l)) && !missing.has(l) && !active.has(l);

let started: Promise<void> | null = null;
/** Jednom pri pokretanju: šta je izabrano i koji su snimci već na telefonu. */
export function initQf() {
  started ??= (async () => {
    try {
      const choice = await loadItem(QF_KEY);
      const mode = QF_ALLOWED && isMode(choice) ? choice : null;
      if (!mode) wipe(); // nije izabrano, obrisano ili više nije dozvoljeno: na telefonu ne ostaje ništa
      else {
        openFolder();
        for (const n of await readDirectoryAsync(base)) {
          if (n.endsWith('.mp3')) have.add(n);
          else try { new File(folder(), n).delete(); } catch { /* prekinuto preuzimanje */ }
        }
      }
      set({ ready: true, mode, files: have.size });
    } catch { set({ ready: true }); /* izbor se ponudi ponovo */ }
  })();
  return started;
}

function openFolder() {
  const d = folder();
  if (!d.exists) d.create({ intermediates: true, idempotent: true });
  base = d.uri.endsWith('/') ? d.uri : `${d.uri}/`;
}

function wipe() {
  have.clear();
  base = '';
  const d = folder();
  if (d.exists) d.delete();
}

/** Snimak riječi na telefonu, ili null (još nije preuzet). */
export function qfUri(loc: string): string | null {
  const n = nameOf(loc);
  return state.mode && have.has(n) ? base + n : null;
}

/** Snimak ne svira (oštećen fajl): obriši ga, preuzeće se ponovo. */
export function dropQf(loc: string) {
  const n = nameOf(loc);
  if (!have.delete(n)) return;
  try { new File(folder(), n).delete(); } catch { /* */ }
  progress();
}

/** Preuzmi ove riječi (ako već nisu na telefonu) prije svih koje čekaju. */
export function needQf(locs: string[]) {
  if (!state.mode) return;
  const want = [...new Set(locs)].filter(wanted);
  if (!want.length) return;
  const w = new Set(want);
  queue = [...want, ...queue.filter((l) => !w.has(l))];
  resume();
}

/** Cijeli plan preuzimanja (etapa ili sve), ovim redom; zamjenjuje prethodni. */
export function planQf(locs: string[]) {
  if (!state.mode) return;
  queue = [...new Set(locs)].filter(wanted);
  resume();
}

/** Pokušaj odmah ponovo (dugme, novi zahtjev ili tajmer). */
export function resume() {
  fails = 0;
  if (retryTimer) { clearTimeout(retryTimer); retryTimer = null; }
  progress({ failed: false });
  pump();
}

/** Koliko ovih riječi još nije na telefonu. (`files` = trenutni broj snimaka: React tako zna kad ponovo računati.) */
export const qfMissing = (locs: string[], files: number) => (files ? locs.filter((l) => !have.has(nameOf(l)) && !missing.has(l)).length : locs.length);

/** Na serveru nema snimka ove riječi (od svih primjera npr. 98:7:1). */
export const qfGone = (loc: string) => missing.has(loc);

/** Sačekaj da ova riječ stigne na telefon; false = nema je ili nema interneta. */
export function whenQf(loc: string): Promise<boolean> {
  if (qfUri(loc)) return Promise.resolve(true);
  if (!state.mode || missing.has(loc)) return Promise.resolve(false);
  needQf([loc]);
  return new Promise((done) => {
    const end = (ok: boolean) => { subs.delete(look); clearTimeout(limit); done(ok); };
    const look = () => {
      if (qfUri(loc)) end(true);
      else if (state.failed || !state.mode || missing.has(loc)) end(false);
    };
    const limit = setTimeout(() => end(false), TIMEOUT_MS);
    subs.add(look);
  });
}

function pump() {
  if (timer || state.failed || !state.mode || !queue.length || active.size >= PARALLEL) return;
  timer = setTimeout(() => {
    timer = null;
    const loc = queue.shift();
    if (!loc || !state.mode) return;
    lastStart = Date.now();
    void fetchOne(loc);
    pump();
  }, Math.max(0, lastStart + GAP_MS - Date.now()));
}

async function fetchOne(loc: string) {
  const abort = new AbortController();
  active.set(loc, abort);
  const limit = setTimeout(() => abort.abort(), TIMEOUT_MS);
  const name = nameOf(loc);
  let part: File | null = null;
  let ok = false;
  try {
    if (Paths.availableDiskSpace < MIN_FREE) { fails = MAX_FAILS; throw new Error('nema mjesta'); }
    // prvo privremeni fajl, pa preimenovanje: prekinuto preuzimanje nikad ne izgleda kao gotov snimak
    part = new File(folder(), `${name}.part`);
    await File.downloadFileAsync(qfUrl(loc), part, { idempotent: true, signal: abort.signal });
    if (abort.signal.aborted || !state.mode) throw new Error('prekinuto');
    if (part.size < 1000) { missing.add(loc); throw new Error('prazan fajl'); }
    await part.move(new File(folder(), name), { overwrite: true });
    if (state.mode) have.add(name);
    ok = true;
    fails = 0;
  } catch (e) {
    try { if (part?.exists) part.delete(); } catch { /* */ }
    if (/status: (404|410)/.test(String(e))) missing.add(loc);
    if (!missing.has(loc)) fails++;
  } finally {
    clearTimeout(limit);
    if (active.get(loc) === abort) active.delete(loc);
  }
  if (!state.mode) return;
  if (!ok && !missing.has(loc)) queue.push(loc); // ne gubi se: ide na kraj reda
  if (fails >= MAX_FAILS) {
    progress({ failed: true });
    retryTimer ??= setTimeout(() => { retryTimer = null; resume(); }, RETRY_MS);
    return;
  }
  progress();
  pump();
}

/** Izbor: sve odmah ili etapa po etapa. */
export async function setQfMode(mode: QfMode) {
  if (!QF_ALLOWED) return;
  await initQf();
  openFolder();
  await saveItem(QF_KEY, mode);
  progress({ mode, failed: false });
}

/** Obriši sve snimke s telefona; izbor se poslije toga nudi ponovo. */
export async function clearQf() {
  await initQf();
  queue = [];
  for (const t of [timer, retryTimer]) if (t) clearTimeout(t);
  timer = retryTimer = null;
  for (const a of active.values()) a.abort();
  active.clear();
  state = { ...state, mode: null };
  try { wipe(); } catch { /* ostatak se briše pri sljedećem pokretanju */ }
  await removeItem(QF_KEY);
  progress({ failed: false });
}

/** Veličina snimaka na telefonu u bajtovima (`files` kao gore). */
export function qfBytes(files: number): number {
  try { return state.mode && files ? folder().size ?? 0 : 0; } catch { return 0; }
}

const subscribe = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
const snapshot = () => state;
export const useQf = () => useSyncExternalStore(subscribe, snapshot, snapshot);
