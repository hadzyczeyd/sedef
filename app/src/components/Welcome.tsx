import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { LESSONS } from '@/content';
import { tr } from '@/lib/i18n';
import { useProgress } from '@/lib/progress';
import { C, F } from '@/theme';

import { BRAND, BrandLockup } from './Logo';
import { ProfileForm } from './ProfileForm';
import { Card, type IconName } from './ui';

const STEPS: { icon: IconName; text: string }[] = [
  { icon: 'book', text: 'Learn the most frequent words of the Qur’an, one word per lesson.' },
  { icon: 'eye', text: 'See each word in real verses and discover its meaning from context.' },
  { icon: 'trending-up', text: 'Climb the mountain: 20 levels with camps along the way, up to the summit.' },
];

/** Prvo otvaranje: kratko predstavljanje i pravljenje profila (lokalno na telefonu). */
export function Welcome() {
  const p = useProgress();
  return (
    <SafeAreaView style={s.safe} edges={['top', 'bottom']}>
      {/* gore bijelo, kao pozadina originalnog logoa */}
      <LinearGradient colors={['#FFFFFF', '#FFFFFF', C.bg]} locations={[0, 0.35, 1]} style={StyleSheet.absoluteFill} />
      <ScrollView contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled">
        <View style={s.inner}>
          <View style={{ alignItems: 'center', gap: 6 }}>
            <BrandLockup size={170} />
            <Text style={s.tagline}>{tr('Discover the most frequent words of the Qur’an in the context of the verses')}</Text>
            <Text style={s.h1}>As-Salamu alaykum!</Text>
            {/* najvažnije odmah: šta se uči, pa PDF lista i „Meine Wörter“ */}
            <Text style={s.goal}>{tr('Learn {n} of the most frequent words of the Qur’an in their context.', { n: LESSONS.length.toLocaleString('bs') })}</Text>
            <Text style={s.hint}>{tr('Put the ayah you want to learn by heart on your PDF list. You find the vocabulary list to listen to in “My words”.')}</Text>
            <Text style={s.sub}>{tr('“Allah will raise those who have believed among you and those who were given knowledge, by degrees.” (58:11)')}</Text>
          </View>
          <Card style={{ gap: 12 }}>
            {STEPS.map((st) => (
              <View key={st.icon} style={s.step}>
                <View style={s.stepIcon}><Ionicons name={st.icon} size={18} color="#fff" /></View>
                <Text style={s.stepText}>{tr(st.text)}</Text>
              </View>
            ))}
          </Card>
          <Text style={s.h2}>{tr('Create your climber')}</Text>
          <ProfileForm submit={tr('Start climbing')} onSubmit={(v) => void p.createProfile(v)} />
          <Text style={s.small}>{tr('Your profile and progress are saved on this phone. Several people can each have their own profile.')}</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg },
  scroll: { paddingVertical: 24 },
  inner: { width: '100%', maxWidth: 560, alignSelf: 'center', paddingHorizontal: 20, gap: 20 },
  h1: { fontFamily: F.bold, fontSize: 26, color: C.ink, textAlign: 'center', marginTop: 8 },
  tagline: { fontFamily: F.bold, fontSize: 17, lineHeight: 24, color: BRAND.green, textAlign: 'center', marginTop: -2 },
  goal: { fontFamily: F.bold, fontSize: 17, lineHeight: 23, color: C.ink, textAlign: 'center' },
  h2: { fontFamily: F.bold, fontSize: 21, color: C.ink },
  hint: { fontFamily: F.medium, fontSize: 15, lineHeight: 21, color: C.ink, textAlign: 'center' },
  sub: { fontFamily: F.text, fontSize: 14, color: C.inkSoft, textAlign: 'center', fontStyle: 'italic', lineHeight: 20 },
  step: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  stepIcon: { width: 34, height: 34, borderRadius: 17, backgroundColor: C.pri, alignItems: 'center', justifyContent: 'center' },
  stepText: { fontFamily: F.medium, fontSize: 15, color: C.ink, flex: 1, lineHeight: 21 },
  small: { fontFamily: F.text, fontSize: 13, color: C.inkSoft, textAlign: 'center' },
});
