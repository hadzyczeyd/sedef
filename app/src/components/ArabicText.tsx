import type { ReactNode } from 'react';
import { Platform, StyleSheet, Text, type StyleProp, type TextStyle } from 'react-native';

import { F, PAL } from '@/theme';

/**
 * Arapski tekst s dovoljno prostora iznad i ispod reda.
 * Amiri Quran ima visoke harakate i znakove ispod reda. Na Androidu fiksni `lineHeight` (manji od prirodne visine fonta)
 * odsiječe kasru, tačke i znakove iznad — zato se tamo visina reda NE zadaje: Android uzme prirodnu visinu fonta
 * (s includeFontPadding: ~1,86 em iznad i ~0,91 em ispod osnovne linije). Na webu/iOS-u lineHeight ostaje.
 *
 * Mjereno za svih 5112 arapskih riječi u aplikaciji (27.11.2026): harakati idu najviše 1,42 em iznad i 0,89 em ispod
 * osnovne linije. Gornjih ~0,44 em Android rezerve je uvijek prazno (zato je prored bio velik) — uklanja se negativnom
 * marginom od 0,34 em; donji dio ostaje cijeli (tanwīn ispod مُّسْتَقِيمٍ) uz dodatnu rezervu za crtanje (vidi niže). Sistemsko povećanje slova ne djeluje na arapski
 * (pločice imaju fiksnu visinu; veličinu bira „Veličina teksta“ u aplikaciji), inače se kasra odsiječe.
 */
export function ArabicText({ size, children, style, center = true, tight }: {
  size: number; children: ReactNode; style?: StyleProp<TextStyle>; center?: boolean;
  /** manji razmak između redova (i dalje dovoljno za harakate iznad i ispod) */
  tight?: boolean;
}) {
  const android = Platform.OS === 'android';
  const lh = tight ? 1.85 : 2.15;
  // Android siječe crtež bočno tačno na širini teksta; znakovi na kraju riječi izlaze do 0,23 em lijevo
  // (ۢ u أَلِيمٌۢ, nula ۠ u أَنَا۠, medda u إِذَآ) i 0,08 em desno. Nevidljivi razmak (NBSP, ne skraćuje se na kraju reda)
  // s obje strane proširi tekst, pa znak ostane vidljiv.
  const body = android && typeof children === 'string' ? ` ${children} ` : children;
  return (
    <Text
      style={[
        s.ar,
        android
          // dolje: Android postavi kasru ispod hamze (وَإِن، إِنَّ) niže nego mjerenje u pregledniku → široka donja rezerva za
          // crtanje (padding 0,30 em), a negativna margina vrati raspored, pa razmak do sljedećeg reda ostaje isti (29.11.2026)
          // `tight` (ajeti u redovima, pločice): raspored taman oko harakata (1,46 em iznad i 0,88 em ispod osnovne linije),
          // crtanje i dalje ima punu rezervu (padding), pa se ništa ne siječe — samo je prazan prored između redova manji
          ? { fontSize: size, marginTop: -Math.round(size * (tight ? 0.4 : 0.34)), paddingBottom: Math.round(size * 0.3), marginBottom: -Math.round(size * (tight ? 0.33 : 0.27)) }
          : { fontSize: size, lineHeight: Math.round(size * lh), paddingTop: Math.round(size * (tight ? 0.04 : 0.08)), paddingBottom: Math.round(size * (tight ? 0.16 : 0.22)) },
        center && { textAlign: 'center' },
        style,
      ]}
      maxFontSizeMultiplier={1}
      {...(android ? { includeFontPadding: true, textBreakStrategy: 'simple' as const } : null)}>
      {body}
    </Text>
  );
}

const s = StyleSheet.create({
  ar: { fontFamily: F.arabic, color: PAL.readInk, writingDirection: 'rtl' },
});
