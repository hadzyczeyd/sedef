import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Modal, Pressable, Share, StyleSheet, Text, View } from 'react-native';
import Animated, { ZoomIn, cancelAnimation, useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';

import { ArabicText } from '@/components/ArabicText';
import { PearlRain } from '@/components/PearlRain';
import { DonateReminder } from '@/components/Donate';
import { BootIcon, HikeBadge } from '@/components/EtapaIcon';
import { Kiosk } from '@/components/Kiosk';
import { StationArt } from '@/components/StationArt';
import { ReviewSession } from '@/components/ReviewSession';
import { Screen } from '@/components/Screen';
import { Body, Btn } from '@/components/ui';
import { MAX_FONT_MULT } from '@/lib/fit';
import { LESSONS, LEVELS, PATH, campById, isCamp, isStageEndCamp, lessonById, quranCoverage } from '@/content';
import { REMINDER_STAGES } from '@/lib/donate';
import { tr } from '@/lib/i18n';
import { memoItems } from '@/lib/memo';
import { go, goBack, goReplace } from '@/lib/nav';
import { useProgress } from '@/lib/progress';
import { GEMS, bootName, prizeBoots, regionOf, stationOf } from '@/lib/rewards';
import { campPairs } from '@/lib/quiz';
import { C, F, etapaOf, levelColor, restOfCamp } from '@/theme';

/**
 * Odmorište na kraju dionice (10 riječi): odmori se, pa ponovi.
 *  1. dolazak: mjesto i regija — okrijepa u Halal kiosku PO IZBORU, „Ponovi riječi“ OBAVEZNO;
 *  2. ponavljanje („Spoji parove“); tek tada se odmorište računa kao pređeno;
 *  3. „Nastavi put“ → sljedeća riječ (prije ponavljanja sljedeća dionica ostaje zaključana).
 */
export default function CampRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <CampScreen key={String(id)} id={String(id)} />;
}

