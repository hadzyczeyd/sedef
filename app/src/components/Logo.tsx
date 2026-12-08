import { Image, StyleSheet, Text } from 'react-native';

import { F, NIGHT } from '@/theme';

/**
 * Logo „Riječ po riječ kroz Kuran“ — korisnikova slika (karta BiH s biserima), bez izmjena crteža;
 * `content/bs/icon-bs.mjs` ukloni bijelu pozadinu: `logo-mark.png` = karta bez teksta, `logo-lockup.png` = s tekstom „KURAN riječ po riječ“.
 * Boje iz logotipa se koriste za natpise.
 */
// logo je od 8.12.2026. tamni smaragd (content/bs/logo-green.mjs); ključ `navy` ostaje radi postojećeg koda.
// Noću se natpis u boji loga ne bi vidio na tamnoj podlozi, pa je bijel.
export const BRAND = { navy: NIGHT ? '#FFFFFF' : '#134E3A', gold: '#E8B526', pearl: '#F4F2EE' };

const MARK = require('../../assets/images/logo-mark.png');
const LOCKUP = require('../../assets/images/logo-lockup.png');

/** Samo karta s biserima (bez teksta); `size` = širina (slika je kvadratna). */
export function Logo({ size = 120 }: { size?: number }) {
  return <Image source={MARK} style={{ width: size, height: size }} resizeMode="contain" accessibilityIgnoresInvertColors />;
}

/** Ime aplikacije tekstom, u bojama logotipa: „Kuran“ tamnoplavo, „riječ po riječ“ zlatno. */
export function BrandName({ size = 30, style, light }: { size?: number; style?: object; /** na tamnoj (smaragdnoj) podlozi */ light?: boolean }) {
  return (
    <Text style={[s.name, { fontSize: size }, light && { color: '#FAF6EE' }, style]} accessibilityRole="header" numberOfLines={1}>
      Kuran <Text style={{ color: light ? '#D4AF37' : BRAND.gold }}>riječ po riječ</Text>
    </Text>
  );
}

/** Cijeli logo (karta + „KURAN riječ po riječ“); `size` = širina. */
export function BrandLockup({ size = 200 }: { size?: number }) {
  return (
    <Image source={LOCKUP} style={{ width: size, height: size }} resizeMode="contain"
      accessibilityRole="image" accessibilityLabel="Riječ po riječ kroz Kuran" accessibilityIgnoresInvertColors />
  );
}

const s = StyleSheet.create({
  name: { fontFamily: F.bold, color: BRAND.navy, letterSpacing: 0.2 },
});
