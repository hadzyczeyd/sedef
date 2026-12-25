import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';

import { Avatar } from '@/components/Avatar';
import { BootIcon, EtapaIcon } from '@/components/EtapaIcon';
import { KioskIcon } from '@/components/KioskIcon';
import { Pearl } from '@/components/Pearl';
import { Screen } from '@/components/Screen';
import { TextSizePicker } from '@/components/TextSizePicker';
import { Btn, Card, Label, type IconName } from '@/components/ui';
import { LEMMA_CONTEXT, LESSONS, LEVELS } from '@/content';
import { MAX_FONT_MULT, fitLine, shown } from '@/lib/fit';
import { tr } from '@/lib/i18n';
import { goBack, go } from '@/lib/nav';
import { useProgress } from '@/lib/progress';
import { kioskItem } from '@/lib/rewards';
import { C, F, PAL, fmtNum, monthYearSince } from '@/theme';

/** Profil: jednostavne brojke, veličina teksta, meni, Moje bisage (kiosk) i značke etapa. */
export default function ProfileScreen() {
  const p = useProgress();
  const { width, fontScale } = useWindowDimensions();
  const profile = p.profile;
  const words = Object.keys(p.lemmas).filter((k) => LEMMA_CONTEXT[k]).length;
  // svi osvojeni biseri = trenutno stanje + potrošeno u kiosku (nikad manje od broja u zaglavlju)
  const won = p.gems + Object.entries(p.rucksack).reduce((n, [id, k]) => n + (kioskItem(id)?.price ?? 0) * k, 0);
  const done = new Set(p.completed);
  const stagesDone = LEVELS.filter((lv) => lv.lessons.every((id) => done.has(id)));
  const pack = Object.keys(p.rucksack).map((id) => kioskItem(id)).filter((k) => !!k);
  const narrow = width < 380;
  const menu = [
    ['map', tr('Journey map'), '/mapa'],
    ['list', tr('My words'), '/napredak'],
    ['bag-handle', tr('My sehara'), '/trgovina'],
    ['bookmark', `${tr('Saved verses')} (${p.saved.length})`, '/spremljeno'],
    ['information-circle', tr('How it works'), '/kako-radi'],
    ['settings', tr('Settings'), '/postavke'],
  ] as const;
  // svi redovi menija iste veličine slova, koliko stane najduži naziv (ekran − 2×16 − kartica 2×20 − ikone i razmaci 62)
  const mult = shown(1, fontScale);
  const menuSize = Math.min(...menu.map(([, title]) => fitLine(title, Math.min(width, 620) - 32 - 40 - 62, 16 * mult, true))) / mult;

  if (!profile) return null;
  return (
    <Screen footer={<Btn kind="secondary" title={tr('Back to the path')} icon="map" onPress={goBack} />}>
      <View style={s.head}>
        {/* smaragd sa zlatnim rubom (kao početna) */}
        <LinearGradient colors={[PAL.emeraldHi, PAL.emeraldDeep]} start={{ x: 0, y: 0 }} end={{ x: 1.2, y: 1.2 }} style={StyleSheet.absoluteFill} />
        <Avatar icon={profile.avatar} color={profile.color} size={64} ring="#fff" />
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={s.name} numberOfLines={1}>{profile.name}</Text>
          <Text style={s.since}>{tr('Climbing since {d}', { d: monthYearSince(profile.createdAt) })}</Text>
        </View>
        <Pressable onPress={() => go('/profili')} accessibilityRole="button" accessibilityLabel={tr('Edit or switch profile')} hitSlop={8} style={s.editBtn}>
          <Ionicons name="create-outline" size={20} color="#fff" />
        </Pressable>
      </View>

      {/* uski telefon: 2 kolone (inače 3), da se oznake ne lome usred riječi */}
      <View style={s.stats}>
        {/* broj lekcija = broj naučenih riječi, zato samo jedna kartica */}
        <Stat narrow={narrow} icon="book" color={C.pri} n={words} of={LESSONS.length} label={tr('words learned')} />
        <Stat narrow={narrow} glyph={<Pearl size={20} />} color={C.ink} n={won} label={tr('flags')} onPress={() => go('/kako-radi')} />
        <Stat narrow={narrow} icon="ribbon" color={C.goldDark} n={stagesDone.length} of={LEVELS.length} label={tr('stages')} />
      </View>

      {/* veličina teksta odmah iznad „Moje riječi“ — vidljivo bez traženja u Postavkama */}
      <TextSizePicker compact />

      {/* meni odmah ispod brojki: jedan red po stavci (ništa se ne skraćuje, manje mjesta nego dugmad) */}
      <Card style={{ paddingVertical: 2, gap: 0 }}>
        {menu.map(([icon, title, href], i, all) => (
          <Pressable key={href} onPress={() => go(href)} accessibilityRole="button"
            style={({ pressed }) => [s.menuRow, i < all.length - 1 && s.menuLine, pressed && { opacity: 0.6 }]}>
            {/* Moja sehara: obuća koju učenik nosi */}
            {href === '/trgovina' ? <BootIcon size={22} color={p.boots} /> : <Ionicons name={icon} size={20} color={C.pri} />}
            <Text style={[s.menuText, { fontSize: menuSize }]} numberOfLines={1} maxFontSizeMultiplier={MAX_FONT_MULT}>{title}</Text>
            <Ionicons name="chevron-forward" size={18} color={C.inkSoft} />
          </Pressable>
        ))}
      </Card>

      {/* „Moje bisage“: šta je uzeto na odmoru u Halal kiosku */}
      <Card style={{ gap: 8, padding: 12 }}>
        <Label>{tr('My rucksack')}</Label>
        {pack.length ? (
          <View style={s.pack}>
            {pack.map((k) => (
              <View key={k.id} style={s.packItem}>
                <KioskIcon item={k} size={20} />
                <Text style={s.packN}>×{p.rucksack[k.id]}</Text>
              </View>
            ))}
          </View>
        ) : <Text style={s.note}>{tr('Still empty – at the rest stops you can treat yourself with pearls.')}</Text>}
      </Card>

      {/* značke etapa: jedna po etapi (znamenitost cilja) */}
      <Card style={{ gap: 8, padding: 12 }}>
        <Label>{tr('Hiking badges')} · {stagesDone.length} / {LEVELS.length}</Label>
        <View style={s.badges}>
          {LEVELS.map((lv) => {
            const got = stagesDone.includes(lv);
            return (
              <View key={lv.n} style={s.badge} accessibilityLabel={`${tr('Level {n}', { n: lv.n })} · ${lv.name}${got ? '' : `, ${tr('not yet')}`}`}>
                <EtapaIcon n={lv.n} size={40} locked={!got} />
                <Text style={[s.badgeName, !got && { color: C.inkSoft }]} numberOfLines={2} maxFontSizeMultiplier={1.2}>{lv.name}</Text>
              </View>
            );
          })}
        </View>
      </Card>
    </Screen>
  );
}

