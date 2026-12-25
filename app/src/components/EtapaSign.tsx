/**
 * Tabla etape: drvena tabla na početku svake etape — znak cilja, „Etapa 18 · Knežina“,
 * broj novih riječi i pređeni put (sve na jednom mjestu, bez posebne bijele kartice na slici).
 * Posebne trake: „START“ i „CILJ“ / „CILJ DOSTIGNUT“ (Baščaršija).
 * Visina je stalna (SIGN_H), jer lista na početnom ekranu unaprijed računa visinu svake etape.
 */
import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import { F } from '@/theme';

import { EtapaIcon } from './EtapaIcon';

export const SIGN_H = 128;

const WOOD = '#E8C994';
const WOOD_EDGE = '#BE9059';
const WOOD_DARK = '#A57647';
const INK = '#4E3319';
const BOARD_H = 96; // tabla s podacima etape
const BOARD_SMALL = 68; // samo naslov (vrh)

export function EtapaSign({ n, title, subtitle, alt, ribbon, locked, a11y }: {
  n: number; title: string;
  /** npr. „Sjeveroistočna i Sjeverna Bosna“ */
  subtitle?: string;
  /** pređeni put, npr. „62 % puta“ */
  alt?: string;
  ribbon?: string; locked?: boolean; a11y?: string;
}) {
  const full = !!subtitle;
  const h = full ? BOARD_H : BOARD_SMALL;
  return (
    <View style={[s.wrap, locked && { opacity: 0.62 }]} accessible
      accessibilityLabel={a11y ?? [title, subtitle, alt, ribbon].filter(Boolean).join('. ')}>
      <View style={[s.posts, { top: h - 28 }]}>
        <View style={s.post} />
        <View style={s.post} />
      </View>
      <View style={[s.board, { height: h }, full && s.boardFull]}>
        <View style={s.plank} />
        {[{ left: 6, top: 6 }, { right: 6, top: 6 }, { left: 6, bottom: 5 }, { right: 6, bottom: 5 }].map((pos, i) => <View key={i} style={[s.nail, pos]} />)}
        <View>
          <EtapaIcon n={n} size={full ? 42 : 46} ring locked={locked} />
          {locked ? <View style={s.lock}><Ionicons name="lock-closed" size={10} color="#fff" /></View> : null}
        </View>
        {full ? (
          <View style={s.text}>
            <Text style={s.titleFull} numberOfLines={2} maxFontSizeMultiplier={1.1}>{title}</Text>
            <View style={s.subRow}>
              <Text style={s.sub} numberOfLines={2} maxFontSizeMultiplier={1.1}>{subtitle}</Text>
              {alt ? <View style={s.alt}><Text style={s.altText}>{alt}</Text></View> : null}
            </View>
          </View>
        ) : (
          <Text style={s.title} numberOfLines={1}>{title}</Text>
        )}
      </View>
      {/* traka (START, CILJ) visi ispod table, između stubova */}
      {ribbon ? (
        <View style={[s.ribbon, { top: h - 4 }]}><Text style={s.ribbonText}>{ribbon}</Text></View>
      ) : null}
    </View>
  );
}

/** Mala drvena tabla za gornju traku početnog ekrana: znak i broj trenutne etape. */
export function EtapaMiniSign({ n, label }: { n: number; label: string }) {
  return (
    <View style={s.mini} accessible accessibilityLabel={label}>
      <EtapaIcon n={n} size={22} ring />
      <Text style={s.miniText} numberOfLines={1} maxFontSizeMultiplier={1.2}>{label}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  mini: {
    flexDirection: 'row', alignItems: 'center', gap: 6, height: 32, paddingLeft: 5, paddingRight: 10,
    backgroundColor: WOOD, borderColor: WOOD_EDGE, borderWidth: 1.5, borderBottomWidth: 3, borderRadius: 9,
  },
  miniText: { fontFamily: F.bold, fontSize: 14, color: INK },
  wrap: { height: SIGN_H, alignItems: 'center' },
  posts: { position: 'absolute', bottom: 0, width: 150, flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 22 },
  post: { width: 9, borderRadius: 3, backgroundColor: WOOD_DARK },
  board: {
    position: 'absolute', top: 2, minWidth: 200, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12,
    backgroundColor: WOOD, borderColor: WOOD_EDGE, borderWidth: 2, borderBottomWidth: 5, borderRadius: 14, paddingHorizontal: 18,
    overflow: 'hidden',
  },
  // tabla s podacima: cijela širina, tekst lijevo
  boardFull: { left: 0, right: 0, justifyContent: 'flex-start', gap: 10, paddingHorizontal: 14 },
  plank: { position: 'absolute', left: 0, right: 0, top: 30, height: 1.5, backgroundColor: 'rgba(150,100,50,0.16)' },
  nail: { position: 'absolute', width: 5, height: 5, borderRadius: 3, backgroundColor: 'rgba(110,70,35,0.45)' },
  title: { fontFamily: F.bold, fontSize: 22, color: INK },
  text: { flex: 1, gap: 4 },
  titleFull: { fontFamily: F.bold, fontSize: 17, lineHeight: 21, color: INK },
  subRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  sub: { flexShrink: 1, fontFamily: F.medium, fontSize: 13, lineHeight: 16, color: '#6B4A2A' },
  alt: { backgroundColor: INK, borderRadius: 9, paddingHorizontal: 7, paddingVertical: 2 },
  altText: { fontFamily: F.bold, fontSize: 11, color: '#FBF7EE' },
  lock: { position: 'absolute', right: -3, bottom: -3, width: 18, height: 18, borderRadius: 9, backgroundColor: '#7A6A58', alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: WOOD },
  ribbon: {
    position: 'absolute', alignSelf: 'center', backgroundColor: '#2F5E3E', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 3,
    borderWidth: 2, borderColor: '#FBF7EE',
  },
  ribbonText: { fontFamily: F.bold, fontSize: 12, letterSpacing: 1.2, color: '#FBF7EE' },
});
