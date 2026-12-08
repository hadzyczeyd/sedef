import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Animated, { FadeIn, FadeInDown, ZoomIn } from 'react-native-reanimated';

import type { Word } from '@/content';
import { buzz } from '@/lib/feedback';
import { MAX_FONT_MULT, breakable, fitFont, shown } from '@/lib/fit';
import { tr } from '@/lib/i18n';
import { isFindCorrect, isSpotCorrect, sameForm, shuffle, type Exercise, type Pair } from '@/lib/quiz';
import { C, F, type EtappeSymbol } from '@/theme';

import { ArabicText } from './ArabicText';
import { SymbolIcon } from './EtappeIcon';
import { ArabicLine, Translation, type WordMark } from './Fragment';
import { PinButton } from './PinButton';
import { Btn, Card } from './ui';
import { useSound } from './usePlayer';


/** Result of an exercise: correct/incorrect per lemma ("match pairs" covers several words). */
export type ExerciseResult = { lemmas: string[]; correct: boolean }[];

/** Bottom feedback panel (game style), never punishing. */
function FeedbackBar({ correct, text, onNext }: { correct: boolean; text?: string; onNext: () => void }) {
  // arapska pohvala je samo na kraju lekcije (uz Edelweiss), ovdje kratko „Richtig!“
  return (
    <Animated.View entering={FadeInDown.duration(250)} style={[s.feedback, { backgroundColor: correct ? C.okSoft : C.goldSoft }]}>
      <View style={s.fbHead}>
        <View style={[s.fbIcon, { backgroundColor: correct ? C.ok : C.gold }]}>
          <Ionicons name={correct ? 'checkmark' : 'bulb'} size={22} color="#fff" />
        </View>
        {correct
          ? <Text style={[s.fbTitle, { color: C.okDark }]}>{tr('Correct!')}</Text>
          : <Text style={[s.fbTitle, { color: C.goldDark }]}>{tr('Not quite — no worries.')}</Text>}
      </View>
      {text ? <Text style={s.fbText}>{text}</Text> : null}
      <Btn title={tr('Continue')} kind={correct ? 'primary' : 'gold'} color={correct ? { main: C.ok, dark: C.okDark } : undefined} onPress={onNext} />
    </Animated.View>
  );
}

