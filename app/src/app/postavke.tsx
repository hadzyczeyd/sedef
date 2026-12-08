import { Ionicons } from '@expo/vector-icons';
import Constants from 'expo-constants';
import { useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Screen } from '@/components/Screen';
import { TextSizePicker } from '@/components/TextSizePicker';
import { Body, Btn, Card, Label } from '@/components/ui';
import { tr } from '@/lib/i18n';
import { go, goBack } from '@/lib/nav';
import { C, F } from '@/theme';

// Izvori (već na njemačkom, ne prolaze kroz tr)
const SOURCES = [
  'Arabischer Text: Tanzil Project (tanzil.net), Uthmani-Schrift, Version 1.1, Creative Commons Attribution 3.0 – unverändert',
  'Wortformen und Wortfolge: Quranic Arabic Corpus von Kais Dukes (corpus.quran.com), GNU General Public License',
  'Wortliste, Bedeutungen und Beispielsätze: QAC-Wortformen, deutsche Ausgabe (G01–G20); die Wortbedeutung im Vers wurde Wort für Wort mit dem Quranic Arabic Corpus abgeglichen',
  'Übersetzung der Bedeutungen: Rowwad Translation Center, QuranEnc.com (german_rwwad v1.0.16-csv.1), unverändert; einige Beispielsätze sind Arbeitsübersetzungen nach Rowwad',
  'Alle Aufnahmen (Wörter und Verse, eine Stimme): „muallim“-Lehrrezitation, zaibihassan/Quranic-Word-By-Word-Audio-Data auf Hugging Face (Apache 2.0)',
  'Hinweis: Für das Lernen in der App wurden die Inhalte aufbereitet – passende Versauszüge gewählt, das gelernte Wort im Satz hervorgehoben, Wortbedeutungen vereinfacht und Grammatikangaben ergänzt bzw. korrigiert. Der Wortlaut der Übersetzung (Rowwad) und der arabische Text (Tanzil) bleiben dabei unverändert.',
];

// Impressum (§ 5 ECG / § 25 MedienG, Österreich): pružateljica = vlasnica developer naloga i merchant profila (AT račun);
// autor aplikacije je Zejd Hadzic. Isto kao u docs/store/datenschutz.md.
const EMAIL = 'wientuzla@gmail.com';
/** autor aplikacije (Idee, Inhalte, Entwicklung) — vidi se u „Über die App“ i u Impressumu */
const AUTHOR = 'Zejd Hadzic';
const IMPRINT = [
  'Anbieterin, Medieninhaberin und Herausgeberin:',
  'Emira Hadzic',
  'Roesslergasse 11/18, 1230 Wien, Österreich',
  ...(EMAIL ? [`E-Mail: ${EMAIL}`] : []),
  '',
  `Idee, Inhalte und Entwicklung: ${AUTHOR}`,
  `Gegenstand: Bereitstellung der Lern-App QuranALP, eines Lern-Projekts von ${AUTHOR}.`,
  'Grundlegende Richtung (§ 25 Abs. 4 MedienG): Lern-App, mit der man die häufigsten Wörter des Qur’an im Zusammenhang der Verse kennenlernt. Die App bietet keine Auslegung (Tafsir).',
].join('\n');
const COPYRIGHT = '© 2026 Zejd Hadzic. Alle Rechte vorbehalten. Gestaltung, Programmcode, Lernweg, Illustrationen und eigene Texte der App sind urheberrechtlich geschützt. Inhalte Dritter (siehe „Quellen“) und Open-Source-Software unterliegen ihren eigenen Lizenzen.';

// Datenschutz (kratko; puni tekst za Play Store je u docs/store/datenschutz.md)
const PRIVACY = [
  'QuranALP funktioniert vollständig offline. Die App hat keinen Internetzugriff, keine Werbung, keine Analyse- oder Tracking-Dienste und kein Benutzerkonto.',
  'Profilname, Lernfortschritt, gespeicherte Verse und Einstellungen werden nur auf diesem Gerät gespeichert und nicht an uns oder Dritte übertragen. Es gibt keine automatische Datensicherung in eine Cloud.',
  'Projektunterstützung (freiwillig): Wenn du unter „Wertschätzung zeigen“ einen Betrag wählst, wickelt Google Play die Zahlung ab. Wir erhalten keine Zahlungsdaten; es gelten die Datenschutzbestimmungen von Google.',
  'Nur wenn du selbst „Als PDF teilen“ wählst, wird eine PDF-Datei erstellt und an die App übergeben, die du auswählst.',
  'Beim Löschen eines Profils oder der App werden alle Daten auf dem Gerät gelöscht.',
];

export default function Settings() {
  return (
    <Screen footer={<Btn kind="secondary" title={tr('Back')} icon="arrow-back" onPress={goBack} />}>
      <Text style={s.h1}>{tr('Settings')}</Text>
      <TextSizePicker />
      {/* jedini način podrške: ekran „Wertschätzung zeigen“ (Google Play) */}
      <Card style={{ gap: 8 }}>
        <Label>{tr('Donate')}</Label>
        <Text style={s.src}>{tr('QuranALP is free. You can support the project voluntarily via Google Play (3, 5, 10 or 20 €). A donation unlocks nothing.')}</Text>
        <Btn kind="secondary" icon="heart" title={tr('Donate')} onPress={() => go('/spenden')} />
      </Card>
      {/* dugi pravni tekstovi: zatvoreni, jedan dodir otvara (manje skrolanja; Impressum ostaje direktno dostupan) */}
      <Card style={{ gap: 0, paddingVertical: 4 }}>
        <Text style={[s.author, { paddingTop: 10 }]}>{tr('Idea, content and development: {name}', { name: AUTHOR })}</Text>
        {/* broj verzije: da se vidi koji APK je instaliran (raste sa svakim APK-om) */}
        <Text style={[s.src, { fontSize: 13, paddingBottom: 10 }]}>Version {Constants.expoConfig?.version ?? '–'}</Text>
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
          <Btn kind="secondary" small icon="document-text" title={tr('Open-source licences')} onPress={() => go('/lizenzen')} />
        </Section>
      </Card>
    </Screen>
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
  section: {},
  sectionLine: { borderBottomWidth: 1, borderBottomColor: C.line },
  sectionHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 14 },
  sectionTitle: { fontFamily: F.bold, fontSize: 16, color: C.ink },
  h1: { fontFamily: F.bold, fontSize: 26, color: C.ink },
  src: { fontFamily: F.text, fontSize: 15, color: C.inkSoft, lineHeight: 22 },
  author: { fontFamily: F.bold, fontSize: 16, color: C.ink, lineHeight: 23 },
});
