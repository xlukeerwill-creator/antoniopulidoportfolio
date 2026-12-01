/*
  Ilustración de portada del blog: Sevilla → Washington, D.C.
  - value = 0 → Sevilla (Giralda, catedral, Torre del Oro, palmeras, naranjos, puente de Triana)
  - value = 1 → Washington (Capitolio, Monumento a Washington, Lincoln Memorial, cerezos)
  - Un avión cruza en arco de una ciudad a otra dejando una estela.
  - La luz del cielo pasa de tarde cálida andaluza a luz fría de D.C.
  Todo es vectorial (SVG), así que se ve nítido en cualquier pantalla.
*/

const W = 1600;
const H = 640;
const HORIZON = 520;

// Arco del avión (curva cuadrática)
const P0 = { x: 210, y: 165 };
const P1 = { x: 800, y: -45 };
const P2 = { x: 1390, y: 165 };

function bezier(t: number) {
  const u = 1 - t;
  return {
    x: u * u * P0.x + 2 * u * t * P1.x + t * t * P2.x,
    y: u * u * P0.y + 2 * u * t * P1.y + t * t * P2.y,
  };
}
function tangentAngle(t: number) {
  const dx = 2 * (1 - t) * (P1.x - P0.x) + 2 * t * (P2.x - P1.x);
  const dy = 2 * (1 - t) * (P1.y - P0.y) + 2 * t * (P2.y - P1.y);
  return (Math.atan2(dy, dx) * 180) / Math.PI;
}
function mixRgb(a: number[], b: number[], t: number) {
  return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(",")})`;
}

const ARC = `M ${P0.x} ${P0.y} Q ${P1.x} ${P1.y} ${P2.x} ${P2.y}`;

/* ---------- Sevilla ---------- */

// Giralda: fuste almohade ancho con paños de sebka y ventanas geminadas,
// friso de arquillos, balconada con jarras en las esquinas, campanario con
// tres arcos, cuerpo del reloj, de las estrellas, de la azucena, cupulín y
// el Giraldillo con su escudo-estandarte.
const GIRALDA = (() => {
  let d = "";
  // Fuste
  d += "M 784 520 L 784 268 L 856 268 L 856 520 Z ";
  // Balconada y jarras de las esquinas
  d += "M 779 268 L 779 262 L 861 262 L 861 268 Z ";
  d += "M 779 262 L 781 255 Q 783 248 785 255 L 787 262 Z M 853 262 L 855 255 Q 857 248 859 255 L 861 262 Z ";
  // Campanario
  d += "M 790 262 L 790 212 L 850 212 L 850 262 Z ";
  d += "M 786 212 L 786 206 L 854 206 L 854 212 Z ";
  d += "M 787 206 L 789 198 Q 791 193 793 198 L 795 206 Z M 845 206 L 847 198 Q 849 193 851 198 L 853 206 Z ";
  // Cuerpo del reloj
  d += "M 800 206 L 800 176 L 840 176 L 840 206 Z ";
  d += "M 797 176 L 797 172 L 843 172 L 843 176 Z ";
  d += "M 798 172 L 800 165 Q 801.5 161 803 165 L 805 172 Z M 835 172 L 837 165 Q 838.5 161 840 165 L 842 172 Z ";
  // Cuerpo de las estrellas
  d += "M 807 172 L 807 150 L 833 150 L 833 172 Z ";
  d += "M 805 150 L 805 147 L 835 147 L 835 150 Z ";
  // Cuerpo de la azucena y cupulín
  d += "M 812 147 L 812 134 L 828 134 L 828 147 Z ";
  d += "M 811 134 C 811 124 815 118 820 115 C 825 118 829 124 829 134 Z ";
  d += "M 818.5 116 L 818.5 106 L 821.5 106 L 821.5 116 Z ";
  d += "M 820 103 m -3 0 a 3 3 0 1 0 6 0 a 3 3 0 1 0 -6 0 ";
  // Giraldillo: figura, cabeza, brazo con asta y estandarte
  d += "M 816.5 100 L 818 87 L 822 87 L 823.5 100 Z ";
  d += "M 820 84 m -2.2 0 a 2.2 2.2 0 1 0 4.4 0 a 2.2 2.2 0 1 0 -4.4 0 ";
  d += "M 821 91 L 833 79 L 834.5 80.5 L 822.5 92.5 Z ";
  d += "M 829 70 Q 842 67 843 79 Q 837 86 830 83 Q 832 76 829 70 Z ";
  return d;
})();
// Huecos del campanario y de los cuerpos altos
const GIRALDA_ARCHES = (() => {
  let d = "";
  d += "M 795 256 L 795 232 A 6 6 0 0 1 807 232 L 807 256 Z ";
  d += "M 813 256 L 813 228 A 7 7 0 0 1 827 228 L 827 256 Z ";
  d += "M 833 256 L 833 232 A 6 6 0 0 1 845 232 L 845 256 Z ";
  d += "M 820 191 m -5 0 a 5 5 0 1 0 10 0 a 5 5 0 1 0 -10 0 ";
  d += "M 816 168 L 816 158 A 4 4 0 0 1 824 158 L 824 168 Z ";
  // Friso de arquillos bajo la balconada
  for (let x = 788; x < 852; x += 8) d += `M ${x} 281 L ${x} 275 A 2 2 0 0 1 ${x + 4} 275 L ${x + 4} 281 Z `;
  return d;
})();

// Ventanas geminadas del eje central y puerta (huecos)
const GIRALDA_WINDOWS =
  [298, 340, 382, 424]
    .map(
      (y) =>
        `M 811 ${y + 24} L 811 ${y + 7} A 4 4 0 0 1 819 ${y + 7} L 819 ${y + 24} Z ` +
        `M 821 ${y + 24} L 821 ${y + 7} A 4 4 0 0 1 829 ${y + 7} L 829 ${y + 24} Z`
    )
    .join(" ") + " M 812 518 L 812 482 A 8 8 0 0 1 828 482 L 828 518 Z";

// Paños de sebka a los lados: marco y retícula de rombos (trazos finos)
const GIRALDA_SEBKA = (() => {
  let d = "";
  for (const x0 of [790, 834]) {
    for (const [y0, y1] of [[292, 364], [374, 446]]) {
      d += `M ${x0} ${y0} L ${x0 + 16} ${y0} L ${x0 + 16} ${y1} L ${x0} ${y1} Z `;
      for (let y = y0 + 9; y < y1; y += 18) {
        d += `M ${x0 + 8} ${y - 9} L ${x0 + 16} ${y} L ${x0 + 8} ${y + 9} L ${x0} ${y} Z `;
      }
    }
  }
  return d;
})();

const CATHEDRAL = (() => {
  let d = "M 870 520 L 870 446 L 1160 446 L 1160 520 Z ";
  // pináculos góticos
  for (let x = 876; x <= 1150; x += 22) d += `M ${x} 446 L ${x + 5} 418 L ${x + 10} 446 Z `;
  // nave central con hastial
  d += "M 960 446 L 960 410 L 1070 410 L 1070 446 Z M 960 410 L 1015 372 L 1070 410 Z ";
  // cimborrio
  d += "M 1100 446 L 1100 424 Q 1118 398 1136 424 L 1136 446 Z ";
  return d;
})();

// Torre del Oro: primer cuerpo alto y algo ataludado con almenas
// apuntadas, segundo cuerpo estrecho y almenado, tercer cuerpo cilíndrico
// con óculo y la cupulita dorada.
const TORRE_DEL_ORO = (() => {
  let d = "";
  // Primer cuerpo
  d += "M 336 520 L 339 404 L 421 404 L 424 520 Z ";
  d += "M 337 404 L 337 396 L 423 396 L 423 404 Z ";
  for (let x = 337; x < 422; x += 10.75) d += `M ${x} 396 L ${x} 387 L ${x + 3.5} 382 L ${x + 7} 387 L ${x + 7} 396 Z `;
  // Segundo cuerpo (nace detrás de las almenas)
  d += "M 362 396 L 362 338 L 398 338 L 398 396 Z ";
  d += "M 359 338 L 359 334 L 401 334 L 401 338 Z ";
  for (let x = 359; x < 400; x += 7) d += `M ${x} 334 L ${x} 329 L ${x + 2.25} 326 L ${x + 4.5} 329 L ${x + 4.5} 334 Z `;
  // Tercer cuerpo
  d += "M 370 334 L 370 304 L 390 304 L 390 334 Z ";
  d += "M 368 304 L 368 301 L 392 301 L 392 304 Z ";
  return d;
})();
const TORRE_WINDOWS = (() => {
  let d = "";
  for (const x of [349, 376, 403]) d += `M ${x} 456 L ${x} 444 A 4 4 0 0 1 ${x + 8} 444 L ${x + 8} 456 Z `;
  for (const x of [349, 403]) d += `M ${x} 488 L ${x} 474 A 4 4 0 0 1 ${x + 8} 474 L ${x + 8} 488 Z `;
  d += "M 375 520 L 375 504 A 5 5 0 0 1 385 504 L 385 520 Z ";
  for (let x = 342; x < 418; x += 9.5) d += `M ${x} 418 L ${x} 413 A 2 2 0 0 1 ${x + 4} 413 L ${x + 4} 418 Z `;
  for (const x of [368, 386]) d += `M ${x} 366 L ${x} 356 A 3 3 0 0 1 ${x + 6} 356 L ${x + 6} 366 Z `;
  d += "M 380 318 m -3.5 0 a 3.5 3.5 0 1 0 7 0 a 3.5 3.5 0 1 0 -7 0 ";
  return d;
})();
const TORRE_DOME = "M 371 301 C 371 289 389 289 389 301 Z M 378.5 292 L 378.5 284 L 381.5 284 L 381.5 292 Z M 380 281 m -2.6 0 a 2.6 2.6 0 1 0 5.2 0 a 2.6 2.6 0 1 0 -5.2 0";
// Aristas del dodecágono (trazos finos)
const TORRE_EDGES = "M 362 424 L 361 518 M 398 424 L 399 518 M 365 398 L 365 344 M 395 398 L 395 344";

const SEVILLA_HOUSES =
  "M 150 520 L 150 486 L 214 486 L 214 520 Z M 150 486 L 182 468 L 214 486 Z " +
  "M 222 520 L 222 470 L 300 470 L 300 520 Z " +
  "M 440 520 L 440 480 L 510 480 L 510 520 Z M 440 480 L 475 462 L 510 480 Z " +
  "M 690 520 L 690 474 L 770 474 L 770 520 Z " +
  "M 1170 520 L 1170 478 L 1230 478 L 1230 520 Z M 1170 478 L 1200 460 L 1230 478 Z";

/* ---------- Washington, D.C. ---------- */

// Capitolio: un solo edificio largo de cornisa continua, pórtico central con
// frontón, y encima la cúpula grande apoyada directamente sobre el tejado:
// tambor de columnas, ático con ventanas, cúpula, linterna y estatua de la Libertad.
const CAPITOL = (() => {
  let d = "";
  // Edificio (alas y cuerpo central a la misma altura)
  d += "M 522 520 L 522 440 L 1078 440 L 1078 520 Z ";
  d += "M 516 440 L 516 433 L 1084 433 L 1084 440 Z ";
  // Volúmenes sobre las alas (cámaras del Senado y de la Cámara)
  d += "M 596 433 L 596 425 Q 618 419 640 425 L 640 433 Z ";
  d += "M 960 433 L 960 425 Q 982 419 1004 425 L 1004 433 Z ";
  // Frontón central
  d += "M 708 433 L 800 410 L 892 433 Z ";
  // Base del tambor, apoyada en el tejado
  d += "M 700 433 L 700 420 L 900 420 L 900 433 Z ";
  // Tambor con columnata
  d += "M 712 420 L 712 352 L 888 352 L 888 420 Z ";
  d += "M 704 352 L 704 345 L 896 345 L 896 352 Z ";
  // Ático
  d += "M 724 345 L 724 318 L 876 318 L 876 345 Z ";
  d += "M 720 318 L 720 313 L 880 313 L 880 318 Z ";
  // Cúpula
  d += "M 732 313 C 732 262 768 240 800 238 C 832 240 868 262 868 313 Z ";
  // Linterna, remate y estatua de la Libertad
  d += "M 788 241 L 788 216 L 812 216 L 812 241 Z ";
  d += "M 785 216 C 790 205 810 205 815 216 Z ";
  d += "M 796.5 208 L 796.5 197 L 803.5 197 L 803.5 208 Z ";
  d += "M 797.5 197 L 798.5 185 L 801.5 185 L 802.5 197 Z ";
  d += "M 800 182 m -2.6 0 a 2.6 2.6 0 1 0 5.2 0 a 2.6 2.6 0 1 0 -5.2 0 ";
  return d;
})();

// Huecos: columnas del tambor, ventanas del ático y la linterna, columnas
// del pórtico y tres filas de ventanas en las alas
const CAPITOL_HOLES = (() => {
  let d = "";
  for (let x = 717; x < 882; x += 10.6) d += `M ${x} 414 L ${x} 358 L ${x + 5} 358 L ${x + 5} 414 Z `;
  for (let x = 731; x < 868; x += 11.5) d += `M ${x} 339 L ${x} 325 L ${x + 5} 325 L ${x + 5} 339 Z `;
  for (const x of [793, 801.5]) d += `M ${x} 237 L ${x} 222 L ${x + 5.5} 222 L ${x + 5.5} 237 Z `;
  for (let x = 716; x < 884; x += 14) d += `M ${x} 506 L ${x} 446 L ${x + 6.5} 446 L ${x + 6.5} 506 Z `;
  for (const [a, b] of [[536, 690], [912, 1066]]) {
    for (let x = a; x < b; x += 19) {
      for (const y of [450, 472, 494]) d += `M ${x} ${y + 12} L ${x} ${y} L ${x + 7} ${y} L ${x + 7} ${y + 12} Z `;
    }
  }
  return d;
})();
// Líneas finas: contorno del frontón, línea de cornisa y gajos de la cúpula
const CAPITOL_LINES =
  "M 708 433 L 800 410 L 892 433 M 522 440.5 L 1078 440.5 " +
  "M 800 240 L 800 311 M 776 247 Q 765 272 762 311 M 824 247 Q 835 272 838 311";

const MONUMENT = "M 1232 520 L 1240 210 L 1260 210 L 1268 520 Z M 1240 210 L 1250 182 L 1260 210 Z";

const LINCOLN_SOLID =
  "M 206 520 L 206 500 L 454 500 L 454 520 Z M 222 500 L 222 490 L 438 490 L 438 500 Z " +
  "M 232 490 L 232 424 L 428 424 L 428 490 Z M 246 424 L 246 406 L 414 406 L 414 424 Z";
const LINCOLN_COLUMNS = (() => {
  let d = "";
  for (let x = 240; x < 422; x += 16) d += `M ${x} 484 L ${x} 436 L ${x + 8} 436 L ${x + 8} 484 Z `;
  return d;
})();

const DC_TREES = [
  { x: 1132, r: 36 },
  { x: 1180, r: 28 },
  { x: 1340, r: 40 },
  { x: 1420, r: 30 },
  { x: 488, r: 26 },
];

// Silueta = sólidos unidos menos huecos (con máscara, para que las piezas que se
// tocan o se solapan no se "anulen" entre sí)
function Cutout({ id, solid, holes, opacity = 0.9, fill = "currentColor" }: { id: string; solid: string; holes?: string; opacity?: number; fill?: string }) {
  return (
    <g>
      <mask id={id} maskUnits="userSpaceOnUse" x="0" y="0" width={W} height={H}>
        <path d={solid} fill="white" />
        {holes && <path d={holes} fill="black" />}
      </mask>
      <rect x="0" y="0" width={W} height={H} fill={fill} fillOpacity={opacity} mask={`url(#${id})`} />
    </g>
  );
}

