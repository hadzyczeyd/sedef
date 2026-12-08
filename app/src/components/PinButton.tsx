import { Pressable, StyleSheet, Text } from 'react-native';

import type { Fragment } from '@/content';
import { buzz } from '@/lib/feedback';
import { tr } from '@/lib/i18n';
import { useProgress } from '@/lib/progress';
import { C, F } from '@/theme';

/**
 * 📌 Spremi dio ajeta za učenje napamet (lista „Gespeicherte Verse“, PDF).
 * Stoji uz svaki primjer ajeta: u lekciji, u vježbama, na odmorištu i u ponavljanju.
 * Isti dio ajeta se sprema samo jednom, i kad je primjer u više lekcija.
 * `compact`: samo ikona 📌 (u zaglavlju kartice ajeta — manje mjesta); spremljeno = obojena pozadina.
 */
export function PinButton({ fragment, color, compact }: { fragment: Fragment; color?: { main: string; dark: string; soft: string }; compact?: boolean }) {
  const p = useProgress();
  const id = 'id' in fragment && typeof fragment.id === 'string' ? fragment.id : null;
  if (!id) return null;
  const on = p.isSaved(id);
  const c = color ?? { main: C.pri, dark: C.priDark, soft: C.priSoft };
  return (
    <Pressable onPress={() => { buzz.tap(); p.toggleSaved(id); }} accessibilityRole="button" accessibilityState={{ selected: on }}
      accessibilityLabel={on ? tr('Saved') : tr('Put on the list to learn by heart')} hitSlop={8}
      style={[compact ? s.pinSmall : s.pin, on && { backgroundColor: c.soft, borderColor: c.main }]}>
      <Text style={[compact ? s.pinIcon : s.pinText, on && { color: c.dark }]}>{compact ? '📌' : `📌 ${on ? tr('Saved') : tr('Save')}`}</Text>
    </Pressable>
  );
}

const s = StyleSheet.create({
  pin: { alignSelf: 'flex-end', borderWidth: 1.5, borderColor: C.line, borderRadius: 14, paddingHorizontal: 12, paddingVertical: 5, backgroundColor: C.card },
  pinText: { fontFamily: F.bold, fontSize: 13, color: C.inkSoft },
  pinSmall: { width: 36, height: 36, borderRadius: 18, borderWidth: 1.5, borderColor: C.line, alignItems: 'center', justifyContent: 'center', backgroundColor: C.card },
  pinIcon: { fontSize: 16 },
});
