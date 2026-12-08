import { Ionicons } from '@expo/vector-icons';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { preloadAudio } from '@/lib/audio';
import { tr } from '@/lib/i18n';
import { goBack, goReplace } from '@/lib/nav';
import { useProgress, type Answer, type Reward } from '@/lib/progress';
import type { ReviewItem } from '@/lib/quiz';
import { C, F, scaleOf, type EtappeSymbol } from '@/theme';

import { Burst, ExerciseView } from './Exercises';
import { Screen } from './Screen';
import { Body, Btn, Label, ProgressBar } from './ui';

/**
 * Zajednički tok za ponavljanje i kamp (međukorak): niz vježbi, odgovori se upisuju jednom na kraju,
 * pa ekran s nagradom. `onFinish` upiše napredak i vrati nagradu.
 */
export function ReviewSession({ items, label, color, tint, etappe, onFinish, doneTitle, doneText, doneNote, doneExtra, doneIcon = 'ribbon', doneSymbol, empty, extraFooter, doneOverlay, doneHero, reviewHint }: {
  /** kratka rečenica za motivaciju ispod naslova (odmorište) */
  doneText?: string;
  /** dodatni red ispod nje (odmorište: udio riječi Kur'ana) */
  doneNote?: string;
  /** dodatni dio na završnom ekranu (kraj etape: nove cipele, podsjetnik, PDF savjet) */
  doneExtra?: ReactNode;
  items: ReviewItem[]; label: string; color: string; tint: string;
  /** etapa čiji se pejzaž blijedo vidi u pozadini */
  etappe?: number;
  onFinish: (answers: Answer[]) => Reward; doneTitle: string; doneIcon?: 'ribbon' | 'trophy'; doneSymbol?: EtappeSymbol;
  empty?: ReactNode; extraFooter?: ReactNode;
  /** preko cijelog završnog ekrana, ne prima dodire (Gipfel: kiša kristala) */
  doneOverlay?: ReactNode;
  /** umjesto znaka odmorišta na završnom ekranu (kraj etape: Wanderabzeichen) */
  doneHero?: ReactNode;
  /** umjesto „Richtig: x von y · +n“ samo napomena o ponavljanju (kraj etape) */
  reviewHint?: boolean;
}) {
  const p = useProgress();
  const scale = scaleOf(p.settings.fontScale);
  // snimci se pripreme odmah, da dodir zasvira bez čekanja
  useEffect(() => {
    void preloadAudio(
      items.flatMap((it) => ('fragment' in it.ex ? [it.ex.fragment.words.map((w) => w.loc)] : [])),
      items.flatMap((it) => (it.ex.kind === 'match' ? it.ex.pairs.map((x) => x.loc) : [])));
  }, [items]);
  const [i, setI] = useState(0);
  const [ok, setOk] = useState(0);
  const [total, setTotal] = useState(0);
  const answers = useRef<Answer[]>([]);
  const [reward, setReward] = useState<Reward | null>(null);

  const header = (
    <>
      <Pressable onPress={goBack} accessibilityRole="button" accessibilityLabel={tr('Close')} hitSlop={12} style={s.close}>
        <Ionicons name="close" size={28} color={C.inkSoft} />
      </Pressable>
      {items.length > 0 ? <View style={{ flex: 1 }}><ProgressBar value={i / items.length} color={color} height={16} /></View> : null}
    </>
  );

  if (items.length === 0 || i >= items.length) {
    return (
      <>
      <Screen header={header} tint={tint} etappe={etappe} footer={<>{extraFooter}<Btn kind={extraFooter ? 'secondary' : 'primary'} title={tr('Back to the path')} icon="map" onPress={() => goReplace('/')} /></>}>
        <View style={{ height: 4 }} />
        {items.length > 0 ? doneHero ? <View style={{ alignSelf: 'center' }}>{doneHero}</View> : <Burst icon={doneIcon} symbol={doneSymbol} color={color} size={88} /> : empty}
        <Text style={[s.h1, { color, textAlign: 'center' }]}>{items.length ? doneTitle : tr('All caught up')}</Text>
        {items.length && doneText ? <Text style={[s.cheer, { color }]}>{doneText}</Text> : null}
        {items.length && doneNote ? <Body style={{ textAlign: 'center', fontFamily: F.medium, fontSize: 16, lineHeight: 22 }}>{doneNote}</Body> : null}
        {/* kraj etape: kristali su već u naslovu („… 163 Bergkristalle gewonnen“) — umjesto „Richtig: 3 von 15 · +5“
            samo sitna, ohrabrujuća napomena šta slijedi s pogrešnim riječima */}
        {items.length && reviewHint ? (
          <Text style={s.hint}>{total - ok > 0 ? tr('🔁 {n} words come back for review soon.', { n: total - ok }) : tr('All pairs correct!')}</Text>
        ) : <Body style={{ textAlign: 'center' }}>
          {items.length
            ? (reward?.gems ? tr('Correct: {ok} of {total} · +{gems} crystals', { ok, total, gems: reward.gems }) : tr('Correct: {ok} of {total}', { ok, total }))
            : tr('No words to review right now. Come back tomorrow.')}
        </Body>}
        {items.length ? doneExtra : null}
      </Screen>
      {items.length ? doneOverlay : null}
      </>
    );
  }
  const it = items[i];
  return (
    <Screen header={header} tint={tint} etappe={etappe} scrollKey={i}>
      <Label>{label} · {i + 1} / {items.length}</Label>
      <ExerciseView key={i} ex={it.ex} scale={scale} onDone={(r) => {
        for (const x of r) for (const k of x.lemmas) answers.current.push({ lemma: k, kind: it.kind, correct: x.correct });
        const good = r.filter((x) => x.correct).length;
        setOk(ok + good); setTotal(total + r.length);
        if (i + 1 >= items.length) setReward(onFinish(answers.current));
        setI(i + 1);
      }} />
    </Screen>
  );
}

const s = StyleSheet.create({
  close: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  h1: { fontFamily: F.bold, fontSize: 23, color: C.ink },
  cheer: { fontFamily: F.bold, fontSize: 17, textAlign: 'center', lineHeight: 24 },
  hint: { fontFamily: F.text, fontSize: 14, color: C.inkSoft, textAlign: 'center', lineHeight: 20 },
});