/** Single-answer questions: meaning, find by meaning, find by form (spot), listen and tap. */
function SingleQuestion({ q, scale, onDone }: {
  q: Extract<Exercise, { kind: 'meaning' | 'find' | 'listen' | 'spot' }>; scale: number; onDone: (r: ExerciseResult) => void;
}) {
  const fragment = q.fragment;
  const sound = useSound();
  const fl = fragment.words.map((w) => w.loc);
  const [picked, setPicked] = useState<string | null>(null);
  const [tapped, setTapped] = useState<Word | null>(null);
  useEffect(() => { if (q.kind === 'listen') sound.word(q.word.loc, fl); }, [q]); // eslint-disable-line react-hooks/exhaustive-deps

  let correct: boolean | null = null;
  if (q.kind === 'meaning' && picked) correct = picked === q.answer;
  if (q.kind === 'find' && tapped) correct = isFindCorrect(q, tapped);
  if (q.kind === 'listen' && tapped) correct = tapped.loc === q.word.loc || sameForm(tapped.ar, q.word.ar);
  if (q.kind === 'spot' && tapped) correct = isSpotCorrect(q, tapped);
  const done = correct !== null;
  useEffect(() => { if (done) (correct ? buzz.ok : buzz.wrong)(); }, [done]); // eslint-disable-line react-hooks/exhaustive-deps

  const marks: Record<string, WordMark> = {};
  if (q.kind === 'meaning') marks[q.word.loc] = 'active';
  // ista riječ više puta u ajetu: svaka je tačna; zeleno je ona koja je dodirnuta (ili tražena, ako je pogrešno)
  const shownLoc = correct && tapped ? tapped.loc : q.word.loc;
  if (done && q.kind !== 'meaning') {
    marks[shownLoc] = 'correct';
    if (!correct && tapped) marks[tapped.loc] = 'wrong';
  }

  return (
    <View style={{ gap: 10 }}>
      <Text style={[s.prompt, { fontSize: 17 * scale, lineHeight: 22 * scale }]}>
        {q.kind === 'meaning' && tr('What does the highlighted word mean in this verse?')}
        {q.kind === 'find' && <>{tr('Tap the word that means')} <Text style={s.em}>„{q.gloss}“</Text></>}
        {q.kind === 'listen' && tr('Listen and tap the word you hear.')}
        {q.kind === 'spot' && tr('Find this word in a new verse:')}
      </Text>
      {q.kind === 'spot' && <ArabicText size={32 * scale} tight style={{ color: C.pri }}>{q.lemmaAr}</ArabicText>}
      <Card style={{ padding: 12 }}>
        <ArabicLine words={fragment.words} marks={marks} scale={scale} glosses={done ? new Set([shownLoc]) : undefined}
          onPress={q.kind !== 'meaning' && !done ? (w) => { setTapped(w); sound.word(w.loc, fl); } : undefined} />
      </Card>
      {q.kind === 'listen' && !done && <Btn kind="secondary" icon="volume-high" title={tr('Listen again')} onPress={() => sound.word(q.word.loc, fl)} />}
      {q.kind === 'meaning' && (
        <View style={{ gap: 10 }}>
          {q.options.map((o) => {
            const state = !done ? null : o === q.answer ? 'right' : o === picked ? 'wrong' : null;
            return (
              <Pressable key={o} disabled={done} onPress={() => { buzz.tap(); setPicked(o); }} accessibilityRole="button"
                style={({ pressed }) => [s.option, state === 'right' && s.optRight, state === 'wrong' && s.optWrong, pressed && s.pressed]}>
                <Text style={[s.optText, { fontSize: 17 * scale }]}>{o}</Text>
              </Pressable>
            );
          })}
        </View>
      )}
      {/* prvo prijevod ajeta (da se pročita), a „Richtig! / Weiter“ na dnu */}
      {done && (
        <Card style={{ gap: 4, padding: 12 }}>
          <View style={s.refRow}>
            <Text style={[s.ctx, { fontSize: 14 * scale, flex: 1, textAlign: 'left' }]}>{fragment.ref}</Text>
            <PinButton fragment={fragment} compact />
          </View>
          <Translation fragment={fragment} scale={scale * 0.9} />
        </Card>
      )}
      {done && (
        <FeedbackBar correct={!!correct}
          text={correct ? undefined : q.kind === 'meaning' ? tr('Here it means: “{a}”.', { a: q.answer })
            : q.word.gloss ? tr('The correct word is marked in green (“{g}”).', { g: q.word.gloss }) : tr('The correct word is marked in green.')}
          onNext={() => onDone([{ lemmas: q.kind === 'spot' ? [q.lemma] : q.word.lemmas, correct: !!correct }])} />
      )}
    </View>
  );
}

