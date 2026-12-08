/**
 * Njemačke riječi se ne smiju sjeći usred riječi („erschaffe|n“, „herabk|ommen“): Android lomi riječ bilo gdje
 * kad ne stane u red. Zato: (1) procijeni širinu najduže riječi (Montserrat) i (2) smanji slova ili proširi
 * pločicu dok cijela riječ ne stane. Prelom je onda samo između riječi.
 */

// približne širine slova Montserrat (u em), malo veće da procjena ne bude preoptimistična
const NARROW = new Set([...'iljtfrI.,;:!|\'’()[]']);
const WIDE = new Set([...'mwMWÄÖÜ']);
// (provjereno u pregledniku 27.11.2026: procjena odstupa do ±3 % od stvarne širine Montserrata, zato još +6 % rezerve)
const SAFE = 1.06;
const charW = (ch: string) => SAFE *
  (NARROW.has(ch) ? 0.34 : WIDE.has(ch) ? 0.9 : ch >= 'A' && ch <= 'Z' ? 0.74 : ch === ' ' ? 0.28 : 0.62);

/**
 * Dozvoli prelom ispred zagrade u „Welten(bewohner)“ (nevidljivi razmak) — inače je to jedna duga riječ.
 * Ne u „erklär(t)en“: tu zagrada stoji usred riječi (iza nje opet slovo).
 */
export const breakable = (s: string) => s.replace(/(\p{L})(\([^()\s]+\))(?!\p{L})/gu, '$1​$2');

/** Širina najduže riječi u px za font veličine `size` (bold = Montserrat Bold je malo širi). */
export function longestWord(s: string, size: number, bold = false) {
  let max = 0;
  for (const w of s.split(/[\s​]+|(?<=[-/–])/)) {
    let x = 0;
    for (const ch of w) x += charW(ch);
    if (x > max) max = x;
  }
  return max * size * (bold ? 1.06 : 1);
}

/** Širina cijelog teksta u jednom redu (px). */
export function lineWidth(s: string, size: number, bold = false) {
  let x = 0;
  for (const ch of s) x += charW(ch);
  return x * size * (bold ? 1.06 : 1);
}

/** Veličina slova pri kojoj cijeli tekst stane u jedan red širine `width` (najviše `size`). */
export const fitLine = (s: string, width: number, size: number, bold = false) => Math.min(size, (size * width) / lineWidth(s, size, bold));

/** Sistemsko povećanje slova koje dopuštamo na ovim mjestima (Text dobija isti maxFontSizeMultiplier). */
export const MAX_FONT_MULT = 1.3;
/** Stvarna veličina na ekranu: zadana veličina × sistemsko povećanje (najviše MAX_FONT_MULT). */
export const shown = (size: number, fontScale: number) => size * Math.min(Math.max(fontScale, 1), MAX_FONT_MULT);

/** Veličina slova pri kojoj najduža riječ stane u `width` (najmanje `min` × size). */
export function fitFont(s: string, width: number, size: number, bold = false, min = 0.62) {
  const need = longestWord(s, size, bold);
  return need <= width ? size : Math.max(size * min, (size * width) / need);
}
