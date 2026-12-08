import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';

import { EXAMPLE_BY_ID, LEMMA_CONTEXT, LEVELS, PATH, campById, isStageEndCamp, lessonById } from '@/content';
import type { FontScaleKey } from '@/theme';

import { BOOTS, GEMS, STARTER_BOOTS, goalOf, kioskItem, prizeBoots, type KioskItem } from './rewards';
import { answer, introduce, today, type AnswerKind, type LemmaState } from './srs';
import { loadItem, removeItem, saveItem } from './storage';

/**
 * Napredak se čuva lokalno na telefonu, posebno za svaki PROFIL (više ljudi može učiti na istom telefonu).
 * Tokom lekcije se ništa ne upisuje (staza ispod se ne iscrtava ponovo) — sve se upiše odjednom na kraju.
 *
 * Nagrade (jednostavno, vidi lib/rewards.ts): Fähnchen (1–3) po lekciji = isto toliko Bergkristalle;
 * kristali se troše u Halal-Kiosku na odmorištu; Wanderschuhe se osvajaju (vidi BOOTS).
 * (Stara polja xp/xpByDay/shields/shieldDays/boost/badges/reviews/days i postavke showTranslation/dailyGoal
 * se pri učitavanju brišu iz zapisa — 29.11.2026.)
 */
interface Settings { fontScale: FontScaleKey }
interface Saved {
  version: 1;
  completed: string[];
  /** zadnja lekcija na kojoj je učenik stao (za "Nastavi učiti") */
  current: string | null;
  lemmas: Record<string, LemmaState>;
  settings: Settings;
  /** najbolji rezultat po lekciji: 1–3 Fähnchen */
  stars: Record<string, number>;
  /** verzija redoslijeda lekcija; kad se promijeni, napredak se prevodi preko lema */
  contentVersion?: number;
  gems: number;
  /** 📌 gespeicherte Versteile (ID-jevi primjera), najnoviji prvi — za učenje napamet i PDF */
  saved: string[];
  /** učenje napamet (odmorište): 'ok' = „Kann ich“, 'again' = „Noch üben“ (ID primjera) */
  memo: Record<string, 'ok' | 'again'>;
  /** okrijepa na odmorištu: šta je učenik uzeo (id „riječ-mjesto“ -> broj) — „Moj ruksak“ */
  rucksack: Record<string, number>;
  /** obuća na stazi i osvojena obuća (jednostavna + trofeji regija, vidi BOOTS) */
  boots: string;
  ownedBoots: string[];
  /** ostalo iz QuranALP (izbor početnih cipela); ovdje uvijek true — nema izbora na početku */
  bootsChosen: boolean;
  /** „Moja sehara“: etape čija je nagrada osvojena (ostaje i kad se put krene ispočetka) */
  sehara: number[];
  /** boja cipela po etapi (broj etape -> boja): određuje se na prvoj lekciji etape; nove cipele vrijede od sljedeće etape */
  stageBoots: Record<string, string>;
}
export interface Profile { id: string; name: string; avatar: string; color: string; createdAt: string }

// 4 = 975 OBLIKA riječi (QAC Forms/Formen), 20 nivoa s kampovima; lekcije po lemama (verzija 3) se ne mogu prevesti
const CONTENT_VERSION = 4;
const OLD_KEY = 'razumij-kuran/progress';
const PROFILES_KEY = 'hd/profiles';
const ACTIVE_KEY = 'hd/active';
const progressKey = (id: string) => `hd/progress/${id}`;
const EMPTY: Saved = {
  version: 1, completed: [], current: null, lemmas: {}, settings: { fontScale: 'm' },
  stars: {}, contentVersion: CONTENT_VERSION, gems: 0, saved: [], memo: {},
  rucksack: {}, boots: 'obicna', ownedBoots: [...STARTER_BOOTS], bootsChosen: true, stageBoots: {}, sehara: [],
};

export interface Answer { lemma: string; kind: AnswerKind; correct: boolean }
/** nagrada na kraju lekcije, ponavljanja, odmorišta ili učenja napamet: samo Bergkristalle */
export interface Reward { gems: number; /** nove Wanderschuhe osvojene na kraju etape */ boots?: string }

