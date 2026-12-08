// Web varijanta: localStorage (expo-sqlite na webu traži posebna zaglavlja servera).
export async function loadItem(key: string): Promise<string | null> {
  try { return globalThis.localStorage?.getItem(key) ?? null; } catch { return null; }
}
export async function saveItem(key: string, value: string): Promise<void> {
  try { globalThis.localStorage?.setItem(key, value); } catch { /* privatni prozor i sl. */ }
}
export async function removeItem(key: string): Promise<void> {
  try { globalThis.localStorage?.removeItem(key); } catch { /* */ }
}
