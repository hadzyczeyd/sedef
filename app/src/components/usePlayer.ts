import { createAudioPlayer, setAudioModeAsync, type AudioPlayer, type AudioSource, type AudioStatus } from 'expo-audio';
import { useSyncExternalStore } from 'react';

import { sourceOf, verseClip, wordClip, type Clip } from '@/lib/audio';

/**
 * JEDAN plejer za cijelu aplikaciju (pravi se jednom, pri pokretanju).
 * Ranije je svaki ekran i svaka vježba pravila svoj plejer, što je na telefonu kočilo dodire.
 * - `word(loc, inLocs?)` pušta jednu riječ (njen dio fajla primjera),
 * - `verse(id, locs)` pušta cijeli primjer bez pauza; `useSound().playing` kaže koja riječ se upravo čuje.
 * Isti fajl se ne učitava ponovo — samo se premota.
 */
let player: AudioPlayer | null = null;
let loaded: number | null = null;
let stopAt: number | null = null;
let seq = 0;
let verseNow: { id: string; clip: Clip } | null = null;
let playing: { id: string; loc: string } | null = null;
/** poziva se kad riječ odsvira do kraja (slušanje cijele liste u „Meine Wörter“) */
let doneCb: (() => void) | null = null;
const subs = new Set<() => void>();

function emit(p: { id: string; loc: string } | null) {
  if (p?.id === playing?.id && p?.loc === playing?.loc) return;
  playing = p;
  for (const f of subs) f();
}

function onStatus(st: AudioStatus) {
  const t = st.currentTime * 1000;
  // (t daleko iza kraja = zakašnjela vijest od prethodnog zvuka — ne računa se)
  if (stopAt !== null && ((t >= stopAt && t < stopAt + 1500) || st.didJustFinish)) {
    stopAt = null;
    player?.pause();
    verseNow = null;
    emit(null);
    const cb = doneCb; doneCb = null; cb?.();
    return;
  }
  const v = verseNow;
  if (v?.clip.starts && v.clip.locs && st.playing) {
    let i = 0;
    while (i + 1 < v.clip.starts.length && v.clip.starts[i + 1] <= t) i++;
    emit({ id: v.id, loc: v.clip.locs[i] });
  }
}

function get(): AudioPlayer {
  if (!player) {
    player = createAudioPlayer(null, { updateInterval: 40 });
    player.addListener('playbackStatusUpdate', onStatus);
    void setAudioModeAsync({ playsInSilentMode: true }).catch(() => {});
  }
  return player;
}

/** Napravi plejer unaprijed (npr. dok traje ekran za učitavanje) i po želji učitaj prvi zvuk. */
export function warmUpSound(clip?: Clip | null) {
  try {
    const p = get();
    if (clip && loaded !== clip.file) { p.replace(sourceOf(clip.file) as AudioSource); loaded = clip.file; }
  } catch { /* zvuk nije presudan */ }
}

/**
 * Čeka da se novi fajl zaista učita. Bez toga je premotavanje odmah poslije `replace` znalo propasti:
 * zvuk je krenuo od početka fajla (pogrešna riječ) ili se nije čuo uopšte.
 */
async function ready(p: AudioPlayer, my: number) {
  for (let waited = 0; waited < 4000 && my === seq; waited += 30) {
    if (p.isLoaded && p.duration > 0) return true;
    await new Promise((r) => setTimeout(r, 30));
  }
  return p.isLoaded;
}

/** false = nije zasviralo (fajl se nije učitao, greška); null = u međuvremenu je pušten drugi zvuk */
async function start(clip: Clip): Promise<boolean | null> {
  try {
    const p = get();
    stopAt = null;
    p.pause();
    const my = ++seq;
    if (loaded !== clip.file) { p.replace(sourceOf(clip.file) as AudioSource); loaded = clip.file; }
    if (!(await ready(p, my))) return my === seq ? false : null;
    if (my !== seq) return null;
    await p.seekTo(clip.start / 1000);
    if (my !== seq) return null; // u međuvremenu je tapnut drugi zvuk
    stopAt = clip.end;
    p.play();
    return true;
  } catch { return false; /* zvuk nije presudan — lekcija radi i bez njega */ }
}

export function stopSound() {
  stopAt = null;
  doneCb = null;
  seq++;
  try { player?.pause(); } catch { /* */ }
  verseNow = null;
  emit(null);
}

export function playWord(loc: string, inLocs?: string[]) {
  const c = wordClip(loc, inLocs);
  if (!c) return;
  verseNow = null;
  doneCb = null;
  emit(null);
  void start(c);
}

/**
 * Pusti riječ i javi kad je gotova (`done`). Bez snimka ili ako ne zasvira: `done` odmah, da se lista
 * nastavi. Ako se u međuvremenu pusti drugi zvuk ili zaustavi, `done` se ne poziva.
 */
export function playWordThen(loc: string, inLocs: string[] | undefined, done: () => void) {
  const c = wordClip(loc, inLocs);
  if (!c) { setTimeout(done, 0); return; }
  verseNow = null;
  emit(null);
  doneCb = done;
  void start(c).then((ok) => { if (ok === false && doneCb === done) { doneCb = null; setTimeout(done, 300); } });
}

export function playVerse(id: string, locs: string[]) {
  doneCb = null;
  if (verseNow?.id === id) { stopSound(); return; } // drugi dodir zaustavlja
  const c = verseClip(locs);
  if (!c) return;
  verseNow = { id, clip: c };
  emit({ id, loc: locs[0] });
  void start(c);
}

const subscribe = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
const snapshot = () => playing;

/** Koja riječ se upravo čuje (za isticanje), plus funkcije za puštanje. */
export function useSound() {
  const now = useSyncExternalStore(subscribe, snapshot, snapshot);
  return { word: playWord, verse: playVerse, stop: stopSound, playing: now };
}
