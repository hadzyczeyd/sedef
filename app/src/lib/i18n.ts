/**
 * Tekst sučelja s popunjavanjem `{n}` iz `vars`. Ključ je engleski tekst iz koda, a ekran prikazuje
 * bosanski prijevod iz `i18n.bs.ts`. Nijedan ključ ne smije nedostajati (`node scripts/check-i18n.mjs`);
 * u razvoju se nedostajući ključ dodatno javi u konzoli.
 */
import { BS } from './i18n.bs';

const warned = new Set<string>();

export function tr(s: string, vars?: Record<string, string | number>): string {
  const out = BS[s];
  if (out === undefined && __DEV__ && !warned.has(s)) { warned.add(s); console.warn(`i18n: nema bosanskog prijevoda za "${s}"`); }
  const t = out ?? s;
  return vars ? t.replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? '')) : t;
}
