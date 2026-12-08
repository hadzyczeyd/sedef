/**
 * Simbol etape (lista „20 Etappen – Quran-Wortwanderung“): bijeli znak na tamnozelenom krugu,
 * minimalistički prirodni stil iz priloženih ikona, nacrtan kao vektor da je oštar u svakoj veličini.
 * `SymbolIcon` je isti znak bez kruga (za dugmad, čvorove odmorišta i značke).
 */
import { memo } from 'react';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';

import { bootColor } from '@/lib/rewards';
import { etappeOf, type EtappeSymbol } from '@/theme';

const GREEN = '#2F5E3E';
const CREAM = '#FBF7EE';
const LOCKED = '#CDBFA5'; // topli papir (ranije alpsko sivo-plavo)

const pine = (x: number, y: number, s: number) =>
  `M${x},${y - 36 * s} L${x + 11 * s},${y - 21 * s} L${x + 6 * s},${y - 21 * s} L${x + 14 * s},${y - 8 * s} L${x - 14 * s},${y - 8 * s} L${x - 6 * s},${y - 21 * s} L${x - 11 * s},${y - 21 * s} Z M${x - 2.5 * s},${y - 8 * s} L${x + 2.5 * s},${y - 8 * s} L${x + 2.5 * s},${y} L${x - 2.5 * s},${y} Z`;

