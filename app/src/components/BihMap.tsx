/**
 * „Mapa putovanja“ (varijanta A, izabrao autor 8.12.2026.): starinska karta BiH na toplom papiru,
 * zemlja „zastrta ćilimom“ — autorova mustra blijedo provijava kroz boje predjela.
 *   Sjeveroistočna Bosna i Posavina: zlatno-žuta i svijetlozelena · Krajina: smaragdna ·
 *   Centralna Bosna: tamnozelena · Hercegovina: svijetlosiva i topla oker s tirkiznom Neretvom ·
 *   Podrinje i Sarajevo: šumska i kamena (kad se otključaju).
 * Zaključane regije su blijedi papir. Obris: content/bs/bih-outline.mjs (iz loga), koordinate 0–900.
 */
import { memo } from 'react';
import Svg, { Circle, ClipPath, Defs, G, Mask, Path, Pattern, RadialGradient, Rect, Stop, Text as SvgText, Image as SvgImage } from 'react-native-svg';

import OUTLINE from '@/content/bih-outline.json';
import { F, NIGHT } from '@/theme';

import { PEARL } from './Pearl';

import { KILIM_SHAPES } from './Kilim';

/** regije (redom kao u ruta.csv / regionIdx) — središte i poluprečnik mrlje boje na karti */
export const MAP_REGIONS: { x: number; y: number; r: number; c: [string, string] }[] = [
  { x: 640, y: 210, r: 300, c: ['#E7C45C', '#BFD37E'] }, // Sjeveroistočna Bosna i Posavina
  { x: 190, y: 250, r: 260, c: ['#2F8A5F', '#2F8A5F'] }, // Bosanska Krajina
  { x: 410, y: 450, r: 230, c: ['#24583A', '#2C6B45'] }, // Centralna i Jugozapadna Bosna
  { x: 470, y: 740, r: 250, c: ['#C99A4E', '#D2C9B8'] }, // Hercegovina
  { x: 790, y: 600, r: 230, c: ['#3E7A4A', '#7FA36A'] }, // Istočna Bosna – Podrinje
  { x: 650, y: 575, r: 130, c: ['#B8A06A', '#D9C9A0'] }, // Sarajevska regija
];

/** cilj svake etape (1–21) na karti */
// (obris iz loga je stiliziran: na jugoistoku uži od prave karte, pa su Foča i Sutjeska pomaknute unutra;
//  sve tačke provjerene da leže u obrisu)
export const STAGE_PINS: [number, number][] = [
  [640, 165], [690, 225], [520, 245], [330, 205], [80, 95], [85, 160], [105, 225],
  [360, 370], [470, 400], [300, 540], [520, 812], [505, 775], [482, 712], [555, 615],
  [560, 720], [655, 640], [790, 510], [720, 480], [615, 590], [662, 548], [650, 572],
];

/** Neretva: od Konjica preko Mostara i Počitelja do juga */
const NERETVA = 'M590,570 C570,600 555,625 540,650 S500,690 490,720 S495,790 505,830 S515,870 518,890';

const K = KILIM_SHAPES;
const TILE = { w: 112, h: 103 }; // pločica mustre u koordinatama karte
const TS = TILE.w / 1600;

const PAPER = NIGHT ? '#22301F' : '#F1E5C8';
const LOCKED = NIGHT ? '#33402C' : '#E2D5B6';
const LOCKED_PAT = NIGHT ? '#4A563F' : '#B9A783';
const EDGE = NIGHT ? '#C9A866' : '#6B5434';
const INK = NIGHT ? '#FFFFFF' : '#231F1D';

function KilimTile({ id, c, op }: { id: string; c: [string, string, string, string]; op: number }) {
  return (
    <Pattern id={id} patternUnits="userSpaceOnUse" x={0} y={0} width={TILE.w} height={TILE.h}>
      <G opacity={op} transform={`scale(${TS}) translate(${248 - K.VB.x},${275 - K.VB.y})`}>
        <Path d={K.HOOKS} fill={c[0]} />
        <Path d={K.BODY} fill={c[1]} />
        <Path d={K.DIAMOND} fill={c[2]} />
        <Path d={K.STAR} fill={c[3]} />
      </G>
    </Pattern>
  );
}