/** Match pairs: Arabic word ↔ meaning. */
function MatchPairs({ pairs, scale, onDone }: { pairs: Pair[]; scale: number; onDone: (r: ExerciseResult) => void }) {
  const sound = useSound();
  const [left] = useState(() => shuffle(pairs));
  const [right] = useState(() => shuffle(pairs));
  const [selL, setSelL] = useState<string | null>(null);
  const [selR, setSelR] = useState<string | null>(null);
  const [matched, setMatched] = useState<Set<string>>(new Set());
  const [missed, setMissed] = useState<Set<string>>(new Set());
  const [flash, setFlash] = useState<string[]>([]);
  const done = matched.size === pairs.length;

  const attempt = (l: string | null, r: string | null) => {
    if (!l || !r) return;
    if (l === r) {
      buzz.ok();
      setMatched((m) => new Set(m).add(l));
    } else {
      buzz.wrong();
      setMissed((m) => new Set(m).add(l).add(r));
      setFlash([l, `r:${r}`]);
      setTimeout(() => setFlash([]), 600);
    }
    setSelL(null); setSelR(null);
  };

  // Amiri Quran je visok font (na Androidu ~2,8 × veličina slova s razmakom) — pločice su zato iste visine u obje kolone
  // i dovoljno visoke da arapska riječ s harakatima stane cijela.
  const tileH = { height: Math.round(78 * scale) };
  // širina teksta u pločici (Screen: 16 px sa strane, 10 px između kolona, pločica 6 px + okvir 2 px)
  const { width, fontScale } = useWindowDimensions();
  const textW = (Math.min(width, 620) - 32 - 10) / 2 - 16;
  // cijela najduža riječ u jednom redu: slova se smanje koliko treba (stvarna veličina uključuje sistemsko povećanje)
  const glossSize = (g: string) => {
    const base = 16 * scale; const mult = shown(base, fontScale) / base;
    return fitFont(g, textW, base * mult, true) / mult;
  };
  return (
    <View style={{ gap: 10 }}>
      <Text style={[s.prompt, { fontSize: 17 * scale, lineHeight: 22 * scale }]}>{tr('Match each word with its meaning')}</Text>
      <View style={s.matchRow}>
        <View style={s.matchCol}>
          {right.map((p) => {
            const isDone = matched.has(p.id); const sel = selR === p.id; const bad = flash.includes(`r:${p.id}`);
            return (
              <Pressable key={p.id} disabled={isDone} accessibilityRole="button"
                onPress={() => { buzz.tap(); setSelR(p.id); attempt(selL, p.id); }}
                style={[s.tile, tileH, sel && s.tileSel, bad && s.tileBad, isDone && s.tileDone]}>
                <Text style={[s.tileText, { fontSize: glossSize(p.gloss) }, isDone && { color: C.okDark }]} numberOfLines={2} adjustsFontSizeToFit
                  maxFontSizeMultiplier={MAX_FONT_MULT}>{breakable(p.gloss)}</Text>
              </Pressable>
            );
          })}
        </View>
        <View style={s.matchCol}>
          {left.map((p) => {
            const isDone = matched.has(p.id); const sel = selL === p.id; const bad = flash.includes(p.id);
            return (
              <Pressable key={p.id} disabled={isDone} accessibilityRole="button" accessibilityLabel={p.ar}
                onPress={() => { sound.word(p.loc); setSelL(p.id); attempt(p.id, selR); }}
                style={[s.tile, tileH, sel && s.tileSel, bad && s.tileBad, isDone && s.tileDone]}>
                <ArabicText size={23 * scale} tight style={isDone ? { color: C.pri } : undefined}>{p.ar}</ArabicText>
              </Pressable>
            );
          })}
        </View>
      </View>
      {done && (
        <FeedbackBar correct={missed.size === 0} text={missed.size ? tr('All pairs matched. The words that tripped you up will come back in review.') : undefined}
          onNext={() => onDone(pairs.map((p) => ({ lemmas: p.lemmas, correct: !missed.has(p.id) })))} />
      )}
    </View>
  );
}

/** Fill in the verse: one word is missing; its meaning and the translation are the hint. */
function Cloze({ q, scale, onDone }: {
  q: Extract<Exercise, { kind: 'cloze' }>; scale: number; onDone: (r: ExerciseResult) => void;
}) {
  const fragment = q.fragment;
  const sound = useSound();
  const fl = fragment.words.map((w) => w.loc);
  const [pick, setPick] = useState<{ ar: string; loc: string } | null>(null);
  const correct = pick ? pick.loc === q.word.loc : null;
  return (
    <View style={{ gap: 10 }}>
      <Text style={[s.prompt, { fontSize: 17 * scale, lineHeight: 22 * scale }]}>{tr('Which word is missing?')}</Text>
      <Card style={{ gap: 6, padding: 12 }}>
        <ArabicLine words={fragment.words} scale={scale} blank={q.word.loc} blankFill={pick ? { ar: pick.ar, ok: !!correct } : null} />
        <Text style={[s.hint, { fontSize: 15 * scale }]}>{tr('Missing word:')} <Text style={s.em}>„{q.word.gloss}“</Text></Text>
        <Translation fragment={fragment} scale={scale * 0.92} />
        {pick ? <PinButton fragment={fragment} compact /> : null}
      </Card>
      <View style={s.clozeRow}>
        {q.options.map((o) => (
          <Pressable key={o.loc} disabled={!!pick} accessibilityRole="button" accessibilityLabel={o.ar}
            onPress={() => { const ok = o.loc === q.word.loc; (ok ? buzz.ok : buzz.wrong)(); setPick(o); sound.word(q.word.loc, fl); }}
            style={({ pressed }) => [s.clozeTile, pick?.loc === o.loc && (correct ? s.optRight : s.optWrong), pressed && s.pressed]}>
            <ArabicText size={26 * scale} tight>{o.ar}</ArabicText>
          </Pressable>
        ))}
      </View>
      {pick && (
        <FeedbackBar correct={!!correct} text={correct ? undefined : tr('The correct word is {w}.', { w: q.word.ar })}
          onNext={() => onDone([{ lemmas: q.word.lemmas, correct: !!correct }])} />
      )}
    </View>
  );
}

