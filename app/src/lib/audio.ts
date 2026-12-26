import { LEVELS, isCamp, lessonById, levelOfItem, type Level } from '@/content';
import { needQf } from '@/lib/qfAudio';
import type { QfMode } from '@/lib/qfAudio.shared';

/**
 * JEDAN izvor zvuka za cijelu aplikaciju: snimci pojedinačnih riječi (lib/qfAudio), preuzeti na telefon.
 * Ajet se pušta riječ po riječ, istim snimcima (components/usePlayer).
 */
const locsOf = (ids: string[]) => [...new Set(ids.flatMap((id) => lessonById(id)?.examples.flatMap((e) => e.words.map((w) => w.loc)) ?? []))];

/** Sve riječi jedne etape, redom kojim se uče. */
export const stageLocs = (lv: Level) => locsOf(lv.lessons);

/** Prva dionica koja čeka (do sljedećeg predaha): bez nje se ne kreće na put. */
export function firstLocs(next: string | null): string[] {
  const lv = levelOfItem(next ?? '') ?? LEVELS[LEVELS.length - 1];
  const part = lv.sections.find((ls, k) => ls.includes(next ?? '') || `camp-${lv.n}-${k + 1}` === next) ?? lv.sections[0];
  return locsOf(part);
}

/**
 * Šta treba biti na telefonu, po redu:
 *  - 'all': trenutna etapa, sljedeće, pa ranije;
 *  - 'stage': trenutna etapa, a od pretposljednje dionice i sljedeća (da se na prelazu ne čeka).
 */
export function soundPlan(mode: QfMode, next: string | null): string[] {
  const lv = levelOfItem(next ?? '') ?? LEVELS[LEVELS.length - 1];
  const now = [...new Set([...firstLocs(next), ...stageLocs(lv)])];
  if (mode === 'all') return [...new Set([...now, ...LEVELS.slice(lv.n).flatMap(stageLocs), ...LEVELS.slice(0, lv.n - 1).flatMap(stageLocs)])];
  const k = lv.sections.findIndex((ls, i) => ls.includes(next ?? '') || `camp-${lv.n}-${i + 1}` === next);
  const after = k >= lv.sections.length - 2 ? LEVELS[lv.n] : undefined;
  return after ? [...new Set([...now, ...stageLocs(after)])] : now;
}
/** Dionica puta: plan se mijenja samo kad se ona promijeni. */
export const planKey = (next: string | null) => {
  if (!next) return 'kraj';
  if (isCamp(next)) return next;
  const lv = levelOfItem(next);
  return lv ? `camp-${lv.n}-${lv.sections.findIndex((ls) => ls.includes(next)) + 1}` : 'kraj';
};

/** Pripremi snimke za ove primjere (lista riječi po primjeru) i pojedinačne riječi: preuzimaju se prije svih ostalih. */
export function preloadAudio(fragments: string[][], words: string[] = []) {
  needQf([...fragments.flat(), ...words]);
}
