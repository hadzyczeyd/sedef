import { Ionicons } from '@expo/vector-icons';
import { useState, type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { LESSONS, LEVELS, focusWord, refLabel } from '@/content';
import { buzz } from '@/lib/feedback';
import { MAX_FONT_MULT } from '@/lib/fit';
import { tr } from '@/lib/i18n';
import { resume } from '@/lib/qfAudio';
import { kioskOffer } from '@/lib/rewards';
import { C, F, PAL, fmtNum } from '@/theme';

import { ArabicText } from './ArabicText';
import { BihMap, MAP_REGIONS } from './BihMap';
import { BootIcon, EtapaIcon } from './EtapaIcon';
import { ArabicLine, Translation } from './Fragment';
import { KioskIcon } from './KioskIcon';
import { Pearl } from './Pearl';
import { useFirstSound } from './Sound';
import { Btn, Card, ProgressBar } from './ui';
import { stopSound, useSound } from './usePlayer';

/**
 * Vodič kroz aplikaciju: šest kratkih koraka pri prvom pokretanju (poslije dobrodošlice i izbora zvuka),
 * kasnije iz „Kako ovo radi“. U drugom koraku se riječ zaista dodirne. Dok traje, skida se zvuk prve dionice.
 */
export function Tutorial({ first, onDone }: { /** prvo pokretanje: na kraju se čeka zvuk prve dionice */ first?: boolean; onDone: () => void }) {
  const [i, setI] = useState(0);
  const [tapped, setTapped] = useState(false);
  const snd = useFirstSound();
  const { width } = useWindowDimensions();
  const steps: { title: string; text: string; art: ReactNode }[] = [
    { title: tr('A journey through Bosnia'), art: <BihMap size={Math.min(width - 80, 270)} open={MAP_REGIONS.map(() => true)} reached={LEVELS.map((lv) => lv.n === 1)} current={1} names={LEVELS.map((lv) => lv.name)} />,
      text: tr('{n} words, {s} stages, from Gradačac to Baščaršija. Every word is one step on the path.', { n: fmtNum(LESSONS.length), s: LEVELS.length }) },
    { title: tr('Tap the word'), art: <TryWord onTap={() => setTapped(true)} />,
      text: tapped ? tr('That’s it! You hear the word and see what it means in this verse.') : tr('Try it: tap the marked word.') },
    { title: tr('Practise and repeat'), art: (
      <View style={{ alignSelf: 'stretch', gap: 10 }}>
        <Row icon="barbell" text={tr('Short exercises after each word')} />
        <Row icon="flag" text={tr('A rest stop after every 10 words')} />
        <Row icon="refresh" text={tr('Words come back so that they stay')} />
      </View>), text: tr('Words you get wrong come back more often. Nothing is lost if you take a break.') },
    { title: tr('Collect pearls'), art: (
      <View style={{ alignItems: 'center', gap: 20 }}>
        <View style={s.row}>{[44, 60, 44].map((z, k) => <Pearl key={k} size={z} />)}</View>
        <View style={s.row}>{kioskOffer('camp-1-1').map((it) => <KioskIcon key={it.id} item={it} size={38} />)}<BootIcon size={54} color="obicna" /></View>
      </View>), text: tr('Each lesson brings 1–3 pearls. At a rest stop you treat yourself at the Halal sofra, and at the end of a region you win new footwear.') },
    { title: tr('Learn verses by heart'), art: (
      <Card style={{ alignSelf: 'stretch', alignItems: 'center', gap: 10 }}>
        <Text style={{ fontSize: 40 }} maxFontSizeMultiplier={1}>📌</Text>
        <ArabicText size={26}>{LESSONS[0].examples[0].words.map((x) => x.ar).join(' ')}</ArabicText>
      </Card>), text: tr('Tap 📌 next to a verse. At the rest stops you learn it by heart, and you can share the list as a PDF.') },
    { title: tr('Where to find what'), art: (
      <View style={{ alignSelf: 'stretch', gap: 10 }}>
        <Row icon="person-circle" text={tr('Profile: your words, saved verses, sehara')} />
        <Row icon="map" text={tr('Map: how far you have come')} />
        <Row icon="information" text={tr('i: how everything works, and this guide')} />
        <Row icon="settings" text={tr('Settings: text size, night mode, sound')} />
      </View>), text: tr('Everything stays on your phone. Bismillah!') },
  ];
  const last = i === steps.length - 1;
  const wait = !!first && !snd.done;
  const move = (n: number) => { buzz.tap(); stopSound(); setI(n); };
  const finish = () => { stopSound(); onDone(); };
  const st = steps[i];
  return (
    <SafeAreaView style={s.safe} edges={['top', 'bottom']}>
      <View style={[s.inner, s.head]}>
        <EtapaIcon n={1} size={30} ring />
        <Text style={s.count} maxFontSizeMultiplier={MAX_FONT_MULT}>{i + 1} / {steps.length}</Text>
        <View style={{ flex: 1 }} />
        {!last ? <Pressable onPress={() => (wait ? move(steps.length - 1) : finish())} accessibilityRole="button" hitSlop={12}><Text style={s.skip} maxFontSizeMultiplier={MAX_FONT_MULT}>{tr('Skip')}</Text></Pressable> : null}
      </View>
      <ScrollView key={i} contentContainerStyle={s.scroll}>
        <View style={[s.inner, { gap: 20, alignItems: 'center' }]}>
          <View style={s.art}>{st.art}</View>
          <Text style={s.h1} accessibilityRole="header" maxFontSizeMultiplier={MAX_FONT_MULT}>{st.title}</Text>
          <Text style={s.text} maxFontSizeMultiplier={MAX_FONT_MULT}>{st.text}</Text>
        </View>
      </ScrollView>
      <View style={[s.inner, s.foot]}>
        <View style={s.dots}>{steps.map((_, k) => <View key={k} style={[s.dot, k === i && s.dotOn]} />)}</View>
        {last && wait ? (
          <View style={{ gap: 8 }}>
            <Text style={s.wait} maxFontSizeMultiplier={MAX_FONT_MULT}>{snd.failed ? tr('Download failed. Check internet and storage space.') : tr('The sound for the first words is on its way – {p} %', { p: Math.floor(snd.part * 100) })}</Text>
            <ProgressBar value={snd.part} height={10} />
          </View>
        ) : null}
        <View style={{ flexDirection: 'row', gap: 10 }}>
          {i > 0 ? <Btn kind="secondary" small icon="arrow-back" title={tr('Back')} onPress={() => move(i - 1)} style={{ flexBasis: '34%' }} /> : null}
          {!last ? <Btn small icon="arrow-forward" title={tr('Continue')} onPress={() => move(i + 1)} style={{ flex: 1 }} />
            : wait && snd.failed ? <Btn small icon="refresh" title={tr('Try again')} onPress={resume} style={{ flex: 1 }} />
              : <Btn small icon="play" title={first ? tr('Start climbing') : tr('Done')} disabled={wait} onPress={finish} style={{ flex: 1 }} />}
        </View>
        {/* bez interneta se ne ostaje zaglavljen: zvuk se skida čim veza bude dostupna */}
        {last && wait && snd.failed ? <Btn kind="quiet" small title={tr('Start without sound for now')} onPress={finish} /> : null}
      </View>
    </SafeAreaView>
  );
}

/** Pravi primjer iz prve lekcije: riječ se dodirne, čuje se i otkrije značenje. */
function TryWord({ onTap }: { onTap: () => void }) {
  const e = LESSONS[0].examples[0];
  const target = focusWord(e);
  const sound = useSound();
  const [open, setOpen] = useState(false);
  return (
    <Card style={{ alignSelf: 'stretch', gap: 8 }}>
      <Text style={s.ref}>{refLabel(e)}</Text>
      <ArabicLine words={e.words} scale={1.15} marks={{ [target.loc]: open ? 'active' : 'focus' }} glosses={new Set(open ? [target.loc] : [])}
        onPress={(w) => { buzz.tap(); sound.word(w.loc); if (w.loc === target.loc) { setOpen(true); onTap(); } }} />
      <Translation fragment={e} hideTarget={!open} />
    </Card>
  );
}

function Row({ icon, text }: { icon: 'barbell' | 'flag' | 'refresh' | 'person-circle' | 'map' | 'information' | 'settings'; text: string }) {
  return (
    <View style={s.line}>
      <View style={s.lineIcon}><Ionicons name={icon} size={20} color={PAL.goldBright} /></View>
      <Text style={s.lineText} maxFontSizeMultiplier={MAX_FONT_MULT}>{text}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg },
  inner: { width: '100%', maxWidth: 560, alignSelf: 'center', paddingHorizontal: 20 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingTop: 10, minHeight: 48 },
  count: { fontFamily: F.bold, fontSize: 14, color: C.inkSoft },
  skip: { fontFamily: F.bold, fontSize: 15, color: C.pri },
  scroll: { flexGrow: 1, justifyContent: 'center', paddingVertical: 12 },
  art: { minHeight: 200, alignSelf: 'stretch', alignItems: 'center', justifyContent: 'center' },
  h1: { fontFamily: F.bold, fontSize: 26, lineHeight: 32, color: C.ink, textAlign: 'center' },
  text: { fontFamily: F.text, fontSize: 17, lineHeight: 25, color: C.inkSoft, textAlign: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 14 },
  foot: { gap: 14, paddingTop: 8, paddingBottom: 14 },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 8 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: C.lineDark },
  dotOn: { width: 24, backgroundColor: C.pri },
  wait: { fontFamily: F.medium, fontSize: 14, color: C.inkSoft, textAlign: 'center' },
  ref: { fontFamily: F.medium, fontSize: 13, color: C.inkSoft, textAlign: 'center' },
  line: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: C.card, borderRadius: 16, borderWidth: 2, borderColor: C.line, padding: 12 },
  lineIcon: { width: 38, height: 38, borderRadius: 19, backgroundColor: PAL.emerald, alignItems: 'center', justifyContent: 'center' },
  lineText: { flex: 1, fontFamily: F.medium, fontSize: 15, lineHeight: 21, color: C.ink },
});
