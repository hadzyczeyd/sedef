import { Asset } from 'expo-asset';

import { FILES, VERSES, WORDS } from '@/content/wordAudio';

/**
 * JEDAN izvor zvuka za cijelu aplikaciju: „muallim“ snimci riječi, ugrađeni (rade bez interneta).
 * Svaki primjer (ajet ili dio ajeta) je jedan fajl u kojem su riječi jedna za drugom;
 * riječ = njen dio fajla, ajet = cijeli fajl. Glas je zato svuda isti.
 */
export type Sound = number | { uri: string };
/** dio fajla: fajl, početak i kraj u ms; za ajet i početak svake riječi */
export interface Clip { file: number; start: number; end: number; locs?: string[]; starts?: number[] }

const keyOf = (locs: string[]) => `${locs[0]}-${locs[locs.length - 1]}`;

/** Cijeli primjer (ajet/dio ajeta) kao jedan snimak, ili null ako neka riječ nema snimak. */
export function verseClip(locs: string[]): Clip | null {
  const v = locs.length ? VERSES[keyOf(locs)] : undefined;
  if (!v || v[1] !== 1) return null;
  const starts = v.slice(2, -1);
  // primjer je dio većeg fajla (isti ajet dijele primjeri koji se preklapaju), pa ne počinje nužno od nule
  return { file: v[0], start: starts[0], end: v[v.length - 1], locs, starts };
}

/** Jedna riječ. Ako je poznat primjer u kojem se prikazuje, uzima se iz njegovog fajla (već pripremljen). */
export function wordClip(loc: string, inLocs?: string[]): Clip | null {
  if (inLocs) {
    const v = verseClip(inLocs);
    const i = inLocs.indexOf(loc);
    if (v?.starts && i >= 0) return { file: v.file, start: v.starts[i], end: v.starts[i + 1] ?? v.end };
  }
  const w = WORDS[loc];
  return w ? { file: w[0], start: w[1], end: w[2] } : null;
}

// Lokalne kopije ugrađenih fajlova, da dodir odmah zasvira i u Expo Go (gdje fajlovi stižu preko mreže).
const localUri = new Map<number, string>();
export const sourceOf = (file: number): Sound => {
  const uri = localUri.get(file);
  return uri ? { uri } : FILES[file];
};

/**
 * Unaprijed pripremi fajlove za ove primjere (lista riječi po primjeru) i pojedinačne riječi.
 * Samo kopija fajla, bez pravljenja dodatnih plejera: ranije je `preload()` za svaki fajl pravio
 * Android media dekoder na glavnoj niti, baš dok se otvarala lekcija.
 */
export function preloadAudio(fragments: string[][], words: string[] = []) {
  const files = new Set<number>();
  for (const f of fragments) { const v = verseClip(f); if (v) files.add(v.file); }
  for (const l of words) { const w = WORDS[l]; if (w) files.add(w[0]); }
  return Promise.all([...files].filter((f) => !localUri.has(f)).map(async (f) => {
    try {
      const a = await Asset.fromModule(FILES[f]).downloadAsync();
      if (a.localUri) localUri.set(f, a.localUri);
    } catch { /* bez pripreme: svira se direktno iz paketa */ }
  }));
}