function CampScreen({ id }: { id: string }) {
  const camp = campById(id);
  const p = useProgress();
  const keys = (camp?.lessons ?? []).map((l) => lessonById(l)?.lemma).filter((k): k is string => !!k);
  // zadnje odmorište etape: ponavljanje riječi CIJELE etape (15 riječi na 3 ekrana); poslije etapa 5/10/15/20 nove
  // obuća kao nagrada na kraju regije, a na finalu (etapa 21) biseri padaju kao kiša
  const level = camp ? LEVELS[camp.level - 1] : undefined;
  const stageEnd = !!camp && isStageEndCamp(camp.id);
  const stageKeys = (level?.lessons ?? []).map((l) => lessonById(l)?.lemma).filter((k): k is string => !!k);
  // ponavljanje: „Spoji parove“ — 10 riječi (ova dionica + ranije naučene) na 2 ekrana
  const [items] = useState(() => (stageEnd ? campPairs(stageKeys, [], 15) : campPairs(keys, Object.keys(p.lemmas))));
  const [phase, setPhase] = useState<'rest' | 'review'>('rest');
  if (!camp) {
    return <Screen><Body>{tr('Lesson not found.')}</Body><Btn title={tr('Back to the path')} onPress={() => goReplace('/')} /></Screen>;
  }
  const color = levelColor(camp.level);
  const next = PATH[PATH.indexOf(camp.id) + 1];
  const nextLesson = next && !isCamp(next) ? lessonById(next) : undefined;
  const rest = restOfCamp(camp);
  // 📌 po izboru: pinovani dijelovi ajeta ove dionice (+ ranije „Vježbaj dalje“) za učenje napamet
  const memoCount = memoItems(camp.id, p.saved, p.memo).length;
  const learned = p.completed.filter((x) => !isCamp(x)).length;
  const summit = stageEnd && camp.level === LEVELS.length;
  const prize = stageEnd ? prizeBoots(camp.level) : undefined;
  const station = stationOf(camp.id);
  // kraj etape: riječi do UKLJUČUJUĆI ovu etapu (i kad se ranije odmorište ponavlja, broj odgovara toj etapi)
  const upTo = new Set(LEVELS.slice(0, camp.level).flatMap((lv) => lv.lessons).filter((id) => p.completed.includes(id)));
  const words = upTo.size;
  const coverage = tr('That is {p}% of the Qur’an text.', { p: quranCoverage(stageEnd ? upTo : p.completed) });
  // kraj etape (poslije ponavljanja): naslov s brojem osvojenih bisera
  // = biseri iz lekcija etape + ponavljanja na njenim odmorištima (+2, a na kraju etape +5)
  const stageGems = level ? level.lessons.reduce((n, x) => n + (p.stars[x] ?? 0), 0)
    + p.completed.filter((x) => x.startsWith(`camp-${level.n}-`)).reduce((n, x) => n + (isStageEndCamp(x) ? GEMS.stageReview : GEMS.camp), 0) : 0;

  if (phase === 'rest' && items.length > 0) {
    const food = (station?.food.length ?? 0) > 0;
    // redni brojevi koraka (izračunati unaprijed — React Compiler ne garantuje redoslijed izraza u JSX-u)
    const stepReview = food ? 2 : 1;
    return (
      <Screen
        header={(
          <Pressable onPress={goBack} accessibilityRole="button" accessibilityLabel={tr('Close')} hitSlop={12} style={s.close}>
            <Ionicons name="close" size={28} color={C.inkSoft} />
          </Pressable>
        )}
        footer={<Btn title={`🔁 ${tr('Review words')}`} color={color} onPress={() => setPhase('review')} />}>
        {/* dolazak: kartica stanice — mekana ilustracija mjesta s tamnim prelivom 60 %, preko nje vrsta stanice i mjesto (ruta.csv);
            nagrada i poruka dolaze na kraju, poslije ponavljanja */}
        <View style={s.stationCard}>
          <StationArt place={station?.place ?? ''} />
          <Text style={s.stationKicker} maxFontSizeMultiplier={MAX_FONT_MULT}>{station?.kind ?? tr(rest.done)} · {regionOf(camp.level)}</Text>
          {station ? <Text style={s.stationPlace} maxFontSizeMultiplier={MAX_FONT_MULT}>{station.place}</Text> : null}
        </View>
        {station?.msg ? (
          <View style={s.msg}>
            <Text style={s.msgText} maxFontSizeMultiplier={MAX_FONT_MULT}>{station.msg}</Text>
          </View>
        ) : null}
        {/* kraj regije i finale: odmah ispod naslova (na telefonu se vidi bez skrolanja) */}
        {prize && !p.ownedBoots.includes(prize.id) ? (
          <View style={s.boots}>
            <BootIcon size={40} color={prize.id} />
            <Text style={s.bootsText} maxFontSizeMultiplier={MAX_FONT_MULT}>{tr('Win the regional trophy here!')}</Text>
          </View>
        ) : null}
        {food ? (
          <>
            <Text style={s.step} maxFontSizeMultiplier={MAX_FONT_MULT}>1. {tr('Get a refreshment')}</Text>
            <Kiosk camp={camp.id} />
          </>
        ) : null}
        <Text style={s.step} maxFontSizeMultiplier={MAX_FONT_MULT}>{stepReview}. {tr(stageEnd ? 'Review the words of the whole stage' : 'Review words')} <Text style={[s.optional, { color: color.dark }]}>– {tr(summit ? 'then you reach the goal' : 'then the journey goes on')} (+{tr('{n} pearls', { n: stageEnd ? GEMS.stageReview : GEMS.camp })})</Text></Text>
        {/* 📌 spremljeni dijelovi ajeta: dugme se pojavi poslije ponavljanja — ovdje se najavi */}
        {memoCount > 0 ? (
          <Text style={s.step} maxFontSizeMultiplier={MAX_FONT_MULT}>{stepReview + 1}. 📌 {tr('Memorise verses')} ({memoCount})</Text>
        ) : null}
      </Screen>
    );
  }
  return (
    <ReviewSession items={items} label={`${station?.kind ?? tr(rest.label)} · ${camp.level}.${camp.k}`} color={color.main} tint={color.soft} etapa={camp.level}
      // redoslijed: ponavljanje → na kraju pohvala i šta je postignuto (riječi, % Qur'ana, biseri, nagrade)
      doneTitle={stageEnd && level ? `${level.done || tr('Stage {n} done!', { n: level.n })} – ${tr('{g} pearls won', { g: stageGems })}` : tr('Words reviewed!')}
      doneSymbol={rest.symbol} reviewHint={stageEnd}
      doneHero={summit ? <SummitHero /> : stageEnd && level ? <Animated.View entering={ZoomIn.springify().damping(9)}><HikeBadge symbol={etapaOf(level.n).symbol} size={100} /></Animated.View> : undefined}
      doneText={stageEnd && level?.cheer ? level.cheer : undefined}
      doneNote={stageEnd
        ? `${words >= LESSONS.length ? tr('Bravo! You now know all {n} words in this app.', { n: LESSONS.length }) : tr('Bravo! Words learned so far: {w} of {t}.', { w: words, t: LESSONS.length })} ${coverage}`
        : `${tr('Words learned so far: {n}', { n: learned })} · ${coverage}`}
      // finale: prvo trepće „Elhamdulillah“, pa kiša bisera dok je ekran otvoren (iznenađenje)
      doneOverlay={summit ? <PearlRain count={p.gems} startDelay={2500} times={-1} /> : undefined}
      doneExtra={stageEnd ? (
        <View style={{ gap: 12 }}>
          {/* poruka autora s cilja etape (ruta.csv, doslovno) iskoči preko ekrana */}
          {station?.popup ? <StationPopup text={station.popup} prize={station.prize} /> : null}
          {summit ? <Text style={[s.rain, { color: color.dark }]} maxFontSizeMultiplier={MAX_FONT_MULT}>{tr('Your {g} pearls rain down on Baščaršija!', { g: p.gems })}</Text> : null}
          {station?.prize ? (
            <Pressable onPress={() => go('/trgovina')} accessibilityRole="button" style={({ pressed }) => [s.boots, pressed && { opacity: 0.8 }]}>
              <Text style={{ fontSize: 36 }}>🎁</Text>
              <Text style={s.bootsText} maxFontSizeMultiplier={MAX_FONT_MULT}>
                {station.prize}{'\n'}
                <Text style={s.optional}>{tr('New in your sehara')}</Text>
              </Text>
              <Ionicons name="chevron-forward" size={20} color={C.inkSoft} />
            </Pressable>
          ) : null}
          {prize ? (
            <Pressable onPress={() => go('/trgovina')} accessibilityRole="button" style={({ pressed }) => [s.boots, pressed && { opacity: 0.8 }]}>
              <BootIcon size={44} color={prize.id} />
              <Text style={s.bootsText} maxFontSizeMultiplier={MAX_FONT_MULT}>
                {tr('Regional trophy: {x}', { x: bootName(prize, tr) })}{'\n'}
                <Text style={s.optional}>{summit ? tr('The main trophy of the whole journey!') : tr('You wear it from stage {n}.', { n: camp.level + 1 })}</Text>
              </Text>
              <Ionicons name="chevron-forward" size={20} color={C.inkSoft} />
            </Pressable>
          ) : null}
          {/* finale: preporuči aplikaciju — dijeljenje linka (Play Store) preko telefona */}
          {summit ? (
            <Pressable onPress={shareApp} accessibilityRole="button" style={({ pressed }) => [s.tip, pressed && { opacity: 0.8 }]}>
              <Ionicons name="share-social" size={26} color={C.pri} />
              <View style={{ flex: 1 }}>
                <Text style={s.tipTitle} maxFontSizeMultiplier={MAX_FONT_MULT}>{tr('Recommend the app')}</Text>
                <Text style={s.optional} maxFontSizeMultiplier={MAX_FONT_MULT}>{tr('Share the link to SEDEF with family and friends.')}</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={C.inkSoft} />
            </Pressable>
          ) : null}
          {/* etape 3, 7, 14, 21: podsjetnik na donaciju */}
          {REMINDER_STAGES.has(camp.level) ? <DonateReminder /> : null}
          {/* prelaz u novu etapu: savjet za 📌 spremljene versteile kao PDF */}
          <Pressable onPress={() => go('/spremljeno')} accessibilityRole="button" style={({ pressed }) => [s.tip, pressed && { opacity: 0.8 }]}>
            <Text style={{ fontSize: 26 }}>📌</Text>
            <View style={{ flex: 1 }}>
              <Text style={s.tipTitle} maxFontSizeMultiplier={MAX_FONT_MULT}>{tr('Tip: your saved verses as a PDF')}</Text>
              <Text style={s.optional} maxFontSizeMultiplier={MAX_FONT_MULT}>{p.saved.length
                ? tr('You have saved {n} parts of verses. Save them as a PDF and learn them by heart – also without the app.', { n: p.saved.length })
                : tr('Save parts of verses with 📌 – then you can keep them as a PDF and learn them by heart.')}</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={C.inkSoft} />
          </Pressable>
        </View>
      ) : undefined}
      onFinish={(answers) => p.finishCamp(camp.id, answers)}
      extraFooter={memoCount === 0 && !nextLesson ? null : (
        <>
          {memoCount > 0 ? (
            <Btn kind="secondary" title={`📌 ${tr('Memorise verses')} (${memoCount})`}
              onPress={() => go({ pathname: '/napamet', params: { camp: camp.id } })} />
          ) : null}
          {nextLesson ? (
            <Btn title={stageEnd ? tr('To the next stage') : tr(rest.next)} icon="arrow-forward" color={levelColor(nextLesson.level)}
              onPress={() => goReplace({ pathname: '/lekcija/[id]', params: { id: nextLesson.id } })} />
          ) : null}
        </>
      )} />
  );
}

