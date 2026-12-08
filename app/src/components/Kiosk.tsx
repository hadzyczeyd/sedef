import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { buzz } from '@/lib/feedback';
import { tr } from '@/lib/i18n';
import { useProgress } from '@/lib/progress';
import { kioskOffer, type KioskItem } from '@/lib/rewards';
import { C, F } from '@/theme';

/**
 * Halal-Kiosk na odmorištu: uvijek jedno voće, jedno piće i jedno jelo (svaki put drugo).
 * Učenik može kupiti svaku stvar posebno — jednu, dvije ili sve tri — za Bergkristalle.
 * Samo za zabavu i odmor — ništa se ne otključava. Kupljeno ide u „Meine Erfrischungen“ (profil).
 */
export function Kiosk() {
  const p = useProgress();
  const [offer] = useState(kioskOffer);
  const [bought, setBought] = useState<string[]>([]);
  const take = (items: KioskItem[]) => {
    if (p.buyKiosk(items)) { buzz.ok(); setBought((b) => [...b, ...items.map((it) => it.id)]); } else buzz.wrong();
  };
  const got = offer.filter((o) => bought.includes(o.id));
  return (
    <View style={s.box}>
      <View style={s.head}>
        <Text style={s.title}>🏠 {tr('Hut kiosk')}</Text>
        <View style={s.balance}><Ionicons name="diamond" size={15} color="#7B4FC9" /><Text style={s.balanceN}>{p.gems}</Text></View>
      </View>
      <Text style={s.lead} maxFontSizeMultiplier={1.2}>{tr('Treat yourself to something – or save your crystals for new hiking boots in your profile.')}</Text>
      <View style={s.row}>
        {offer.map((it) => {
          const afford = p.gems >= it.price;
          const isBought = bought.includes(it.id);
          return (
            <Pressable key={it.id} disabled={!afford || isBought} onPress={() => take([it])} accessibilityRole="button"
              accessibilityLabel={`${tr(it.name)}, ${it.price}`}
              style={({ pressed }) => [s.item, !afford && !isBought && s.itemOff, isBought && s.itemOn, pressed && { transform: [{ translateY: 2 }] }]}>
              <Text style={s.emoji}>{it.emoji}</Text>
              {/* svi nazivi u jednom redu, iste veličine pločice */}
              <Text style={s.name} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7} maxFontSizeMultiplier={1.15}>{tr(it.name)}</Text>
              {isBought ? <Ionicons name="checkmark-circle" size={16} color={C.ok} /> : (
                <View style={s.price}><Ionicons name="diamond" size={12} color={afford ? '#7B4FC9' : C.inkSoft} /><Text style={[s.priceN, !afford && { color: C.inkSoft }]}>{it.price}</Text></View>
              )}
            </Pressable>
          );
        })}
      </View>
      {got.length ? <Text style={s.thanks}>{tr('Yum!')} {got.map((it) => it.emoji).join(' ')}</Text> : null}
    </View>
  );
}

const s = StyleSheet.create({
  box: { backgroundColor: '#FFF7EA', borderRadius: 18, padding: 12, gap: 8, borderWidth: 2, borderColor: '#F1DDB8' },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { fontFamily: F.bold, fontSize: 17, color: C.ink },
  balance: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#fff', borderRadius: 12, paddingHorizontal: 10, paddingVertical: 4 },
  balanceN: { fontFamily: F.bold, fontSize: 15, color: '#7B4FC9' },
  lead: { fontFamily: F.text, fontSize: 13, color: C.inkSoft },
  row: { flexDirection: 'row', gap: 8 },
  item: { flex: 1, backgroundColor: '#fff', borderRadius: 14, borderWidth: 2, borderBottomWidth: 4, borderColor: C.line, alignItems: 'center', paddingVertical: 8, paddingHorizontal: 4, gap: 2 },
  itemOff: { opacity: 0.5 },
  itemOn: { borderColor: C.ok, backgroundColor: C.okSoft },
  emoji: { fontSize: 28 },
  name: { fontFamily: F.bold, fontSize: 13, color: C.ink, textAlign: 'center' },
  price: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  priceN: { fontFamily: F.bold, fontSize: 13, color: '#7B4FC9' },
  thanks: { fontFamily: F.bold, fontSize: 15, color: C.okDark, textAlign: 'center' },
});
