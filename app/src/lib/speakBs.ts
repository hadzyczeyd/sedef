import * as Speech from 'expo-speech';

/**
 * Bosansko značenje naglas — glasom za čitanje ugrađenim u telefon (Android Text-to-Speech), bez interneta
 * i bez dozvola. Bosanski glas je rijedak, pa se uzima prvi koji postoji: bosanski, hrvatski, srpski (latinica).
 * Ako nijedan od njih nije instaliran, značenje se tiho preskoči (nikad stranim glasom); `onEnd` se ipak pozove.
 */
let token = 0;
let voice: Promise<{ language: string; identifier?: string } | null> | null = null;

const PREFER = ['bs', 'hr', 'sr-latn', 'sr'];
function pickVoice() {
  voice ??= Speech.getAvailableVoicesAsync()
    .then((all) => {
      for (const p of PREFER) {
        const v = all.find((x) => x.language.toLowerCase().replace('_', '-').startsWith(p));
        if (v) return { language: v.language, identifier: v.identifier };
      }
      return null;
    })
    .catch(() => null);
  return voice;
}

/** „su činili (često: čine)“ → „su činili, često: čine“ (zagrade i znakovi se ne čitaju) */
const clean = (t: string) => t.replace(/\s*\(([^)]*)\)/g, ', $1').replace(/[„“"…/;]/g, ' ').replace(/\s+/g, ' ').trim();

export function sayMeaning(text: string | undefined, onEnd?: () => void) {
  const my = ++token;
  let ended = false;
  const end = () => { if (ended || my !== token) return; ended = true; onEnd?.(); };
  const t = text ? clean(text) : '';
  if (!t) { end(); return; }
  void pickVoice().then((v) => {
    if (my !== token) return;
    if (!v) { end(); return; }
    // sigurnosni tajmer: neki TTS motori ne jave kraj
    const guard = setTimeout(end, 2500 + t.length * 120);
    const done = () => { clearTimeout(guard); end(); };
    try {
      Speech.speak(t, { language: v.language, voice: v.identifier, rate: 0.95, onDone: done, onStopped: () => clearTimeout(guard), onError: done });
    } catch {
      done();
    }
  });
}

export function stopMeaning() {
  token++;
  try { void Speech.stop(); } catch { /* nema TTS */ }
}