interface Ctx extends Saved {
  ready: boolean;
  profiles: Profile[];
  profile: Profile | null;
  nextLesson: string | null;
  /** riječi na redu za ponavljanje: najranije prve, a među njima slabije prve */
  dueLemmas: string[];
  /** slabe riječi (nisu na redu, ali su često pogrešne ili tek pogrešno odgovorene) — najslabije prve */
  weakLemmas: string[];
  startLesson: (id: string) => void;
  /** kraj lekcije: Fähnchen (1–3) = isto toliko Bergkristalle */
  finishLesson: (id: string, lemmaKey: string, r: { stars: number }, answers: Answer[]) => Reward;
  finishReview: (answers: Answer[]) => Reward;
  /** kamp (odmorište) na kraju dionice: kratko igranje s njenim riječima; kristali se troše u kiosku */
  finishCamp: (id: string, answers: Answer[]) => Reward;
  /** Halal-Kiosk: zamijeni Bergkristalle za hranu/piće (false = nema dovoljno) */
  buyKiosk: (items: KioskItem[]) => boolean;
  /** boja cipela na stazi za etapu n (završene etape zadržavaju svoju boju) */
  bootsOf: (level: number) => string;
  /** Wanderschuhe obuti (samo dostupne boje); prvi izbor prije 1. etape označi `bootsChosen` */
  wearBoots: (id: string) => boolean;
  setSettings: (s: Partial<Settings>) => void;
  /** 📌 spremi / ukloni dio ajeta (ID primjera) */
  toggleSaved: (exampleId: string) => void;
  /** je li ovaj dio ajeta već spremljen (i pod drugim primjerom s istim riječima) */
  isSaved: (exampleId: string) => boolean;
  /** kraj učenja napamet: ocjene po dijelu ajeta (true = „Kann ich“); +1 💎 za svaki novi „Kann ich“ */
  finishMemo: (ratings: Record<string, boolean>) => Reward;
  createProfile: (p: Omit<Profile, 'id' | 'createdAt'>) => Promise<void>;
  updateProfile: (p: Partial<Omit<Profile, 'id' | 'createdAt'>>) => void;
  switchProfile: (id: string) => Promise<void>;
  deleteProfile: (id: string) => Promise<void>;
  /** put ispočetka (npr. poslije pauze): riječi, etape i Fähnchen se brišu; kristali, Erfrischungen, cipele, 📌 i postavke ostaju */
  restartPath: () => void;
}
const ProgressContext = createContext<Ctx | null>(null);

/** Isti dio ajeta (iste riječi) može biti primjer u više lekcija — sprema se samo jednom. */
const spanOf = (id: string) => {
  const e = EXAMPLE_BY_ID.get(id);
  return e ? `${e.words[0].loc}-${e.words[e.words.length - 1].loc}` : id;
};