/** Znak u koordinatama 0–100; `fg` boja znaka, `bg` boja podloge (za izreze: vrata, sočiva, pukotine). */
function Glyph({ symbol, fg, bg }: { symbol: EtappeSymbol; fg: string; bg: string }) {
  const line = { stroke: fg, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, fill: 'none' };
  switch (symbol) {
    case 'pin':
      return (
        <G>
          <Path d="M50,20 C38,20 30,29 30,41 C30,55 50,79 50,79 C50,79 70,55 70,41 C70,29 62,20 50,20 Z" fill={fg} />
          <Circle cx={50} cy={40} r={7.5} fill={bg} />
        </G>
      );
    case 'grass':
      return (
        <G fill={fg}>
          <Path d="M36,76 C36,61 32,49 23,38 C36,45 42,59 43,76 Z" />
          <Path d="M46,76 C46,58 48,41 52,25 C57,42 57,59 55,76 Z" />
          <Path d="M58,76 C60,61 66,48 78,40 C70,52 66,64 65,76 Z" />
        </G>
      );
    case 'trees2':
      return <Path d={`${pine(37, 80, 1.3)} ${pine(63, 80, 1.3)}`} fill={fg} />;
    case 'trees3':
      return <Path d={`${pine(27, 77, 1)} ${pine(73, 77, 1)} ${pine(50, 81, 1.3)}`} fill={fg} />;
    case 'hut':
      return (
        <G>
          <Path d="M22,50 L50,27 L78,50" {...line} strokeWidth={7} />
          <Path d="M32,48 L50,34 L68,48 L68,75 L32,75 Z" fill={fg} />
          <Rect x={44} y={58} width={12} height={17} rx={1.5} fill={bg} />
        </G>
      );
    case 'sun':
      return (
        <G>
          <Circle cx={50} cy={50} r={12} fill={fg} />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => {
            const r = (a * Math.PI) / 180;
            return <Path key={a} d={`M${50 + Math.cos(r) * 19},${50 + Math.sin(r) * 19} L${50 + Math.cos(r) * 27},${50 + Math.sin(r) * 27}`} {...line} strokeWidth={5} />;
          })}
        </G>
      );
    case 'flower':
      return (
        <G>
          <Path d="M50,52 L50,78" {...line} strokeWidth={4.5} />
          <Ellipse cx={45} cy={73} rx={8} ry={3.5} fill={fg} />
          {[0, 72, 144, 216, 288].map((a) => {
            const r = ((a - 90) * Math.PI) / 180;
            return <Circle key={a} cx={50 + Math.cos(r) * 11} cy={40 + Math.sin(r) * 11} r={8.5} fill={fg} />;
          })}
          <Circle cx={50} cy={40} r={5.5} fill="#E3BE6A" />
        </G>
      );
    case 'slope':
      return (
        <G>
          <Path d="M18,74 L40,46 L50,58 L63,40 L82,74 Z" fill={fg} />
          <Path d="M63,40 L63,25" {...line} strokeWidth={3} />
          <Path d="M64,25 L73,29 L64,33 Z" fill={fg} />
        </G>
      );
    case 'binoculars':
      return (
        <G fill={fg}>
          <Rect x={27} y={33} width={17} height={22} rx={5} />
          <Rect x={56} y={33} width={17} height={22} rx={5} />
          <Rect x={42} y={40} width={16} height={9} rx={2} />
          <Circle cx={34} cy={61} r={13} />
          <Circle cx={66} cy={61} r={13} />
          <Circle cx={34} cy={61} r={6.5} fill={bg} />
          <Circle cx={66} cy={61} r={6.5} fill={bg} />
        </G>
      );
    case 'rocks':
      return (
        <G>
          <Path d="M34,74 L31,57 L43,40 L61,35 L75,48 L80,74 Z" fill={fg} strokeLinejoin="round" />
          <Path d="M17,76 L21,63 L32,58 L43,65 L45,76 Z" fill={fg} />
          <Path d="M54,40 L57,52 L52,60 M66,56 L71,63" stroke={bg} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <Path d="M14,78 L86,78" {...line} strokeWidth={3} />
        </G>
      );
    case 'peaks':
      return (
        <G>
          <Path d="M14,74 L37,40 L49,57 L62,33 L86,74 Z" fill={fg} />
          <Path d="M30,51 L35,55 L39,50 L44,54 M55,46 L60,50 L64,45 L70,50" stroke={bg} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </G>
      );
    case 'path':
      return (
        <G>
          <Path d="M30,80 C58,76 70,66 52,59 C34,52 38,41 58,37 C68,35 70,28 62,22" {...line} strokeWidth={11} />
          <Path d="M30,80 C58,76 70,66 52,59 C34,52 38,41 58,37 C68,35 70,28 62,22" stroke={bg} strokeWidth={2.5} strokeDasharray="4 5" strokeLinecap="round" fill="none" />
        </G>
      );
    case 'hiker':
      return (
        <G>
          <Circle cx={51} cy={24} r={6.5} fill={fg} />
          <Rect x={36} y={35} width={10} height={17} rx={3} fill={fg} />
          <Path d="M50,35 L46,54 M46,54 L40,77 M46,54 L56,64 L54,77 M50,39 L58,49" {...line} strokeWidth={6.5} />
          <Path d="M62,44 L66,79" {...line} strokeWidth={3} />
        </G>
      );
    case 'bench': // Rastplatz: sitzbank
      return (
        <G fill={fg}>
          <Rect x={20} y={36} width={60} height={8} rx={3} />
          <Rect x={20} y={48} width={60} height={8} rx={3} />
          <Rect x={18} y={60} width={64} height={8} rx={3} />
          <Rect x={26} y={44} width={6} height={36} rx={2} />
          <Rect x={68} y={44} width={6} height={36} rx={2} />
          <Path d="M24,80 L34,80 M66,80 L76,80" {...line} strokeWidth={4} />
        </G>
      );
    case 'mushaf': // naučena riječ: otvoreni mushaf na rahli (bosanska verzija umjesto runolista)
      return (
        <G>
          {/* dvije stranice */}
          <Path d="M50,34 C42,28 30,27 20,30 L20,62 C30,59 42,60 50,66 Z" fill={fg} />
          <Path d="M50,34 C58,28 70,27 80,30 L80,62 C70,59 58,60 50,66 Z" fill={fg} />
          {/* redovi teksta (svijetli) */}
          <Path d="M26,38 C33,36 40,37 45,40 M26,45 C33,43 40,44 45,47 M26,52 C33,50 40,51 45,54 M55,40 C60,37 67,36 74,38 M55,47 C60,44 67,43 74,45 M55,54 C60,51 67,50 74,52"
            stroke={bg} strokeWidth={2.2} strokeLinecap="round" fill="none" />
          {/* rahla (prekrštene daske) */}
          <Path d="M30,62 L68,84 M70,62 L32,84" {...line} strokeWidth={6} />
          {/* zlatni ukras na hrptu */}
          <Circle cx={50} cy={30} r={3.4} fill="#E3BE6A" />
        </G>
      );
    case 'edelweiss': // runolist (njemačka verzija)
      return (
        <G>
          <Path d="M50,62 L50,86" {...line} strokeWidth={4} />
          <Path d="M50,76 Q40,72 36,64 Q46,66 50,74 M50,80 Q60,76 64,68 Q54,70 50,78" fill={fg} />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
            <Path key={a} d="M50,44 Q57,31 50,16 Q43,31 50,44 Z" fill={fg} transform={`rotate(${a + 22} 50 44)`} />
          ))}
          <Circle cx={50} cy={44} r={8.5} fill={fg} />
          {[[50, 40], [46, 46], [54, 46], [50, 49], [45, 41], [55, 41]].map(([x, y], i) => (
            <Circle key={i} cx={x} cy={y} r={2.6} fill="#E3BE6A" />
          ))}
        </G>
      );
    // ---- znakovi ciljeva etapa (bosanska verzija, 8.12.2026.) ----
    case 'kula': // kula (Gradačac, Počitelj): visoka četvrtasta kula sa zupcima i prozorom
      return (
        <G>
          <Path d="M36,80 L36,30 L40,30 L40,24 L45,24 L45,30 L48,30 L48,24 L52,24 L52,30 L55,30 L55,24 L60,24 L60,30 L64,30 L64,80 Z" fill={fg} />
          <Rect x={46} y={40} width={8} height={12} rx={4} fill={bg} />
          <Path d="M44,80 L44,68 Q50,60 56,68 L56,80 Z" fill={bg} />
        </G>
      );
    case 'tvrdjava': // tvrđava (Srebrenik, Velika Kladuša): zid s dvije kule i kapijom
      return (
        <G>
          <Path d="M18,80 L18,34 L21,34 L21,29 L25,29 L25,34 L28,34 L28,29 L32,29 L32,34 L36,34 L36,48 L64,48 L64,34 L68,34 L68,29 L72,29 L72,34 L75,34 L75,29 L79,29 L79,34 L82,34 L82,80 Z" fill={fg} />
          <Path d="M40,48 L40,43 L45,43 L45,48 M55,48 L55,43 L60,43 L60,48" fill={fg} stroke={fg} strokeWidth={0.5} />
          <Path d="M42,80 L42,66 Q50,56 58,66 L58,80 Z" fill={bg} />
          <Rect x={24} y={44} width={6} height={9} rx={3} fill={bg} />
          <Rect x={70} y={44} width={6} height={9} rx={3} fill={bg} />
        </G>
      );
    case 'sahat': // sahat-kula (Tešanj): vitka kula, četverostrani krov, sat
      return (
        <G>
          <Path d="M50,14 L64,34 L36,34 Z" fill={fg} />
          <Rect x={39} y={34} width={22} height={46} fill={fg} />
          <Circle cx={50} cy={46} r={7} fill={bg} />
          <Path d="M50,42 L50,46 L53,48" stroke={fg} strokeWidth={2} strokeLinecap="round" fill="none" />
          <Path d="M46,80 L46,68 Q50,62 54,68 L54,80 Z" fill={bg} />
        </G>
      );
    case 'dzamija': // džamija (Ferhadija, Fethija, Šarena, Aladža): kubeta i munara
      return (
        <G>
          <Path d="M20,80 L20,58 L24,58 Q24,38 42,36 Q60,38 60,58 L64,58 L64,80 Z" fill={fg} />
          {/* alem s polumjesecom na kubetu (jasno: džamija) */}
          <Path d="M42,36 L42,30" stroke={fg} strokeWidth={2.5} strokeLinecap="round" />
          <Circle cx={42} cy={24} r={5} fill={fg} />
          <Circle cx={44.4} cy={22.6} r={4.2} fill={bg} />
          <Path d="M70,80 L70,34 L68,34 L73,16 L78,34 L76,34 L76,80 Z" fill={fg} />
          <Rect x={66.5} y={42} width={13} height={3.5} rx={1.5} fill={fg} />
          <Path d="M34,80 L34,68 Q42,59 50,68 L50,80 Z" fill={bg} />
        </G>
      );
    case 'dvorac': // stari grad na stijeni (Ostrožac): središnja kula i dvije okrugle
      return (
        <G>
          <Path d="M14,82 Q30,72 50,74 Q70,72 86,82 Z" fill={fg} />
          <Path d="M24,74 L24,44 Q30,38 36,44 L36,74 Z M64,74 L64,44 Q70,38 76,44 L76,74 Z" fill={fg} />
          <Path d="M38,74 L38,28 L42,28 L42,23 L46,23 L46,28 L54,28 L54,23 L58,23 L58,28 L62,28 L62,74 Z" fill={fg} />
          <Path d="M36,74 L36,54 L64,54 L64,74 Z" fill={fg} />
          <Rect x={46} y={36} width={8} height={11} rx={4} fill={bg} />
        </G>
      );
    case 'vodopad': // vodopad (Jajce): stijene lijevo i desno, voda pada u bazen
      return (
        <G>
          <Path d="M14,80 L14,28 L38,24 L40,62 L30,80 Z" fill={fg} />
          <Path d="M86,80 L86,32 L62,26 L60,62 L70,80 Z" fill={fg} />
          <Path d="M44,26 L44,64 M50,24 L50,70 M56,26 L56,64" stroke={fg} strokeWidth={4} strokeLinecap="round" />
          <Path d="M30,78 Q40,72 50,78 Q60,84 70,78" stroke={fg} strokeWidth={4} strokeLinecap="round" fill="none" />
        </G>
      );
    case 'izvor': // izvor (Duman u Livnu, Vrelo Bosne): kap i talasi
      return (
        <G>
          <Path d="M50,16 C50,16 34,36 34,47 C34,56 41,62 50,62 C59,62 66,56 66,47 C66,36 50,16 50,16 Z" fill={fg} />
          <Path d="M43,48 Q44,42 48,38" stroke={bg} strokeWidth={3} strokeLinecap="round" fill="none" />
          <Path d="M20,72 Q28,66 36,72 Q44,78 52,72 Q60,66 68,72 Q76,78 82,72" stroke={fg} strokeWidth={4.5} strokeLinecap="round" fill="none" />
          <Path d="M28,82 Q36,77 44,82 Q52,87 60,82 Q68,77 74,82" stroke={fg} strokeWidth={4} strokeLinecap="round" fill="none" />
        </G>
      );
    case 'vodenica': // vodenica na Bregavi (Stolac): kućica na stubovima iznad vode
      return (
        <G>
          <Path d="M24,44 L50,24 L76,44 Z" fill={fg} />
          <Rect x={30} y={44} width={40} height={20} fill={fg} />
          <Rect x={45} y={50} width={10} height={14} fill={bg} />
          <Path d="M34,64 L34,72 M66,64 L66,72" stroke={fg} strokeWidth={4} />
          <Path d="M16,76 Q25,70 34,76 Q43,82 52,76 Q61,70 70,76 Q79,82 86,76" stroke={fg} strokeWidth={4.5} strokeLinecap="round" fill="none" />
        </G>
      );
    case 'most': // Stari most (Mostar): jedan visoki luk
      return (
        <G>
          <Path d="M12,62 Q50,22 88,62 L88,70 L78,70 Q50,40 22,70 L12,70 Z" fill={fg} />
          <Path d="M8,62 L22,62 M78,62 L92,62" stroke={fg} strokeWidth={4} strokeLinecap="round" />
          <Path d="M24,80 Q32,75 40,80 Q48,85 56,80 Q64,75 72,80" stroke={fg} strokeWidth={4} strokeLinecap="round" fill="none" />
        </G>
      );
    case 'cuprija': // ćuprija s više lukova (Konjic, Višegrad)
      return (
        <G>
          <Rect x={10} y={40} width={80} height={8} rx={2} fill={fg} />
          <Path d="M12,48 L88,48 L88,72 L83,72 Q78,56 73,72 L65,72 Q59,56 54,72 L46,72 Q41,56 35,72 L27,72 Q22,56 17,72 L12,72 Z" fill={fg} />
          <Path d="M14,82 Q24,77 34,82 Q44,87 54,82 Q64,77 74,82 Q80,85 86,82" stroke={fg} strokeWidth={4} strokeLinecap="round" fill="none" />
        </G>
      );
    case 'fenjer': // stari kovani fenjer (Knežina)
      return (
        <G>
          <Circle cx={50} cy={16} r={4} stroke={fg} strokeWidth={3} fill="none" />
          <Path d="M36,32 L50,20 L64,32 Z" fill={fg} />
          <Path d="M38,34 L62,34 L60,70 L40,70 Z" fill={fg} />
          <Path d="M43,38 L48,38 L47,66 L44,66 Z M52,38 L57,38 L56,66 L53,66 Z" fill={bg} />
          <Circle cx={50} cy={54} r={3.5} fill="#E3BE6A" />
          <Rect x={34} y={70} width={32} height={6} rx={2} fill={fg} />
        </G>
      );
    case 'tabija': // Bijela tabija (Sarajevo): niska tvrđava na brdu
      return (
        <G>
          <Path d="M8,84 Q50,58 92,84 Z" fill={fg} />
          <Path d="M24,70 L24,46 L28,46 L28,41 L33,41 L33,46 L38,46 L38,41 L43,41 L43,46 L57,46 L57,41 L62,41 L62,46 L67,46 L67,41 L72,41 L72,46 L76,46 L76,70 Z" fill={fg} />
          <Path d="M44,70 L44,60 Q50,52 56,60 L56,70 Z" fill={bg} />
          <Path d="M30,56 L36,56 M64,56 L70,56" stroke={bg} strokeWidth={3} strokeLinecap="round" />
        </G>
      );
    case 'sebilj': // Sebilj na Baščaršiji: osmougaona česma s kubetom
      return (
        <G>
          <Path d="M50,12 L50,20" stroke={fg} strokeWidth={2.5} strokeLinecap="round" />
          <Path d="M36,44 Q34,26 50,20 Q66,26 64,44 Z" fill={fg} />
          <Path d="M22,48 L78,48 L72,42 L28,42 Z" fill={fg} />
          <Path d="M28,48 L72,48 L72,74 L28,74 Z" fill={fg} />
          <Path d="M33,74 L33,60 Q37,53 41,60 L41,74 Z M46,74 L46,58 Q50,51 54,58 L54,74 Z M59,74 L59,60 Q63,53 67,60 L67,74 Z" fill={bg} />
          <Rect x={22} y={74} width={56} height={7} rx={2} fill={fg} />
        </G>
      );
    case 'flag':
      return (
        <G fill={fg}>
          <Rect x={31} y={21} width={5.5} height={58} rx={2.5} />
          <Path d="M36,25 L72,25 L63,38 L72,51 L36,51 Z" />
        </G>
      );
  }
}