export const BihMap = memo(function BihMap({ size, open, reached, current, names }: {
  size: number;
  /** po regiji: da li je otključana */
  open: boolean[];
  /** po etapi (1–21): stigao do cilja */
  reached: boolean[];
  /** trenutna etapa (1–21) */
  current: number;
  /** nazivi etapa (za oznake) */
  names: string[];
}) {
  const herc = open[3];
  return (
    <Svg width={size} height={size} viewBox="-20 -20 940 940">
      <Defs>
        <ClipPath id="bih"><Path d={OUTLINE.d} /></ClipPath>
        <KilimTile id="patOpen" c={['#3A2A22', '#2E2222', '#F7EAD3', '#C3102F']} op={0.3} />
        <KilimTile id="patLocked" c={[LOCKED_PAT, LOCKED_PAT, LOCKED, LOCKED_PAT]} op={0.22} />
        {MAP_REGIONS.map((r, i) => (
          <RadialGradient key={i} id={`rg${i}`} cx={r.x} cy={r.y} r={r.r} gradientUnits="userSpaceOnUse">
            <Stop offset="0" stopColor={r.c[0]} />
            <Stop offset="0.5" stopColor={r.c[0]} />
            <Stop offset="0.8" stopColor={r.c[1]} />
            <Stop offset="1" stopColor={r.c[1]} stopOpacity={0} />
          </RadialGradient>
        ))}
        <RadialGradient id="soft" cx="0.5" cy="0.5" r="0.5">
          <Stop offset="0" stopColor="#fff" />
          <Stop offset="0.7" stopColor="#fff" />
          <Stop offset="1" stopColor="#fff" stopOpacity={0} />
        </RadialGradient>
        {MAP_REGIONS.map((r, i) => (
          <Mask key={i} id={`m${i}`} maskUnits="userSpaceOnUse" x={-20} y={-20} width={940} height={940}>
            <Circle cx={r.x} cy={r.y} r={r.r} fill="url(#soft)" />
          </Mask>
        ))}
      </Defs>

      {/* sjenka i rub zemlje */}
      <Path d={OUTLINE.d} fill="rgba(60,40,20,0.18)" transform="translate(0,10)" />
      <G clipPath="url(#bih)">
        <Rect x={0} y={0} width={900} height={900} fill={LOCKED} />
        <Rect x={0} y={0} width={900} height={900} fill="url(#patLocked)" />
        {MAP_REGIONS.map((r, i) => open[i] ? (
          <G key={i} mask={`url(#m${i})`}>
            <Circle cx={r.x} cy={r.y} r={r.r} fill={`url(#rg${i})`} />
            <Circle cx={r.x} cy={r.y} r={r.r} fill="url(#patOpen)" />
          </G>
        ) : null)}
        {/* Neretva: tirkizna kad je Hercegovina otvorena, inače blijeda */}
        <Path d={NERETVA} stroke={herc ? '#2BB3A8' : '#9FCBC4'} strokeWidth={16} strokeLinecap="round" fill="none" opacity={herc ? 0.95 : 0.5} />
        <Path d={NERETVA} stroke="#fff" strokeWidth={4} strokeLinecap="round" fill="none" opacity={herc ? 0.6 : 0.3} />
      </G>
      <Path d={OUTLINE.d} fill="none" stroke={EDGE} strokeWidth={4} strokeLinejoin="round" />

      {/* ciljevi etapa: biser (dostignut), blijeda tačka (još ne), veći biser s prstenom (trenutna) */}
      {STAGE_PINS.map(([x, y], i) => {
        const n = i + 1, now = n === current, got = reached[i];
        return (
          <G key={n} opacity={got || now ? 1 : 0.45}>
            {now ? <Circle cx={x} cy={y} r={29} fill="none" stroke="#C89D46" strokeWidth={7} /> : null}
            {got || now
              ? <SvgImage href={PEARL} x={x - (now ? 24 : 19)} y={y - (now ? 24 : 19)} width={now ? 48 : 38} height={now ? 48 : 38} />
              : <Circle cx={x} cy={y} r={12} fill="#ECE6DA" stroke="rgba(35,31,29,0.6)" strokeWidth={3} />}
          </G>
        );
      })}
      {/* naziv trenutne etape */}
      {current >= 1 && current <= STAGE_PINS.length ? (() => {
        const [x, y] = STAGE_PINS[current - 1];
        const label = names[current - 1] ?? '';
        const w = label.length * 19 + 28;
        const lx = Math.min(Math.max(x - w / 2, -10), 910 - w);
        return (
          <G>
            <Rect x={lx} y={y + 30} width={w} height={46} rx={12} fill={NIGHT ? '#163429' : 'rgba(250,246,238,0.92)'} stroke="#C89D46" strokeWidth={3} />
            <SvgText x={lx + w / 2} y={y + 62} fontSize={30} fontFamily={F.bold} fill={INK} textAnchor="middle">{label}</SvgText>
          </G>
        );
      })() : null}
    </Svg>
  );
});

export const MAP_PAPER = PAPER;
export const MAP_INK = INK;
