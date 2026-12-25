import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useIsFocused } from 'expo-router';
import { memo, useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Animated, {
  cancelAnimation, useAnimatedRef, useAnimatedScrollHandler, useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming, type SharedValue,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { ArabicText } from '@/components/ArabicText';
import { Avatar } from '@/components/Avatar';
import { BootIcon, EtapaIcon, SymbolIcon } from '@/components/EtapaIcon';
import { EtapaMiniSign, EtapaSign, SIGN_H } from '@/components/EtapaSign';
import { BrandName } from '@/components/Logo';
import { MAP_REGIONS } from '@/components/BihMap';
import { Kilim, KilimDisc } from '@/components/Kilim';
import { Trail } from '@/components/Scenery';
import { Btn, Chip, ProgressBar } from '@/components/ui';
import { LESSONS, LEVELS, campById, isCamp, lessonById, levelLemmas, type Level } from '@/content';
import { MAX_FONT_MULT, fitLine, shown } from '@/lib/fit';
import { tr } from '@/lib/i18n';
import { go } from '@/lib/nav';
import { useProgress } from '@/lib/progress';
import { Pearl } from '@/components/Pearl';
import { bootName, prizeBoots, regionOf, stationOf } from '@/lib/rewards';
import { C, F, NERETVA_REGION, NIGHT, PAL, groundOf, journeyLabel, levelColor, regionIdx, restOf, restOfCamp, stageJourneyLabel, type EtapaSymbol, type LevelColor } from '@/theme';

// Staza: svaki čvor ima red fiksne visine; pomak lijevo-desno daje vijugavu stazu.
const OFFSETS = [0, 56, 88, 56, 0, -56, -88, -56];
const ROW = 104;
const CY = 50; // vertikalni centar čvora u redu
const PAD = 16; // gornji padding sadržaja skrola

// Visina jednog nivoa u listi je poznata unaprijed (scena + razmak + redovi + razmak do sljedećeg),
// pa lista može iscrtavati samo nivoe blizu ekrana — telefon tako ne crta svih 20 scena i ~1.070 čvorova odjednom.
// etapa počinje odmah tablom na mapi (bez ilustracije iznad)
const SCENE = 0;
const SIGN_GAP = 10; // razmak iznad table
const GAP = 44; // razmak da oznaka "START" ne dira tablu
const SEP = 22;
/** Visina od vrha etape do prvog reda staze: scena, tabla, razmak. */
const HEAD = SCENE + SIGN_GAP + SIGN_H + GAP;
/** pozadina čvora riječi (biser; trenutni čvor nosi obuću) */
const BOOT_BG = '#FBF6EA';
/** Čvorovi nivoa redom: riječi dionice, pa kamp (međukorak), pa sljedeća dionica… */
const ITEMS = LEVELS.map((lv) => lv.sections.flatMap((ls, k) => [...ls, `camp-${lv.n}-${k + 1}`]));
const levelHeight = (lv: Level) => HEAD + ITEMS[lv.n - 1].length * ROW + SEP;
const OFFSETS_Y = LEVELS.reduce<number[]>((acc, lv, i) => [...acc, i === 0 ? 0 : acc[i - 1] + levelHeight(LEVELS[i - 1])], []);

export default function Home() {
  const p = useProgress();
  const { width: vw, height: vh } = useWindowDimensions();
  const list = useAnimatedRef<Animated.FlatList<Level>>();
  const scrollY = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((e) => { scrollY.set(e.contentOffset.y); });
  const [headerH, setHeaderH] = useState(0);

  // Lekcija se otvara odmah (goItem); "trenutnu lekciju" upisuje sam ekran lekcije (bez osvježavanja staze prije prelaza).
  const currentLevel = LEVELS.find((lv) => ITEMS[lv.n - 1].includes(p.nextLesson ?? '')) ?? LEVELS[LEVELS.length - 1];
  const contentW = Math.min(vw, 560) - 32;

  // Automatski skrol do sljedeće lekcije (jednom, kad je poznata visina zaglavlja).
  const scrolled = useRef(false);
  useEffect(() => {
    if (!headerH || scrolled.current || !p.nextLesson) return;
    const li = LEVELS.findIndex((lv) => ITEMS[lv.n - 1].includes(p.nextLesson!));
    if (li < 0) return;
    scrolled.current = true;
    const y = PAD + headerH + OFFSETS_Y[li] + HEAD + ITEMS[li].indexOf(p.nextLesson) * ROW + CY;
    setTimeout(() => list.current?.scrollToOffset({ offset: Math.max(0, y - vh * 0.42), animated: true }), 300);
  }, [headerH, p.nextLesson, vh, list]);

  return (
    <SafeAreaView style={s.safe} edges={['top']}>
      {/* Gornja traka (smaragd sa zlatom): profil, ime, etapa, biseri */}
      <View style={s.topBar}>
        {/* 1. red: profil i naslov (cijela širina, pa se naslov nikad ne skraćuje) */}
        <View style={s.brandRow}>
          <Pressable onPress={() => go('/profil')} accessibilityRole="button" accessibilityLabel={tr('Open profile')} hitSlop={6}
            style={({ pressed }) => ({ transform: [{ scale: pressed ? 0.94 : 1 }] })}>
            {p.profile && <Avatar icon={p.profile.avatar} color={p.profile.color} size={42} ring={PAL.goldBright} />}
          </Pressable>
          <View style={{ flex: 1 }}><BrandName width={vw - 32 - 42 - 12} /></View>
        </View>
        {/* 2. red: etapa i biseri lijevo, mapa i objašnjenje desno */}
        <View style={s.chips}>
          {/* mala tabla etape = trenutna etapa (1–21) */}
          <EtapaMiniSign n={currentLevel.n} label={tr('Level {n}', { n: currentLevel.n })} />
          <Pressable onPress={() => go('/kako-radi')} accessibilityRole="button" accessibilityLabel={tr('{n} gems, open shop', { n: p.gems })}>
            <Chip glyph={<Pearl size={24} />} text={p.gems} color={PAL.goldBright} bg={PAL.emeraldDeep} />
          </Pressable>
          <View style={{ flex: 1 }} />
          {/* mapa putovanja: karta BiH s ćilimom */}
          <Pressable onPress={() => go('/mapa')} accessibilityRole="button" accessibilityLabel={tr('Journey map')} hitSlop={6} style={[s.helpBtn, vw < 350 && s.helpBtnNarrow]}>
            <View style={s.helpDot}><Ionicons name="map" size={16} color="#FBF7EE" /></View>
          </Pressable>
          {/* kratko objašnjenje nagrada */}
          <Pressable onPress={() => go('/kako-radi')} accessibilityRole="button" accessibilityLabel={tr('How it works')} hitSlop={6} style={[s.helpBtn, vw < 350 && s.helpBtnNarrow]}>
            <View style={s.helpDot}><Text style={s.helpI} maxFontSizeMultiplier={1}>i</Text></View>
          </Pressable>
        </View>
      </View>

      <View style={{ flex: 1 }}>
      {/* mapa putovanja: topli papir starinske karte (regije se boje tek kad se do njih stigne) */}
      <LinearGradient colors={[C.bg, NIGHT ? '#16261F' : '#F3EAD6']} style={StyleSheet.absoluteFill} />
      <Animated.FlatList
        ref={list}
        data={LEVELS}
        keyExtractor={(lv) => String(lv.n)}
        onScroll={onScroll}
        scrollEventThrottle={16}
        contentContainerStyle={s.scroll}
        initialNumToRender={2}
        maxToRenderPerBatch={2}
        windowSize={5}
        removeClippedSubviews
        getItemLayout={(_, i) => ({ length: levelHeight(LEVELS[i]), offset: headerH + OFFSETS_Y[i], index: i })}
        ListHeaderComponent={
          <View style={[s.inner, { paddingBottom: SEP }]} onLayout={(e) => setHeaderH(e.nativeEvent.layout.height)}>
            <CurrentLevelCard level={currentLevel} />
            <BootsReminder level={currentLevel} />
            {p.dueLemmas.length > 0 ? (
              <Btn kind="secondary" icon="refresh" title={tr('Review words ({n})', { n: p.dueLemmas.length })} onPress={() => go('/ponavljanje')} />
            ) : p.weakLemmas.length > 0 ? (
              // Anki: nema ničeg na redu, ali ima riječi koje su često pogrešne
              // pored: lista težih riječi (kao „Moje riječi“)
              <View style={s.weakRow}>
                <Btn kind="secondary" icon="barbell" style={{ flex: 1 }} title={tr('Practise weak words ({n})', { n: p.weakLemmas.length })} onPress={() => go('/ponavljanje')} />
                <Btn kind="secondary" small icon="list" title={tr('List')} onPress={() => go({ pathname: '/napredak', params: { weak: '1' } })} />
              </View>
            ) : null}
          </View>
        }
        renderItem={({ item: lv, index }) => {
          // mapa: boja regije ove etape prelazi u boju sljedeće; neotključane etape su neobojen papir
          const open = (n: number) => n <= LEVELS.length && ITEMS[n - 1].some((id) => p.completed.includes(id) || id === p.nextLesson);
          const g0 = groundOf(lv.n, open(lv.n)); const g1 = groundOf(Math.min(lv.n + 1, LEVELS.length), open(lv.n + 1) || (lv.n === LEVELS.length && open(lv.n)));
          return (
          <View style={[s.inner, { height: levelHeight(lv), paddingBottom: SEP }]}>
            <LinearGradient colors={lv.n === 1 ? [`${g0}00`, g0, g1] : [g0, g1]}
              locations={lv.n === 1 ? [0, 60 / levelHeight(lv), 1] : undefined} style={s.band} pointerEvents="none" />
            {/* Hercegovina: tirkizna linija Neretve uz rub mape */}
            {regionIdx(lv.n) === NERETVA_REGION ? <Neretva width={contentW + 32} height={levelHeight(lv)} seed={lv.n} faded={!open(lv.n)} /> : null}
            <LevelSection level={lv} width={contentW} vh={vh} scrollY={scrollY} baseY={PAD + headerH + OFFSETS_Y[index]}
              completed={p.completed} next={p.nextLesson} boots={p.bootsOf(lv.n)} onOpen={goItem} />
          </View>
          );
        }}
        ListFooterComponent={
        <View style={s.inner}>
          <LinearGradient colors={[groundOf(LEVELS.length), `${groundOf(LEVELS.length)}00`]} style={s.band} pointerEvents="none" />
          {/* tabla na kraju puta: Baščaršija */}
          <View style={s.summit}>
            <EtapaSign n={LEVELS.length} title="Baščaršija" ribbon={p.nextLesson ? tr('GOAL') : tr('GOAL REACHED')}
              a11y={`Baščaršija. ${tr('The {n} most frequent words of the Qur’an', { n: LESSONS.length })}`} />
          </View>

          <View style={s.links}>
            <Btn kind="secondary" icon="person-circle" title={tr('Profile')} onPress={() => go('/profil')} style={{ flex: 1 }} />
            <Btn kind="secondary" icon="settings" title={tr('Settings')} onPress={() => go('/postavke')} style={{ flex: 1 }} />
          </View>
        </View>
        }
      />
      </View>
    </SafeAreaView>
  );
}

/** Neretva na mapi Hercegovine: tirkizna vijugava linija uz desni rub (iza staze). */
function Neretva({ width, height, seed, faded }: { width: number; height: number; seed: number; faded: boolean }) {
  const x0 = width - 16;
  let d = `M${x0},0`;
  for (let y = 0, i = seed; y < height; y += 120, i++) {
    const dx = i % 2 ? 9 : -9;
    d += ` C${x0 + dx},${y + 40} ${x0 - dx},${y + 80} ${x0},${y + 120}`;
  }
  return (
    <Svg width={width} height={height} style={s.band} pointerEvents="none">
      <Path d={d} stroke="#2BAFA5" strokeWidth={7} strokeLinecap="round" fill="none" opacity={faded ? 0.25 : 0.6} />
      <Path d={d} stroke="#BFEDE7" strokeWidth={2} strokeLinecap="round" fill="none" opacity={faded ? 0.2 : 0.7} />
    </Svg>
  );
}

/** Otvori lekciju ili odmorište (nema izbora obuće na početku). */
function goItem(id: string) {
  go(isCamp(id) ? { pathname: '/kamp/[id]', params: { id } } : { pathname: '/lekcija/[id]', params: { id } });
}

/** Kartica "gdje sam sada": nivo, napredak u nivou i veliko dugme. */
function CurrentLevelCard({ level }: { level: Level }) {
  const p = useProgress();
  const lemmas = levelLemmas(level);
  const learned = lemmas.filter((k) => p.lemmas[k]).length;
  const next = p.nextLesson;
  const started = p.completed.length > 0 || !!p.current;
  const nextCamp = next ? campById(next) : undefined;
  const nextRest = nextCamp ? restOfCamp(nextCamp) : undefined;
  // širina naziva: ekran − 2×16 (Screen) − 2×18 (kartica) − 54 (znak) − 12 (razmak)
  const { width, fontScale } = useWindowDimensions();
  const nameW = Math.min(width, 620) - 32 - 36 - 54 - 12;
  const mult = shown(1, fontScale);
  const kickerSize = fitLine(regionOf(level.n), Math.min(width, 620) - 32 - 36, 16 * mult, true) / mult;
  const titleSize = Math.min(...LEVELS.map((lv) => fitLine(lv.name, nameW, 26 * mult, true))) / mult;
  return (
    <View style={s.levelCard}>
      {/* smaragd sa zlatom; dolje zlatna traka ćilima */}
      <LinearGradient colors={[PAL.emeraldHi, PAL.emerald, PAL.emeraldDeep]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
      <View style={s.cardKilim} pointerEvents="none">
        <Kilim width={width} opacity={0.32} colors={[PAL.goldBright, PAL.goldBright, PAL.emeraldDeep, PAL.goldBright]} />
      </View>
      {/* početak: Bismillah — broj etape već stoji gore u zaglavlju i na tabli staze */}
      {/* ista veličina kao pohvala u lekciji (Al-hamdu lillah, Ma sha’ Allah …) */}
      <View style={s.bismillahRow} accessible accessibilityLabel="Bismillāhi">
        <ArabicText size={26} tight style={{ color: '#FFFFFF' }}>بِسْمِ ٱللَّٰهِ</ArabicText>
      </View>
      {/* regija cijela u jednom redu; broj etape već stoji u zaglavlju */}
      <Text style={[s.levelKicker, { fontSize: kickerSize }]} numberOfLines={1} maxFontSizeMultiplier={MAX_FONT_MULT}>{regionOf(level.n)}</Text>
      <View style={s.levelCardHead}>
        <EtapaIcon n={level.n} size={54} ring />
        {/* naziv etape: ista veličina u svim etapama (koliko stane najduži naziv), uvijek cijela riječ u jednom redu */}
        <Text style={[s.levelTitle, { fontSize: titleSize, flex: 1 }]} numberOfLines={1} maxFontSizeMultiplier={MAX_FONT_MULT}>{level.name}</Text>
      </View>
      <ProgressBar value={lemmas.length ? learned / lemmas.length : 0} color={PAL.goldBright} track="rgba(255,255,255,0.22)" />
      {/* riječi u etapi, pa pređeni put kroz Bosnu („650 od 1.050 riječi · 62 % puta“) */}
      <Text style={s.levelMeta} maxFontSizeMultiplier={MAX_FONT_MULT}>{tr('{a} of {b} words in this level', { a: learned, b: lemmas.length })}</Text>
      <View style={s.altitude}>
        <Ionicons name="footsteps" size={14} color="#fff" />
        <Text style={s.altitudeText} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8} maxFontSizeMultiplier={MAX_FONT_MULT}>{journeyLabel(p.completed.filter((id) => !isCamp(id)).length)}</Text>
      </View>
      {next && (
        <Btn big title={nextRest ? tr('Take a break') : started ? tr('Continue learning') : tr('Start learning')} icon="play" symbol={nextRest?.symbol}
          color={{ main: PAL.goldBright, dark: '#9C7E1E', fg: PAL.emeraldDeep }} style={{ marginTop: 4, marginBottom: 10 }}
          onPress={() => goItem(next)} />
      )}
    </View>
  );
}

/**
 * Poslije kraja regije (nova etapa još nije počela): treptava kartica s novom obućom
 * → „Moja sehara“. Nestane kad se obuku ili čim etapa počne.
 */
function BootsReminder({ level }: { level: Level }) {
  const p = useProgress();
  const pulse = useSharedValue(1);
  const startedStage = level.lessons.some((id) => p.completed.includes(id));
  const prize = prizeBoots(level.n - 1);
  const show = !!prize && p.ownedBoots.includes(prize.id) && p.boots !== prize.id
    && !!p.nextLesson && !startedStage && !(String(level.n) in p.stageBoots);
  useEffect(() => {
    if (!show) return;
    pulse.value = withRepeat(withSequence(withTiming(0.55, { duration: 700 }), withTiming(1, { duration: 700 })), -1);
    return () => cancelAnimation(pulse);
  }, [show, pulse]);
  const glow = useAnimatedStyle(() => ({ opacity: pulse.value }));
  if (!show || !prize) return null;
  return (
    <Pressable onPress={() => go('/trgovina')} accessibilityRole="button" style={({ pressed }) => [s.bootsTip, pressed && { opacity: 0.8 }]}>
      <Animated.View style={[StyleSheet.absoluteFill, s.bootsGlow, glow]} pointerEvents="none" />
      <BootIcon size={40} color={prize.id} />
      <View style={{ flex: 1 }}>
        <Text style={s.bootsTitle} maxFontSizeMultiplier={MAX_FONT_MULT}>{tr('Regional trophy: {x}', { x: bootName(prize, tr) })}</Text>
        <Text style={s.bootsText} maxFontSizeMultiplier={MAX_FONT_MULT}>{tr('You wear it from stage {n}.', { n: level.n })}</Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color={C.inkSoft} />
    </Pressable>
  );
}

/** Jedan nivo: ilustrovana scena (parallax) + vijugava staza s čvorovima. */
const LevelSection = memo(function LevelSection({ level, width, completed, next, boots, onOpen }: {
  level: Level; width: number; vh: number; scrollY: SharedValue<number>; baseY: number;
  completed: string[]; next: string | null;
  /** obuća koju učenik nosi (id iz lib/rewards BOOTS) */
  boots: string;
  onOpen: (id: string) => void;
}) {
  const color = levelColor(level.n);
  const items = ITEMS[level.n - 1];
  const unlocked = items.some((id) => completed.includes(id) || id === next);
  const currentIdx = items.indexOf(next ?? '');
  const lastDone = items.reduce((acc, id, i) => (completed.includes(id) ? i : acc), -1);
  const xs = items.map((_, i) => width / 2 + OFFSETS[i % OFFSETS.length]);
  // traka na tabli: „START“ samo na prvoj etapi
  const ribbon = level.n === 1 ? tr('START') : undefined;
  return (
    <View>
      <View style={{ marginTop: SIGN_GAP }}>
        <EtapaSign n={level.n} title={`${tr('Level {n}', { n: level.n })} · ${level.name}`} subtitle={level.subtitle}
          alt={stageJourneyLabel(level.n)} ribbon={ribbon} locked={!unlocked}
          a11y={`${tr('Level {n}', { n: level.n })} · ${level.name}. ${level.subtitle}. ${stageJourneyLabel(level.n)}${ribbon ? `. ${ribbon}` : ''}${unlocked ? '' : `, ${tr('locked')}`}`} />
      </View>
      <View style={{ height: items.length * ROW, marginTop: GAP }}>
        <Trail xs={xs} row={ROW} cy={CY} width={width} doneUpTo={Math.max(lastDone + 1, currentIdx)} color={color} unlocked={unlocked} />
        {items.map((id, i) => {
          const camp = campById(id);
          const rest = camp ? restOf(level.n, i === items.length - 1) : null;
          const restName = rest ? stationOf(id)?.kind ?? tr(rest.label) : '';
          return (
            <View key={id} style={[s.nodeSlot, { top: i * ROW, left: xs[i] - 50 }]}>
              <PathNode title={rest ? restName : lessonById(id)?.title ?? ''} restSymbol={rest?.symbol}
                a11y={camp ? `${restName} ${camp.level}.${camp.k}` : undefined} camp={!!camp}
                color={color} ground={MAP_REGIONS[Math.min(MAP_REGIONS.length - 1, regionIdx(level.n))].c} done={completed.includes(id)} current={id === next}
                tagLeft={OFFSETS[i % OFFSETS.length] > 0}
                startTip={!(level.n === 1 && i === 0) && !(level.n === LEVELS.length && i === items.length - 1)} boots={boots}
                onPress={() => onOpen(id)} />
            </View>
          );
        })}
      </View>
    </View>
  );
});

/** "START" iznad trenutne lekcije: lagano poskakuje, ali samo dok je staza na ekranu. */
function StartTooltip({ color, top }: { color: string; top: number }) {
  const focused = useIsFocused();
  const bob = useSharedValue(0);
  useEffect(() => {
    if (focused) bob.set(withRepeat(withSequence(withTiming(-6, { duration: 600 }), withTiming(0, { duration: 600 })), -1));
    else { cancelAnimation(bob); bob.set(0); }
  }, [focused, bob]);
  const bobStyle = useAnimatedStyle(() => ({ transform: [{ translateY: bob.get() }] }));
  return (
    <Animated.View style={[s.tooltip, { borderColor: color, top }, bobStyle]}>
      <Text style={[s.tooltipText, { color }]}>{tr('START')}</Text>
    </Animated.View>
  );
}

/** Čvor puta: riječ (obuća — blijeda dok nije dostignuta) ili odmorište (znak iz liste etapa, međukorak na kraju dionice). */
function PathNode({ title, a11y, restSymbol, camp, color, ground, done, current, tagLeft, startTip, boots, onPress }: {
  title: string; a11y?: string; restSymbol?: EtapaSymbol; camp: boolean; color: LevelColor; done: boolean; current: boolean; tagLeft: boolean;
  /** boje predjela regije s mape putovanja (BihMap) */
  ground: [string, string];
  /** oznaka „START“ iznad trenutnog čvora (ne na prvom čvoru — tamo je već tabla START; ni na posljednjoj stanici — tamo je cilj) */
  startTip: boolean; boots: string; onPress: () => void;
}) {
  const reachable = done || current;
  const size = current ? 82 : camp ? 76 : 70;
  const top = CY - size / 2;
  return (
    <>
      {current && startTip ? <StartTooltip color={color.main} top={top - 36} /> : null}
      <Pressable disabled={!reachable} onPress={onPress} accessibilityRole="button" style={{ position: 'absolute', top, left: 50 - size / 2 }}
        accessibilityLabel={`${a11y ?? title}, ${done ? tr('completed') : current ? tr('next') : tr('locked')}`}>
        {({ pressed }) => (
          <View style={{ width: size, height: size + 6, borderRadius: size / 2, backgroundColor: reachable ? (camp ? C.goldDark : color.dark) : C.lockedDark, paddingBottom: pressed ? 2 : 6 }}>
            <View style={[s.node, { width: size, height: size, borderRadius: size / 2, backgroundColor: reachable ? (camp ? C.gold : BOOT_BG) : C.locked, marginTop: pressed ? 4 : 0 },
              // riječ: kremasti krug sa zelenim rubom etape (po predlošku cipele); blijed dok nije dostignut
              !camp && { borderWidth: current ? 5 : 3.5, borderColor: reachable ? color.main : C.lockedDark },
              camp && current && { borderWidth: 4, borderColor: '#fff' }]}>
              {camp && restSymbol
                ? <SymbolIcon symbol={restSymbol} size={current ? 46 : 42} color={reachable ? '#fff' : C.lockedDark} bg={reachable ? C.gold : C.locked} />
                // riječ = krug ćilima kao mapa putovanja (boja predjela regije + blijeda mustra);
                // nepređena riječ je blijedi papir s mustrom. Biseri su samo nagrada. Na trenutnoj riječi stoji obuća.
                : current ? <BootIcon size={60} color={boots} />
                  : <KilimDisc size={size - 7} base={ground} pale={!done} />}
            </View>
          </View>
        )}
      </Pressable>
      {reachable && !camp && (
        <View style={[s.wordTag, { borderColor: color.soft, top: CY - 22 }, tagLeft ? { right: 50 + size / 2 + 8 } : { left: 50 + size / 2 + 8 }]}>
          <ArabicText size={18} style={{ color: done ? color.dark : C.ink, marginVertical: -8 }}>{title}</ArabicText>
        </View>
      )}
      {camp && (
        <View style={[s.campTag, { top: CY - 14 }, tagLeft ? { right: 50 + size / 2 + 8 } : { left: 50 + size / 2 + 8 }, !reachable && { opacity: 0.6 }]}>
          <Text style={s.campTagText} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8}>{title}</Text>
        </View>
      )}
    </>
  );
}

const s = StyleSheet.create({
  weakRow: { flexDirection: 'row', alignItems: 'stretch', gap: 8 },
  bootsTip: { flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 16, padding: 12, backgroundColor: C.card, borderWidth: 2, borderColor: C.gold, overflow: 'hidden' },
  bootsGlow: { backgroundColor: C.goldSoft },
  bootsTitle: { fontFamily: F.bold, fontSize: 15, color: C.ink },
  bootsText: { fontFamily: F.text, fontSize: 13, color: C.inkSoft, lineHeight: 18, marginTop: 2 },
  // gore (ispod statusne trake) smaragd kao gornja traka
  safe: { flex: 1, backgroundColor: PAL.emerald },
  topBar: {
    paddingHorizontal: 16, paddingTop: 6, paddingBottom: 8, gap: 6,
    borderBottomWidth: 2, borderBottomColor: PAL.goldBright, backgroundColor: PAL.emerald,
  },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  chips: { flexDirection: 'row', gap: 6, alignItems: 'center' },
  // drvena info-tabla (kao tabla etape) s bijelim „i“ u zelenom krugu
  helpBtn: { width: 44, height: 44, borderRadius: 10, backgroundColor: '#E8C994', borderWidth: 1.5, borderBottomWidth: 4, borderColor: '#BE9059', alignItems: 'center', justifyContent: 'center' },
  helpBtnNarrow: { width: 38 },
  helpDot: { width: 28, height: 28, borderRadius: 14, backgroundColor: '#2F5E3E', alignItems: 'center', justifyContent: 'center' },
  helpI: { fontFamily: F.bold, fontSize: 19, lineHeight: 22, color: '#FBF7EE' },
  scroll: { paddingTop: PAD, paddingBottom: 40 },
  inner: { width: '100%', maxWidth: 560, alignSelf: 'center', paddingHorizontal: 16, gap: 22 },
  // bez tamne donje ivice: meka sjenka u boji nivoa
  levelCard: {
    borderRadius: 24, padding: 18, gap: 10, overflow: 'hidden', marginBottom: 4,
    borderWidth: 1.5, borderColor: PAL.goldBright,
    boxShadow: '0 6px 18px rgba(13, 58, 43, 0.28)', borderCurve: 'continuous',
  },
  cardKilim: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  levelCardHead: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  levelKicker: { fontFamily: F.bold, fontSize: 16, color: 'rgba(255,255,255,0.9)' },
  bismillahRow: { alignItems: 'center', marginTop: -6, marginBottom: -4 },
  levelTitle: { fontFamily: F.bold, fontSize: 26, color: '#fff', marginTop: 2 },
  levelMeta: { fontFamily: F.medium, fontSize: 14, color: 'rgba(255,255,255,0.92)' },
  altitude: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', gap: 6, backgroundColor: 'rgba(0,0,0,0.18)', borderRadius: 14, paddingHorizontal: 10, paddingVertical: 5, maxWidth: '100%' },
  altitudeText: { fontFamily: F.bold, color: '#fff', fontSize: 13 },
  nodeSlot: { position: 'absolute', width: 100, height: ROW },
  band: { position: 'absolute', top: 0, bottom: 0, left: 0, right: 0 },
  node: { alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  tooltip: { position: 'absolute', alignSelf: 'center', backgroundColor: C.card, borderWidth: 2, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 4 },
  tooltipText: { fontFamily: F.bold, fontSize: 13, letterSpacing: 1 },
  wordTag: { position: 'absolute', backgroundColor: NIGHT ? C.card : 'rgba(255,255,255,0.95)', borderWidth: 2, borderRadius: 14, paddingHorizontal: 10, minWidth: 54, alignItems: 'center' },
  campTag: { position: 'absolute', minWidth: 84, maxWidth: 136, alignItems: 'center', backgroundColor: C.goldSoft, borderWidth: 2, borderColor: C.gold, borderRadius: 12, paddingHorizontal: 10, paddingVertical: 3 },
  campTagText: { fontFamily: F.bold, fontSize: 13, color: C.goldDark },
  summit: { paddingTop: 6, paddingBottom: 18 },
  links: { flexDirection: 'row', gap: 10 },
});
