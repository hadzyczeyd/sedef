import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { BootIcon } from '@/components/EtappeIcon';
import { Screen } from '@/components/Screen';
import { Btn, Card, Label } from '@/components/ui';
import { isCamp } from '@/content';
import { buzz } from '@/lib/feedback';
import { MAX_FONT_MULT } from '@/lib/fit';
import { tr } from '@/lib/i18n';
import { goBack, goReplace } from '@/lib/nav';
import { useProgress } from '@/lib/progress';
import { BOOTS } from '@/lib/rewards';
import { C, F } from '@/theme';

/**
 * Ausrüstung: Wanderschuhe (boja cipela na stazi). Ne kupuju se:
 *  - prije 1. etape bira se Orange ili Grün (ostale su zaključane), pa „Wanderung starten“;
 *  - Lila, Blau, Rot i Gold su nagrade na kraju etapa 5, 10, 15 i 20; nove cipele vrijede od sljedeće etape.
 */
export default function Shop() {
  const { start } = useLocalSearchParams<{ start?: string }>();
  const p = useProgress();
  const [msg, setMsg] = useState<string | null>(null);
  const choosing = !p.bootsChosen;
  const next = p.nextLesson;
  const footer = start && p.bootsChosen && next ? (
    <Btn title={tr('Start the hike')} icon="play"
      onPress={() => goReplace(isCamp(next) ? { pathname: '/kamp/[id]', params: { id: next } } : { pathname: '/lekcija/[id]', params: { id: next } })} />
  ) : (
    <Btn kind="secondary" title={tr('Back')} icon="arrow-back" onPress={goBack} />
  );
  return (
    <Screen tint="#EEE6FA" footer={footer}>
      <Text style={s.h1} maxFontSizeMultiplier={MAX_FONT_MULT}>{choosing || start ? tr('Choose your hiking boots') : tr('Shop')}</Text>
      <Text style={s.lead} maxFontSizeMultiplier={MAX_FONT_MULT}>
        {choosing || start ? tr('Which boots do you start with? Orange or green – you win the others on the way.')
          : tr('New boots: you wear them from the next stage.')}
      </Text>

      <Card style={{ gap: 10, padding: 12 }}>
        <Label>{tr('Hiking boots')}</Label>
        <View style={s.grid}>
          {BOOTS.map((b) => {
            const owned = p.ownedBoots.includes(b.id);
            const worn = p.bootsChosen && p.boots === b.id;
            return (
              <Pressable key={b.id} disabled={worn || !owned} accessibilityRole="button" accessibilityState={{ selected: worn, disabled: !owned }}
                accessibilityLabel={`${tr(b.name)}, ${worn ? tr('wearing') : owned ? tr('put on') : tr('after stage {n}', { n: b.prize ?? 0 })}`}
                onPress={() => { if (p.wearBoots(b.id)) { buzz.ok(); setMsg(tr('You are now wearing: {x}', { x: tr(b.name) })); } }}
                style={({ pressed }) => [s.boot, worn && s.bootOn, !owned && s.locked, pressed && { transform: [{ translateY: 2 }] }]}>
                <BootIcon size={58} color={b.id} />
                <Text style={s.bootName} maxFontSizeMultiplier={MAX_FONT_MULT}>{tr(b.name)}</Text>
                {worn ? <Text style={s.worn} maxFontSizeMultiplier={MAX_FONT_MULT}>✓ {tr('wearing')}</Text>
                  : owned ? <Text style={s.owned} maxFontSizeMultiplier={MAX_FONT_MULT}>{tr('put on')}</Text>
                    : (
                      <Text style={s.prizeText} numberOfLines={2} maxFontSizeMultiplier={MAX_FONT_MULT}>{tr('after stage {n}', { n: b.prize ?? 0 })}</Text>
                    )}
              </Pressable>
            );
          })}
        </View>
      </Card>
      {msg ? <Text style={s.msg} maxFontSizeMultiplier={MAX_FONT_MULT}>{msg}</Text> : null}
      {choosing ? <Text style={s.hint} maxFontSizeMultiplier={MAX_FONT_MULT}>{tr('Tap orange or green.')}</Text> : null}
    </Screen>
  );
}

const s = StyleSheet.create({
  h1: { fontFamily: F.bold, fontSize: 24, color: C.ink },
  lead: { fontFamily: F.text, fontSize: 15, color: C.inkSoft, lineHeight: 21 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  boot: { width: '31%', flexGrow: 1, backgroundColor: '#fff', borderRadius: 14, borderWidth: 2, borderBottomWidth: 4, borderColor: C.line, alignItems: 'center', paddingVertical: 8, gap: 2 },
  bootOn: { borderColor: C.ok, backgroundColor: C.okSoft },
  locked: { opacity: 0.45 },
  bootName: { fontFamily: F.bold, fontSize: 13, color: C.ink },
  worn: { fontFamily: F.bold, fontSize: 12, color: C.okDark },
  owned: { fontFamily: F.medium, fontSize: 12, color: C.pri },
  prizeText: { fontFamily: F.bold, fontSize: 12, color: C.inkSoft, textAlign: 'center', paddingHorizontal: 4 },
  msg: { fontFamily: F.bold, fontSize: 15, color: '#7B4FC9', textAlign: 'center' },
  hint: { fontFamily: F.bold, fontSize: 15, color: C.pri, textAlign: 'center' },
});