/** `ring`: bijeli rub (na obojenoj podlozi). `locked`: sivo, dok etapa nije otključana. */
export const EtappeIcon = memo(function EtappeIcon({ n, size = 40, locked, ring }: { n: number; size?: number; locked?: boolean; ring?: boolean }) {
  const bg = locked ? LOCKED : GREEN;
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      {ring ? <Circle cx={50} cy={50} r={50} fill={CREAM} /> : null}
      <Circle cx={50} cy={50} r={ring ? 45 : 50} fill={bg} />
      <G opacity={locked ? 0.9 : 1}><Glyph symbol={etappeOf(n).symbol} fg={CREAM} bg={bg} /></G>
    </Svg>
  );
});

/**
 * Planinarska cipela za čvorove riječi na stazi, po predlošku korisnika: narandžasta cipela s debelom
 * tamnosmeđom konturom, tamnija peta, smeđi đon s rebrima, petlje pertli.
 * `pale`: blijeda, dok čvor nije dostignut; inače pune, tople boje.
 */
const BOOT = {
  strong: { upper: '#F7A21B', shade: '#F59A1A', heel: '#F37E1F', sole: '#A64B22', line: '#4A2A22' },
  pale: { upper: '#EFDCC2', shade: '#EBD5B8', heel: '#E8CBAE', sole: '#D3BBA8', line: '#B7A493' },
};
/** Par cipela kao jedan korak (ALP_korr.docx): zadnja cipela gore lijevo, prednja dolje desno. */
export const BootIcon = memo(function BootIcon({ size = 40, pale, color }: { size?: number; pale?: boolean; /** id boje iz Ausrüstung (lib/rewards BOOTS) */ color?: string }) {
  const b = bootColor(color);
  const c = pale ? BOOT.pale : { ...BOOT.strong, upper: b.upper, shade: b.shade, heel: b.heel };
  // početna obuća: jedna niska platnena patika, plava kao zastava BiH, sa žutom zvijezdom, nagnuta kao u koraku
  if (color === 'obicna' && !pale) {
    return (
      <Svg width={size} height={size} viewBox="0 0 100 100">
        <G transform="rotate(24,50,50) translate(50,50) scale(1.1) translate(-52,-53)"><LowSneaker /></G>
      </Svg>
    );
  }
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <G transform="translate(-12,2) scale(0.7)"><Boot c={c} /></G>
      <G transform="translate(26,36) scale(0.7)"><Boot c={c} /></G>
    </Svg>
  );
});

