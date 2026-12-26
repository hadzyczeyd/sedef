import { createAudioPlayer, setAudioModeAsync, type AudioPlayer, type AudioStatus } from 'expo-audio';
import { useSyncExternalStore } from 'react';

import { dropQf, needQf, qfGone, qfUri, whenQf } from '@/lib/qfAudio';

/**
 * JEDAN plejer za cijelu aplikaciju (pravi se jednom, pri pokretanju).
 * Ranije je svaki ekran i svaka vježba pravila svoj plejer, što je na telefonu kočilo dodire.
 * - `word(loc)` pušta jednu riječ,
 * - `verse(id, locs)` pušta riječi primjera jednu za drugom; `useSound().playing` kaže koja se upravo čuje.
 * Riječ koja još nije na telefonu se preuzme preko reda; `useSoundNote` javlja da se čeka ili da nema interneta.
 */
let player: AudioPlayer | null = null;
let loaded: string | null = null;
/** svako novo puštanje ili zaustavljanje poništava prethodno */
let seq = 0;
let verseId: string | null = null;
let onEnd: (() => void) | null = null;
let startedAt = 0;

let playing: { id: string; loc: string } | null = null;
export type SoundNote = 'loading' | 'offline' | 'none' | null;
let note: SoundNote = null;
const subs = new Set<() => void>();
const tell = () => { for (const f of subs) f(); };

function emit(p: { id: string; loc: string } | null) {
  if (p?.id === playing?.id && p?.loc === playing?.loc) return;
  playing = p;
  tell();
}
let noteTimer: ReturnType<typeof setTimeout> | null = null;
function setNote(n: SoundNote, after = 0) {
  if (noteTimer) { clearTimeout(noteTimer); noteTimer = null; }
  if (after) { noteTimer = setTimeout(() => setNote(n), after); return; }
  if (n !== note) { note = n; tell(); }
  if (n === 'offline' || n === 'none') noteTimer = setTimeout(() => setNote(null), 5000);
}

function onStatus(st: AudioStatus) {
  // (vijest odmah poslije početka = zakašnjela, od prethodnog snimka — ne računa se)
  if (st.didJustFinish && onEnd && Date.now() - startedAt > 80) { const f = onEnd; onEnd = null; f(); }
}

function get(): AudioPlayer {
  if (!player) {
    player = createAudioPlayer(null, { updateInterval: 100 });
    player.addListener('playbackStatusUpdate', onStatus);
    void setAudioModeAsync({ playsInSilentMode: true }).catch(() => {});
  }
  return player;
}

/** Napravi plejer unaprijed (dok traje ekran za učitavanje). */
export function warmUpSound() {
  try { get(); } catch { /* zvuk nije presudan */ }
}

/** Čeka da se novi fajl zaista učita (inače premotavanje odmah poslije `replace` zna propasti). */
async function ready(p: AudioPlayer, my: number) {
  for (let waited = 0; waited < 5000 && my === seq; waited += 20) {
    if (p.isLoaded && p.duration > 0) return true;
    await new Promise((r) => setTimeout(r, 20));
  }
  return p.isLoaded;
}

/** Pusti jedan snimak do kraja. false = nije zasvirao; null = u međuvremenu je pušten drugi zvuk. */
async function playOne(loc: string, my: number, alone = false): Promise<boolean | null> {
  if (!qfUri(loc)) {
    setNote('loading', 350);
    const ok = await whenQf(loc);
    if (my !== seq) return null;
    // riječ bez snimka na serveru: u ajetu se preskoči, a sama javi da snimka nema
    setNote(ok || (qfGone(loc) && !alone) ? null : qfGone(loc) ? 'none' : 'offline');
    if (!ok) return false;
  }
  const uri = qfUri(loc);
  if (!uri) return false;
  try {
    const p = get();
    if (loaded !== uri) { p.replace({ uri }); loaded = uri; }
    if (!(await ready(p, my))) {
      if (my !== seq) return null;
      loaded = null;
      dropQf(loc); // oštećen fajl: preuzima se ponovo
      return false;
    }
    if (my !== seq) return null;
    await p.seekTo(0);
    if (my !== seq) return null;
    startedAt = Date.now();
    await new Promise<void>((done) => {
      const limit = setTimeout(() => { if (onEnd === end) onEnd = null; done(); }, p.duration * 1000 + 2500);
      const end = () => { clearTimeout(limit); done(); };
      onEnd = end;
      p.play();
    });
    return my === seq ? true : null;
  } catch { loaded = null; return my === seq ? false : null; /* zvuk nije presudan — lekcija radi i bez njega */ }
}

/** Zaustavi ono što svira; vraća oznaku novog puštanja. */
function reset(): number {
  const my = ++seq;
  const end = onEnd; onEnd = null; end?.();
  setNote(null);
  try { player?.pause(); } catch { /* */ }
  return my;
}

export function stopSound() {
  reset();
  verseId = null;
  emit(null);
}

export function playWord(loc: string) {
  const my = reset();
  verseId = null;
  emit(null);
  void playOne(loc, my, true);
}

export function playVerse(id: string, locs: string[]) {
  if (verseId === id) { stopSound(); return; } // drugi dodir zaustavlja
  const my = reset();
  verseId = id;
  needQf(locs);
  void (async () => {
    for (const loc of locs) {
      emit({ id, loc });
      const ok = await playOne(loc, my);
      if (ok === null) return;
      if (ok === false && note === 'offline') break;
    }
    if (my !== seq) return;
    verseId = null;
    emit(null);
  })();
}

const subscribe = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
const snapshot = () => playing;
const noteNow = () => note;

/** Koja riječ se upravo čuje (za isticanje), plus funkcije za puštanje. */
export function useSound() {
  const now = useSyncExternalStore(subscribe, snapshot, snapshot);
  return { word: playWord, verse: playVerse, stop: stopSound, playing: now };
}
export const useSoundNote = () => useSyncExternalStore(subscribe, noteNow, noteNow);
