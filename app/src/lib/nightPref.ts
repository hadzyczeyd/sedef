// Noćni režim: čita se SINHRONO pri pokretanju, prije nego se naprave stilovi (theme.ts bira paletu).
// Zato promjena vrijedi tek kad se aplikacija ponovo otvori. Web: nightPref.web.ts.
import Storage from 'expo-sqlite/kv-store';

const KEY = 'night';

export function readNightSync(): boolean {
  try { return Storage.getItemSync(KEY) === '1'; } catch { return false; }
}
export function writeNight(on: boolean): void {
  try { Storage.setItemSync(KEY, on ? '1' : '0'); } catch { /* ostaje dnevni */ }
}
/** Na telefonu nema ponovnog učitavanja bez restarta: korisnik zatvori i ponovo otvori aplikaciju. */
export const canReload = false;
export function reloadApp(): void { /* samo web */ }