function parse(raw: string | null): Saved {
  if (!raw) return EMPTY;
  try {
    const rawSaved = JSON.parse(raw) as Partial<Saved>;
    const saved = { ...EMPTY, ...rawSaved };
    // stara polja (XP, Regenjacken, Rückenwind, Wandernadeln, niz dana) se više ne čuvaju
    for (const k of ['xp', 'xpByDay', 'shields', 'shieldDays', 'boost', 'badges', 'reviews', 'days']) delete (saved as Record<string, unknown>)[k];
    const fs = saved.settings?.fontScale;
    saved.settings = { fontScale: fs === 'm' || fs === 'l' || fs === 'xl' ? fs : 'm' };
    if (saved.contentVersion !== CONTENT_VERSION) {
      // Sadržaj je prešao s lema na oblike riječi: put kreće ispočetka, a kristali ostaju.
      saved.completed = [];
      saved.lemmas = {};
      saved.stars = {};
      saved.current = null;
      saved.contentVersion = CONTENT_VERSION;
    }
    // lekcije koje više ne postoje (npr. izostavljeni oblici riječi Allah) se ne broje
    const known = new Set(PATH);
    saved.completed = saved.completed.filter((id) => known.has(id));
    saved.lemmas = Object.fromEntries(Object.entries(saved.lemmas).filter(([k]) => LEMMA_CONTEXT[k]));
    saved.stars = Object.fromEntries(Object.entries(saved.stars).filter(([id]) => known.has(id)));
    // 📌 samo postojeći primjeri (oštećeni ili stari podaci ne smiju srušiti aplikaciju)
    saved.saved = Array.isArray(saved.saved) ? saved.saved.filter((id): id is string => typeof id === 'string' && EXAMPLE_BY_ID.has(id)) : [];
    // isti dio ajeta spremljen dvaput (pod dva primjera) ostaje samo jednom
    const spans = new Set<string>();
    saved.saved = saved.saved.filter((id) => { const k = spanOf(id); if (spans.has(k)) return false; spans.add(k); return true; });
    const memo = saved.memo && typeof saved.memo === 'object' ? saved.memo : {};
    saved.memo = Object.fromEntries(Object.entries(memo).filter(([id, v]) => saved.saved.includes(id) && (v === 'ok' || v === 'again')));
    if (saved.current && !known.has(saved.current)) saved.current = null;
    // kiosk i cipele (oštećeni podaci ne smiju srušiti aplikaciju)
    const rs = saved.rucksack && typeof saved.rucksack === 'object' ? saved.rucksack : {};
    saved.rucksack = Object.fromEntries(Object.entries(rs).filter(([id, n]) => typeof n === 'number' && n > 0 && !!kioskItem(id)));
    // obuća: jednostavna je uvijek dostupna, trofeji samo ako su osvojeni; nema izbora na početku
    const owned = Array.isArray(saved.ownedBoots) ? saved.ownedBoots.filter((b) => BOOTS.some((x) => x.id === b && x.prize)) : [];
    saved.ownedBoots = [...STARTER_BOOTS, ...new Set(owned)];
    if (!saved.ownedBoots.includes(saved.boots)) saved.boots = STARTER_BOOTS[0];
    saved.bootsChosen = true;
    saved.sehara = Array.isArray(saved.sehara) ? [...new Set(saved.sehara.filter((n) => typeof n === 'number' && !!goalOf(n)))] : [];
    const sb = saved.stageBoots && typeof saved.stageBoots === 'object' ? saved.stageBoots : {};
    saved.stageBoots = Object.fromEntries(Object.entries(sb).filter(([, b]) => typeof b === 'string' && saved.ownedBoots.includes(b)));
    if (typeof saved.gems !== 'number' || !(saved.gems >= 0)) saved.gems = 0;
    return saved;
  } catch { return EMPTY; }
}