function Stat({ icon, glyph, color, n, of, label, onPress, narrow }: { icon?: IconName; /** umjesto ikone, npr. <Pearl /> */ glyph?: ReactNode; color: string; n: number; of?: number; label: string; onPress?: () => void; narrow: boolean }) {
  const box = [s.stat, narrow && { flexBasis: '45%' as const }];
  const body = (
    <>
      <View style={s.statTop}>
        {glyph ?? (icon ? <Ionicons name={icon} size={16} color={color} /> : null)}
        {/* uzak ekran ili veliki font: broj i oznaka se smanje umjesto da se riječ prelomi */}
        <Text style={[s.statN, { color, flexShrink: 1 }]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.6}>{n}{of ? <Text style={s.statOf}>/{fmtNum(of)}</Text> : null}</Text>
      </View>
      <Text style={s.statL} numberOfLines={2} adjustsFontSizeToFit minimumFontScale={0.75} maxFontSizeMultiplier={1.2}>{label}</Text>
    </>
  );
  return onPress
    ? <Pressable onPress={onPress} accessibilityRole="button" style={({ pressed }) => [box, pressed && { opacity: 0.8 }]}>{body}</Pressable>
    : <View style={box}>{body}</View>;
}

const s = StyleSheet.create({
  head: { borderRadius: 22, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 12, overflow: 'hidden', borderCurve: 'continuous' },
  name: { fontFamily: F.bold, fontSize: 22, color: '#fff' },
  since: { fontFamily: F.text, fontSize: 13, color: 'rgba(255,255,255,0.8)' },
  editBtn: { width: 38, height: 38, borderRadius: 19, backgroundColor: 'rgba(255,255,255,0.18)', alignItems: 'center', justifyContent: 'center' },
  stats: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  stat: { flexGrow: 1, flexBasis: '45%', backgroundColor: C.card, borderRadius: 16, padding: 10, borderWidth: 2, borderBottomWidth: 4, borderColor: C.line, gap: 2 },
  statTop: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  statN: { fontFamily: F.bold, fontSize: 20 },
  statOf: { fontFamily: F.medium, fontSize: 12, color: C.inkSoft },
  statL: { fontFamily: F.text, fontSize: 12, color: C.inkSoft },
  note: { fontFamily: F.text, fontSize: 13, color: C.inkSoft, textAlign: 'center' },
  pack: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  packItem: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: C.goldSoft, borderRadius: 12, paddingHorizontal: 10, paddingVertical: 4 },
  packN: { fontFamily: F.bold, fontSize: 14, color: C.ink },
  badges: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 10 },
  badge: { width: '25%', alignItems: 'center', gap: 2 },
  badgeName: { fontFamily: F.medium, fontSize: 10, color: C.ink, textAlign: 'center' },
  menuRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 13 },
  menuLine: { borderBottomWidth: 1, borderBottomColor: C.line },
  menuText: { flex: 1, fontFamily: F.bold, fontSize: 16, color: C.ink },
});
