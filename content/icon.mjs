// Ikonica aplikacije i splash: znak QuranALP (isti crtež kao app/src/components/Logo.tsx):
// planine sa snijegom, staza od otvorene knjige do vrha.
// Pokretanje (iz korijena projekta):  node content/icon.mjs [folder za pregled]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { Resvg } from '@resvg/resvg-js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'app', 'assets', 'images');
const PREVIEW = process.argv[2];

// ---- znak (viewBox 0 0 1000 660) — iste vrijednosti kao MARK u Logo.tsx ----
const GREEN = '#0F4A24';
const GOLD = '#B98A26';
const TEAL = '#5E8C86';
const PATH = '#F3D99B';
const BG = '#FFFFFF';
const mark = (mono = false) => {
  const g = mono ? '#fff' : GREEN; const t = mono ? '#fff' : TEAL; const au = mono ? '#fff' : GOLD; const snow = mono ? '#000' : '#FFFFFF';
  return `
  <defs><clipPath id="above"><path d="M0,0 H1000 V468 Q690,436 500,548 Q310,436 0,468 Z"/></clipPath></defs>
  <g clip-path="url(#above)">
    <path d="M150,520 L340,270 L520,520 Z" fill="${t}"/>
    <path d="M283,345 L340,270 L394,345 L366,330 L346,352 L322,328 Z" fill="${snow}"/>
    <path d="M520,520 L700,290 L880,520 Z" fill="${t}"/>
    <path d="M646,359 L700,290 L754,359 L728,344 L706,366 L684,342 Z" fill="${snow}"/>
    <path d="M150,520 L340,270 L520,520 M520,520 L700,290 L880,520" stroke="${t}" stroke-width="18" stroke-linejoin="miter" fill="none"/>
    <path d="M250,560 L520,130 L790,560 Z" fill="${g}"/>
    <path d="M447,246 L520,130 L593,246 L560,228 L536,262 L512,232 L482,252 Z" fill="${snow}"/>
    <path d="M250,560 L520,130 L790,560" stroke="${g}" stroke-width="22" stroke-linejoin="miter" fill="none"/>
    ${mono ? '' : `<path d="M425,566 C495,500 615,474 638,428 C650,400 630,382 600,376 L606,354 C654,358 684,392 668,436 C646,494 572,526 572,566 Z" fill="${PATH}"/>`}
  </g>
  <path d="M110,505 Q330,470 500,585 M890,505 Q670,470 500,585" stroke="${au}" stroke-width="30" stroke-linecap="round" fill="none"/>
  <path d="M70,565 Q310,530 500,640 M930,565 Q690,530 500,640" stroke="${g}" stroke-width="30" stroke-linecap="round" fill="none"/>`;
};

const svg = (body, w = 1024, h = 1024) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`;
// znak (1000×660) centriran u kvadratu 1024, širine k·1024
const centered = (body, k) => {
  const s = (1024 * k) / 1000;
  return `<g transform="translate(${512 - 500 * s} ${512 - 330 * s}) scale(${s})">${body}</g>`;
};

// puni logo (znak + „Quran“ zeleno, „ALP“ zlatno) u kvadratu 1024 — slika pri učitavanju (Expo Go, splash)
const FONT = path.join(ROOT, 'app', 'node_modules', '@expo-google-fonts', 'montserrat', '700Bold', 'Montserrat_700Bold.ttf');
const fullLogo = () => {
  const w = 760; const s = w / 1000;
  return `<g transform="translate(${512 - w / 2} 150) scale(${s})">${mark()}</g>
  <text x="512" y="850" text-anchor="middle" font-family="Montserrat" font-weight="700" font-size="150" fill="${GREEN}">Quran<tspan fill="${GOLD}">ALP</tspan></text>`;
};

// ORIGINALNI logo korisnika (app/assets/images/logo-original.png, 1254×1254) — koristi se bez izmjena, samo izrezan:
//   cijeli logo (znak + natpis): sadržaj 99..1155 × 288..1014;  samo znak: 99..1155 × 288..805
const ORIG = `data:image/png;base64,${fs.readFileSync(path.join(OUT, 'logo-original.png')).toString('base64')}`;
const crop = (x, y, w, h, outW, outH) =>
  `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${outW}" height="${outH}" viewBox="${x} ${y} ${w} ${h}">` +
  `<rect x="0" y="0" width="1254" height="1254" fill="#FFFFFF"/><image x="0" y="0" width="1254" height="1254" xlink:href="${ORIG}"/></svg>`;

function png(svgText, size, file, dir = OUT) {
  const r = new Resvg(svgText, { fitTo: { mode: 'width', value: size }, font: { fontFiles: [FONT], loadSystemFonts: false, defaultFontFamily: 'Montserrat' } });
  fs.writeFileSync(path.join(dir, file), r.render().asPng());
  console.log(`  ${file} ${size}px`);
}

if (PREVIEW) {
  png(svg(`<rect width="1000" height="660" fill="${BG}"/>${mark()}`, 1000, 660), 600, 'logo-preview.png', PREVIEW);
  png(svg(`<rect width="1024" height="1024" fill="${BG}"/>${centered(mark(), 0.8)}`), 256, 'icon-preview.png', PREVIEW);
  png(svg(`<rect width="1024" height="1024" fill="${BG}"/>${fullLogo()}`), 512, 'full-preview.png', PREVIEW);
} else {
  // sve iz ORIGINALNOG logoa:
  // cijeli logo u kvadratu (slika pri učitavanju u Expo Go, splash, ikonica)
  const full = crop(47, 71, 1160, 1160, 1024, 1024);
  // pri učitavanju: logo, odmah ispod podebljano u dva reda podnaslov
  const withTag = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1024" height="1024" viewBox="0 0 1024 1024">
    <rect width="1024" height="1024" fill="#FFFFFF"/>
    <svg x="102" y="110" width="820" height="564" viewBox="99 288 1056 726"><image x="0" y="0" width="1254" height="1254" xlink:href="${ORIG}"/></svg>
    <text x="512" y="772" text-anchor="middle" font-family="Montserrat" font-weight="700" font-size="58" letter-spacing="4" fill="${GREEN}">QUR’AN APP</text>
    <text x="512" y="850" text-anchor="middle" font-family="Montserrat" font-weight="700" font-size="50" fill="${GOLD}">Qur’an Traum im Alpen-Raum</text>
  </svg>`;
  // prva slika u Expo Go, sistemski splash (build) i ekran učitavanja u aplikaciji: ista slika — logo s podnaslovom
  // (novo ime fajla, da Expo Go ne pamti staru ikonicu)
  png(withTag, 1024, 'logo-app.png');
  png(withTag, 1024, 'splash-icon.png');
  png(full, 1024, 'icon.png');
  // samo znak (početna traka u aplikaciji) i Android adaptivna ikonica (znak u sigurnoj zoni ~66 %)
  png(crop(99, 288, 1056, 500, 1056, 500), 528, 'logo-mark.png');
  // cijeli logo, tijesno izrezan (učitavanje i dobrodošlica u aplikaciji)
  png(crop(99, 288, 1056, 726, 1056, 726), 704, 'logo-lockup.png');
  png(svg(`<rect width="1024" height="1024" fill="${BG}"/>`), 512, 'android-icon-background.png');
  png(crop(-253, -334, 1760, 1760, 512, 512), 512, 'android-icon-foreground.png'); // bijela pozadina loga = bijela pozadina ikonice
  png(svg(centered(mark(true), 0.58)), 432, 'android-icon-monochrome.png');
  png(crop(99, 18, 1056, 1056, 48, 48), 48, 'favicon.png');
}
