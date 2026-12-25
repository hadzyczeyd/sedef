import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { buzz } from '@/lib/feedback';
import { tr } from '@/lib/i18n';
import { useProgress } from '@/lib/progress';
import { kioskOffer, type KioskItem } from '@/lib/rewards';
import { C, F, NIGHT, PAL } from '@/theme';

import { Pearl } from './Pearl';

/**
 * Okrijepa na odmorištu: tri ponude TE stanice (slano, piće, slatko — doslovno iz ruta.csv).
 * Svaka se uzima posebno za bisere; uzeto ide u „Moje bisage“. Samo za zabavu — ništa se ne otključava.
 */
export function Kiosk({ camp }: { camp: string }) {
  const p = useProgress();
  const [offer] = useState(() => kioskOffer(camp));
  const [bought, setBought] = useState<string[]>([]);
  const take = (items: KioskItem[]) => {
    if (p.buyKiosk(items)) { buzz.ok(); setBought((b) => [...b, ...items.map((it) => it.id)]); } else buzz.wrong();
  };
  if (!offer.length) return null;
  const got = offer.filter((o) => bought.includes(o.id));
  return (
    <View style={s.box}>
      <View style={s.head}>
        <Text style={s.title}>🫖 {tr('Hut kiosk')}</Text>
        <View style={s.balance}><Pearl size={24} /><Text style={s.balanceN}>{p.gems}</Text></View>
      </View>
      <Text style={s.lead} maxFontSizeMultiplier={1.2}>{tr('Treat yourself to something – or save your pearls for later.')}</Text>
      <View style={{ gap: 8 }}>
        {offer.map((it) => {
          const afford = p.gems >= it.price;
          const isBought = bought.includes(it.id);
          return (
            <Pressable key={it.id} disabled={!afford || isBought} onPress={() => take([it])} accessibilityRole="button"
              accessibilityLabel={`${it.name}, ${it.price} KM`}
              style={({ pressed }) => [s.item, !afford && !isBought && s.itemOff, isBought && s.itemOn, pressed && { transform: [{ translateY: 2 }] }]}>
              <Text style={s.emoji}>{it.emoji}</Text>
              <Text style={s.name} maxFontSizeMultiplier={1.2}>{it.name}</Text>
              {isBought ? <Ionicons name="checkmark-circle" size={20} color={C.ok} /> : (
                <View style={s.price}><Pearl size={22} pale={!afford} /><Text style={[s.priceN, !afford && { color: C.inkSoft }]}>{it.price} KM</Text></View>
              )}
            </Pressable>
          );
        })}
      </View>
      {got.length ? <Text style={s.thanks}>{tr('Bon appétit!')} {got.map((it) => it.emoji).join(' ')}</Text> : null}
    </View>
  );
}

const s = StyleSheet.create({
  // pješčana kartica odmorišta (#EFE6D5)
  box: { backgroundColor: PAL.sand, borderRadius: 18, padding: 12, gap: 8, borderWidth: 2, borderColor: NIGHT ? C.lineDark : '#DCC9A3' },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { fontFamily: F.bold, fontSize: 17, color: C.ink },
  balance: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: C.card, borderRadius: 12, paddingHorizontal: 10, paddingVertical: 4 },
  balanceN: { fontFamily: F.bold, fontSize: 15, color: C.ink },
  lead: { fontFamily: F.text, fontSize: 13, color: C.inkSoft },
  item: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: C.card, borderRadius: 14, borderWidth: 2, borderBottomWidth: 4, borderColor: C.line, paddingVertical: 8, paddingHorizontal: 10 },
  itemOff: { opacity: 0.5 },
  itemOn: { borderColor: C.ok, backgroundColor: C.okSoft },
  emoji: { fontSize: 26 },
  name: { flex: 1, fontFamily: F.bold, fontSize: 14, color: C.ink, lineHeight: 19 },
  price: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  priceN: { fontFamily: F.bold, fontSize: 14, color: C.ink },
  thanks: { fontFamily: F.bold, fontSize: 15, color: C.okDark, textAlign: 'center' },
});
