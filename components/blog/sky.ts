// Colores del cielo según la hora (se usa en la puerta del blog de la entrada)

type Stop = { h: number; top: string; mid: string; bottom: string; stars: number; clouds: number };

const STOPS: Stop[] = [
  { h: 0, top: "#060a18", mid: "#0e1730", bottom: "#1b2744", stars: 1, clouds: 0.08 },
  { h: 4.5, top: "#0a1230", mid: "#1c2950", bottom: "#36436b", stars: 0.9, clouds: 0.1 },
  { h: 6, top: "#33427a", mid: "#b97a8c", bottom: "#f0b98f", stars: 0.25, clouds: 0.3 },
  { h: 7.5, top: "#5f8fca", mid: "#b5c9df", bottom: "#f4ddbb", stars: 0, clouds: 0.5 },
  { h: 12, top: "#3f84cc", mid: "#86b8e3", bottom: "#d7e8f1", stars: 0, clouds: 0.6 },
  { h: 16.5, top: "#4a86c7", mid: "#9cc0e0", bottom: "#ecdcbc", stars: 0, clouds: 0.55 },
  { h: 18.5, top: "#3a5790", mid: "#d98b67", bottom: "#f5c084", stars: 0, clouds: 0.45 },
  { h: 20, top: "#1f2350", mid: "#6e456b", bottom: "#d98468", stars: 0.35, clouds: 0.25 },
  { h: 21.5, top: "#0b1128", mid: "#18213f", bottom: "#2c3860", stars: 0.85, clouds: 0.1 },
  { h: 24, top: "#060a18", mid: "#0e1730", bottom: "#1b2744", stars: 1, clouds: 0.08 },
];

function hexToRgb(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function mix(a: string, b: string, t: number) {
  const A = hexToRgb(a);
  const B = hexToRgb(b);
  const c = A.map((v, i) => Math.round(v + (B[i] - v) * t));
  return `rgb(${c[0]}, ${c[1]}, ${c[2]})`;
}
export function skyAt(h: number) {
  const hour = ((h % 24) + 24) % 24;
  let i = 0;
  while (i < STOPS.length - 2 && STOPS[i + 1].h <= hour) i++;
  const a = STOPS[i];
  const b = STOPS[i + 1];
  const t = (hour - a.h) / (b.h - a.h);
  return {
    top: mix(a.top, b.top, t),
    mid: mix(a.mid, b.mid, t),
    bottom: mix(a.bottom, b.bottom, t),
    stars: a.stars + (b.stars - a.stars) * t,
    clouds: a.clouds + (b.clouds - a.clouds) * t,
  };
}

