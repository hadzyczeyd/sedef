import { Pressable, StyleSheet, Text, View } from 'react-native';

import { ArabicText } from '@/components/ArabicText';
import { Card, Label } from '@/components/ui';
import { tr } from '@/lib/i18n';
import { useProgress } from '@/lib/progress';
import { C, F, FONT_SCALES } from '@/theme';

/** Izbor veličine teksta (Profil iznad „Meine Wörter“ i Einstellungen) — odmah vidljivo za one kojima treba veći font. */
export function TextSizePicker({ compact }: { compact?: boolean }) {
  const p = useProgress();
  return (
    <Card style={{ gap: compact ? 8 : 12, padding: compact ? 12 : undefined }}>
      <Label>{tr('Text size')}</Label>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {FONT_SCALES.map((f) => {
          const on = p.settings.fontScale === f.key;
          return (
            <Pressable key={f.key} onPress={() => p.setSettings({ fontScale: f.key })} accessibilityRole="button" accessibilityState={{ selected: on }}
              accessibilityLabel={tr('Text size {s}', { s: tr(f.label) })} style={[s.choice, compact && { minHeight: 84 }, on && s.choiceOn]}>
              <ArabicText size={22 * f.scale} style={[{ marginTop: -10 * f.scale, marginBottom: -2 }, on && { color: '#fff' }]}>كَلِمَة</ArabicText>
              <Text style={[s.choiceText, on && { color: '#fff' }]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75}>{tr(f.label)}</Text>
            </Pressable>
          );
        })}
      </View>
    </Card>
  );
}

const s = StyleSheet.create({
  choice: { flex: 1, minHeight: 104, borderRadius: 16, borderWidth: 2, borderBottomWidth: 4, borderColor: C.line, alignItems: 'center', justifyContent: 'center', paddingVertical: 6, overflow: 'hidden' },
  choiceOn: { backgroundColor: C.pri, borderColor: C.pri },
  choiceText: { fontFamily: F.medium, color: C.inkSoft, fontSize: 13 },
});
