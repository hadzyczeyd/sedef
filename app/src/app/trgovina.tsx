import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';

import { BootIcon } from '@/components/EtapaIcon';
import { KioskIcon } from '@/components/KioskIcon';
import { Screen } from '@/components/Screen';
import { WoodBackdrop } from '@/components/Wood';
import { Btn, Card, Label } from '@/components/ui';
import { buzz } from '@/lib/feedback';
import { MAX_FONT_MULT, fitFont, shown } from '@/lib/fit';
import { tr } from '@/lib/i18n';
import { goBack } from '@/lib/nav';
import { useProgress } from '@/lib/progress';
import { BOOTS, STATIONS, bootName, kioskItem } from '@/lib/rewards';
import { C, F, PAL } from '@/theme';

/**
 * „Moja sehara“: etapne nagrade (21, s cilja svake etape) i trofeji obuće (kraj regija i finale), s mjestom
 * gdje su osvojeni — neosvojeno je sivo s lokotom. Obuća se ovdje i bira (vrijedi od sljedeće etape).
 * Ispod su bisage s okrijepama s odmorišta. Nazivi i mjesta su doslovno iz ruta.csv.
 */
export default function Sehara() {
  const p = useProgress();
  const [msg, setMsg] = useState<string | null>(null);
  const goals = STATIONS.filter((st) => st.prize);
  const won = new Set(p.sehara);
  const pack = Object.keys(p.rucksack).map((id) => kioskItem(id)).filter((x) => !!x);
  const { width, height, fontScale } = useWindowDimensions();
  // naziv obuće: riječ se nikad ne lomi — ako najduža ne stane u pločicu, slova se smanje
  // (ekran − 2×16 − kartica 2×14 − razmak 8, na pola, − rub i razmak pločice 12)
  const mult = shown(1, fontScale);
  const bootW = (Math.min(width, 620) - 32 - 28 - 8) / 2 - 12;
  return (
    <Screen bg={<WoodBackdrop width={width} height={height} lightY={0.16} />}
      footer={<Btn kind="secondary" title={tr('Back')} icon="arrow-back" onPress={goBack} />}>
      <Text style={s.h1} maxFontSizeMultiplier={MAX_FONT_MULT}>{tr('My sehara')}</Text>
      {/* trofej (obuća koju nosiš) u svjetlu na sredini rezbarene sehare */}
      <View style={s.trophy} accessible accessibilityLabel={bootName(BOOTS.find((b) => b.id === p.boots) ?? BOOTS[0], tr)}>
        <View style={s.trophyRing}><BootIcon size={84} color={p.boots} /></View>
        <Text style={s.trophyName} maxFontSizeMultiplier={MAX_FONT_MULT}>{bootName(BOOTS.find((b) => b.id === p.boots) ?? BOOTS[0], tr)}</Text>
      </View>
      <Text style={s.lead} maxFontSizeMultiplier={MAX_FONT_MULT}>{tr('Gifts from the goal of every stage. {a} of {b} collected.', { a: won.size, b: goals.length })}</Text>

      <Card style={s.card}>
        <Label>{tr('Footwear')}</Label>
        <Text style={s.small} maxFontSizeMultiplier={MAX_FONT_MULT}>{tr('New footwear: you wear it from the next stage.')}</Text>
        <View style={s.grid}>
          {BOOTS.map((b) => {
            const owned = p.ownedBoots.includes(b.id);
            const worn = p.boots === b.id;
            const name = bootName(b, tr);
            return (
              <Pressable key={b.id} disabled={worn || !owned} accessibilityRole="button" accessibilityState={{ selected: worn, disabled: !owned }}
                accessibilityLabel={`${name}, ${worn ? tr('wearing') : owned ? tr('put on') : tr('after stage {n}', { n: b.prize ?? 0 })}`}
                onPress={() => { if (p.wearBoots(b.id)) { buzz.ok(); setMsg(tr('You are now wearing: {x}', { x: name })); } }}
                style={({ pressed }) => [s.boot, worn && s.bootOn, !owned && s.locked, pressed && { transform: [{ translateY: 2 }] }]}>
                {owned ? <BootIcon size={50} color={b.id} /> : <View style={s.lock}><Ionicons name="lock-closed" size={26} color={C.inkSoft} /></View>}
                <Text style={[s.bootName, { fontSize: fitFont(name, bootW, 13 * mult, true, 0.5) / mult }]} numberOfLines={4} maxFontSizeMultiplier={MAX_FONT_MULT}>{name}</Text>
                {worn ? <Text style={s.worn} maxFontSizeMultiplier={MAX_FONT_MULT}>✓ {tr('wearing')}</Text>
                  : owned ? <Text style={s.owned} maxFontSizeMultiplier={MAX_FONT_MULT}>{tr('put on')}</Text>
                    : <Text style={s.prizeText} maxFontSizeMultiplier={MAX_FONT_MULT}>{tr('after stage {n}', { n: b.prize ?? 0 })}</Text>}
              </Pressable>
            );
          })}
        </View>
        {msg ? <Text style={s.msg} maxFontSizeMultiplier={MAX_FONT_MULT}>{msg}</Text> : null}
      </Card>

      <Card style={s.card}>
        <Label>{tr('Gifts')}</Label>
        {goals.map((st) => {
          const has = won.has(st.level);
          return (
            <View key={st.camp} style={[s.gift, !has && s.locked]} accessible accessibilityLabel={`${has ? st.prize : tr('locked')}, ${tr('Level {n}', { n: st.level })}, ${st.place}`}>
              <View style={[s.giftIcon, has && s.giftIconOn]}>
                {has ? <Text style={{ fontSize: 24 }}>🎁</Text> : <Ionicons name="lock-closed" size={20} color={C.inkSoft} />}
              </View>
              <View style={{ flex: 1 }}>
                <Text style={s.giftName} maxFontSizeMultiplier={MAX_FONT_MULT}>{has ? st.prize : '? ? ?'}</Text>
                <Text style={s.giftPlace} maxFontSizeMultiplier={MAX_FONT_MULT}>{tr('Level {n}', { n: st.level })} · {st.place}</Text>
              </View>
            </View>
          );
        })}
      </Card>

      <Card style={s.card}>
        <Label>{tr('My rucksack')}</Label>
        {pack.length ? pack.map((it) => (
          <View key={it.id} style={s.packRow}>
            <KioskIcon item={it} size={22} />
            <Text style={s.packName} maxFontSizeMultiplier={MAX_FONT_MULT}>{it.name}</Text>
            <Text style={s.packN}>×{p.rucksack[it.id]}</Text>
          </View>
        )) : <Text style={s.small} maxFontSizeMultiplier={MAX_FONT_MULT}>{tr('Still empty – at the rest stops you can treat yourself with pearls.')}</Text>}
      </Card>
    </Screen>
  );
}

