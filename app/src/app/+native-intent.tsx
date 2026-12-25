/**
 * Vanjski linkovi (rijecporijec://...) ne smiju otvarati unutrašnje ekrane (npr. brisanje profila,
 * prodavnicu ili lekciju preko reda). Svaki dolazni link vodi na početnu stazu.
 */
export function redirectSystemPath({ path }: { path: string; initial: boolean }) {
  void path;
  return '/';
}
