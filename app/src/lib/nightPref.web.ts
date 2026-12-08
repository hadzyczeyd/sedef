// Web varijanta noćnog režima: localStorage, a promjena odmah ponovo učita stranicu.
const KEY = 'night';

export function readNightSync(): boolean {
  try { return globalThis.localStorage?.getItem(KEY) === '1'; } catch { return false; }
}
export function writeNight(on: boolean): void {
  try { globalThis.localStorage?.setItem(KEY, on ? '1' : '0'); } catch { /* privatni prozor */ }
}
export const canReload = true;
export function reloadApp(): void {
  try { globalThis.location?.reload(); } catch { /* */ }
}
