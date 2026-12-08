import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { tr } from '@/lib/i18n';
import { C, F } from '@/theme';

import { AVATARS, AVATAR_COLORS, Avatar } from './Avatar';
import { Btn, Label } from './ui';

/** Ime + avatar + boja; koristi se za novi profil i za uređivanje. */
export function ProfileForm({ initial, submit, onSubmit }: {
  initial?: { name: string; avatar: string; color: string }; submit: string;
  onSubmit: (p: { name: string; avatar: string; color: string }) => void;
}) {
  const [name, setName] = useState(initial?.name ?? '');
  const [avatar, setAvatar] = useState(initial?.avatar ?? AVATARS[0]);
  const [color, setColor] = useState(initial?.color ?? AVATAR_COLORS[0]);
  const clean = name.trim();
  return (
    <View style={{ gap: 16 }}>
      <View style={{ alignItems: 'center' }}><Avatar icon={avatar} color={color} size={96} ring="#fff" /></View>
      <View style={{ gap: 6 }}>
        <Label>{tr('Your name')}</Label>
        <TextInput value={name} onChangeText={setName} placeholder={tr('e.g. Amina')} placeholderTextColor={C.lineDark} maxLength={24}
          style={s.input} autoCapitalize="words" returnKeyType="done" accessibilityLabel={tr('Your name')} />
      </View>
      <View style={{ gap: 8 }}>
        <Label>{tr('Avatar')}</Label>
        <View style={s.grid}>
          {AVATARS.map((a) => (
            <Pressable key={a} onPress={() => setAvatar(a)} accessibilityRole="button" accessibilityLabel={tr('Avatar {n}', { n: a })}
              style={[s.pick, avatar === a && { borderColor: color }]}>
              <Avatar icon={a} color={avatar === a ? color : C.lineDark} size={44} />
            </Pressable>
          ))}
        </View>
      </View>
      <View style={{ gap: 8 }}>
        <Label>{tr('Colour')}</Label>
        <View style={s.grid}>
          {AVATAR_COLORS.map((c) => (
            <Pressable key={c} onPress={() => setColor(c)} accessibilityRole="button" accessibilityLabel={tr('Colour {n}', { n: c })}
              style={[s.swatch, { backgroundColor: c }, color === c && s.swatchOn]} />
          ))}
        </View>
      </View>
      <Btn big title={submit} icon="checkmark" disabled={!clean} onPress={() => onSubmit({ name: clean, avatar, color })} />
      {!clean && <Text style={s.hint}>{tr('Type a name to continue.')}</Text>}
    </View>
  );
}

const s = StyleSheet.create({
  input: {
    backgroundColor: C.card, borderWidth: 2, borderColor: C.line, borderRadius: 16, paddingHorizontal: 16, paddingVertical: 12,
    fontFamily: F.medium, fontSize: 18, color: C.ink,
  },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'center' },
  pick: { borderRadius: 30, borderWidth: 3, borderColor: 'transparent', padding: 2 },
  swatch: { width: 38, height: 38, borderRadius: 19, borderWidth: 3, borderColor: '#fff' },
  swatchOn: { borderColor: C.ink, transform: [{ scale: 1.1 }] },
  hint: { fontFamily: F.text, fontSize: 13, color: C.inkSoft, textAlign: 'center', marginTop: -6 },
});
