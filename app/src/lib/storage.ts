// Trajna lokalna pohrana na telefonu (SQLite key-value). Web koristi storage.web.ts.
import Storage from 'expo-sqlite/kv-store';

export async function loadItem(key: string): Promise<string | null> {
  return Storage.getItem(key);
}
export async function saveItem(key: string, value: string): Promise<void> {
  await Storage.setItem(key, value);
}
export async function removeItem(key: string): Promise<void> {
  await Storage.removeItem(key);
}
