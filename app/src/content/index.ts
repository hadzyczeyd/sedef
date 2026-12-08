/**
 * Sadržaj lekcija, generiše ga `content/build.mjs` — JSON se ne uređuje ručno.
 *
 * Model: jedna lekcija = jedan OBLIK riječi (QAC Forms / QAC-Formen, 975 oblika), redom po učestalosti.
 * 20 nivoa (grupe G01–G20), svaki podijeljen na dionice od 10 oblika s kampom (međukorakom) iza svake.
 * Uz oblik idu ajeti u kojima se javlja: El-Fatiha, zatim od sure 114 unazad.
 *
 * Tekstovi (značenja, rečenice primjera, prijevod cijelog ajeta, nazivi nivoa) su u text/de.json;
 * `setLanguage('de')` ih upiše u objekte lekcija pri pokretanju.
 *
 * Izvori: Tanzil (arapski), Quranic Arabic Corpus (oblici, raspored riječi),
 * paket korisnika QAC-Wortformen DE (značenja i rečenice),
 * Rowwad Translation Center (cijeli ajet, QuranEnc.com german_rwwad, bez izmjena teksta).
 * Njemački paket daje značenje samo ciljnoj riječi; ostale riječi ajeta nemaju glosu.
 */
import lessonsJson from './lessons.json';
import levelsJson from './levels.json';
import statsJson from './stats.json';
import surahsJson from './surahs.json';

export type Lang = 'de';

export interface Word {
  /** "surah:verse:word" (QAC numeracija) */
  loc: string;
  ar: string;
  /** ključ oblika za ciljnu riječ primjera (npr. "F0001"); ostale riječi [] */
  lemmas: string[];
  /** značenje riječi u ovom ajetu (samo ciljna riječ, iz paketa; ostale riječi: '') */
  gloss: string;
  /** oblik s liste kojem riječ pripada (za karticu riječi pri tapu, kao LingQ); nema ga za rijetke riječi */
  form?: string;
}
export interface Fragment {
  ref: string;
  surah: number;
  ayah: number;
  /** prikazan je samo dio ajeta */
  partial: boolean;
  words: Word[];
  /** prijevod cijelog ajeta (Rowwad, tačno kako je objavljen) */
  verse: string;
  /**
   * rečenica primjera i istaknuti dio u njoj (`target` je cijela riječ/riječi iz `ctx`, `occ`-to pojavljivanje;
   * prazno ako rečenica tu riječ ne prevodi posebno, npr. أَنْ bez „dass“)
   */
  ctx?: string;
  target?: string;
  occ?: number;
  /** rečenica primjera je radni prijevod "nach Rowwad formuliert", nije doslovni Rowwad tekst */
  arbeits?: boolean;
}
/** Primjer za oblik; `focus` je mjesto ciljne riječi. */
export interface Example extends Fragment { id: string; focus: string }
export interface Lesson {
  id: string;
  level: number;
  /** mjesto na listi učestalosti */
  rank: number;
  /** arapski oblik */
  title: string;
  /** ključ oblika ("F0001") — za ponavljanje i napredak */
  lemma: string;
  freq: number;
  examples: Example[];
}
export interface LemmaInfo { ar: string; rank: number; freq: number; pos: string; meaning: string; short: string; grammar: string; root: string; example: string }
/** `done`: naslov kad je etapa završena; `cheer`: rečenica za motivaciju na prelazu u sljedeću etapu (može biti prazna) */
export interface Level { n: number; group: string; name: string; subtitle: string; done: string; cheer: string; lessons: string[]; sections: string[][] }
interface Text {
  levels: { name: string; subtitle: string; done?: string; cheer?: string }[];
  forms: Record<string, { meaning: string; short: string; pos: string; grammar: string; root?: string }>;
  /** [rečenica primjera, istaknuti dio, 1 = Arbeitsübersetzung, značenje ispod riječi?, pojavljivanje?] */
  ex: Record<string, [string, string, 0 | 1, string?, number?]>;
  verses: Record<string, string>;
}

type RawLesson = Omit<Lesson, 'lemma'> & { key: string };
export const LESSONS: Lesson[] = (lessonsJson as RawLesson[]).map((l) => ({
  id: l.id, level: l.level, rank: l.rank, title: l.title, lemma: l.key, freq: l.freq,
  examples: l.examples.map((e) => ({ ...e, verse: '', words: e.words.map((w) => ({ ...w, gloss: '' })) })),
}));
export const LEVELS: Level[] = (levelsJson as Omit<Level, 'name' | 'subtitle' | 'done' | 'cheer'>[]).map((lv) => ({ ...lv, name: '', subtitle: '', done: '', cheer: '' }));
export const LEMMAS: Record<string, LemmaInfo> = {};
export const SURAHS = surahsJson as Record<string, { name: string }>;

