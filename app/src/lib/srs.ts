/**
 * Pametno ponavljanje po lemi. Razmaci kreću od 1, 3, 7, 14 dana i rastu s uspjehom.
 * Samostalno prepoznavanje riječi u novom ajetu vrijedi više od pogotka među ponuđenim odgovorima.
 * Propušteno ponavljanje nema kaznu — riječ samo ostaje na listi za ponavljanje.
 */
export type AnswerKind = 'choice' | 'recognize';

export interface LemmaState {
  firstSeen: string;
  lastSeen: string;
  due: string;
  interval: number;
  choice: { ok: number; total: number };
  recognize: { ok: number; total: number };
}

const STEPS = [1, 3, 7, 14, 30, 60, 120];

export const today = (d = new Date()) => {
  const z = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`;
};
export const addDays = (day: string, n: number) => {
  const [y, m, d] = day.split('-').map(Number);
  return today(new Date(y, m - 1, d + n));
};

export function introduce(prev: LemmaState | undefined): LemmaState {
  const t = today();
  if (prev) return { ...prev, lastSeen: t };
  return { firstSeen: t, lastSeen: t, due: addDays(t, 1), interval: 1, choice: { ok: 0, total: 0 }, recognize: { ok: 0, total: 0 } };
}

export function answer(prev: LemmaState | undefined, kind: AnswerKind, correct: boolean): LemmaState {
  const s = prev ?? introduce(undefined);
  const t = today();
  const stats = { ...s[kind], total: s[kind].total + 1, ok: s[kind].ok + (correct ? 1 : 0) };
  let interval = s.interval;
  if (!correct) interval = 1;
  else if (s.due <= t) {
    // napredak samo kad je riječ zaista bila na redu za ponavljanje
    const i = STEPS.findIndex((x) => x > s.interval);
    interval = STEPS[Math.min((i < 0 ? STEPS.length - 1 : i) + (kind === 'recognize' ? 1 : 0), STEPS.length - 1)];
  }
  return { ...s, [kind]: stats, interval, lastSeen: t, due: addDays(t, interval) };
}

export type Level = 'repeat' | 'learning' | 'known';
export function levelOf(s: LemmaState, t = today()): Level {
  if (s.due <= t) return 'repeat';
  if (s.interval >= 14 && s.recognize.ok > 0) return 'known';
  return 'learning';
}
export const LEVEL_LABEL: Record<Level, string> = {
  repeat: 'Needs review',
  learning: 'Still learning',
  known: 'Know well',
};