export function ExerciseView({ ex, scale, onDone }: { ex: Exercise; scale: number; onDone: (r: ExerciseResult) => void }) {
  return (
    <Animated.View entering={FadeIn.duration(220)}>
      {ex.kind === 'match' && <MatchPairs pairs={ex.pairs} scale={scale} onDone={onDone} />}
      {ex.kind === 'cloze' && <Cloze q={ex} scale={scale} onDone={onDone} />}
      {ex.kind !== 'match' && ex.kind !== 'cloze' && <SingleQuestion q={ex} scale={scale} onDone={onDone} />}
    </Animated.View>
  );
}

/** Big flag/trophy for celebrations; `symbol` = znak odmorišta umjesto ikone. */
export function Burst({ icon = 'flag', symbol, color = C.gold, size = 120 }: { icon?: 'flag' | 'trophy' | 'ribbon'; symbol?: EtappeSymbol; color?: string; size?: number }) {
  const k = size / 120;
  return (
    <Animated.View entering={ZoomIn.springify().damping(9)} style={[s.burst, { backgroundColor: color, width: size, height: size, borderRadius: size / 2 }]}>
      {symbol ? <SymbolIcon symbol={symbol} size={74 * k} bg={color} /> : <Ionicons name={icon} size={64 * k} color="#fff" />}
    </Animated.View>
  );
}

const s = StyleSheet.create({
  prompt: { fontFamily: F.bold, color: C.ink, textAlign: 'center' },
  em: { fontFamily: F.bold, color: C.pri },
  ctx: { fontFamily: F.medium, color: C.inkSoft, textAlign: 'center' },
  hint: { fontFamily: F.medium, color: C.ink, textAlign: 'center' },
  refRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  option: { minHeight: 50, borderRadius: 16, borderWidth: 2, borderBottomWidth: 4, borderColor: C.line, backgroundColor: C.card, justifyContent: 'center', paddingHorizontal: 18 },
  optRight: { borderColor: C.ok, backgroundColor: C.okHi },
  optWrong: { borderColor: C.red, backgroundColor: C.redSoft },
  optText: { fontFamily: F.medium, color: C.ink, textAlign: 'center' },
  pressed: { transform: [{ translateY: 2 }], opacity: 0.9 },
  feedback: { borderRadius: 20, padding: 16, gap: 12 },
  fbHead: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  fbIcon: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  fbTitle: { fontFamily: F.bold, fontSize: 21 },
  fbText: { fontFamily: F.text, fontSize: 17, color: C.ink, lineHeight: 25 },
  matchRow: { flexDirection: 'row', gap: 10 },
  matchCol: { flex: 1, gap: 10 },
  tile: { borderRadius: 16, borderWidth: 2, borderBottomWidth: 4, borderColor: C.line, backgroundColor: C.card, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 },
  tileSel: { borderColor: C.pri, backgroundColor: C.priSoft },
  tileBad: { borderColor: C.red, backgroundColor: C.redSoft },
  tileDone: { borderColor: C.okHi, backgroundColor: C.okSoft, opacity: 0.55 },
  tileText: { fontFamily: F.medium, color: C.ink, textAlign: 'center' },
  clozeRow: { flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 10, justifyContent: 'center' },
  clozeTile: { minWidth: 96, borderRadius: 16, borderWidth: 2, borderBottomWidth: 4, borderColor: C.line, backgroundColor: C.card, paddingHorizontal: 12, alignItems: 'center' },
  burst: { width: 120, height: 120, borderRadius: 60, alignItems: 'center', justifyContent: 'center', alignSelf: 'center', shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 12, shadowOffset: { width: 0, height: 6 }, elevation: 6 },
});
