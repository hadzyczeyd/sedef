import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { ArabicText } from '@/components/ArabicText';
import { EtappeIcon } from '@/components/EtappeIcon';
import { Screen } from '@/components/Screen';
import { Body, Btn, Card, Label, ProgressBar, type IconName } from '@/components/ui';
import { playWordThen, stopSound } from '@/components/usePlayer';
import { sayMeaning, stopMeaning } from '@/lib/speakBs';
import { LEMMAS, LEMMA_CONTEXT, LESSONS, LEVELS, levelLemmas } from '@/content';
import { MAX_FONT_MULT } from '@/lib/fit';
import { tr } from '@/lib/i18n';
import { go, goBack } from '@/lib/nav';
import { useProgress } from '@/lib/progress';
import { LEVEL_LABEL, levelOf, type Level } from '@/lib/srs';
import { C, F, fmtNum, levelColor, scaleOf } from '@/theme';

const ORDER: Level[] = ['repeat', 'learning', 'known'];

/**
 * „Meine Wörter“ — ili, sa `?weak=1`, „Schwache Wörter“: ista lista za slušanje, samo slabe riječi
 * (najslabije prve) i dugme za vježbu.
 */
export default function Progress() {
  const p = useProgress();
  const weak = useLocalSearchParams<{ weak?: string }>().weak === '1';
  const scale = scaleOf(p.settings.fontScale);
  const entries = Object.entries(p.lemmas).filter(([k]) => LEMMA_CONTEXT[k]);
  const by = (lv: Level) => entries.filter(([, v]) => levelOf(v) === lv);
  const recognized = entries.filter(([, v]) => v.recognize.ok > 0).length;
  const started = LEVELS.filter((lv) => lv.lessons.some((id) => p.completed.includes(id)));
  // slabe riječi: lista se zapamti pri otvaranju (da se ne pomjera dok se sluša)
  const [weakList] = useState(() => p.weakLemmas);
  const listed = weak ? weakList : ORDER.flatMap((lv) => by(lv).map(([k]) => k));

  // Slušanje: dodir na riječ pušta arapski snimak, pa bosansko značenje (glas telefona: bosanski, hrvatski ili srpski);
  // „Poslušaj sve“ pušta sve riječi redom: arapski → bosanski → kratka pauza → sljedeća
  const [cur, setCur] = useState<string | null>(null);
  const run = useRef(0);
  const gloss = (k: string) => LEMMAS[k]?.short || LEMMA_CONTEXT[k]?.word.gloss;
  const sayOne = (k: string) => {
    const my = ++run.current; setCur(null); stopMeaning();
    const c = LEMMA_CONTEXT[k];
    playWordThen(c.word.loc, c.fragment.words.map((w) => w.loc), () => { if (run.current === my) sayMeaning(gloss(k)); });
  };
  const stopAll = () => { run.current++; setCur(null); stopSound(); stopMeaning(); };
  const playAll = (from = 0) => {
    const my = ++run.current;
    let i = from;
    const next = () => {
      if (run.current !== my) return;
      if (i >= listed.length) { setCur(null); return; }
      const k = listed[i++];
      setCur(k);
      const c = LEMMA_CONTEXT[k];
      playWordThen(c.word.loc, c.fragment.words.map((w) => w.loc), () => {
        if (run.current !== my) return;
        setTimeout(() => { if (run.current === my) sayMeaning(gloss(k), () => setTimeout(next, 1200)); }, 300);
      });
    };
    next();
  };
  useEffect(() => () => { run.current++; stopSound(); stopMeaning(); }, []);
  const curCtx = cur ? LEMMA_CONTEXT[cur] : null;
  const row = (k: string) => {
    const ctx = LEMMA_CONTEXT[k];
    const on = cur === k;
    return (
      <Pressable key={k} onPress={() => sayOne(k)} accessibilityRole="button" accessibilityLabel={`${LEMMAS[k]?.short || ctx.word.gloss}, ${tr('listen')}`}
        style={({ pressed }) => [s.row, on && s.rowOn, pressed && { opacity: 0.6 }]}>
        <ArabicText size={24 * scale} center={false} tight>{LEMMAS[k]?.ar ?? ctx.word.ar}</ArabicText>
        <View style={s.rowLeft}>
          <Ionicons name="volume-medium" size={18} color={on ? C.pri : C.inkSoft} />
          <Text style={[s.bs, { fontSize: 15 * scale }]} maxFontSizeMultiplier={MAX_FONT_MULT}>{LEMMAS[k]?.short || ctx.word.gloss || '—'}</Text>
        </View>
      </Pressable>
    );
  };
  const listenBtn = listed.length > 0 && (
    <Btn kind="primary" icon={cur ? 'stop' : 'headset'} title={cur ? tr('Stop') : tr('Listen to all words ({n})', { n: listed.length })}
      onPress={cur ? stopAll : () => playAll()} />
  );

  return (
    <Screen footer={curCtx && cur ? (
      // traka „sada svira“: riječ i značenje uvijek vidljivi, i kad je red u listi daleko
      <View style={s.now}>
        <Text style={s.nowText} numberOfLines={2}>{LEMMAS[cur]?.short || curCtx.word.gloss}</Text>
        <ArabicText size={26 * scale} tight>{LEMMAS[cur]?.ar ?? curCtx.word.ar}</ArabicText>
        <Btn kind="secondary" icon="stop" title={tr('Stop')} onPress={stopAll} small />
      </View>
    ) : <Btn kind="secondary" title={tr('Back')} icon="arrow-back" onPress={goBack} />}>
      {weak ? (
        <>
          <Text style={s.h1}>{tr('Weak words')}</Text>
          <Body>{weakList.length ? tr('These words were often wrong. Listen to them – then practise them.') : tr('No weak words right now. Well done!')}</Body>
          {weakList.length > 0 && <Btn kind="secondary" icon="barbell" title={tr('Practise weak words ({n})', { n: weakList.length })} onPress={() => { stopAll(); go('/ponavljanje'); }} />}
          {listenBtn}
          {weakList.length > 0 && <Card style={{ gap: 4 }}>{weakList.filter((k) => LEMMA_CONTEXT[k]).map(row)}</Card>}
        </>
      ) : <>
      <Text style={s.h1}>{tr('My words')}</Text>
      <View style={s.stats}>
        {/* samo riječi (biseri su u profilu; lekcija = riječ, pa jedna kartica) */}
        <Stat icon="book" color={C.pri} n={entries.length} of={LESSONS.length} label={tr('words learned')} />
        <Stat icon="eye" color={C.gold} n={recognized} label={tr('recognized in a new verse')} />
      </View>

      {started.length > 0 && (
        <Card style={{ gap: 12 }}>
          <Label>{tr('Levels')}</Label>
          {started.map((lv) => {
            const ls = levelLemmas(lv); const got = ls.filter((k) => p.lemmas[k]).length;
            return (
              <View key={lv.n} style={s.lvRow}>
                <EtappeIcon n={lv.n} size={36} />
                <View style={{ flex: 1, gap: 6 }}>
                  <Text style={s.lvName}>{tr('Level {n}', { n: lv.n })} · {lv.name} <Text style={s.lvCount}>{got}/{ls.length}</Text></Text>
                  <ProgressBar value={ls.length ? got / ls.length : 0} color={levelColor(lv.n).main} height={12} />
                </View>
              </View>
            );
          })}
        </Card>
      )}

      {entries.length === 0 && <Body>{tr('Finish your first lesson and your words will appear here.')}</Body>}
      {/* schwache Wörter: eigene Liste zum Anhören */}
      {p.weakLemmas.length > 0 && (
        <Btn kind="secondary" icon="barbell" title={`${tr('Weak words')} (${p.weakLemmas.length})`} onPress={() => { stopAll(); go({ pathname: '/napredak', params: { weak: '1' } }); }} />
      )}
      {listenBtn}
      {ORDER.map((lv) => by(lv).length > 0 && (
        <Card key={lv} style={{ gap: 4 }}>
          <Label>{tr(LEVEL_LABEL[lv])} · {by(lv).length}</Label>
          {by(lv).map(([k]) => row(k))}
        </Card>
      ))}
      </>}
    </Screen>
  );
}

