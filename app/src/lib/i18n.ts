/**
 * Tekst sučelja s popunjavanjem `{n}` iz `vars`. Ključ je engleski tekst iz koda, a ekran prikazuje
 * njemački prijevod iz `i18n.de.ts`. Nijedan ključ ne smije nedostajati (`node scripts/check-i18n.mjs`);
 * u razvoju se nedostajući ključ dodatno javi u konzoli.
 */
import { DE } from './i18n.de';

const warned = new Set<string>();

export function tr(s: string, vars?: Record<string, string | number>): string {
  const out = DE[s];
  if (out === undefined && __DEV__ && !warned.has(s)) { warned.add(s); console.warn(`i18n: nema njemačkog prijevoda za "${s}"`); }
  const t = out ?? s;
  return vars ? t.replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? '')) : t;
}
