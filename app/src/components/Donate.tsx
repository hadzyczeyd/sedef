import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { DonateState } from '@/lib/donate';
import { tr } from '@/lib/i18n';
import { go } from '@/lib/nav';
import { C, F } from '@/theme';

import { Body, Btn, Card } from './ui';

/** Poruka uz donaciju: zahvala, čekanje, greška ili „samo u aplikaciji iz Google Play“. */
export function DonateStatus({ state, onRetry }: { state: DonateState; onRetry: () => void }) {
  if (state === 'thanks') return <Card style={s.thanks}><Text style={s.thanksText}>{tr('Thank you for your support! May Allah reward you with good.')}</Text></Card>;
  if (state === 'busy') return <Body style={s.note}>{tr('Connecting to Google Play …')}</Body>;
  if (state === 'error') return <Body style={s.note}>{tr('The payment could not be completed. Nothing was charged. Please try again.')}</Body>;
  if (state === 'pending') return <Body style={s.note}>{tr('Google Play is still processing the payment. Thank you!')}</Body>;
  if (state === 'unavailable' || state === 'no-products') return (
    <View style={{ gap: 10 }}>
      <Body style={s.note}>{state === 'unavailable'
        ? tr('Donating is only possible in the app installed from Google Play and needs a connection to Google Play at that moment.')
        : tr('Google Play does not offer the amounts at the moment. Please try again later.')}</Body>
      <Btn kind="secondary" small icon="refresh" title={tr('Try again')} onPress={onRetry} />
    </View>
  );
  return null;
}

/**
 * Podsjetnik na kraju etapa 3, 7, 14 i 21 (REMINDER_STAGES). Ne naplaćuje ništa sam:
 * dugme vodi na jedini način podrške, ekran „Pokaži zahvalnost“ (Google Play).
 */
export function DonateReminder() {
  return (
    <Pressable onPress={() => go('/zahvalnost')} accessibilityRole="button" accessibilityLabel={tr('Donate')}
      style={({ pressed }) => [s.card, pressed && { transform: [{ translateY: 2 }] }]}>
      <Ionicons name="heart" size={26} color={C.pri} />
      <View style={{ flex: 1 }}>
        <Text style={s.title}>{tr('Support SEDEF')}</Text>
        <Text style={s.sub}>{tr('Voluntary, from 3 € via Google Play. Unlocks nothing; not Zakat or Sadaqa.')}</Text>
      </View>
      <Ionicons name="chevron-forward" size={22} color={C.inkSoft} />
    </Pressable>
  );
}

const s = StyleSheet.create({
  card: {
    flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: C.card, borderRadius: 18,
    borderWidth: 2, borderBottomWidth: 4, borderColor: C.line, paddingVertical: 12, paddingHorizontal: 14,
  },
  title: { fontFamily: F.bold, fontSize: 16, color: C.ink },
  sub: { fontFamily: F.text, fontSize: 13, color: C.inkSoft, marginTop: 2, lineHeight: 18 },
  thanks: { alignItems: 'center' },
  thanksText: { fontFamily: F.bold, fontSize: 17, color: C.pri, textAlign: 'center', lineHeight: 24 },
  note: { color: C.inkSoft, textAlign: 'center', fontSize: 15 },
});
