import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useRef, type ReactNode } from 'react';
import { ScrollView, StyleSheet, View, useWindowDimensions, type ScrollViewInstance } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { C, PAL } from '@/theme';

import { Kilim } from './Kilim';
import { EtappeBackdrop } from './Scenery';

/**
 * Screen frame: safe area, scroll, limited width on large screens, fixed footer.
 * `tint` = boja etape: nježan gradijent neba. `etappe` = broj etape: njen pejzaž, blijedo, u dnu ekrana.
 * `scrollKey`: kad se promijeni (sljedeći korak lekcije, sljedeća vježba), sadržaj se vrati na vrh.
 */
export function Screen({ children, footer, header, tint, etappe, scrollKey, reading, bg }: {
  children: ReactNode; footer?: ReactNode; header?: ReactNode; tint?: string; etappe?: number; scrollKey?: string | number;
  /**
   * Ekran učenja (riječi i ajeti): čisti pergament bez šarenila iza slova (bez neba i pejzaža),
   * samo uz gornju ivicu tanka, skoro prozirna traka ćilima (7 %).
   */
  reading?: boolean;
  /** vlastita pozadina iza sadržaja (npr. drvorez u „Mojoj sehari“) */
  bg?: ReactNode;
}) {
  const { width } = useWindowDimensions();
  const scroll = useRef<ScrollViewInstance>(null);
  const firstKey = useRef(scrollKey);
  useEffect(() => {
    if (scrollKey === firstKey.current) return; // pri otvaranju ekrana je ionako na vrhu
    firstKey.current = undefined;
    scroll.current?.scrollTo({ y: 0, animated: false });
  }, [scrollKey]);
  return (
    <SafeAreaView style={[s.safe, reading && { backgroundColor: PAL.read }]} edges={['top', 'bottom']}>
      {bg}
      {tint && !reading && !bg ? <LinearGradient colors={[tint, C.bg, C.bg]} locations={[0, 0.5, 1]} style={StyleSheet.absoluteFill} /> : null}
      {etappe && !reading && !bg ? <EtappeBackdrop n={etappe} width={width} /> : null}
      {reading ? <View style={s.kilim} pointerEvents="none"><Kilim width={width} opacity={0.07} /></View> : null}
      {header && <View style={[s.inner, s.header]}>{header}</View>}
      <ScrollView ref={scroll} contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled">
        <View style={[s.inner, { gap: 18 }]}>{children}</View>
      </ScrollView>
      {footer && <View style={[s.inner, s.footer]}>{footer}</View>}
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg },
  kilim: { alignItems: 'center', overflow: 'hidden' },
  scroll: { flexGrow: 1, paddingVertical: 16 },
  inner: { width: '100%', maxWidth: 620, alignSelf: 'center', paddingHorizontal: 16 },
  header: { paddingTop: 8, paddingBottom: 4, flexDirection: 'row', alignItems: 'center', gap: 12 },
  footer: { paddingTop: 8, paddingBottom: 12, gap: 10 },
});
