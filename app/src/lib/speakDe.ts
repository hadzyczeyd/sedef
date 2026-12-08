import * as Speech from 'expo-speech';

/**
 * Njemačko značenje naglas — glasom za čitanje ugrađenim u telefon (Android Text-to-Speech), bez interneta
 * i bez dozvola. Ako na telefonu nema njemačkog glasa ili TTS ne radi, tiho se preskoči (`onEnd` se ipak pozove).
 */
let token = 0;

/** „sie taten (oft: die tun)“ → „sie taten, oft: die tun“ (zagrade i znakovi se ne čitaju) */
const clean = (t: string) => t.replace(/\s*\(([^)]*)\)/g, ', $1').replace(/[„“"…/]/g, ' ').replace(/\s+/g, ' ').trim();

export function sayGerman(text: string | undefined, onEnd?: () => void) {
  const my = ++token;
  let ended = false;
  const end = () => { if (ended || my !== token) return; ended = true; onEnd?.(); };
  const t = text ? clean(text) : '';
  if (!t) { end(); return; }
  // sigurnosni tajmer: neki TTS motori ne jave kraj
  const guard = setTimeout(end, 2500 + t.length * 120);
  const done = () => { clearTimeout(guard); end(); };
  try {
    Speech.speak(t, { language: 'de-DE', rate: 0.95, onDone: done, onStopped: () => clearTimeout(guard), onError: done });
  } catch {
    done();
  }
}

export function stopGerman() {
  token++;
  try { void Speech.stop(); } catch { /* nema TTS */ }
}