/** Poruka s cilja etape (autorov tekst iz ruta.csv, doslovno): iskoči jednom kad se etapa završi. */
function StationPopup({ text, prize }: { text: string; prize?: string }) {
  const [open, setOpen] = useState(true);
  return (
    <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)} statusBarTranslucent>
      <View style={s.popBack}>
        <View style={s.pop} accessibilityViewIsModal>
          <Text style={{ fontSize: 44, textAlign: 'center' }}>🎁</Text>
          {prize ? <Text style={s.popPrize} maxFontSizeMultiplier={MAX_FONT_MULT}>{prize}</Text> : null}
          <Text style={s.popText} maxFontSizeMultiplier={MAX_FONT_MULT}>{text}</Text>
          <Btn title={tr('Into the sehara!')} icon="checkmark" onPress={() => setOpen(false)} />
        </View>
      </View>
    </Modal>
  );
}

/** finale: „الحمد لله“ trepće (polako, bez kraja) iznad znaka puta */
function SummitHero() {
  const o = useSharedValue(1);
  useEffect(() => {
    o.value = withRepeat(withSequence(withTiming(0.2, { duration: 700 }), withTiming(1, { duration: 700 })), -1, false);
    return () => cancelAnimation(o);
  }, [o]);
  const blink = useAnimatedStyle(() => ({ opacity: o.value }));
  return (
    <View style={{ alignItems: 'center', gap: 4 }}>
      <Animated.View style={blink} accessible accessibilityLabel="Elhamdulillah">
        <ArabicText size={52} tight>ٱلْحَمْدُ لِلَّهِ</ArabicText>
      </Animated.View>
      <Text style={s.hamd}>Elhamdulillah</Text>
      <Animated.View entering={ZoomIn.springify().damping(9)}><HikeBadge symbol={etapaOf(LEVELS.length).symbol} size={84} /></Animated.View>
    </View>
  );
}

