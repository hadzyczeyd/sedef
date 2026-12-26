import { Ionicons } from '@expo/vector-icons';
import Constants from 'expo-constants';
import { useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Screen } from '@/components/Screen';
import { SoundCard } from '@/components/Sound';
import { TextSizePicker } from '@/components/TextSizePicker';
import { Body, Btn, Card, Label } from '@/components/ui';
import { tr } from '@/lib/i18n';
import { go, goBack } from '@/lib/nav';
import { canReload, reloadApp, writeNight } from '@/lib/nightPref';
import { C, F, NIGHT } from '@/theme';

// Izvori (već na bosanskom, ne prolaze kroz tr)
const SOURCES = [
  'Arapski tekst: Tanzil Project (tanzil.net), uthmani pismo, verzija 1.1, Creative Commons Attribution 3.0 – bez izmjena',
  'Oblici riječi i redoslijed riječi: Quranic Arabic Corpus, Kais Dukes (corpus.quran.com), GNU General Public License',
  'Lista riječi: najčešći oblici riječi prema Quranic Arabic Corpusu; značenje svake riječi u ajetu usklađeno je riječ po riječ s Quranic Arabic Corpusom',
  'Prijevod značenja: Rowwad Translation Center, QuranEnc.com (bosnian_rwwad v2.0.4-csv.1), bez izmjena',
  'Snimci riječi: Quran data provided by Quran Foundation (quran.foundation)',
  'Napomena: za učenje u aplikaciji sadržaj je pripremljen – izabrani su odgovarajući dijelovi ajeta, naučena riječ je istaknuta u rečenici, značenja riječi su pojednostavljena i dodani su gramatički podaci. Tekst prijevoda (Rowwad) i arapski tekst (Tanzil) pri tome ostaju neizmijenjeni.',
];

// Impressum (§ 5 ECG / § 25 MedienG, Austrija): pružateljica = vlasnica developer naloga i merchant profila (AT račun);
// autor aplikacije je Zejd Hadzic.
const EMAIL = 'wientuzla@gmail.com';
/** autor aplikacije (ideja, sadržaj, razvoj) — vidi se u postavkama i u Impressumu */
const AUTHOR = 'Zejd Hadzic';
const IMPRINT = [
  'Pružateljica usluge, vlasnica i izdavačica:',
  'Emira Hadzic',
  'Roesslergasse 11/18, 1230 Wien, Austrija',
  ...(EMAIL ? [`E-mail: ${EMAIL}`] : []),
  '',
  `Ideja, sadržaj i razvoj: ${AUTHOR}`,
  `Predmet: aplikacija za učenje „SEDEF“, projekat učenja autora ${AUTHOR}.`,
  'Osnovni smjer (§ 25 st. 4 MedienG): aplikacija za učenje najčešćih riječi Kurana u kontekstu ajeta. Aplikacija ne nudi tumačenje (tefsir).',
].join('\n');
const COPYRIGHT = '© 2026 Zejd Hadzic. Sva prava zadržana. Izgled, programski kod, put učenja, ilustracije i vlastiti tekstovi aplikacije zaštićeni su autorskim pravom. Sadržaj trećih strana (vidi „Izvori“) i open-source softver podliježu svojim licencama.';

// Privatnost (kratko)
const PRIVACY = [
  'Aplikacija „SEDEF“ koristi internet samo da skine snimke riječi. Poslije toga radi bez interneta. Nema reklama, nema analitike ni praćenja i nema korisničkog naloga.',
  'Snimci riječi: preuzimaju se sa servera Quran Foundation (audio.qurancdn.com) i čuvaju samo u aplikaciji. Server pri tome vidi tvoju IP adresu, vrijeme i koji se snimci preuzimaju, ali ne i ime profila ni napredak. Snimke možeš obrisati u postavkama pod „Zvuk“.',
  'Ime profila, napredak, sačuvani ajeti i postavke čuvaju se samo na ovom uređaju i ne šalju se nama ni trećim stranama. Nema automatske rezervne kopije u oblak.',
  'Podrška projektu (dobrovoljno): kad pod „Pokaži zahvalnost“ izabereš iznos, plaćanje obavlja Google Play. Mi ne dobijamo podatke o plaćanju; vrijede pravila privatnosti Googlea.',
  'Samo kad izabereš „Podijeli kao PDF“, pravi se PDF fajl i predaje aplikaciji koju izabereš.',
  'Brisanjem profila ili aplikacije brišu se svi podaci na uređaju.',
];

