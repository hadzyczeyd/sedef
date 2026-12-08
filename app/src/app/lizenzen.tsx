import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Btn } from '@/components/ui';
import licenses from '@/content/licenses.json';
import { tr } from '@/lib/i18n';
import { goBack } from '@/lib/nav';
import { C, F } from '@/theme';

type Item = { n: string; v?: string; l: string; t: string };
const DATA: Item[] = [...(licenses.content as Item[]), ...(licenses.packages as Item[])];

/** Open-Source-Lizenzen: izvori sadržaja i svi npm paketi s tekstom licence (dodir otvara tekst). */
export default function Licenses() {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <SafeAreaView style={s.root} edges={['top', 'bottom']}>
      <FlatList
        data={DATA}
        keyExtractor={(x) => `${x.n}@${x.v ?? ''}`}
        contentContainerStyle={s.list}
        initialNumToRender={20}
        ListHeaderComponent={
          <View style={{ gap: 8, marginBottom: 8 }}>
            {/* naslov uvijek u jednom redu (smanji se ako ne stane) */}
            <Text style={s.h1} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.6} maxFontSizeMultiplier={1.2}>{tr('Open-source licences')}</Text>
            <Text style={s.small}>{tr('QuranALP uses the following content and open-source software. Tap an entry to see its licence text.')}</Text>
          </View>
        }
        renderItem={({ item }) => {
          const key = `${item.n}@${item.v ?? ''}`;
          const on = open === key;
          return (
            <View style={s.item}>
              <Pressable onPress={() => setOpen(on ? null : key)} accessibilityRole="button" accessibilityState={{ expanded: on }} style={s.row}>
                <View style={{ flex: 1 }}>
                  <Text style={s.name}>{item.n}{item.v ? ` ${item.v}` : ''}</Text>
                  <Text style={s.small}>{item.l}</Text>
                </View>
                <Ionicons name={on ? 'chevron-up' : 'chevron-down'} size={20} color={C.inkSoft} />
              </Pressable>
              {on ? <Text style={s.text} selectable>{item.t}</Text> : null}
            </View>
          );
        }}
        ListFooterComponent={<View style={{ marginTop: 12 }}><Btn kind="secondary" title={tr('Back')} icon="arrow-back" onPress={goBack} /></View>}
      />
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  list: { padding: 16, gap: 8 },
  h1: { fontFamily: F.bold, fontSize: 22, color: C.ink },
  item: { backgroundColor: '#fff', borderRadius: 14, borderWidth: 1, borderColor: C.line, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 12 },
  name: { fontFamily: F.bold, fontSize: 15, color: C.ink },
  small: { fontFamily: F.text, fontSize: 13, color: C.inkSoft, lineHeight: 19 },
  text: { fontFamily: F.text, fontSize: 12, color: C.inkSoft, lineHeight: 17, paddingHorizontal: 12, paddingBottom: 12 },
});
