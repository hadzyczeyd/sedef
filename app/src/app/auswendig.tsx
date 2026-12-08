import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Burst } from '@/components/Exercises';
import { ArabicLine, Translation, type WordMark } from '@/components/Fragment';
import { Screen } from '@/components/Screen';
import { Body, Btn, Card, Label, ProgressBar } from '@/components/ui';
import { useSound } from '@/components/usePlayer';
import { EXAMPLE_BY_ID, campById, refLabel, type Example, type Word } from '@/content';
import { preloadAudio } from '@/lib/audio';
import { buzz } from '@/lib/feedback';
import { tr } from '@/lib/i18n';
import { memoItems } from '@/lib/memo';
import { goBack } from '@/lib/nav';
import { useProgress, type Reward } from '@/lib/progress';
import { C, F, levelColor, restOfCamp, scaleOf } from '@/theme';

/** sakrivena riječ: arapska crta (tatweel), da red zadrži oblik */
const GAP = 'ـــــ';

/**
 * Auswendiglernen — 📌 dijelovi ajeta, po izboru (sa odmorišta ili iz liste „Gespeicherte Verse“).
 * Za svaki dio: 1) slušaj i čitaj, 2)–3) sve više riječi se sakrije, 4) napamet (vidi se samo prijevod) → Aufdecken
 * → „Kann ich“ / „Noch üben“. „Noch üben“ se vraća na sljedećem odmorištu.
 */
export default function MemoRoute() {
  const { camp } = useLocalSearchParams<{ camp?: string }>();
  return <MemoScreen key={String(camp ?? '')} campId={camp ? String(camp) : null} />;
}