const PLAY_URL = 'https://play.google.com/store/apps/details?id=app.kuranrijecporijec.ba'; // = android.package u app.json (potvrđeno 2026-12-08)
const shareApp = () => {
  // Share otvara izbornik telefona (WhatsApp, SMS …); aplikacija sama ništa ne šalje
  void Share.share({ message: `${tr('I am learning the most frequent words of the Qur’an with SEDEF – free and without ads:')} ${PLAY_URL}` }).catch(() => {});
};

const s = StyleSheet.create({
  hamd: { fontFamily: F.medium, fontSize: 14, color: C.inkSoft, marginTop: -4 },
  close: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  stationCard: { minHeight: 150, borderRadius: 22, overflow: 'hidden', justifyContent: 'flex-end', padding: 16, gap: 4, borderWidth: 1.5, borderColor: C.gold },
  stationKicker: { fontFamily: F.bold, fontSize: 13, color: '#E9D9A8', textTransform: 'uppercase', letterSpacing: 0.6 },
  stationPlace: { fontFamily: F.bold, fontSize: 23, lineHeight: 29, color: '#FAF6EE' },
  msg: { borderRadius: 16, paddingVertical: 12, paddingHorizontal: 16, backgroundColor: C.priSoft, borderLeftWidth: 4, borderLeftColor: C.gold },
  msgText: { fontFamily: F.bold, fontSize: 17, lineHeight: 24, color: C.ink },
  popBack: { flex: 1, backgroundColor: 'rgba(14,36,28,0.6)', alignItems: 'center', justifyContent: 'center', padding: 20 },
  pop: { width: '100%', maxWidth: 440, backgroundColor: C.card, borderRadius: 24, padding: 20, gap: 12, borderWidth: 3, borderColor: '#E8B526' },
  popPrize: { fontFamily: F.bold, fontSize: 18, color: C.pri, textAlign: 'center', lineHeight: 24 },
  popText: { fontFamily: F.medium, fontSize: 16, color: C.ink, lineHeight: 24, textAlign: 'center' },
  rain: { fontFamily: F.bold, fontSize: 17, textAlign: 'center', lineHeight: 23 },
  tip: { flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 16, padding: 12, backgroundColor: C.priSoft },
  tipTitle: { fontFamily: F.bold, fontSize: 15, color: C.ink, lineHeight: 20 },
  step: { fontFamily: F.bold, fontSize: 18, color: C.ink, marginTop: 4 },
  optional: { fontFamily: F.medium, fontSize: 14, color: C.inkSoft },
  boots: { flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 16, padding: 12, backgroundColor: C.card, borderWidth: 2, borderColor: C.gold },
  bootsText: { flex: 1, fontFamily: F.bold, fontSize: 15, color: C.ink, lineHeight: 21 },
});