/* ---------- Escena ---------- */

export default function Skyline({ value }: { value: number }) {
  const v = Math.min(1, Math.max(0, value));
  const seville = 1 - v;

  const plane = bezier(v);
  const angle = tangentAngle(v);

  // Luz: sol cálido de tarde en Sevilla → luz fría en D.C.
  const glow = mixRgb([246, 186, 128], [176, 200, 230], v);
  const glowX = 380 + 840 * v;

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="w-full h-full text-text-primary"
      role="img"
      aria-label={v < 0.5 ? "Sevilla skyline" : "Washington, D.C. skyline"}
    >
      <defs>
        <radialGradient id="sky-glow">
          <stop offset="0%" stopColor={glow} stopOpacity="0.55" />
          <stop offset="60%" stopColor={glow} stopOpacity="0.12" />
          <stop offset="100%" stopColor={glow} stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Luz del cielo */}
      <circle cx={glowX} cy={380} r={330} fill="url(#sky-glow)" />

      {/* Estela y avión */}
      <path d={ARC} fill="none" stroke="currentColor" strokeOpacity="0.12" strokeWidth="1.5" strokeDasharray="2 10" strokeLinecap="round" />
      {v > 0.005 && (
        <path
          d={`M ${P0.x} ${P0.y} Q ${P0.x + (P1.x - P0.x) * v} ${P0.y + (P1.y - P0.y) * v} ${plane.x} ${plane.y}`}
          fill="none"
          stroke="var(--color-accent)"
          strokeOpacity="0.8"
          strokeWidth="2"
          strokeDasharray="6 10"
          strokeLinecap="round"
        />
      )}
      <g transform={`translate(${plane.x.toFixed(1)} ${plane.y.toFixed(1)}) rotate(${angle.toFixed(2)})`}>
        <path
          d="M 22 0 C 22 -3 18 -4 14 -4 L 4 -4 L -8 -20 L -14 -20 L -7 -4 L -16 -4 L -21 -11 L -25 -11 L -22 0 L -25 11 L -21 11 L -16 4 L -7 4 L -14 20 L -8 20 L 4 4 L 14 4 C 18 4 22 3 22 0 Z"
          fill="var(--color-accent)"
        />
      </g>

      {/* Sevilla */}
      <g style={{ opacity: seville, transform: `translateY(${v * 26}px)` }}>
        <Cutout id="m-houses" solid={SEVILLA_HOUSES} opacity={0.55} />
        <Cutout id="m-cathedral" solid={CATHEDRAL} opacity={0.75} />
        <Cutout id="m-torre" solid={TORRE_DEL_ORO} holes={TORRE_WINDOWS} />
        <path d={TORRE_DOME} fill="#c9a24e" />
        <Cutout id="m-giralda" solid={GIRALDA} holes={GIRALDA_ARCHES + " " + GIRALDA_WINDOWS} />
        {/* Relieves: sebka de la Giralda y aristas de la Torre del Oro */}
        <g fill="none" stroke="var(--color-bg-primary)" strokeOpacity="0.28" strokeWidth="1.5">
          <path d={GIRALDA_SEBKA} />
          <path d={TORRE_EDGES} />
        </g>
        {/* Palmeras */}
        <g fill="none" stroke="currentColor" strokeOpacity="0.85" strokeWidth="4" strokeLinecap="round">
          {[580, 650, 1290].map((x, i) => (
            <g key={x}>
              <path d={`M ${x} 520 Q ${x - 6} ${470 - i * 6} ${x + 4} ${404 - i * 10}`} />
              <path d={`M ${x + 4} ${404 - i * 10} q -26 -4 -40 18`} strokeWidth="3" />
              <path d={`M ${x + 4} ${404 - i * 10} q 26 -4 40 18`} strokeWidth="3" />
              <path d={`M ${x + 4} ${404 - i * 10} q -20 -18 -38 -12`} strokeWidth="3" />
              <path d={`M ${x + 4} ${404 - i * 10} q 20 -18 38 -12`} strokeWidth="3" />
              <path d={`M ${x + 4} ${404 - i * 10} q 0 -18 -6 -28`} strokeWidth="3" />
            </g>
          ))}
        </g>
        {/* Naranjos */}
        {[{ x: 270, y: 466 }, { x: 1395, y: 470 }, { x: 1460, y: 478 }].map(({ x, y }) => (
          <g key={x}>
            <rect x={x - 2} y={y} width={4} height={HORIZON - y} fill="currentColor" fillOpacity="0.8" />
            <circle cx={x} cy={y - 14} r={24} fill="currentColor" fillOpacity="0.8" />
            {[-10, 6, -2, 12].map((dx, k) => (
              <circle key={k} cx={x + dx} cy={y - 18 + (k % 2) * 12} r={3.2} fill="#e39a4a" />
            ))}
          </g>
        ))}
        {/* Puente de Triana */}
        <g fill="none" stroke="currentColor" strokeOpacity="0.55" strokeWidth="3">
          <path d="M 1150 540 L 1450 540" />
          {[1180, 1255, 1330, 1405].map((x) => (
            <path key={x} d={`M ${x - 32} 572 A 34 28 0 0 1 ${x + 32} 572`} />
          ))}
        </g>
      </g>

      {/* Washington, D.C. */}
      <g style={{ opacity: v, transform: `translateY(${(1 - v) * 26}px)` }}>
        <Cutout id="m-lincoln" solid={LINCOLN_SOLID} holes={LINCOLN_COLUMNS} opacity={0.7} />
        <Cutout id="m-monument" solid={MONUMENT} />
        <Cutout id="m-capitol" solid={CAPITOL} holes={CAPITOL_HOLES} />
        <path d={CAPITOL_LINES} fill="none" stroke="var(--color-bg-primary)" strokeOpacity="0.55" strokeWidth="1.6" />
        {/* Cerezos en flor */}
        {DC_TREES.map(({ x, r }) => (
          <g key={x}>
            <rect x={x - 2} y={HORIZON - r - 6} width={4} height={r + 6} fill="currentColor" fillOpacity="0.8" />
            <circle cx={x} cy={HORIZON - r - 14} r={r} fill="#e7b4bf" fillOpacity="0.85" />
            <circle cx={x - r * 0.5} cy={HORIZON - r - 4} r={r * 0.6} fill="#eec4cc" fillOpacity="0.85" />
            <circle cx={x + r * 0.55} cy={HORIZON - r - 6} r={r * 0.55} fill="#e2a9b6" fillOpacity="0.85" />
          </g>
        ))}
      </g>

      {/* Horizonte y río (Guadalquivir / Potomac) */}
      <line x1={120} y1={HORIZON} x2={1480} y2={HORIZON} stroke="currentColor" strokeOpacity="0.5" strokeWidth="2" />
      <g stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <line x1={260} y1={546} x2={620} y2={546} strokeOpacity="0.3" />
        <line x1={720} y1={546} x2={1100} y2={546} strokeOpacity="0.3" />
        <line x1={380} y1={572} x2={760} y2={572} strokeOpacity="0.2" />
        <line x1={880} y1={572} x2={1120} y2={572} strokeOpacity="0.2" />
        <line x1={560} y1={598} x2={1040} y2={598} strokeOpacity="0.12" />
      </g>
    </svg>
  );
}
