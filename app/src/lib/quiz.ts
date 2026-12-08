import { LEMMAS, LEMMA_CONTEXT, LESSONS, currentLang, focusWord, type Example, type Fragment, type Lesson, type Word } from '@/content';

export interface Pair { id: string; ar: string; gloss: string; lemmas: string[]; loc: string }

/** Svaka vježba nosi svoj ajet (fragment). */
export type Exercise =
  | { kind: 'meaning'; fragment: Fragment; word: Word; options: string[]; answer: string }
  | { kind: 'find'; fragment: Fragment; word: Word; gloss: string }
  | { kind: 'listen'; fragment: Fragment; word: Word }
  | { kind: 'spot'; fragment: Fragment; word: Word; lemma: string; lemmaAr: string }
  | { kind: 'match'; pairs: Pair[] }
  | { kind: 'cloze'; fragment: Fragment; word: Word; options: { ar: string; loc: string }[] };

export const shuffle = <T,>(a: T[]) => {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
  return b;
};
const norm = (s: string) => s.toLowerCase().replace(/[()]/g, '').trim();
/** ista riječ (s harakatima; znakovi zastajanja i razmaci se ne gledaju) — npr. ثُمَّ dva puta u istom ajetu */
const stopMarks = /[ۖ-ۭ\s ]/g;
export const sameForm = (a: string, b: string) => !!a && a.replace(stopMarks, '') === b.replace(stopMarks, '');
const skel = (s: string) => s.replace(/[ً-ٰٟۖ-ۭ࣓-ࣿـ]/g, '').replace(/[ٱأإآ]/g, 'ا');

/**
 * Značenja ciljnih riječi i arapske ciljne riječi, za pogrešne ponuđene odgovore.
 * Zavise od jezika, pa se računaju jednom po jeziku (ne pri svakom otvaranju lekcije).
 */
const pools = new Map<string, { POOL: { m: string; n: string }[]; AR_POOL: Word[] }>();
function poolsNow() {
  const lang = currentLang();
  let p = pools.get(lang);
  if (!p) {
    const targets = LESSONS.flatMap((l) => l.examples.map(focusWord));
    p = {
      POOL: [...new Set(targets.map((w) => w.gloss).filter((m) => m && m.length <= 28))].map((m) => ({ m, n: norm(m) })),
      AR_POOL: targets.filter((w) => w.lemmas.length && w.gloss),
    };
    pools.set(lang, p);
  }
  return p;
}

/** n nasumičnih elemenata koji zadovoljavaju uslov (bez miješanja cijelog niza). */
function pick<T>(arr: T[], n: number, ok: (x: T) => boolean): T[] {
  const out: T[] = [];
  for (let tries = 0; out.length < n && tries < n * 60; tries++) {
    const x = arr[Math.floor(Math.random() * arr.length)];
    if (ok(x) && !out.includes(x)) out.push(x);
  }
  return out;
}

export function meaningQuestion(word: Word, fragment: Fragment): Exercise {
  const right = word.gloss;
  const nr = norm(right);
  const local = fragment.words.map((w) => w.gloss).filter((m) => m && norm(m) !== nr);
  const others = pick(poolsNow().POOL, 4, (p) => p.n !== nr && !local.includes(p.m)).map((p) => p.m);
  const wrong = [...new Set([...shuffle(local), ...others])].slice(0, 2);
  return { kind: 'meaning', fragment, word, answer: right, options: shuffle([right, ...wrong]) };
}

/** Da li je dodirnuta riječ tačna za pitanje "find" (riječ s istim značenjem također vrijedi). */
export const isFindCorrect = (q: Extract<Exercise, { kind: 'find' }>, tapped: Word) =>
  tapped.loc === q.word.loc || sameForm(tapped.ar, q.word.ar) || (!!tapped.gloss && norm(tapped.gloss) === norm(q.gloss));

/** "Spoji parove": nova riječ + ranije naučene riječi (do 4 para). */
export function matchPairs(first: Word[], known: string[], fill: Word[] = []): Pair[] {
  const pairs: Pair[] = [];
  const seenMeaning = new Set<string>(); const seenAr = new Set<string>();
  const add = (w: Word) => {
    if (pairs.length >= 4 || !w.gloss || !w.lemmas.length || w.gloss.length > 26) return;
    if (seenMeaning.has(norm(w.gloss)) || seenAr.has(skel(w.ar))) return;
    seenMeaning.add(norm(w.gloss)); seenAr.add(skel(w.ar));
    pairs.push({ id: w.loc, ar: w.ar, gloss: w.gloss, lemmas: w.lemmas, loc: w.loc });
  };
  first.forEach(add);
  shuffle(known).forEach((k) => { const c = LEMMA_CONTEXT[k]; if (c) add(c.word); });
  shuffle(fill).forEach(add);
  return pairs.length >= 3 ? pairs : [];
}

/** "Dopuni ajet": ciljna riječ nedostaje, bira se među 3 arapske riječi. */
export function cloze(word: Word, fragment: Fragment): Exercise | null {
  if (fragment.words.length < 2 || !word.lemmas.length) return null;
  const inFrag = new Set(fragment.words.map((w) => skel(w.ar)));
  const wrong = pick(poolsNow().AR_POOL, 2, (w) => {
    const k = skel(w.ar);
    return !inFrag.has(k) && !w.lemmas.some((l) => word.lemmas.includes(l));
  }).filter((w, i, a) => a.findIndex((x) => skel(x.ar) === skel(w.ar)) === i).map((w) => ({ ar: w.ar, loc: w.loc }));
  if (wrong.length < 2) return null;
  return { kind: 'cloze', fragment, word, options: shuffle([{ ar: word.ar, loc: word.loc }, ...wrong]) };
}

