import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, Share, StyleSheet, Text, View } from 'react-native';
import Animated, { ZoomIn, cancelAnimation, useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';

import { ArabicText } from '@/components/ArabicText';
import { CrystalRain } from '@/components/CrystalRain';
import { DonateReminder } from '@/components/Donate';
import { BootIcon, HikeBadge } from '@/components/EtappeIcon';
import { Burst } from '@/components/Exercises';
import { Kiosk } from '@/components/Kiosk';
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
import { GEMS, prizeBoots } from '@/lib/rewards';
import { campPairs } from '@/lib/quiz';
import { C, F, etappeOf, levelColor, restOfCamp } from '@/theme';

/**
 * Odmorište na kraju dionice (10 riječi): odmori se, pa ponovi.
 *  1. dolazak: „Rastplatz erreicht!“ — Erfrischung u Halal-Kiosku PO IZBORU, „Wörter wiederholen“ OBAVEZNO;
 *  2. ponavljanje („Finde die Paare“); tek tada se odmorište računa kao pređeno;
 *  3. „Wanderung fortsetzen“ → sljedeća riječ (prije ponavljanja sljedeća dionica ostaje zaključana).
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
  // Wanderschuhe kao nagrada, a na Gipfelu (etapa 21) ostatak Bergkristalle pada kao kiša
  const level = camp ? LEVELS[camp.level - 1] : undefined;
  const stageEnd = !!camp && isStageEndCamp(camp.id);
  const stageKeys = (level?.lessons ?? []).map((l) => lessonById(l)?.lemma).filter((k): k is string => !!k);
  // ponavljanje: „Finde die Paare“ — 10 riječi (ova dionica + ranije naučene) na 2 ekrana
  const [items] = useState(() => (stageEnd ? campPairs(stageKeys, [], 15) : campPairs(keys, Object.keys(p.lemmas))));
  const [phase, setPhase] = useState<'rest' | 'review'>('rest');
  if (!camp) {
    return <Screen><Body>{tr('Lesson not found.')}</Body><Btn title={tr('Back to the path')} onPress={() => goReplace('/')} /></Screen>;
  }
  const color = levelColor(camp.level);
  const next = PATH[PATH.indexOf(camp.id) + 1];
  const nextLesson = next && !isCamp(next) ? lessonById(next) : undefined;
  const rest = restOfCamp(camp);
  // 📌 po izboru: pinovani dijelovi ajeta ove dionice (+ ranije „Noch üben“) za učenje napamet
  const memoCount = memoItems(camp.id, p.saved, p.memo).length;
  const learned = p.completed.filter((x) => !isCamp(x)).length;
  const summit = stageEnd && camp.level === LEVELS.length;
  const prize = stageEnd ? prizeBoots(camp.level) : undefined;
  // kraj etape: riječi do UKLJUČUJUĆI ovu etapu (i kad se ranije odmorište ponavlja, broj odgovara toj etapi)
  const upTo = new Set(LEVELS.slice(0, camp.level).flatMap((lv) => lv.lessons).filter((id) => p.completed.includes(id)));
  const words = upTo.size;
  const coverage = tr('That is {p}% of the Qur’an text.', { p: quranCoverage(stageEnd ? upTo : p.completed) });
  // kraj etape (poslije ponavljanja): „Die erste Etappe geschafft – 89 Bergkristalle gewonnen“
  // = Fähnchen iz lekcija etape + ponavljanja na njenim odmorištima (+2, a na kraju etape +5)
  const stageGems = level ? level.lessons.reduce((n, x) => n + (p.stars[x] ?? 0), 0)
    + p.completed.filter((x) => x.startsWith(`camp-${level.n}-`)).reduce((n, x) => n + (isStageEndCamp(x) ? GEMS.stageReview : GEMS.camp), 0) : 0;

  if (phase === 'rest' && items.length > 0) {
    return (
      <Screen tint={color.soft} etappe={camp.level}
        header={(
          <Pressable onPress={goBack} accessibilityRole="button" accessibilityLabel={tr('Close')} hitSlop={12} style={s.close}>
            <Ionicons name="close" size={28} color={C.inkSoft} />
          </Pressable>
        )}
        footer={<Btn title={`🔁 ${tr('Review words')}`} color={color} onPress={() => setPhase('review')} />}>
        <Burst symbol={rest.symbol} color={color.main} size={72} />
        {/* dolazak: samo „Rastplatz/Hütte erreicht!“ — šta je postignuto (Etappe geschafft, riječi, kristali) dolazi na kraju, poslije ponavljanja */}
        <Text style={[s.h1, { color: color.main }]} maxFontSizeMultiplier={MAX_FONT_MULT}>{tr(rest.done)}</Text>
        {/* kraj etape 5/10/15/20: odmah ispod naslova (na telefonu se vidi bez skrolanja) — poslije ponavljanja nove Wanderschuhe */}
        {prize && !p.ownedBoots.includes(prize.id) ? (
          <View style={s.boots}>
            <BootIcon size={40} color={prize.id} />
            <Text style={s.bootsText} maxFontSizeMultiplier={MAX_FONT_MULT}>{tr('Win new hiking boots here!')}</Text>
          </View>
        ) : null}
        <Text style={s.step} maxFontSizeMultiplier={MAX_FONT_MULT}>1. {tr('Get a refreshment')}</Text>
        <Kiosk />
        <Text style={s.step} maxFontSizeMultiplier={MAX_FONT_MULT}>2. {tr(stageEnd ? 'Review the words of the whole stage' : 'Review words')} <Text style={[s.optional, { color: color.dark }]}>– {tr(summit ? 'then you reach the summit' : 'then the hike goes on')} (+{stageEnd ? GEMS.stageReview : GEMS.camp} 💎)</Text></Text>
        {/* 📌 spremljeni dijelovi ajeta: dugme se pojavi poslije ponavljanja — ovdje se najavi */}
        {memoCount > 0 ? (
          <Text style={s.step} maxFontSizeMultiplier={MAX_FONT_MULT}>3. 📌 {tr('Memorise verses')} ({memoCount})</Text>
        ) : null}
      </Screen>
    );
  }
  return (
    <ReviewSession items={items} label={`${tr(rest.label)} · ${camp.level}.${camp.k}`} color={color.main} tint={color.soft} etappe={camp.level}
      // redoslijed: ponavljanje → na kraju pohvala i šta je postignuto (riječi, % Qur'ana, kristali, nagrade)
      doneTitle={stageEnd && level ? `${level.done || tr('Stage {n} done!', { n: level.n })} – ${tr('{g} crystals won', { g: stageGems })}` : tr('Words reviewed!')}
      doneSymbol={rest.symbol} reviewHint={stageEnd}
      doneHero={summit ? <SummitHero /> : stageEnd && level ? <Animated.View entering={ZoomIn.springify().damping(9)}><HikeBadge symbol={etappeOf(level.n).symbol} size={100} /></Animated.View> : undefined}
      doneText={stageEnd && level?.cheer ? level.cheer : undefined}
      doneNote={stageEnd
        ? `${words >= LESSONS.length ? tr('Bravo! You now know all {n} words in this app.', { n: LESSONS.length }) : tr('Bravo! Words learned so far: {w} of {t}.', { w: words, t: LESSONS.length })} ${coverage}`
        : `${tr('Words learned so far: {n}', { n: learned })} · ${coverage}`}
      // Gipfel: prvo trepće „Al-hamdu lillah“, pa kiša kristala dok je ekran otvoren
      doneOverlay={summit ? <CrystalRain count={p.gems} startDelay={2500} times={-1} /> : undefined}
      doneExtra={stageEnd ? (
        <View style={{ gap: 12 }}>
          {summit ? <Text style={[s.rain, { color: color.dark }]} maxFontSizeMultiplier={MAX_FONT_MULT}>{tr('Your {g} crystals rain down on the summit!', { g: p.gems })}</Text> : null}
          {prize ? (
            <Pressable onPress={() => go('/trgovina')} accessibilityRole="button" style={({ pressed }) => [s.boots, pressed && { opacity: 0.8 }]}>
              <BootIcon size={44} color={prize.id} />
              <Text style={s.bootsText} maxFontSizeMultiplier={MAX_FONT_MULT}>
                {tr('New hiking boots won: {x}!', { x: tr(prize.name) })}{'\n'}
                <Text style={s.optional}>{tr('Put them on for stage {n}.', { n: camp.level + 1 })}</Text>
              </Text>
              <Ionicons name="chevron-forward" size={20} color={C.inkSoft} />
            </Pressable>
          ) : null}
          {/* Gipfel: preporuči aplikaciju — dijeljenje linka (Play Store) preko telefona */}
          {summit ? (
            <Pressable onPress={shareApp} accessibilityRole="button" style={({ pressed }) => [s.tip, pressed && { opacity: 0.8 }]}>
              <Ionicons name="share-social" size={26} color={C.pri} />
              <View style={{ flex: 1 }}>
                <Text style={s.tipTitle} maxFontSizeMultiplier={MAX_FONT_MULT}>{tr('Recommend the app')}</Text>
                <Text style={s.optional} maxFontSizeMultiplier={MAX_FONT_MULT}>{tr('Share the link to QuranALP with family and friends.')}</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={C.inkSoft} />
            </Pressable>
          ) : null}
          {/* etape 3, 7, 14, 21: podsjetnik na donaciju */}
          {REMINDER_STAGES.has(camp.level) ? <DonateReminder /> : null}
          {/* prelaz u novu etapu: savjet za 📌 spremljene versteile kao PDF */}
          <Pressable onPress={() => go('/gespeichert')} accessibilityRole="button" style={({ pressed }) => [s.tip, pressed && { opacity: 0.8 }]}>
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
              onPress={() => go({ pathname: '/auswendig', params: { camp: camp.id } })} />
          ) : null}
          {nextLesson ? (
            <Btn title={stageEnd ? tr('To the next stage') : tr(rest.next)} icon="arrow-forward" color={levelColor(nextLesson.level)}
              onPress={() => goReplace({ pathname: '/lekcija/[id]', params: { id: nextLesson.id } })} />
          ) : null}
        </>
      )} />
  );
}

