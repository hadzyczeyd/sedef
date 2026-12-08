import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { DonateStatus } from '@/components/Donate';
import { Screen } from '@/components/Screen';
import { Body, Btn, Card } from '@/components/ui';
import { ALL_DONATION_SKUS, DONATION_CAPTIONS, DONATION_LABELS, DONATION_MORE_SKUS, DONATION_SKUS, useDonate } from '@/lib/donate';
import { MAX_FONT_MULT } from '@/lib/fit';
import { tr } from '@/lib/i18n';
import { goBack } from '@/lib/nav';
import { C, F } from '@/theme';

/**
 * „Wertschätzung zeigen“: freiwillige Projektunterstützung über Google Play, jeder Betrag mit einem kleinen, lustigen Satz
 * (1, 10, 25 € · „Anderer Betrag“: 50, 100 €). Schaltet nichts frei, keine Zakat/Sadaqa.
 * Google Play erlaubt keinen frei eingegebenen Betrag.
 */
export default function Donate() {
  const { state, prices, canGive, give } = useDonate(ALL_DONATION_SKUS);
  const [more, setMore] = useState(false);
  const row = (sku: string) => {
    const off = !canGive(sku);
    const price = prices[sku] ?? DONATION_LABELS[sku];
    const caption = tr(DONATION_CAPTIONS[sku]);
    return (
      <Pressable key={sku} disabled={off} onPress={() => give(sku)} accessibilityRole="button" accessibilityState={{ disabled: off }}
        accessibilityLabel={`${price} – ${caption}`}
        style={({ pressed }) => [s.amount, off && s.amountOff, pressed && !off && { transform: [{ translateY: 2 }] }]}>
        <Text style={[s.amountText, off && { color: C.inkSoft }]} maxFontSizeMultiplier={MAX_FONT_MULT}>{price}</Text>
        <Text style={s.caption} maxFontSizeMultiplier={MAX_FONT_MULT}>{caption}</Text>
      </Pressable>
    );
  };
  return (
    <Screen footer={<Btn kind="secondary" title={tr('Back')} icon="arrow-back" onPress={goBack} />}>
      <View style={s.head}>
        <Ionicons name="heart" size={40} color={C.pri} />
        <Text style={s.h1}>{tr('Support QuranALP')}</Text>
      </View>
      <Body>{tr('QuranALP is free and works completely offline – without ads and without a subscription. If you would like to support the project, you can donate any amount you choose.')}</Body>

      <View style={{ gap: 10 }}>{DONATION_SKUS.map(row)}</View>
      {more ? <View style={{ gap: 10 }}>{DONATION_MORE_SKUS.map(row)}</View> : (
        <Btn kind="secondary" small title={tr('Other amount')} onPress={() => setMore(true)} />
      )}

      <DonateStatus state={state} />

      <Card style={{ gap: 8 }}>
        <Text style={s.label}>{tr('Important note')}</Text>
        <Text style={s.small}>{tr('A donation does not unlock any extra features – all content is free for everyone.')}</Text>
        <Text style={s.small}>{tr('The payment is a gift to the developer team. It is not a Zakat or Sadaqa payment, and no receipt is issued for it.')}</Text>
        <Text style={s.small}>{tr('Payment is processed securely by Google Play (e.g. Google Pay, card, PayPal or Play balance – depending on what Google offers in your country). We do not see your payment details.')}</Text>
      </Card>
    </Screen>
  );
}

const s = StyleSheet.create({
  head: { alignItems: 'center', gap: 6, marginTop: 8 },
  h1: { fontFamily: F.bold, fontSize: 26, color: C.ink, textAlign: 'center' },
  // eine Zeile pro Betrag: links der Betrag, rechts der lustige Satz
  amount: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 62, borderRadius: 16, borderWidth: 2, borderBottomWidth: 4, borderColor: C.pri, backgroundColor: '#fff', paddingHorizontal: 16, paddingVertical: 10 },
  amountOff: { borderColor: C.line },
  amountText: { fontFamily: F.bold, fontSize: 22, color: C.pri, minWidth: 70 },
  caption: { flex: 1, fontFamily: F.medium, fontSize: 15, color: C.ink, lineHeight: 20 },
  label: { fontFamily: F.bold, fontSize: 15, color: C.ink },
  small: { fontFamily: F.text, fontSize: 15, color: C.inkSoft, lineHeight: 22 },
});