function Stat({ icon, color, n, of, label }: { icon: IconName; color: string; n: number; of?: number; label: string }) {
  return (
    <View style={s.stat}>
      <Ionicons name={icon} size={22} color={color} />
      <Text style={[s.statN, { color }]}>{n}{of ? <Text style={s.statOf}> / {fmtNum(of)}</Text> : null}</Text>
      <Text style={s.statL}>{label}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  h1: { fontFamily: F.bold, fontSize: 26, color: C.ink },
  stats: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  stat: { flexGrow: 1, flexBasis: '45%', backgroundColor: C.card, borderRadius: 18, padding: 14, borderWidth: 2, borderBottomWidth: 4, borderColor: C.line, gap: 2 },
  statN: { fontFamily: F.bold, fontSize: 26 },
  statOf: { fontFamily: F.medium, fontSize: 16, color: C.inkSoft },
  statL: { fontFamily: F.text, fontSize: 14, color: C.inkSoft },
  lvRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  lvName: { fontFamily: F.bold, fontSize: 15, color: C.ink },
  lvCount: { fontFamily: F.medium, color: C.inkSoft },
  row: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between', gap: 12, borderBottomWidth: 1, borderBottomColor: C.line },
  bs: { fontFamily: F.medium, color: C.ink, flexShrink: 1 },
  rowLeft: { flexDirection: 'row', alignItems: 'center', gap: 8, flexShrink: 1 },
  rowOn: { backgroundColor: C.okSoft, borderRadius: 10, paddingHorizontal: 6 },
  now: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: C.card, borderRadius: 18, paddingHorizontal: 14, paddingVertical: 6, borderWidth: 2, borderColor: C.pri },
  nowText: { flex: 1, fontFamily: F.bold, fontSize: 16, color: C.ink },
});
