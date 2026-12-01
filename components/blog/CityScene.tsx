"use client";
import { useEffect, useRef, useState } from "react";
import { useLang, pick, T } from "@/lib/i18n";
import Skyline from "./Skyline";
import { BLOG } from "./config";

/*
  Ilustración de portada: arrastra para viajar de Sevilla a Washington.
  El dibujo está en Skyline.tsx; aquí van el control, el arrastre y las flechas.
  Las flechas hacen el viaje completo con una animación suave.
*/

export default function CityScene() {
  const [value, setValue] = useState(0); // 0 = Sevilla, 1 = Washington
  const [touched, setTouched] = useState(false);
  const { lang } = useLang();
  const drag = useRef<{ x: number; v: number } | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const flight = useRef(0);
  const current = useRef(0);
  current.current = value;

  // Pequeña pista al cargar: amaga con viajar y vuelve
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const start = performance.now() + 900;
    const tick = (t: number) => {
      const p = (t - start) / 1600;
      if (p >= 0 && p <= 1) setValue(0.22 * Math.sin(Math.PI * p));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    const stop = () => cancelAnimationFrame(raf);
    window.addEventListener("pointerdown", stop, { once: true });
    return () => {
      stop();
      window.removeEventListener("pointerdown", stop);
    };
  }, []);

  const set = (v: number) => {
    cancelAnimationFrame(flight.current);
    setTouched(true);
    setValue(Math.min(1, Math.max(0, v)));
  };

  // Viaje animado (flechas)
  const flyTo = (target: number) => {
    cancelAnimationFrame(flight.current);
    setTouched(true);
    const from = current.current;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return setValue(target);
    const duration = 900 + 1300 * Math.abs(target - from);
    const start = performance.now();
    const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      setValue(from + (target - from) * ease(t));
      if (t < 1) flight.current = requestAnimationFrame(step);
    };
    flight.current = requestAnimationFrame(step);
  };

  const onPointerDown = (e: React.PointerEvent) => {
    drag.current = { x: e.clientX, v: value };
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (!drag.current || !box.current) return;
    const width = box.current.offsetWidth || 1;
    set(drag.current.v + (e.clientX - drag.current.x) / (width * 0.8));
  };
  const onPointerUp = () => {
    drag.current = null;
  };

  const { from, to } = BLOG.scenes;

  return (
    <div className="relative w-full max-w-5xl mx-auto">
      <div
        ref={box}
        className="relative w-full aspect-[5/2] cursor-grab active:cursor-grabbing select-none touch-pan-y"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <Skyline value={value} />
      </div>

      {/* Control */}
      <div className="mx-auto max-w-2xl mt-4 md:mt-6 px-2">
        <input
          type="range"
          min={0}
          max={1}
          step={0.001}
          value={value}
          onChange={(e) => set(parseFloat(e.target.value))}
          aria-label={pick(lang, `Travel from ${from.label} to ${to.label}`, `Viaja de ${from.label} a ${to.label}`)}
          className="scene-range"
          style={{ ["--fill" as string]: `${value * 100}%` }}
        />
        <div className="mt-3 flex items-center justify-between font-sans text-sm text-text-muted">
          <span className={value < 0.5 ? "text-text-primary" : ""}>{from.label}</span>
          <span className="hidden sm:inline">{touched ? "\u00a0" : <T en="Drag to travel" es="Arrastra para viajar" />}</span>
          <div className="flex items-center gap-4">
            <span className={value >= 0.5 ? "text-text-primary" : ""}>{to.label}</span>
            <button type="button" aria-label={pick(lang, `Go to ${from.label}`, `Ir a ${from.label}`)} onClick={() => flyTo(0)} className="text-lg hover:text-accent transition-colors">
              ←
            </button>
            <button type="button" aria-label={pick(lang, `Go to ${to.label}`, `Ir a ${to.label}`)} onClick={() => flyTo(1)} className="text-lg hover:text-accent transition-colors">
              →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
