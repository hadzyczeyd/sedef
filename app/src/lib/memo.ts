import { LESSON_OF_EXAMPLE, PATH, campById } from '@/content';

/**
 * Koji 📌 dijelovi ajeta se uče napamet.
 * - Na odmorištu (`campId`): svi pinovani iz te dionice (10 riječi prije odmorišta),
 *   plus raniji koji su ocijenjeni „Noch üben“.
 * - Iz liste „Gespeicherte Verse“ (bez odmorišta): svi koji još nisu „Kann ich“ (ako su svi naučeni — svi).
 */
export function memoItems(campId: string | null, saved: string[], memo: Record<string, 'ok' | 'again'>): string[] {
  if (!campId) {
    const open = saved.filter((id) => memo[id] !== 'ok');
    return open.length ? open : saved;
  }
  const camp = campById(campId);
  if (!camp) return [];
  const here = new Set(camp.lessons);
  const campAt = PATH.indexOf(camp.id);
  const current = saved.filter((id) => here.has(LESSON_OF_EXAMPLE.get(id) ?? ''));
  const earlier = saved.filter((id) => {
    const l = LESSON_OF_EXAMPLE.get(id);
    return !!l && !here.has(l) && memo[id] === 'again' && PATH.indexOf(l) < campAt;
  });
  return [...current, ...earlier];
}