const BY_ID = new Map(LESSONS.map((l) => [l.id, l]));
const LEVEL_BY_LESSON = new Map(LEVELS.flatMap((lv) => lv.lessons.map((id) => [id, lv] as const)));
export const lessonById = (id: string) => BY_ID.get(id);
export const levelOfLesson = (id: string) => LEVEL_BY_LESSON.get(id);
/** Oblici jednog nivoa (za brojač "x / 50"). */
export const levelLemmas = (lv: Level) => lv.lessons.map((id) => BY_ID.get(id)?.lemma).filter((k): k is string => !!k);
/** Svi primjeri po ID-u (📌 spremljeni dijelovi ajeta). */
export const EXAMPLE_BY_ID = new Map(LESSONS.flatMap((l) => l.examples.map((e) => [e.id, e] as const)));
/** lekcija (oblik) kojoj primjer pripada — za 📌 dijelove ajeta po dionicama */
export const LESSON_OF_EXAMPLE = new Map(LESSONS.flatMap((l) => l.examples.map((e) => [e.id, l.id] as const)));
export const focusWord = (e: Example) => e.words.find((w) => w.loc === e.focus)!;

/**
 * Udio svih riječi Kur'ana (77.429 mjesta po QAC) koje čine naučeni oblici — svako pojavljivanje se broji.
 * Riječ „Allah“ se ne uči posebno jer je svi znaju, pa se uvijek računa kao poznata.
 */
export function quranCoverage(doneLessonIds: Iterable<string>): number {
  const { quranWords, allahFreq } = statsJson as { quranWords: number; allahFreq: number };
  let n = allahFreq;
  for (const id of doneLessonIds) n += BY_ID.get(id)?.freq ?? 0;
  return Math.round((100 * n) / Math.max(1, quranWords));
}

// ---------- Kampovi (međukoraci) ----------
export interface Camp { id: string; level: number; k: number; lessons: string[] }
export const CAMPS: Camp[] = LEVELS.flatMap((lv) => lv.sections.map((ls, k) => ({ id: `camp-${lv.n}-${k + 1}`, level: lv.n, k: k + 1, lessons: ls })));
const CAMP_BY_ID = new Map(CAMPS.map((c) => [c.id, c]));
export const campById = (id: string) => CAMP_BY_ID.get(id);
export const isCamp = (id: string) => id.startsWith('camp-');
/** zadnje odmorište etape (ponavljanje cijele etape, ponuda novih Wanderschuhe) */
export const isStageEndCamp = (id: string) => { const c = CAMP_BY_ID.get(id); return !!c && c.k === LEVELS[c.level - 1]?.sections.length; };
/** Cijeli put redom: oblici dionice, pa njen kamp, pa sljedeća dionica… */
export const PATH: string[] = LEVELS.flatMap((lv) => lv.sections.flatMap((ls, k) => [...ls, `camp-${lv.n}-${k + 1}`]));
export const levelOfItem = (id: string) => (isCamp(id) ? LEVELS[(campById(id)?.level ?? 1) - 1] : levelOfLesson(id));

/** Prvi kontekst oblika (prvi primjer) — za ponavljanje, napredak i "spoji parove". */
export interface LemmaContext { key: string; lessonId: string; word: Word; fragment: Example; examples: Example[] }
export const LEMMA_CONTEXT: Record<string, LemmaContext> = Object.fromEntries(LESSONS.map((l) => [
  l.lemma, { key: l.lemma, lessonId: l.id, word: focusWord(l.examples[0]), fragment: l.examples[0], examples: l.examples },
]));

// ---------- Jezik ----------
let lang: Lang | null = null;
export const currentLang = (): Lang => lang ?? 'de';

/** Postavi jezik tekstova (značenja, prijevodi, nazivi nivoa). Poziva se prije iscrtavanja aplikacije. */
export function setLanguage(next: Lang) {
  if (lang === next) return;
  lang = next;
  // tekst se učita tek kad zatreba (Metro modul se izvršava pri prvom require)
  const T: Text = require('./text/de.json');
  for (const l of LESSONS) {
    for (const e of l.examples) {
      // [rečenica, istaknuti dio, radni prijevod, značenje ispod riječi (ako se razlikuje od istaknutog), pojavljivanje]
      const [ctx, target, arbeits, gloss, occ] = T.ex[e.id] ?? ['', '', 0];
      e.verse = T.verses[e.ref] ?? '';
      e.ctx = ctx;
      e.target = target;
      e.occ = occ || 1;
      e.arbeits = arbeits === 1;
      // samo ciljna riječ ima značenje (njemački paket nema glose ostalih riječi)
      for (const w of e.words) w.gloss = w.loc === e.focus ? gloss || target : '';
    }
    const f = T.forms[l.lemma];
    LEMMAS[l.lemma] = { ar: l.title, rank: l.rank, freq: l.freq, pos: f?.pos ?? '', meaning: f?.meaning ?? '', short: f?.short ?? '', grammar: f?.grammar ?? '', root: f?.root ?? '', example: l.examples[0].focus };
  }
  LEVELS.forEach((lv, i) => { lv.name = T.levels[i]?.name ?? `Etappe ${lv.n}`; lv.subtitle = T.levels[i]?.subtitle ?? ''; lv.done = T.levels[i]?.done ?? ''; lv.cheer = T.levels[i]?.cheer ?? ''; });
}
setLanguage('de');

export const refLabel = (f: Fragment) => `${SURAHS[String(f.surah)]?.name ?? `Sure ${f.surah}`} ${f.surah}:${f.ayah}`;
