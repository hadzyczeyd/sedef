import { Platform, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';

import type { Fragment, Word } from '@/content';
import { MAX_FONT_MULT, breakable, fitFont, longestWord, shown } from '@/lib/fit';
import { tr } from '@/lib/i18n';
import { C, F } from '@/theme';

import { ArabicText } from './ArabicText';

export type WordMark = 'active' | 'focus' | 'correct' | 'wrong' | 'known' | 'playing';

/**
 * Arabic verse, word by word. A word is always one unit (never split) and is tapped as a whole.
 * Right-to-left: row-reverse + wrap. `glosses` shows the German meaning under those words (only the target word has one);
 * `blank` hides one word (fill-in-the-blank exercise).
 */
export function ArabicLine({ words, marks = {}, onPress, scale = 1, blank, blankFill, glosses, glossOf = (w) => w.gloss }: {
  words: Word[]; marks?: Record<string, WordMark | undefined>; onPress?: (w: Word) => void; scale?: number;
  blank?: string; blankFill?: { ar: string; ok: boolean } | null; glosses?: Set<string>;
  /** značenje ispod riječi (zadano: značenje u ovom ajetu; lekcija dodaje i već naučene riječi) */
  glossOf?: (w: Word) => string;
}) {
  const size = 26 * scale;
  const { width, fontScale } = useWindowDimensions();
  return (
    <View style={s.arRow}>
      {words.map((w) => {
        const m = marks[w.loc];
        if (w.loc === blank) {
          return (
            <View key={w.loc} style={[s.word, s.blank, blankFill && (blankFill.ok ? s.correct : s.wrong)]}>
              {blankFill
                ? <ArabicText size={size} tight>{blankFill.ar}</ArabicText>
                : <Text style={[s.q, { fontSize: size * 0.7, lineHeight: size * 1.75 }]}>?</Text>}
            </View>
          );
        }
        return (
          <Pressable
            key={w.loc}
            onPress={onPress ? () => onPress(w) : undefined}
            disabled={!onPress}
            accessibilityRole={onPress ? 'button' : 'text'}
            accessibilityLabel={w.ar}
            style={({ pressed }) => [s.word, m && s[m], pressed && { opacity: 0.7, transform: [{ scale: 0.97 }] }]}>
            <ArabicText size={size} tight>{w.ar}</ArabicText>
            {/* njemački paket ima značenje samo za ciljnu riječ; ostale riječi se samo čuju */}
            {glosses?.has(w.loc) && glossOf(w) ? (() => {
              // nikad usred riječi („Diejen|igen“): pločica najviše ~3 arapske riječi široka; ako najduža njemačka riječ
              // ni tada ne stane, slova se smanje (riječ je ionako i dolje u prijevodu ajeta). +14 px rezerve za Android.
              const g = glossOf(w);
              const mult = shown(1, fontScale);
              const room = Math.min(width - 80, Math.max(90, size * 3.2));
              const fs = fitFont(g, room - 14, 13 * scale * mult, true, 0.55) / mult;
              return (
                <Text maxFontSizeMultiplier={MAX_FONT_MULT}
                  style={[s.gloss, { fontSize: fs, maxWidth: Math.min(width - 80, Math.max(room, longestWord(g, fs * mult, true) + 14)) }]}>{breakable(g)}</Text>
              );
            })() : null}
          </Pressable>
        );
      })}
    </View>
  );
}

/**
 * Gdje u rečenici stoji značenje ciljne riječi: samo kao cijela riječ (nikad usred druge riječi, npr. „in“ u „bringen“),
 * `occ`-to pojavljivanje (1 = prvo). -1 ako ga nema.
 */
export function findWhole(ctx: string, target: string, occ = 1): number {
  if (!target) return -1;
  const isL = (ch: string | undefined) => !!ch && /\p{L}|\p{N}/u.test(ch);
  let from = 0; let n = 0;
  for (;;) {
    const i = ctx.indexOf(target, from);
    if (i < 0) return -1;
    if (!isL(ctx[i - 1]) && !isL(ctx[i + target.length]) && ++n === occ) return i;
    from = i + 1;
  }
}

/**
 * Rečenica podijeljena na dijelove: `on` = dio značenja ciljne riječi. Značenje može imati više dijelova odvojenih
 * s „ … “ (npr. „erklärten … für Lüge“ u „Und sie erklärten Unsere Zeichen gänzlich für Lüge.“): prvi dio je
 * `occ`-to pojavljivanje, svaki sljedeći prvo pojavljivanje iza prethodnog. null ako se neki dio ne nađe.
 */
export function targetSegments(ctx: string, target: string | undefined, occ = 1): { t: string; on: boolean }[] | null {
  if (!target) return null;
  const parts = target.split(' … ');
  const out: { t: string; on: boolean }[] = [];
  let pos = 0;
  for (let k = 0; k < parts.length; k++) {
    const rest = ctx.slice(pos);
    const i = findWhole(rest, parts[k], k === 0 ? occ : 1);
    if (i < 0) return null;
    if (i > 0) out.push({ t: rest.slice(0, i), on: false });
    out.push({ t: parts[k], on: true });
    pos += i + parts[k].length;
  }
  if (pos < ctx.length) out.push({ t: ctx.slice(pos), on: false });
  return out;
}

/** Rečenica primjera s istaknutim značenjem ciljne riječi (`hideTarget`: ne otkrivati ga još). */
function Context({ ctx, target, occ, size, hideTarget }: { ctx: string; target?: string; occ?: number; size: number; hideTarget?: boolean }) {
  const seg = targetSegments(ctx, target, occ);
  const style = [s.en, { fontSize: size, lineHeight: size * 1.3 }];
  if (!seg) return <Text style={style}>{ctx}</Text>;
  return (
    <Text style={style}>
      {seg.map((x, i) => x.on
        ? <Text key={i} style={hideTarget ? s.hidden : s.target}>{hideTarget ? '•'.repeat(Math.min(8, x.t.length)) : x.t}</Text>
        : x.t)}
    </Text>
  );
}

/**
 * Prijevod primjera: rečenica primjera (cilj podebljan), ispod cijeli ajet (Rowwad, bez izmjena teksta), sitnije.
 * Izvor (Rowwad, QuranEnc.com, i napomena o radnim prijevodima) se navodi samo jednom, u Quellen (postavke),
 * nikad kod ajeta.
 */
export function Translation({ fragment, scale = 1, hideTarget, fullVerse = false }: {
  fragment: Fragment; scale?: number; hideTarget?: boolean;
  /** true: i prijevod cijelog ajeta. Zadano false — u lekciji i u vježbama dovoljan je dio u kontekstu i izvor (sura:ajet) */
  fullVerse?: boolean;
}) {
  const sameAsVerse = !!fragment.ctx && fragment.ctx.trim() === fragment.verse.trim();
  return (
    <View style={{ gap: 6 }}>
      {fragment.ctx ? <Context ctx={fragment.ctx} target={fragment.target} occ={fragment.occ} size={16 * scale} hideTarget={hideTarget} /> : null}
      {fullVerse && !sameAsVerse && fragment.verse ? (
        <View style={s.verseBox}>
          <Text style={s.verseLabel}>{tr('Full verse')}</Text>
          <Text style={[s.verse, { fontSize: 13 * scale, lineHeight: 16.5 * scale }]}>{fragment.verse}</Text>
        </View>
      ) : null}
    </View>
  );
}

const s = StyleSheet.create({
  arRow: { flexDirection: 'row-reverse', flexWrap: 'wrap', justifyContent: 'center', columnGap: 6, rowGap: 0 },
  // Android: ArabicText već ima nevidljivi razmak s obje strane (znakovi na kraju riječi), pa manje unutrašnjeg razmaka
  word: { borderRadius: 14, paddingHorizontal: Platform.OS === 'android' ? 3 : 8, borderWidth: 2, borderColor: 'transparent', alignItems: 'center', justifyContent: 'center' },
  active: { backgroundColor: C.priHi, borderColor: C.pri },
  focus: { borderColor: C.pri, borderStyle: 'dashed', backgroundColor: C.priSoft },
  correct: { backgroundColor: C.okHi, borderColor: C.ok },
  wrong: { backgroundColor: C.redSoft, borderColor: C.red },
  known: { backgroundColor: C.goldSoft, borderColor: C.gold },
  playing: { backgroundColor: C.priHi, borderColor: C.pri, transform: [{ scale: 1.06 }] },
  blank: { minWidth: 86, borderColor: C.lineDark, borderStyle: 'dashed', backgroundColor: C.bg },
  q: { fontFamily: F.bold, color: C.inkSoft, textAlign: 'center' },
  gloss: { fontFamily: F.medium, color: C.pri, textAlign: 'center', marginTop: -6, marginBottom: 6 },
  en: { fontFamily: F.text, color: C.ink, textAlign: 'center' },
  target: { fontFamily: F.bold, color: C.pri },
  hidden: { fontFamily: F.bold, color: C.lineDark, letterSpacing: 1 },
  verseBox: { backgroundColor: C.bg, borderRadius: 12, padding: 10, gap: 4 },
  verseLabel: { fontFamily: F.bold, fontSize: 11, letterSpacing: 0.6, color: C.inkSoft, textTransform: 'uppercase' },
  verse: { fontFamily: F.text, color: C.inkSoft },
});