export default function Settings() {
  return (
    <Screen footer={<Btn kind="secondary" title={tr('Back')} icon="arrow-back" onPress={goBack} />}>
      <Text style={s.h1}>{tr('Settings')}</Text>
      <TextSizePicker />
      <SoundCard />
      <NightCard />
      {/* jedini način podrške: ekran „Pokaži zahvalnost“ (Google Play) */}
      <Card style={{ gap: 8 }}>
        <Label>{tr('Donate')}</Label>
        <Text style={s.src}>{tr('SEDEF is free. You can support the project voluntarily via Google Play (3, 5, 10 or 20 €). A donation unlocks nothing.')}</Text>
        <Btn kind="secondary" icon="heart" title={tr('Donate')} onPress={() => go('/zahvalnost')} />
      </Card>
      {/* dugi pravni tekstovi: zatvoreni, jedan dodir otvara (manje skrolanja; Impressum ostaje direktno dostupan) */}
      <Card style={{ gap: 0, paddingVertical: 4 }}>
        <Text style={[s.author, { paddingTop: 10 }]}>{tr('Idea, content and development: {name}', { name: AUTHOR })}</Text>
        {/* broj verzije: da se vidi koji APK je instaliran (raste sa svakim APK-om) */}
        <Text style={[s.src, { fontSize: 13, paddingBottom: 10 }]}>Verzija {Constants.expoConfig?.version ?? '–'}</Text>
        <Section title={tr('Sources')}>
          {SOURCES.map((t) => <Text key={t} style={s.src}>• {t}</Text>)}
          <Body style={{ fontSize: 15, color: C.inkSoft, lineHeight: 22 }}>
            {tr('This app does not offer interpretation (tafsir). It shows the original text, a published translation and the meaning of each word in its verse.')}
          </Body>
        </Section>
        <Section title={tr('Privacy')}>
          {PRIVACY.map((t) => <Text key={t} style={s.src}>{t}</Text>)}
        </Section>
        <Section title={tr('Imprint')}>
          <Text style={s.src}>{IMPRINT}</Text>
        </Section>
        <Section title={tr('Copyright')} last>
          <Text style={s.src}>{COPYRIGHT}</Text>
          <Btn kind="secondary" small icon="document-text" title={tr('Open-source licences')} onPress={() => go('/licence')} />
        </Section>
      </Card>
    </Screen>
  );
}

/**
 * Noćni režim: tamnozelena pozadina i krem slova u cijeloj aplikaciji. Paleta se bira pri pokretanju
 * (NIGHT u theme.ts), pa na telefonu promjena vrijedi kad se aplikacija ponovo otvori; web se odmah učita ponovo.
 */
function NightCard() {
  const [want, setWant] = useState(NIGHT);
  const pick = (on: boolean) => {
    setWant(on); writeNight(on);
    if (canReload && on !== NIGHT) reloadApp();
  };
  return (
    <Card style={{ gap: 10 }}>
      <Label>{tr('Night mode')}</Label>
      <Text style={s.src}>{tr('Dark green background with light letters – easier on the eyes in the evening.')}</Text>
      <View style={s.nightRow}>
        <Btn kind={want ? 'secondary' : 'primary'} small icon="sunny" title={tr('Day')} onPress={() => pick(false)} />
        <Btn kind={want ? 'primary' : 'secondary'} small icon="moon" title={tr('Night')} onPress={() => pick(true)} />
      </View>
      {want !== NIGHT && !canReload ? <Text style={[s.src, { color: C.goldDark }]}>{tr('Close the app and open it again – then the change applies.')}</Text> : null}
    </Card>
  );
}

/** Sklopiva sekcija: naslov s strelicom, sadržaj tek na dodir. */
function Section({ title, children, last }: { title: string; children: ReactNode; last?: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <View style={[s.section, !last && s.sectionLine]}>
      <Pressable onPress={() => setOpen((o) => !o)} accessibilityRole="button" accessibilityState={{ expanded: open }} style={s.sectionHead} hitSlop={4}>
        <Text style={s.sectionTitle}>{title}</Text>
        <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={20} color={C.inkSoft} />
      </Pressable>
      {open ? <View style={{ gap: 8, paddingBottom: 12 }}>{children}</View> : null}
    </View>
  );
}

const s = StyleSheet.create({
  nightRow: { flexDirection: 'row', gap: 10, flexWrap: 'wrap' },
  section: {},
  sectionLine: { borderBottomWidth: 1, borderBottomColor: C.line },
  sectionHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 14 },
  sectionTitle: { fontFamily: F.bold, fontSize: 16, color: C.ink },
  h1: { fontFamily: F.bold, fontSize: 26, color: C.ink },
  src: { fontFamily: F.text, fontSize: 15, color: C.inkSoft, lineHeight: 22 },
  author: { fontFamily: F.bold, fontSize: 16, color: C.ink, lineHeight: 23 },
});
