// Demo-profil za store screenshote: etape 1–2 gotove, u etapi 3 dvije dionice; nekoliko 📌 i Erfrischungen.
// node make-state.mjs > state.json
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const C = resolve(dirname(fileURLToPath(import.meta.url)), '../../../../app/src/content');
const lessons = JSON.parse(readFileSync(join(C, 'lessons.json'), 'utf8'));
const levels = JSON.parse(readFileSync(join(C, 'levels.json'), 'utf8'));
const byId = new Map(lessons.map((l) => [l.id, l]));
const PATH = levels.flatMap((lv) => lv.sections.flatMap((ls, k) => [...ls, `camp-${lv.n}-${k + 1}`]));

const z = (n) => String(n).padStart(2, '0');
const day = (d) => `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`;
const now = new Date();
const ago = (n) => day(new Date(now.getTime() - n * 864e5));
const ahead = (n) => day(new Date(now.getTime() + n * 864e5));

// do druge dionice etape 3 (camp-3-2 je sljedeći korak)
const stop = PATH.indexOf('camp-3-2');
const completed = PATH.slice(0, stop);
const lemmas = {}; const stars = {};
completed.forEach((id, i) => {
  const l = byId.get(id); if (!l) return;
  stars[id] = i % 7 === 3 ? 2 : 3;
  const weak = i % 11 === 5;
  lemmas[l.key] = { firstSeen: ago(20), lastSeen: ago(1), due: i % 5 === 0 ? ago(0) : ahead(3 + (i % 9)), interval: weak ? 1 : 7,
    choice: { ok: weak ? 1 : 3, total: 3 }, recognize: { ok: weak ? 0 : 2, total: 2 } };
});
const saved = lessons.slice(0, 40).map((l) => l.examples?.[0]?.id).filter(Boolean).slice(0, 3);
const progress = {
  version: 1, completed, current: null, lemmas, settings: { fontScale: 'm' }, stars, contentVersion: 4, gems: 86,
  saved, memo: {}, rucksack: { tee: 2, banane: 1, kekse: 1 }, boots: 'gruen', ownedBoots: ['orange', 'gruen'], bootsChosen: true,
  stageBoots: { 1: 'gruen', 2: 'gruen', 3: 'gruen' },
};
const profile = { id: 'demo', name: 'Amina', avatar: 'leaf', color: '#13857A', createdAt: ago(20) };
process.stdout.write(JSON.stringify({ 'hd/profiles': JSON.stringify([profile]), 'hd/active': 'demo', 'hd/progress/demo': JSON.stringify(progress) }));
