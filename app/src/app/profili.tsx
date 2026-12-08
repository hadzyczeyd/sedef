import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Alert, Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { Avatar } from '@/components/Avatar';
import { ProfileForm } from '@/components/ProfileForm';
import { Screen } from '@/components/Screen';
import { Btn, Card, Label } from '@/components/ui';
import { tr } from '@/lib/i18n';
import { goBack, goReplace } from '@/lib/nav';
import { useProgress } from '@/lib/progress';
import { C, F } from '@/theme';

/** Profili na ovom telefonu: uredi svoj, pređi na drugi, dodaj novi. */
export default function Profiles() {
  const p = useProgress();
  const [mode, setMode] = useState<'list' | 'edit' | 'new'>('list');
  const me = p.profile;

  const confirmDelete = () => {
    if (!me) return;
    const run = () => { void p.deleteProfile(me.id).then(() => goReplace('/')); };
    const text = tr('Delete “{name}” and all of its progress on this phone? This cannot be undone.', { name: me.name });
    if (Platform.OS === 'web') { if (globalThis.confirm?.(text)) run(); return; }
    Alert.alert(tr('Delete profile'), text, [{ text: tr('Cancel'), style: 'cancel' }, { text: tr('Delete'), style: 'destructive', onPress: run }]);
  };

  const confirmRestart = () => {
    const run = () => { p.restartPath(); goReplace('/'); };
    const text = tr('Start again from stage 1? Your words, stages and flags are reset so you can repeat everything. Crystals, refreshments, boots and saved verses stay.');
    if (Platform.OS === 'web') { if (globalThis.confirm?.(text)) run(); return; }
    Alert.alert(tr('Start from the beginning'), text, [{ text: tr('Cancel'), style: 'cancel' }, { text: tr('Start again'), onPress: run }]);
  };

  if (mode === 'edit' && me) {
    return (
      <Screen footer={<Btn kind="secondary" title={tr('Cancel')} icon="close" onPress={() => setMode('list')} />}>
        <Text style={s.h1}>{tr('Edit profile')}</Text>
        <ProfileForm initial={me} submit={tr('Save')} onSubmit={(v) => { p.updateProfile(v); setMode('list'); }} />
      </Screen>
    );
  }
  if (mode === 'new') {
    return (
      <Screen footer={<Btn kind="secondary" title={tr('Cancel')} icon="close" onPress={() => setMode('list')} />}>
        <Text style={s.h1}>{tr('New profile')}</Text>
        <Text style={s.lead}>{tr('Each profile has its own words, crystals, boots and badges.')}</Text>
        <ProfileForm submit={tr('Create profile')} onSubmit={(v) => { void p.createProfile(v).then(() => goReplace('/')); }} />
      </Screen>
    );
  }
  return (
    <Screen footer={<Btn kind="secondary" title={tr('Back')} icon="arrow-back" onPress={goBack} />}>
      <Text style={s.h1}>{tr('Profiles')}</Text>
      <Text style={s.lead}>{tr('Profiles are saved on this phone. Everyone in the family can climb with their own.')}</Text>
      <Card style={{ gap: 4 }}>
        <Label>{tr('On this phone')}</Label>
        {p.profiles.map((pr) => {
          const active = pr.id === me?.id;
          return (
            <Pressable key={pr.id} disabled={active} accessibilityRole="button" accessibilityLabel={active ? tr('{name}, current profile', { name: pr.name }) : tr('Switch to {name}', { name: pr.name })}
              onPress={() => { void p.switchProfile(pr.id).then(() => goReplace('/')); }}
              style={({ pressed }) => [s.row, pressed && { opacity: 0.7 }]}>
              <Avatar icon={pr.avatar} color={pr.color} size={44} />
              <Text style={s.rowName} numberOfLines={1}>{pr.name}</Text>
              {active ? <View style={s.current}><Text style={s.currentText}>{tr('You')}</Text></View> : <Ionicons name="swap-horizontal" size={22} color={C.pri} />}
            </Pressable>
          );
        })}
      </Card>
      <Btn icon="create" title={tr('Edit my profile')} onPress={() => setMode('edit')} />
      <Btn kind="secondary" icon="person-add" title={tr('Add a profile')} onPress={() => setMode('new')} />
      {p.completed.length ? <Btn kind="secondary" icon="refresh" title={tr('Start from the beginning')} onPress={confirmRestart} /> : null}
      <Btn kind="quiet" icon="trash" title={tr('Delete this profile')} color={{ main: 'transparent', dark: 'transparent', fg: C.red }} onPress={confirmDelete} />
    </Screen>
  );
}

const s = StyleSheet.create({
  h1: { fontFamily: F.bold, fontSize: 26, color: C.ink },
  lead: { fontFamily: F.text, fontSize: 15, color: C.inkSoft, lineHeight: 22 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: C.line },
  rowName: { flex: 1, fontFamily: F.bold, fontSize: 17, color: C.ink },
  current: { backgroundColor: C.priSoft, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 4 },
  currentText: { fontFamily: F.bold, fontSize: 13, color: C.pri },
});