/** Gipfel: „الحمد لله“ trepće (polako, bez kraja) iznad Wanderabzeichen */
function SummitHero() {
  const o = useSharedValue(1);
  useEffect(() => {
    o.value = withRepeat(withSequence(withTiming(0.2, { duration: 700 }), withTiming(1, { duration: 700 })), -1, false);
    return () => cancelAnimation(o);
  }, [o]);
  const blink = useAnimatedStyle(() => ({ opacity: o.value }));
  return (
    <View style={{ alignItems: 'center', gap: 4 }}>
      <Animated.View style={blink} accessible accessibilityLabel="Al-hamdu lillah">
        <ArabicText size={52} tight>ٱلْحَمْدُ لِلَّهِ</ArabicText>
      </Animated.View>
      <Text style={s.hamd}>Al-hamdu lillah</Text>
      <Animated.View entering={ZoomIn.springify().damping(9)}><HikeBadge symbol={etappeOf(LEVELS.length).symbol} size={84} /></Animated.View>
    </View>
  );
}

const PLAY_URL = 'https://play.google.com/store/apps/details?id=app.rijecporijec.bs'; // = android.package u app.json (potvrditi prije objave)
const shareApp = () => {
  // Share otvara izbornik telefona (WhatsApp, SMS …); aplikacija sama ništa ne šalje
  void Share.share({ message: `${tr('I am learning the most frequent words of the Qur’an with QuranALP – free and without ads:')} ${PLAY_URL}` }).catch(() => {});
};

const s = StyleSheet.create({
  hamd: { fontFamily: F.medium, fontSize: 14, color: C.inkSoft, marginTop: -4 },
  close: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  h1: { fontFamily: F.bold, fontSize: 24, textAlign: 'center' },
  rain: { fontFamily: F.bold, fontSize: 17, textAlign: 'center', lineHeight: 23 },
  tip: { flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 16, padding: 12, backgroundColor: C.priSoft },
  tipTitle: { fontFamily: F.bold, fontSize: 15, color: C.ink, lineHeight: 20 },
  step: { fontFamily: F.bold, fontSize: 18, color: C.ink, marginTop: 4 },
  optional: { fontFamily: F.medium, fontSize: 14, color: C.inkSoft },
  boots: { flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 16, padding: 12, backgroundColor: C.card, borderWidth: 2, borderColor: C.gold },
  bootsText: { flex: 1, fontFamily: F.bold, fontSize: 15, color: C.ink, lineHeight: 21 },
});
