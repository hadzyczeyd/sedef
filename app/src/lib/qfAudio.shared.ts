/** Zajedničko za telefon (qfAudio.ts) i web preview (qfAudio.web.ts). */

/**
 * Ako Quran Foundation povuče dozvolu: postavi na `false` i objavi novu verziju.
 * Tada se pri prvom pokretanju brišu svi preuzeti snimci, a aplikacija radi bez zvuka.
 */
export const QF_ALLOWED: boolean = true;
export const QF_KEY = 'hd/qf-audio';
/** obavezna oznaka izvora iz dozvole (doslovno) */
export const QF_CREDIT = 'Quran data provided by Quran Foundation';

/** 'all' = svih 21 etapa odmah; 'stage' = etapa po etapa; null = još nije izabrano (ili su snimci obrisani) */
export type QfMode = 'all' | 'stage';
export interface QfState {
  /** izbor je učitan */
  ready: boolean;
  mode: QfMode | null;
  files: number;
  pending: number;
  /** preuzimanje stoji (nema interneta ili mjesta); samo se nastavlja */
  failed: boolean;
}
export const isMode = (x: unknown): x is QfMode => x === 'all' || x === 'stage';

/**
 * Fajlovi su numerisani po mjestu riječi u ajetu, isto kao naš `loc`.
 * NE koristiti `audio_url` iz njihovog API-ja: tamo su brojevi poslije znakova za pauzu pomjereni.
 */
export function qfUrl(loc: string): string {
  return `https://audio.qurancdn.com/wbw/${loc.split(':').map((x) => x.padStart(3, '0')).join('_')}.mp3`;
}
