import { useSyncExternalStore } from 'react';

import { QF_ALLOWED, QF_KEY, isMode, qfUrl, type QfMode, type QfState } from './qfAudio.shared';
import { loadItem, removeItem, saveItem } from './storage';

/** Web preview: ništa se ne čuva, riječ se pušta direktno sa servera Quran Foundation. */
export const QF_STORES = false;

let state: QfState = { ready: false, mode: null, files: 0, pending: 0, failed: false };
const subs = new Set<() => void>();
const set = (x: Partial<QfState>) => { state = { ...state, ...x }; for (const f of [...subs]) f(); };

export async function initQf() {
  if (state.ready) return;
  const choice = await loadItem(QF_KEY);
  set({ ready: true, mode: QF_ALLOWED && isMode(choice) ? choice : null });
}
export const qfUri = (loc: string): string | null => (state.mode ? qfUrl(loc) : null);
export function dropQf(loc: string) { void loc; }
export function needQf(locs: string[]) { void locs; }
export function planQf(locs: string[]) { void locs; }
export function resume() { /* */ }
export const qfMissing = (locs: string[], files: number) => { void locs; void files; return 0; };
export const qfGone = (loc: string) => { void loc; return false; };
export const whenQf = (loc: string) => Promise.resolve(!!qfUri(loc));
export async function setQfMode(mode: QfMode) {
  if (!QF_ALLOWED) return;
  await saveItem(QF_KEY, mode);
  set({ ready: true, mode });
}
export async function clearQf() { await removeItem(QF_KEY); set({ mode: null }); }
export const qfBytes = (files: number) => { void files; return 0; };

const subscribe = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
const snapshot = () => state;
export const useQf = () => useSyncExternalStore(subscribe, snapshot, snapshot);