/** Zajednički kraj lekcije, ponavljanja, odmorišta i učenja napamet: Bergkristalle. */
function award(s: Saved, gems: number): { next: Saved; reward: Reward } {
  return { next: { ...s, gems: s.gems + gems }, reward: { gems } };
}

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<Saved>(EMPTY);
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [active, setActive] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const loaded = useRef<string | null>(null); // profil čiji je napredak učitan (tek tad se smije snimati)

  useEffect(() => {
    void (async () => {
      // oštećen zapis ne smije srušiti aplikaciju pri pokretanju: tada se kreće od praznog spiska
      let ps: Profile[] = [];
      try {
        const raw = JSON.parse((await loadItem(PROFILES_KEY)) ?? '[]') as unknown;
        if (Array.isArray(raw)) ps = raw.filter((p): p is Profile => !!p && typeof p.id === 'string' && typeof p.name === 'string');
      } catch { ps = []; }
      const id = (await loadItem(ACTIVE_KEY)) ?? ps[0]?.id ?? null;
      setProfiles(ps);
      if (id && ps.some((p) => p.id === id)) {
        setState(parse(await loadItem(progressKey(id))));
        setActive(id);
        loaded.current = id;
      }
      setReady(true);
    })();
  }, []);
  useEffect(() => { if (active && loaded.current === active) void saveItem(progressKey(active), JSON.stringify(state)); }, [state, active]);
  useEffect(() => { if (ready) void saveItem(PROFILES_KEY, JSON.stringify(profiles)); }, [profiles, ready]);

  const load = async (id: string) => {
    loaded.current = null;
    const s = parse(await loadItem(progressKey(id)));
    setState(s);
    setActive(id);
    loaded.current = id;
    await saveItem(ACTIVE_KEY, id);
  };

  // React Compiler sam memoizuje; ručni useMemo/useCallback nisu potrebni.
  const startLesson = (id: string) => setState((s) => (s.current === id || s.completed.includes(id) ? s : { ...s, current: id }));

  /** Odgovori mijenjaju samo riječi koje su već naučene (ili riječ ove lekcije) — riječ iz vježbe se ne "nauči" usput. */
  const apply = (s: Saved, answers: Answer[], learning?: string) => {
    const lemmas = { ...s.lemmas };
    for (const a of answers) if (lemmas[a.lemma] || a.lemma === learning) lemmas[a.lemma] = answer(lemmas[a.lemma], a.kind, a.correct);
    return lemmas;
  };

  const finishLesson: Ctx['finishLesson'] = (id, lemmaKey, r, answers) => {
    const s = state;
    const lemmas = apply(s, answers, lemmaKey);
    lemmas[lemmaKey] = introduce(lemmas[lemmaKey]);
    // prva lekcija etape: etapa dobija cipele koje su sada obučene (kasnije obučene vrijede od sljedeće etape)
    const lv = String(lessonById(id)?.level ?? '');
    const stageBoots = lv && !s.stageBoots[lv] ? { ...s.stageBoots, [lv]: s.boots } : s.stageBoots;
    const base: Saved = {
      ...s, lemmas, stageBoots,
      completed: s.completed.includes(id) ? s.completed : [...s.completed, id],
      current: null,
      stars: { ...s.stars, [id]: Math.max(s.stars[id] ?? 0, r.stars) },
    };
    // 1 Fähnchen = 1 Bergkristall
    const { next, reward } = award(base, Math.max(1, Math.min(3, r.stars)));
    setState(next);
    return reward;
  };

  const finishReview: Ctx['finishReview'] = (answers) => {
    const s = state;
    const { next, reward } = award({ ...s, lemmas: apply(s, answers) }, GEMS.review);
    setState(next);
    return reward;
  };

  const finishCamp: Ctx['finishCamp'] = (id, answers) => {
    const s = state;
    const base: Saved = {
      ...s, lemmas: apply(s, answers),
      completed: s.completed.includes(id) ? s.completed : [...s.completed, id],
      current: null,
    };
    const stageEnd = isStageEndCamp(id);
    const { next: n0, reward } = award(base, stageEnd ? GEMS.stageReview : GEMS.camp);
    // cilj etape: nagrada u seharu; kraj regije (etape 3, 7, 10, 14, 18) i finale: trofej obuće
    const lv = campById(id)?.level ?? 0;
    const next = stageEnd && !n0.sehara.includes(lv) ? { ...n0, sehara: [...n0.sehara, lv] } : n0;
    const prize = stageEnd ? prizeBoots(lv) : undefined;
    if (prize && !next.ownedBoots.includes(prize.id)) {
      setState({ ...next, ownedBoots: [...next.ownedBoots, prize.id] });
      return { ...reward, boots: prize.id };
    }
    setState(next);
    return reward;
  };

  const buyKiosk = (items: KioskItem[]) => {
    const price = items.reduce((n, it) => n + it.price, 0);
    if (!items.length || state.gems < price) return false;
    setState((s) => {
      if (s.gems < price) return s;
      const rucksack = { ...s.rucksack };
      for (const it of items) rucksack[it.id] = (rucksack[it.id] ?? 0) + 1;
      return { ...s, gems: s.gems - price, rucksack };
    });
    return true;
  };
  const bootsOf = (level: number) => state.stageBoots[String(level)] ?? state.boots;

  // Prije promjene cipela: svaka već započeta etapa zadrži cipele koje je do sada imala
  // (i etape iz vremena prije ove funkcije, koje nemaju zapis) — nove cipele vrijede tek od sljedeće nove etape.
  const freezeStarted = (s: Saved): Record<string, string> => {
    const sb = { ...s.stageBoots };
    for (const lv of LEVELS) if (!sb[lv.n] && lv.lessons.some((x) => s.completed.includes(x))) sb[lv.n] = s.boots;
    return sb;
  };
  const wearBoots = (id: string) => {
    if (!state.ownedBoots.includes(id)) return false;
    setState((s) => ({ ...s, stageBoots: freezeStarted(s), boots: id, bootsChosen: true }));
    return true;
  };

  const setSettings = (p: Partial<Settings>) => setState((s) => ({ ...s, settings: { ...s.settings, ...p } }));
  const toggleSaved = (id: string) => setState((s) => {
    const k = spanOf(id);
    const same = s.saved.filter((x) => spanOf(x) === k);
    if (!same.length) return { ...s, saved: [id, ...s.saved] };
    const memo = { ...s.memo }; for (const x of same) delete memo[x];
    return { ...s, saved: s.saved.filter((x) => spanOf(x) !== k), memo };
  });
  const isSaved = (id: string) => { const k = spanOf(id); return state.saved.some((x) => spanOf(x) === k); };

  const finishMemo: Ctx['finishMemo'] = (ratings) => {
    const s = state;
    const fresh = Object.entries(ratings).filter(([id, ok]) => ok && s.memo[id] !== 'ok').length;
    const memo = { ...s.memo };
    for (const [id, ok] of Object.entries(ratings)) if (s.saved.includes(id)) memo[id] = ok ? 'ok' : 'again';
    const { next, reward } = award({ ...s, memo }, fresh * GEMS.memo);
    setState(next);
    return reward;
  };

  const createProfile: Ctx['createProfile'] = async (p) => {
    const id = `p${Date.now().toString(36)}`;
    const profile: Profile = { ...p, id, createdAt: today() };
    // Prvi profil preuzima napredak iz ranije verzije aplikacije (prije profila).
    if (!profiles.length) {
      const old = await loadItem(OLD_KEY);
      if (old) await saveItem(progressKey(id), JSON.stringify(parse(old)));
    }
    const ps = [...profiles, profile];
    setProfiles(ps);
    await saveItem(PROFILES_KEY, JSON.stringify(ps));
    await load(id);
  };
  const updateProfile: Ctx['updateProfile'] = (patch) => setProfiles((ps) => ps.map((p) => (p.id === active ? { ...p, ...patch } : p)));
  const switchProfile = (id: string) => load(id);
  const deleteProfile = async (id: string) => {
    const ps = profiles.filter((p) => p.id !== id);
    setProfiles(ps);
    await removeItem(progressKey(id));
    if (id === active) {
      if (ps[0]) await load(ps[0].id);
      else { loaded.current = null; setActive(null); setState(EMPTY); await removeItem(ACTIVE_KEY); }
    }
  };

  const restartPath = () => setState((s) => ({ ...s, completed: [], lemmas: {}, stars: {}, current: null, memo: {}, stageBoots: {} }));

  const done = new Set(state.completed);
  // sljedeći korak na putu: prva nezavršena riječ ili kamp
  const nextLesson = (state.current && !done.has(state.current) ? state.current : null) ?? PATH.find((id) => !done.has(id)) ?? null;
  const t = today();
  // Anki: slabije riječi idu naprijed (tačnost svih odgovora; riječ bez odgovora se računa kao srednja)
  const acc = (v: LemmaState) => {
    const ok = v.choice.ok + v.recognize.ok; const total = v.choice.total + v.recognize.total;
    return total ? ok / total : 0.75;
  };
  const dueLemmas = Object.entries(state.lemmas).filter(([, v]) => v.due <= t)
    .sort((a, b) => a[1].due.localeCompare(b[1].due) || acc(a[1]) - acc(b[1])).map(([k]) => k);
  const weakLemmas = Object.entries(state.lemmas)
    .filter(([k, v]) => v.due > t && LEMMA_CONTEXT[k] && (v.choice.total + v.recognize.total) > 0 && (acc(v) < 0.75 || v.interval === 1))
    .sort((a, b) => acc(a[1]) - acc(b[1])).map(([k]) => k);
  const value: Ctx = {
    ...state, ready, profiles, profile: profiles.find((p) => p.id === active) ?? null,
    nextLesson, dueLemmas, weakLemmas,
    startLesson, finishLesson, finishReview, finishCamp, buyKiosk, bootsOf, wearBoots, setSettings, toggleSaved, isSaved, finishMemo,
    createProfile, updateProfile, switchProfile, deleteProfile, restartPath,
  };

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

export function useProgress() {
  const c = useContext(ProgressContext);
  if (!c) throw new Error('useProgress mora biti unutar ProgressProvider');
  return c;
}
