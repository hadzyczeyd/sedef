import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';

import { BihMap, MAP_INK, MAP_PAPER, MAP_REGIONS } from '@/components/BihMap';
import { Screen } from '@/components/Screen';
import { Btn } from '@/components/ui';
import { LEVELS } from '@/content';
import { MAX_FONT_MULT } from '@/lib/fit';
import { tr } from '@/lib/i18n';
import { goBack } from '@/lib/nav';
import { useProgress } from '@/lib/progress';
import { regionOf } from '@/lib/rewards';
import { C, F, NIGHT, regionIdx } from '@/theme';

/**
 * Mapa putovanja „Korak po korak kroz Bosnu“: starinska karta BiH s ćilim-mustrom (BihMap, varijanta A).
 * Regija se oboji čim se stigne do njene prve etape; biser na cilju svake završene etape.
 */
export default function MapScreen() {
  const p = useProgress();
  const { width } = useWindowDimensions();
  const done = new Set(p.completed);
  const started = (lv: (typeof LEVELS)[number]) => lv.lessons.some((id) => done.has(id) || id === p.nextLesson);
  const reached = LEVELS.map((lv) => lv.lessons.every((id) => done.has(id)));
  const curLv = LEVELS.find((lv) => p.nextLesson && lv.lessons.includes(p.nextLesson));
  const current = curLv?.n ?? (reached.every(Boolean) ? LEVELS.length : 1);
  const open = MAP_REGIONS.map((_, r) => LEVELS.some((lv) => regionIdx(lv.n) === r && (started(lv) || reached[lv.n - 1])) || (r === 0));
  const regions = MAP_REGIONS.map((_, r) => regionOf(LEVELS.find((lv) => regionIdx(lv.n) === r)?.n ?? 1));
  const size = Math.min(width, 620) - 32 - 24;

  return (
    <Screen footer={<Btn kind="secondary" title={tr('Back to the path')} icon="map" onPress={goBack} />}>
      <View style={s.paper}>
        <Text style={s.title} maxFontSizeMultiplier={MAX_FONT_MULT}>{tr('Bosnia and Herzegovina')}</Text>
        <Text style={s.kicker} maxFontSizeMultiplier={MAX_FONT_MULT}>{tr('Step by step through Bosnia')}</Text>
        <BihMap size={size} open={open} reached={reached} current={current} names={LEVELS.map((lv) => lv.name)} />
        <Text style={s.meta} maxFontSizeMultiplier={MAX_FONT_MULT}>
          {tr('Level {n}', { n: current })} · {LEVELS[current - 1]?.name} · {tr('{a} of {b} regions', { a: open.filter(Boolean).length, b: open.length })}
        </Text>
      </View>
      <View style={s.legend}>
        {regions.map((name, r) => (
          <View key={r} style={[s.legendRow, !open[r] && { opacity: 0.55 }]}>
            <View style={[s.swatch, { backgroundColor: open[r] ? MAP_REGIONS[r].c[0] : C.locked }]} />
            {!open[r] ? <Ionicons name="lock-closed" size={13} color={C.inkSoft} /> : null}
            <Text style={s.legendText} maxFontSizeMultiplier={MAX_FONT_MULT}>{name}</Text>
          </View>
        ))}
      </View>
    </Screen>
  );
}

const s = StyleSheet.create({
  paper: {
    backgroundColor: MAP_PAPER, borderRadius: 22, padding: 12, alignItems: 'center', gap: 2,
    borderWidth: 1.5, borderColor: NIGHT ? '#4A563F' : '#D9C69C', borderCurve: 'continuous',
  },
  title: { fontFamily: F.bold, fontSize: 20, color: MAP_INK, letterSpacing: 0.5, marginTop: 4 },
  kicker: { fontFamily: F.medium, fontSize: 11, color: MAP_INK, opacity: 0.7, letterSpacing: 2, textTransform: 'uppercase' },
  meta: { fontFamily: F.bold, fontSize: 14, color: MAP_INK, textAlign: 'center', marginBottom: 4 },
  legend: { backgroundColor: C.card, borderRadius: 18, padding: 12, gap: 8, borderWidth: 2, borderColor: C.line },
  legendRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  swatch: { width: 24, height: 14, borderRadius: 4 },
  legendText: { flex: 1, fontFamily: F.medium, fontSize: 14, color: C.ink },
});