const s = StyleSheet.create({
  // na tamnom drvetu: zlatni naslov, krem tekst; kartice su pergament sa zlatnim rubom
  h1: { fontFamily: F.bold, fontSize: 24, color: PAL.goldBright, textAlign: 'center' },
  lead: { fontFamily: F.medium, fontSize: 15, color: '#F3EBD8', lineHeight: 21, textAlign: 'center' },
  trophy: { alignItems: 'center', gap: 6, marginVertical: 4 },
  trophyRing: { width: 118, height: 118, borderRadius: 59, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: PAL.goldBright, backgroundColor: 'rgba(250,246,238,0.12)' },
  trophyName: { fontFamily: F.bold, fontSize: 16, color: '#F3EBD8', textAlign: 'center' },
  card: { gap: 8, padding: 12, backgroundColor: C.bg, borderColor: C.gold },
  small: { fontFamily: F.text, fontSize: 13, color: C.inkSoft, lineHeight: 18 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  boot: { width: '47%', flexGrow: 1, backgroundColor: C.card, borderRadius: 14, borderWidth: 2, borderBottomWidth: 4, borderColor: C.line, alignItems: 'center', paddingVertical: 8, paddingHorizontal: 4, gap: 2 },
  bootOn: { borderColor: C.ok, backgroundColor: C.okSoft },
  locked: { opacity: 0.5 },
  lock: { width: 50, height: 50, alignItems: 'center', justifyContent: 'center' },
  bootName: { fontFamily: F.bold, fontSize: 12, color: C.ink, textAlign: 'center', lineHeight: 16 },
  worn: { fontFamily: F.bold, fontSize: 12, color: C.okDark },
  owned: { fontFamily: F.medium, fontSize: 12, color: C.pri },
  prizeText: { fontFamily: F.bold, fontSize: 12, color: C.inkSoft, textAlign: 'center' },
  msg: { fontFamily: F.bold, fontSize: 15, color: C.pri, textAlign: 'center' },
  gift: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 4 },
  giftIcon: { width: 42, height: 42, borderRadius: 21, backgroundColor: C.locked, alignItems: 'center', justifyContent: 'center' },
  giftIconOn: { backgroundColor: C.goldSoft, borderWidth: 2, borderColor: C.gold },
  giftName: { fontFamily: F.bold, fontSize: 15, color: C.ink, lineHeight: 20 },
  giftPlace: { fontFamily: F.text, fontSize: 13, color: C.inkSoft, lineHeight: 18 },
  packRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  packName: { flex: 1, fontFamily: F.medium, fontSize: 14, color: C.ink, lineHeight: 19 },
  packN: { fontFamily: F.bold, fontSize: 14, color: C.inkSoft },
});
