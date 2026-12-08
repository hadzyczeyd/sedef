// Provjera cijelog sadržaja prije APK-a (27.11.2026): podaci + rizični izvodi iz ajeta.
// Izlaz: docs/pruefung-versteile.md (za pregled) i sažetak u konzoli.
// Pokretanje (iz korijena projekta, poslije build.mjs i audio.mjs): node content/check.mjs
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, tanzil } from './quran.mjs';

const C = path.join(ROOT, 'app', 'src', 'content');
const lessons = JSON.parse(fs.readFileSync(path.join(C, 'lessons.json'), 'utf8'));
const levels = JSON.parse(fs.readFileSync(path.join(C, 'levels.json'), 'utf8'));
const t = JSON.parse(fs.readFileSync(path.join(C, 'text', 'de.json'), 'utf8'));
const audio = fs.readFileSync(path.join(C, 'wordAudio.ts'), 'utf8');
const errors = []; const flags = {};
const flag = (cat, msg) => (flags[cat] ??= []).push(msg);

// ---------- 1. podaci ----------
const ids = new Set();
for (const l of lessons) {
  if (ids.has(l.id)) errors.push(`dupla lekcija ${l.id}`); ids.add(l.id);
  const f = t.forms[l.key];
  if (!f || !f.meaning) errors.push(`${l.key}: nema značenja`);
  if (/\b(maskulin|feminin|Singular|Plural|Dual|Imperativ|Jussiv|Subjunktiv)\b/.test(`${f?.meaning} ${f?.grammar}`)) errors.push(`${l.key}: strani gramatički izraz`);
  if (l.examples.length < 2) flag('Nur ein Beispiel', `${l.title} (${f?.meaning})`);
  for (const e of l.examples) {
    const row = t.ex[e.id];
    if (!row) { errors.push(`${e.id}: nema teksta`); continue; }
    // prazno isticanje je namjerno kod čestica bez njemačke riječi (target-fixes: target "") — tada mora postojati glosa
    if (!row[0] || !(row[1] || row[3])) errors.push(`${e.id}: prazna rečenica ili nema značenja`);
    const g = row[3] || row[1];
    if (g.length > 40) flag('Bedeutung unter dem Wort sehr lang', `${e.id} „${g}“`);
    if (/\b(maskulin|feminin|Singular|Plural|Dual)\b/.test(g)) errors.push(`${e.id}: strani izraz u glosi`);
    const key = `${e.words[0].loc}-${e.words[e.words.length - 1].loc}`;
    if (!audio.includes(`'${key}'`)) errors.push(`${e.id}: nema snimka (${key})`);
    if (!t.verses[e.ref]) errors.push(`${e.id}: nema Rowwad ajeta`);
  }
}
for (const lv of levels) if (lv.lessons.length !== 50) errors.push(`etapa ${lv.n}: ${lv.lessons.length} riječi (nije 50)`);
if (t.levels.length !== levels.length) errors.push('broj naziva etapa ≠ broj etapa');

// ---------- 2. rizični izvodi (samo dio ajeta) ----------
const NEG = /^(وَ|فَ)?(لَآ?|مَا|إِن|لَن|لَمْ|لَيْسَ)/;
const ILLA = /^(وَ)?إِلَّآ?$/;
for (const l of lessons) for (const e of l.examples) {
  const row = t.ex[e.id]; if (!row) continue;
  const ctx = row[0]; const verse = t.verses[e.ref] ?? '';
  const [s, a] = e.ref.split(':');
  const all = tanzil.get(`${s}:${a}`) ?? [];
  const from = Number(e.words[0].loc.split(':')[2]); const to = Number(e.words[e.words.length - 1].loc.split(':')[2]);
  if (from === 1 && to === all.length) continue; // cijeli ajet
  const show = `**${l.title}** ${e.ref} [${e.id}] (Wörter ${from}–${to} von ${all.length}): „${ctx}“`;
  const ar = all.slice(from - 1, to); const after = all.slice(to, to + 8);
  // a) izuzetak odsječen: ima negaciju, a إِلَّا dolazi tek poslije izvoda
  if (ar.some((w) => NEG.test(w)) && !ar.some((w) => ILLA.test(w)) && after.some((w) => ILLA.test(w))) flag('A – Ausnahme abgeschnitten (nicht … außer)', show);
  // b) njemački: izvod ima nicht/kein, a ajet nastavlja s „außer“ / „nur“
  const rest = verse.slice(verse.indexOf(ctx) + ctx.length);
  if (/\b(nicht|kein\w*|niemand|nichts)\b/.test(ctx) && /^\W{0,4}\s*(außer|als nur|nur)\b/.test(rest.trimStart())) flag('A – Ausnahme abgeschnitten (nicht … außer)', show);
  // c) uslov bez posljedice: počinje s „Wenn/Falls/Und wenn/Wer“, završava zarezom, a ajet ide dalje
  if (/^(und |so |doch |aber )?(wenn|falls|wer|sobald|als)\b/i.test(ctx) && /[,;]$/.test(ctx.trim()) && rest.trim()) flag('B – Bedingung ohne Folge („Wenn …,“)', show);
  // d) citat: izvod je unutar „…“, a govornik (sagte/sagten …) je izvan izvoda
  const i = verse.indexOf(ctx);
  const before = verse.slice(0, i);
  const openBefore = (before.match(/„/g) ?? []).length > (before.match(/“/g) ?? []).length;
  if (openBefore && !/\b(sag|sprach|sprechen|rief|riefen)\w*\b/.test(ctx)) flag('C – Zitat ohne Sprecher (wer spricht?)', `${show}  ← vorher: „…${before.slice(-60)}“`);
  // e) „Wehe …“ odsječeno
  if (/\bWehe\b/.test(ctx) && rest.trim().length > 3) flag('D – „Wehe …“ ohne Fortsetzung', show);
  // f) počinje usred rečenice (malo slovo) ili završava bez znaka
  if (/^[a-zäöü]/.test(ctx) && !/^(und|so|dann|doch|aber|oder|denn|wahrlich)\b/.test(ctx)) flag('E – beginnt mitten im Satz', show);
}

// ---------- izvještaj ----------
const order = Object.keys(flags).sort();
let md = `# Prüfung der Versteile und Daten\n\n_${new Date().toISOString().slice(0, 10)} · ${lessons.length} Wörter, ${lessons.reduce((n, l) => n + l.examples.length, 0)} Beispiele, ${levels.length} Etappen._\n\n`;
md += `**Datenfehler:** ${errors.length ? errors.length : 'keine'}\n\n${errors.map((x) => `- ${x}`).join('\n')}\n\n`;
for (const k of order) md += `## ${k} (${flags[k].length})\n\n${flags[k].map((x) => `- ${x}`).join('\n')}\n\n`;
fs.writeFileSync(path.join(ROOT, 'docs', 'pruefung-versteile.md'), md);
console.log('greške u podacima:', errors.length); for (const x of errors.slice(0, 20)) console.log('  ', x);
for (const k of order) console.log(`${k}: ${flags[k].length}`);