/** stalan redoslijed sakrivanja za jedan primjer (isti pri svakom otvaranju) */
function hideOrder(e: Example): number[] {
  let h = 0;
  for (const ch of e.id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const idx = e.words.map((_, i) => i);
  for (let i = idx.length - 1; i > 0; i--) {
    h = (h * 1103515245 + 12345) >>> 0;
    const j = h % (i + 1);
    [idx[i], idx[j]] = [idx[j], idx[i]];
  }
  return idx;
}

const STAGES = ['Listen & read', 'Some words hidden', 'More words hidden', 'From memory'] as const;

function MemoScreen({ campId }: { campId: string | null }) {
  const p = useProgress();
  const scale = scaleOf(p.settings.fontScale);
  const sound = useSound();
  const camp = campId ? campById(campId) : undefined;
  const color = levelColor(camp?.level ?? 1);
  // spisak se odredi jednom pri otvaranju (ocjene ga ne mijenjaju usred učenja)
  const [items] = useState(() => memoItems(campId, p.saved, p.memo).map((id) => EXAMPLE_BY_ID.get(id)).filter((e): e is Example => !!e));
  const [i, setI] = useState(0);
  const [stage, setStage] = useState(0);
  const [uncovered, setUncovered] = useState(false);
  const [peek, setPeek] = useState<Set<string>>(new Set());
  const [ratings, setRatings] = useState<Record<string, boolean>>({});
  const [reward, setReward] = useState<Reward | null>(null);

  useEffect(() => { void preloadAudio(items.map((e) => e.words.map((w) => w.loc)), []); }, [items]);

  const header = (
    <>
      <Pressable onPress={() => { sound.stop(); goBack(); }} accessibilityRole="button" accessibilityLabel={tr('Close')} hitSlop={12} style={s.close}>
        <Ionicons name="close" size={28} color={C.inkSoft} />
      </Pressable>
      {items.length > 0 ? <View style={{ flex: 1 }}><ProgressBar value={(i + stage / 4) / items.length} color={color.main} height={16} /></View> : null}
    </>
  );

  // kraj (ili ništa za učenje)
  if (items.length === 0 || i >= items.length) {
    const ok = Object.values(ratings).filter(Boolean).length;
    return (
      <Screen header={header} tint={color.soft} etappe={camp?.level} footer={<Btn title={tr('Back')} icon="arrow-back" onPress={goBack} />}>
        <View style={{ height: 24 }} />
        {items.length > 0 ? <Burst symbol={camp ? restOfCamp(camp).symbol : 'pin'} color={color.main} /> : null}
        <Text style={[s.h1, { color: color.main, textAlign: 'center' }]}>{items.length ? tr('Well memorised!') : tr('Nothing to memorise here')}</Text>
        <Body style={{ textAlign: 'center' }}>
          {items.length
            ? tr('You know {ok} of {total} by heart (+{gems} crystals). “Keep practising” comes back at the next rest stop.', { ok, total: items.length, gems: reward?.gems ?? 0 })
            : tr('Save parts of verses with 📌 in the lessons — they come back here to memorise.')}
        </Body>
      </Screen>
    );
  }

  const e = items[i];
  const locs = e.words.map((w) => w.loc);
  const order = hideOrder(e);
  const n = e.words.length;
  const hiddenCount = stage === 0 ? 0 : stage === 1 ? Math.ceil(n / 3) : stage === 2 ? Math.ceil((2 * n) / 3) : n;
  const hidden = new Set(uncovered ? [] : order.slice(0, hiddenCount).map((k) => e.words[k].loc).filter((loc) => !peek.has(loc)));
  const words: Word[] = e.words.map((w) => (hidden.has(w.loc) ? { ...w, ar: GAP } : w));
  const marks: Record<string, WordMark> = {};
  for (const loc of hidden) marks[loc] = 'focus';
  if (sound.playing?.id === e.id) marks[sound.playing.loc] = 'playing';
  const playingThis = sound.playing?.id === e.id;

  const nextStage = () => { buzz.tap(); sound.stop(); setPeek(new Set()); setStage(stage + 1); };
  const rate = (ok: boolean) => {
    (ok ? buzz.ok : buzz.tap)();
    sound.stop();
    const r = { ...ratings, [e.id]: ok };
    setRatings(r);
    if (i + 1 >= items.length) setReward(p.finishMemo(r));
    setI(i + 1); setStage(0); setUncovered(false); setPeek(new Set());
  };

  const footer = stage < 3
    ? <Btn title={stage === 0 ? tr('Hide some words') : tr('Hide more words')} icon="eye-off" color={color} onPress={nextStage} />
    : !uncovered
      ? <Btn title={tr('Reveal')} icon="eye" color={color} onPress={() => { buzz.tap(); setUncovered(true); sound.verse(e.id, locs); }} />
      : (
        <>
          <Btn title={tr('I know it')} icon="checkmark" color={color} onPress={() => rate(true)} />
          <Btn kind="secondary" title={tr('Keep practising')} icon="refresh" onPress={() => rate(false)} />
        </>
      );

  return (
    <Screen header={header} footer={footer} tint={color.soft} etappe={camp?.level} scrollKey={`${i}-${stage}`}>
      <Label>📌 {tr('Memorise')} · {i + 1} / {items.length}</Label>
      <Text style={[s.stage, { color: color.dark }]}>{stage + 1}. {tr(STAGES[stage])}</Text>
      <Body style={{ color: C.inkSoft }}>
        {stage === 0 ? tr('Listen and read along. Repeat it aloud.')
          : stage < 3 ? tr('Say the verse with the hidden words. Tap a gap to peek.')
            : uncovered ? tr('Did you know it?') : tr('Say the whole part from memory, then reveal it.')}
      </Body>
      <Card style={{ gap: 10 }}>
        <View style={s.head}>
          <Text style={s.ref}>{refLabel(e)}{e.partial ? ` · ${tr('part of the verse')}` : ''}</Text>
          <Pressable onPress={() => sound.verse(e.id, locs)} accessibilityRole="button" accessibilityLabel={playingThis ? tr('Stop') : tr('Listen word by word')} hitSlop={8}>
            <Ionicons name={playingThis ? 'stop-circle' : 'play-circle'} size={34} color={color.main} />
          </Pressable>
        </View>
        <ArabicLine words={words} marks={marks} scale={scale}
          onPress={(w) => { buzz.tap(); sound.word(w.loc, locs); if (hidden.has(w.loc)) setPeek((x) => new Set(x).add(w.loc)); }} />
        <Translation fragment={e} scale={scale * 0.95} />
      </Card>
      {p.memo[e.id] ? (
        <Text style={s.prev}>{p.memo[e.id] === 'ok' ? tr('Last time: I know it ✓') : tr('Last time: keep practising')}</Text>
      ) : null}
    </Screen>
  );
}

const s = StyleSheet.create({
  close: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  h1: { fontFamily: F.bold, fontSize: 26, color: C.ink },
  stage: { fontFamily: F.bold, fontSize: 18 },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  ref: { fontFamily: F.bold, fontSize: 13, color: C.inkSoft, flex: 1 },
  prev: { fontFamily: F.medium, fontSize: 13, color: C.inkSoft, textAlign: 'center' },
});