/** niska platnena patika (pogled sa strane, prsti desno): plavo platno, bijeli đon s crtom, bijela kapica, bijele pertle, žuta zvijezda */
function LowSneaker() {
  const ink = '#0B1A3F';
  const line = { stroke: ink, strokeWidth: 2.6, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };
  const star = Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5; const r = i % 2 ? 4.2 : 10;
    return `${26 + Math.cos(a) * r},${54 + Math.sin(a) * r}`;
  }).join(' ');
  // tačke pertli od jezika prema prstima
  const eyes = [0, 1, 2, 3, 4].map((k) => [47 + k * 6.4, 40.5 + k * 3.1]);
  return (
    <G>
      {/* platno */}
      <Path d="M8,64 L8.5,46 Q9,38.5 16,38.5 Q27,39.5 37,45 L43,35 Q47,31.5 51,35.5 L78,52 Q91,54.5 97,64 Z" fill={FLAG_BLUE} {...line} />
      {/* unutrašnjost oko gležnja i jezik */}
      <Path d="M16,38.5 Q27,39.5 37,45 Q28,42.5 17,42 Z" fill="#E9E2CC" />
      <Path d="M43,35 Q47,31.5 51,35.5 L49,39 Q46,36 43,37.5 Z" fill="#E9E2CC" stroke={ink} strokeWidth={1.4} />
      {/* bijela gumena kapica na prstima */}
      <Path d="M79,64 Q80,54 89,54.5 Q95,57.5 97.5,64 Z" fill="#FFFFFF" {...line} strokeWidth={2.2} />
      {/* đon: bijeli, s tankom plavom crtom */}
      <Path d="M5,64 L99,64 Q101.5,71 95,73.5 L11,73.5 Q4,73 5,64 Z" fill="#FFFFFF" {...line} />
      <Path d="M9,68.6 L96,68.6" stroke={FLAG_BLUE} strokeWidth={1.8} />
      {/* pertle */}
      {eyes.map(([x, y], k) => (
        <G key={k}>
          <Path d={`M${x - 3.2},${y + 4.2} L${x + 3.6},${y - 1.6}`} stroke="#FFFFFF" strokeWidth={2.8} strokeLinecap="round" />
          <Circle cx={x - 3.4} cy={y + 4.4} r={1.1} fill="#C9CED8" />
        </G>
      ))}
      {/* žuta zvijezda na boku */}
      <Path d={`M${star} Z`} fill={FLAG_YELLOW} stroke={ink} strokeWidth={0.8} strokeLinejoin="round" />
    </G>
  );
}