/** Vježba ponavljanja; `recognize` = riječ u drugom ajetu (vrijedi više za ponavljanje). */
export interface ReviewItem { ex: Exercise; kind: 'choice' | 'recognize' }

/**
 * Niz vježbi za skup riječi (ponavljanje, kamp): prvo "spoji parove", zatim po jedno pitanje za svaku riječ.
 * Ako riječ ima još primjera, češće se traži da je učenik prepozna u drugom ajetu.
 */
export function reviewItems(keys: string[], max: number, opts: { match?: boolean } = {}): ReviewItem[] {
  const chosen = keys.filter((k) => LEMMA_CONTEXT[k]).slice(0, max);
  const out: ReviewItem[] = [];
  // „Finde die Paare“ na početku ponavljanja (odmorište ima svoje parove: campPairs)
  if (opts.match !== false && chosen.length >= 3) {
    const pairs = shuffle(chosen).slice(0, 4).map((k) => LEMMA_CONTEXT[k].word)
      .filter((w, i, a) => w.gloss && a.findIndex((x) => x.gloss === w.gloss) === i)
      .map((w) => ({ id: w.loc, ar: w.ar, gloss: w.gloss, lemmas: w.lemmas, loc: w.loc }));
    if (pairs.length >= 3) out.push({ ex: { kind: 'match', pairs }, kind: 'choice' });
  }
  for (const k of chosen) {
    const ctx = LEMMA_CONTEXT[k];
    const others = ctx.examples.slice(1);
    if (others.length && Math.random() < 0.6) {
      const e = others[Math.floor(Math.random() * others.length)];
      out.push({ kind: 'recognize', ex: { kind: 'spot', fragment: e, word: focusWord(e), lemma: k, lemmaAr: LEMMAS[k]?.ar ?? ctx.word.ar } });
    } else if (ctx.word.gloss) {
      out.push({ kind: 'choice', ex: meaningQuestion(ctx.word, ctx.fragment) });
    }
  }
  return out;
}

/**
 * Odmorište (Rastplatz/Hütte): samo „Finde die Paare“ — 10 riječi na 2 ekrana (po 5 parova).
 * Mix: riječi ove dionice (najviše 6) + ranije naučene riječi iz prošlih lekcija, pomiješano.
 */
export function campPairs(sectionKeys: string[], learnedKeys: string[], total = 10, perScreen = 5): ReviewItem[] {
  const words: Word[] = [];
  const seenMeaning = new Set<string>(); const seenAr = new Set<string>(); const seenKey = new Set<string>();
  const add = (k: string) => {
    const w = LEMMA_CONTEXT[k]?.word;
    if (words.length >= total || !w || seenKey.has(k) || !w.gloss || !w.lemmas.length || w.gloss.length > 26) return;
    if (seenMeaning.has(norm(w.gloss)) || seenAr.has(skel(w.ar))) return;
    seenKey.add(k); seenMeaning.add(norm(w.gloss)); seenAr.add(skel(w.ar));
    words.push(w);
  };
  const section = new Set(sectionKeys);
  shuffle(sectionKeys).slice(0, 6).forEach(add);
  shuffle(learnedKeys.filter((k) => !section.has(k))).forEach(add);
  shuffle(sectionKeys).forEach(add); // prvo odmorište: još nema starijih riječi
  const mixed = shuffle(words).map((w) => ({ id: w.loc, ar: w.ar, gloss: w.gloss, lemmas: w.lemmas, loc: w.loc }));
  const out: ReviewItem[] = [];
  for (let i = 0; i < mixed.length; i += perScreen) {
    const pairs = mixed.slice(i, i + perScreen);
    if (pairs.length >= 3) out.push({ ex: { kind: 'match', pairs }, kind: 'choice' });
    else if (out.length) (out[out.length - 1].ex as Extract<Exercise, { kind: 'match' }>).pairs.push(...pairs);
  }
  return out;
}

/** Da li je dodirnuta riječ oblik tražene leme. */
export const isSpotCorrect = (q: Extract<Exercise, { kind: 'spot' }>, tapped: Word) =>
  tapped.lemmas.includes(q.lemma) || tapped.form === q.lemma || sameForm(tapped.ar, q.word.ar);

/**
 * Vježbe lekcije (najviše 4):
 * 1. Pronađi riječ u novom ajetu (zadnji primjer — prepoznavanje u novom kontekstu)
 * 2. Šta znači riječ u ovom ajetu (drugi primjer)
 * 3. Dopuni ajet (prvi primjer)
 * 4. Spoji parove (nova riječ + ranije naučene)
 */
export function lessonExercises(lesson: Lesson, known: string[], lemmaAr: string): Exercise[] {
  const ex: Exercise[] = [];
  const exs = lesson.examples;
  const last: Example = exs[exs.length - 1];
  if (exs.length > 1) ex.push({ kind: 'spot', fragment: last, word: focusWord(last), lemma: lesson.lemma, lemmaAr });
  const withMeaning = exs.find((e, i) => i > 0 && focusWord(e).gloss) ?? exs.find((e) => focusWord(e).gloss);
  if (withMeaning) ex.push(meaningQuestion(focusWord(withMeaning), withMeaning));
  const c = cloze(focusWord(exs[0]), exs[0]);
  if (c) ex.push(c);
  const pairs = matchPairs([focusWord(exs[0])], known, exs.flatMap((e) => e.words));
  if (pairs.length) ex.push({ kind: 'match', pairs });
  if (ex.length < 2) ex.push({ kind: 'listen', fragment: exs[0], word: focusWord(exs[0]) });
  return ex.slice(0, 4);
}