const FLAG_BLUE = '#002395';
const FLAG_YELLOW = '#FECB00';

function Boot({ c }: { c: (typeof BOOT)['strong'] }) {
  const line = { stroke: c.line, strokeWidth: 4.4, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };
  return (
    <G>
      {/* đon s rebrima */}
      <Path d="M26,64 Q60,71 96,60 Q101,62 100,69 Q98,76 91,77 Q88,82 84,78 Q81,82 77,78 Q74,82 70,78 Q66,73 61,74 L52,74 Q48,74 46,79 Q43,83 39,79 Q36,83 32,79 Q29,83 26,79 Q21,78 21,72 L21,68 Q21,64 26,64 Z" fill={c.sole} {...line} />
      {/* koža */}
      <Path d="M25,66 Q23,52 30,40 L32,35 L32,14 Q32,8 38,8 L63,8 Q69,8 69,14 L69,22 Q71,37 81,43 Q85,45 88,46 Q96,47 97,57 L97,61 Q70,69 25,66 Z" fill={c.upper} {...line} />
      {/* blaga sjenka po dijagonali */}
      <Path d="M34,14 Q50,40 94,60 L97,61 Q70,69 52,67 L52,48 Q49,38 34,36 Z" fill={c.shade} opacity={0.5} />
      {/* peta */}
      <Path d="M25,66 Q23,52 30,40 L32,36 Q45,36 48,46 Q50,52 50,66 Z" fill={c.heel} {...line} />
      {/* petlje pertli */}
      <Path d="M68,18 Q58,17 58,24 Q58,30 66,28 M70,28 Q62,29 63,35 Q64,40 72,37 M75,37 Q68,40 70,45 Q73,49 79,44" fill="none" {...line} strokeWidth={3} />
      <Path d="M69,16 L73,16 M72,30 L75,28 M78,40 L81,37" fill="none" {...line} strokeWidth={3} />
    </G>
  );
}

/**
 * Wanderabzeichen (umjesto pehara na kraju etape): okrugla planinarska značka s dvije trake,
 * u sredini znak etape.
 */
export const HikeBadge = memo(function HikeBadge({ symbol, size = 120, color = '#C98A1B', dark = '#9A6912' }: { symbol: EtappeSymbol; size?: number; color?: string; dark?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      {/* trake */}
      <Path d="M34,62 L24,94 L34,88 L40,97 L48,66 Z" fill={dark} />
      <Path d="M66,62 L76,94 L66,88 L60,97 L52,66 Z" fill={dark} />
      {/* nazubljeni rub značke */}
      <Path d={Array.from({ length: 24 }, (_, i) => {
        const a = (i * Math.PI) / 12, r = i % 2 ? 37 : 40;
        return `${i ? 'L' : 'M'}${50 + Math.cos(a) * r},${44 + Math.sin(a) * r}`;
      }).join(' ') + ' Z'} fill={color} />
      <Circle cx={50} cy={44} r={31} fill={CREAM} />
      <Circle cx={50} cy={44} r={27} fill={GREEN} />
      <G transform="translate(23,17) scale(0.54)"><Glyph symbol={symbol} fg={CREAM} bg={GREEN} /></G>
    </Svg>
  );
});

/** Samo znak, bez kruga: `color` boja znaka, `bg` boja na kojoj stoji. */
export const SymbolIcon = memo(function SymbolIcon({ symbol, size = 30, color = '#fff', bg }: { symbol: EtappeSymbol; size?: number; color?: string; bg: string }) {
  return (
    <Svg width={size} height={size} viewBox="16 16 68 68">
      <Glyph symbol={symbol} fg={color} bg={bg} />
    </Svg>
  );
});
